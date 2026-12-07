#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pymupdf==1.26.5", "pyyaml==6.0.3"]
# ///
"""Score how well an agent follows skills/health-records: one synthetic PDF per case, real tools.

Each case renders a PDF into an empty inbox. The agent gets the skill and real file and shell
tools in a scratch folder, adds the PDF to a new records folder, and the case's checks grade
what it left: the transcription, markers.csv, and `records.py check`.

  uv run evals/health-records/run.py                          # train split, 3 replicates
  uv run evals/health-records/run.py --model gpt-6.2-sol --split all
  uv run evals/health-records/run.py --skill-dir /tmp/old-skill --cases <id> --replicates 1 --out /tmp/run
"""

import argparse
import csv
import json
import os
import shutil
import statistics
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pymupdf
import yaml

HERE = Path(__file__).resolve().parent
DEFAULT_SKILL = HERE.parents[1] / "skills" / "health-records"
CODEX_HOME = Path.home() / ".cache" / "health-records-evals" / "codex-home"
PROMPT = """Add the new health PDF in {run}/inbox to the records folder {run}/records, which \
does not exist yet. Follow the health-records skill below; its folder (`<skill>`) is \
{run}/skill. The owner is away: where the skill says to ask them, use this and nothing more. \
{owner} Use {run}/scratch for scratch files. Finish without asking anything.

<skill>
{skill}
</skill>"""


def render(path: Path, pages: list[str]) -> None:
    doc = pymupdf.open()
    for html in pages:
        doc.new_page().insert_htmlbox(pymupdf.Rect(40, 40, 555, 800), html)
    doc.save(path)


def agent(model: str, effort: str, run: Path, prompt: str) -> bool:
    """Run one agent session in `run`; True when it finished."""
    if model.startswith("gpt-"):
        cmd = ["codex", "exec", "--json", "--ephemeral", "--skip-git-repo-check", "-m", model,
               "-s", "workspace-write", "-c", f"model_reasoning_effort={json.dumps(effort)}",
               "-c", "sandbox_workspace_write.network_access=true",
               "-c", f"sandbox_workspace_write.writable_roots={json.dumps([str(run.parent / 'uv-cache')])}",
               "-c", 'web_search="disabled"', "-"]
        env = {"CODEX_HOME": str(CODEX_HOME), "HOME": str(run / "home"),
               "UV_CACHE_DIR": str(run.parent / "uv-cache")}
    else:
        # File tools stay inside the run folder; the shell may only run the skill's scripts.
        cmd = ["claude", "-p", "--model", model, "--setting-sources", "project",
               "--disable-slash-commands", "--permission-mode", "acceptEdits", "--allowedTools",
               "Read", "Write", "Edit", "Glob", "Grep", f"Bash(uv run {run}/skill/scripts/*)",
               "Bash(uv run skill/scripts/*)", "Bash(mkdir *)", "Bash(cp *)", "Bash(mv *)", "Bash(ls *)",
               "--output-format", "json", "--no-session-persistence"]
        env = {}
    (run / "home").mkdir()
    try:
        p = subprocess.run(cmd, input=prompt, capture_output=True, text=True, cwd=run,
                           env={**os.environ, **env}, timeout=1800)
    except subprocess.TimeoutExpired:
        return False
    (run / "agent.log").write_text(p.stdout + p.stderr)
    if model.startswith("gpt-"):
        return '"turn.completed"' in p.stdout
    try:
        return not json.loads(p.stdout)["is_error"]
    except (json.JSONDecodeError, KeyError):
        return False


def number(v: str):
    try:
        return float(v.replace(",", "."))
    except ValueError:
        return v.strip().casefold()


def grade(case: dict, run: Path) -> dict[str, tuple[bool, str]]:
    records = run / "records"
    docs = sorted((records / "documents").glob("*.md")) if (records / "documents").is_dir() else []
    out = {}
    if len(docs) != 1:
        return {"document": (False, f"{len(docs)} transcriptions")}
    text = docs[0].read_text(encoding="utf-8")
    fm = yaml.safe_load(text.split("---")[1]) if text.startswith("---") else {}
    wrong = {k: fm.get(k) for k, v in case.get("doc", {}).items() if str(fm.get(k)) != v}
    out["document"] = (not wrong, f"frontmatter {wrong}" if wrong else "ok")
    missing = [s for s in case.get("present", []) if s not in text]
    leaked = [s for s in case.get("absent", []) if s in text]
    out["transcription"] = (not missing and not leaked, f"missing {missing}, leaked {leaked}")

    rows = list(csv.DictReader((records / "markers.csv").open(encoding="utf-8"))) \
        if (records / "markers.csv").exists() else []
    got = {(r["name"], number(r["value"])): r for r in rows}
    want = {(r["name"], number(r["value"])): r for r in case["rows"]}
    absent, extra = sorted(map(str, want.keys() - got.keys())), sorted(map(str, got.keys() - want.keys()))
    out["rows"] = (not absent and not extra and len(rows) == len(want), f"missing {absent}, extra {extra}")
    bad = [f"{k[0]}.{f}={got[k].get(f)!r}" for k, w in want.items() if k in got
           for f, v in w.items() if f not in ("name", "value")
           and not (bool(got[k].get(f)) if v == "*" else got[k].get(f, "") == v)]
    out["fields"] = (not bad, f"wrong {bad}" if bad else "ok")
    p = subprocess.run(["uv", "run", "-q", str(run / "skill" / "scripts" / "records.py"), "check", str(records)],
                       capture_output=True, text=True)
    out["check"] = (p.returncode == 0, p.stdout.strip()[-300:])
    return out


