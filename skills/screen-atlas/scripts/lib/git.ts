// The git reads change detection needs.
import { execFileSync } from "node:child_process";

export interface Commit {
  sha: string;
  subject: string;
  pr?: number;
}

function git(cwd: string, args: string[]): string {
  // quotePath off: non-ASCII paths come back as written, so they match the import graph.
  return execFileSync("git", ["-c", "core.quotePath=false", ...args], { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }).trim();
}

export function repoRoot(cwd: string): string {
  return git(cwd, ["rev-parse", "--show-toplevel"]);
}

export function head(cwd: string): string {
  return git(cwd, ["rev-parse", "HEAD"]);
}

export function isShallow(cwd: string): boolean {
  return git(cwd, ["rev-parse", "--is-shallow-repository"]) === "true";
}

export function isDirty(cwd: string, exclude: string): boolean {
  return git(cwd, ["status", "--porcelain", "--", ".", `:(exclude)${exclude}`]) !== "";
}

export function hasCommit(cwd: string, ref: string): boolean {
  try {
    git(cwd, ["cat-file", "-e", `${ref}^{commit}`]);
    return true;
  } catch {
    return false;
  }
}

export function resolveRef(cwd: string, ref: string): string {
  return git(cwd, ["rev-parse", ref]);
}

function prNumber(subject: string): number | undefined {
  const m = subject.match(/\(#(\d+)\)\s*$/) ?? subject.match(/^Merge pull request #(\d+)/);
  return m ? Number(m[1]) : undefined;
}

// Files changed between base and HEAD, each with the commits that touched it.
export function changedFiles(cwd: string, base: string): Map<string, Commit[]> {
  const out = new Map<string, Commit[]>();
  const names = git(cwd, ["diff", "--name-only", "--no-renames", base, "HEAD"]);
  for (const f of names.split("\n").filter(Boolean)) out.set(f, []);
  if (!out.size) return out;
  const log = git(cwd, ["log", "--first-parent", "-m", "--name-only", "--no-renames", "--format=%x00%H%x09%s", `${base}..HEAD`]);
  for (const block of log.split("\0").filter(Boolean)) {
    const [header, ...files] = block.split("\n");
    const [sha, subject = ""] = header.split("\t");
    const commit: Commit = { sha: sha.slice(0, 12), subject, pr: prNumber(subject) };
    for (const f of files.filter(Boolean)) {
      const list = out.get(f);
      if (list && !list.some((c) => c.sha === commit.sha)) list.push(commit);
    }
  }
  return out;
}
