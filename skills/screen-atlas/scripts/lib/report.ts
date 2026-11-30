// Readable views of the atlas: CATALOGUE.md, the run summary for a PR body, and the map data.
import type { Commit } from "./git.ts";
import { stateLabel } from "./shots.ts";
import type { PageRecord, Run } from "./store.ts";

const BODY_LIMIT = 60000; // GitHub caps a PR body at 65,536 characters; leave room for the template.

function prList(prs: Commit[]): string {
  if (!prs.length) return "";
  return prs.map((c) => (c.pr ? `#${c.pr}` : c.sha.slice(0, 7))).filter((v, i, a) => a.indexOf(v) === i).join(", ");
}

function pageShot(p: PageRecord) {
  return p.shots.find((s) => s.kind === "page");
}

function bySection(pages: PageRecord[]): Map<string, PageRecord[]> {
  const m = new Map<string, PageRecord[]>();
  for (const p of [...pages].sort((a, b) => a.section.localeCompare(b.section) || a.template.localeCompare(b.template))) {
    m.set(p.section, [...(m.get(p.section) ?? []), p]);
  }
  return m;
}

export function catalogue(run: Run): string {
  const c = run.counts;
  const lines = [
    `# Screen atlas`,
    "",
    `Run \`${run.id}\` (${run.platform}, ${run.mode}) at commit \`${run.commit.slice(0, 12)}\`: ${c.screens} screens, ${c.new} new, ${c.changed} changed, ${c.gone} gone, ${c.notReached} not reached. Open \`atlas.html\` for the map.`,
    "",
  ];
  for (const [section, pages] of bySection(run.pages)) {
    lines.push(`## ${section}`, "");
    for (const p of pages) {
      const shot = pageShot(p);
      const head = shot ? `[\`${p.path}\`](shots/${shot.file})` : `\`${p.path}\``;
      const tpl = p.template !== p.path ? ` (${p.template})` : "";
      const flags = [p.change !== "same" && p.change !== "carried" ? p.change : "", p.error ? `error: ${p.error}` : "", p.status && p.status >= 400 ? `HTTP ${p.status}` : "", p.consoleErrors.length ? `${p.consoleErrors.length} console errors` : ""].filter(Boolean);
      lines.push(`- ${head}${tpl}: ${p.title || "(no title)"}${flags.length ? ` - ${flags.join(", ")}` : ""}`);
      for (const s of p.shots.filter((x) => x.kind !== "page")) lines.push(`  - [${stateLabel(s)}](shots/${s.file})`);
    }
    lines.push("");
  }
  if (run.notReached.length) lines.push(`## Not reached`, "", ...run.notReached.map((t) => `- \`${t}\``), "");
  return lines.join("\n");
}

export function summary(run: Run, linkBase = "shots/"): string {
  const base = linkBase.endsWith("/") ? linkBase : linkBase + "/";
  const catalogueUrl = base.replace(/shots\/$/, "") + "CATALOGUE.md";
  const fresh = run.pages.filter((p) => p.change === "new");
  const changed = run.pages.filter((p) => p.change === "changed");
  const errors = suspects(run);
  const img = (p: PageRecord) => { const s = pageShot(p); return s ? `\n\n  ![${p.path}](${base}${s.file})` : ""; };

  const clip = (text: string, n = 160) => (text.length > n ? text.slice(0, n - 1) + "…" : text);
  const render = (level: 0 | 1 | 2): string => {
    const c = run.counts;
    const out = [
      `**Screen atlas \`${run.id}\`**: ${c.screens} screens, ${c.new} new, ${c.changed} changed, ${c.same} unchanged, ${c.carried} carried, ${c.gone} gone, ${c.notReached} not reached (${run.mode}: ${clip(run.reason, 120)}).`,
      "",
    ];
    let cutAny = false;
    const cut = <T>(xs: T[]) => { if (level === 2 && xs.length > 40) { cutAny = true; return xs.slice(0, 40); } return xs; };
    const section = (title: string, total: number, lines: string[]) => { if (total) out.push(`### ${title} (${total})`, "", ...lines, ""); };
    section("New", fresh.length, cut(fresh).map((p) => `- \`${clip(p.path)}\`: ${clip(p.title || "(no title)")}${level < 2 ? img(p) : ""}`));
    section("Changed", changed.length, cut(changed).map((p) => {
      const prs = prList(p.prs);
      return `- \`${clip(p.path)}\`: ${clip(p.diff.join(", "), 200)}${prs ? ` (${clip(prs, 120)})` : ""}${level === 0 ? img(p) : ""}`;
    }));
    section("Gone", run.gone.length, cut(run.gone).map((g) => `- \`${clip(g.template)}\` (last at \`${clip(g.path)}\`)`));
    section("Not reached", run.notReached.length, cut(run.notReached).map((t) => `- \`${clip(t)}\``));
    section("Errors", errors.length, cut(errors).map((e) => `- \`${clip(e.path)}\`: ${clip(e.why)}`));
    section("Broken links", run.brokenLinks.length, cut(run.brokenLinks).map((b) => `- \`${clip(b.from)}\` -> \`${clip(b.to)}\` (${b.status})`));
    if (cutAny) out.push(`Each list is cut at 40. Everything is in [CATALOGUE.md](${catalogueUrl}) and the run file.`, "");
    return out.join("\n");
  };
  for (const level of [0, 1] as const) {
    const text = render(level);
    if (text.length <= BODY_LIMIT) return text;
  }
  // Every line is now bounded, so this fits; the slice is a last guard.
  const text = render(2);
  if (text.length <= BODY_LIMIT) return text;
  const note = `\n\nThe summary is cut here. Everything is in [CATALOGUE.md](${catalogueUrl}).\n`;
  return text.slice(0, text.lastIndexOf("\n", BODY_LIMIT - note.length)) + note;
}

// The slice of each run the map page needs.
export function mapData(runs: Run[]) {
  return runs.map((r) => ({
    id: r.id,
    platform: r.platform,
    commit: r.commit.slice(0, 12),
    counts: r.counts,
    notReached: r.notReached,
    pages: r.pages.map((p) => ({
      t: p.template,
      p: p.path,
      s: p.section,
      title: p.title,
      c: p.change,
      d: p.diff,
      prs: prList(p.prs),
      err: p.error ?? (p.status && p.status >= 400 ? `HTTP ${p.status}` : p.consoleErrors.length ? `${p.consoleErrors.length} console errors` : ""),
      out: p.linksOut,
      shots: p.shots.map((s) => ({ k: s.kind, n: s.name, f: s.file, w: s.width, h: s.height })),
    })),
  }));
}

const FAILURE_TITLE = /not found|couldn.t|could not|\b404\b|\b500\b|went wrong|unexpected error|access denied|forbidden/i;
const FAILURE_CONSOLE = /TypeError|ReferenceError|SyntaxError|Unhandled|Hydration|Minified React error/;

// Screens this run captured that look like failures, from status, error, title or console.
export function suspects(run: Run): { path: string; why: string }[] {
  const out: { path: string; why: string }[] = [];
  for (const p of run.pages) {
    if (p.capturedRun !== run.id) continue;
    const why = p.error ?? (p.status && p.status >= 400 ? `HTTP ${p.status}` : FAILURE_TITLE.test(p.title) ? `title "${p.title}"` : p.consoleErrors.find((c) => FAILURE_CONSOLE.test(c)));
    if (why) out.push({ path: p.path, why });
  }
  return out;
}