def run_case(case: dict, replicate: int, options) -> dict:
    run = Path(tempfile.mkdtemp(prefix=f"hr-eval-{case['id']}-", dir=options.work))
    for d in ("inbox", "scratch"):
        (run / d).mkdir()
    render(run / "inbox" / case["pdf"], case["pages"])
    shutil.copytree(options.skill_dir, run / "skill", ignore=shutil.ignore_patterns("__pycache__"))
    skill = (run / "skill" / "SKILL.md").read_text()
    prompt = PROMPT.format(run=run, owner=case["owner"], skill=skill)
    finished = agent(options.model, options.effort, run, prompt)
    checks = grade(case, run) if finished else {}
    result = {"case": case["id"], "replicate": replicate, "finished": finished,
              "checks": {k: {"ok": ok, "detail": d} for k, (ok, d) in checks.items()},
              "passed": finished and all(ok for ok, _ in checks.values())}
    if options.out:
        kept = Path(options.out) / f"{case['id']}-{replicate}"
        shutil.copytree(run, kept, dirs_exist_ok=True, ignore=shutil.ignore_patterns("home", "skill"))
        (kept / "result.json").write_text(json.dumps(result, indent=1, ensure_ascii=False))
    shutil.rmtree(run, ignore_errors=True)
    return result


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--split", default="train", choices=["train", "holdout", "all"])
    ap.add_argument("--cases", help="comma-separated case ids, instead of a split")
    ap.add_argument("--replicates", type=int, default=3)
    ap.add_argument("--model", default="claude-opus-5-5")
    ap.add_argument("--effort", default="medium", help="reasoning effort, for gpt- models")
    ap.add_argument("--skill-dir", type=Path, default=DEFAULT_SKILL)
    ap.add_argument("--jobs", type=int, default=6)
    ap.add_argument("--out", help="folder to keep each run's files")
    ap.add_argument("--json", help="write the full results to this file")
    options = ap.parse_args()
    cases = [json.loads(p.read_text()) for p in sorted((HERE / "cases").glob("*.json"))]
    cases = [c for c in cases if (c["id"] in options.cases.split(",") if options.cases
                                  else options.split in ("all", c["split"]))]
    if not cases:
        sys.exit("no cases")
    if options.model.startswith("gpt-"):
        CODEX_HOME.mkdir(parents=True, exist_ok=True)
        shutil.copy(Path.home() / ".codex" / "auth.json", CODEX_HOME / "auth.json")
    options.work = tempfile.mkdtemp(prefix="hr-eval-")
    jobs = [(c, r) for r in range(options.replicates) for c in cases]
    with ThreadPoolExecutor(options.jobs) as pool:
        results = list(pool.map(lambda j: run_case(j[0], j[1], options), jobs))

    print(f"\n{'case':<34} passed  failed checks")
    for c in cases:
        rows = [r for r in results if r["case"] == c["id"]]
        failed = [f"{k}: {v['detail']}" for r in rows for k, v in r["checks"].items() if not v["ok"]]
        failed += ["did not finish"] * sum(not r["finished"] for r in rows)
        print(f"{c['id']:<34} {sum(r['passed'] for r in rows)}/{len(rows)}     " + "; ".join(failed))
    scores = [100 * sum(r["passed"] for r in results if r["replicate"] == i) / len(cases)
              for i in range(options.replicates)]
    summary = {"skill": str(options.skill_dir), "model": options.model, "cases": len(cases),
               "replicate_scores": scores, "median": statistics.median(scores),
               "unfinished_runs": sum(not r["finished"] for r in results)}
    print("\n" + json.dumps(summary))
    if options.json:
        Path(options.json).write_text(json.dumps({"summary": summary, "results": results}, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
