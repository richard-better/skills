// Decides which templates the commits since the last run touched.
import { existsSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import type { Config } from "./config.ts";
import { changedFiles, hasCommit, head, resolveRef, type Commit } from "./git.ts";
import type { Route } from "./routes.ts";
import type { Run } from "./store.ts";

export interface SharedGroup {
  file: string;
  importers: string[];
  samples: string[];
  prs: Commit[];
}

export interface ChangePlan {
  head: string;
  base?: string;
  full: boolean;
  reason: string;
  own: Map<string, { files: string[]; prs: Commit[] }>;
  shared: SharedGroup[];
  globalsHit: string[];
  globalsPrs: Commit[];
  unmapped: string[];
}

const PLATFORM_SUFFIX = /\.(web|ios|android|native)(?=\.[^./]+$)/;

// A deleted file has no importers left in HEAD's graph. Find who it served from what is still there:
// a platform variant's sibling, or the routes under a deleted layout.
function deletedFileUsers(file: string, repoRoot: string, routes: Route[], importers: Map<string, Set<string>>): Set<string> | undefined {
  if (existsSync(join(repoRoot, file))) return undefined;
  const users = new Set<string>();
  const stem = file.replace(PLATFORM_SUFFIX, "").replace(/\.[^./]+$/, "");
  for (const [f, ts] of importers) {
    if (f !== file && f.replace(PLATFORM_SUFFIX, "").replace(/\.[^./]+$/, "") === stem) for (const t of ts) users.add(t);
  }
  if (/^(_?layout|template)(\.[a-z]+)*\.[jt]sx?$/.test(basename(file))) {
    const dir = join(repoRoot, dirname(file)) + "/";
    for (const r of routes) if (r.files.some((f) => f.startsWith(dir))) users.add(r.template);
  }
  return users;
}

function globToRegExp(glob: string): RegExp {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") { re += ".*"; i++; if (glob[i + 1] === "/") i++; }
    else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

function dedupe(commits: Commit[]): Commit[] {
  const seen = new Map<string, Commit>();
  for (const c of commits) seen.set(c.sha, c);
  return [...seen.values()];
}

export function planChanges(opts: {
  config: Config;
  repoRoot: string;
  routes: Route[];
  importers: Map<string, Set<string>>;
  prev?: Run;
  lastFull?: Run;
  since?: string;
  forceFull?: boolean;
}): ChangePlan {
  const { config, repoRoot, routes, importers, prev } = opts;
  const plan: ChangePlan = { head: head(repoRoot), full: false, reason: "", own: new Map(), shared: [], globalsHit: [], globalsPrs: [], unmapped: [] };
  if (opts.forceFull) { plan.full = true; plan.reason = "--full"; }
  const baseRef = opts.since ?? prev?.commit;
  if (!baseRef) {
    plan.full = true;
    plan.reason = "first run";
    return plan;
  }
  if (!hasCommit(repoRoot, baseRef)) {
    if (opts.since) throw new Error(`Commit ${baseRef} is not in this clone.`);
    // The last run was taken on a commit this clone lacks (a deleted or rewritten branch): start over from a full run.
    plan.full = true;
    plan.reason = `the last run's commit ${baseRef.slice(0, 12)} is not in this clone`;
    return plan;
  }
  plan.base = resolveRef(repoRoot, baseRef);
  if (!plan.full) plan.reason = `commits since ${plan.base.slice(0, 12)}`;
  if (!plan.full && opts.lastFull && !opts.since) {
    const age = (Date.now() - Date.parse(opts.lastFull.createdAt)) / 86400000;
    if (age > config.fullRefreshDays) { plan.full = true; plan.reason = `last full run is ${Math.floor(age)} days old`; }
  }
  if (!plan.full && !opts.lastFull && prev && !opts.since) { plan.full = true; plan.reason = "no full run yet"; }

  const rootPrefix = relative(repoRoot, config.rootDir);
  const globals = config.globals.map((g) => globToRegExp(rootPrefix ? `${rootPrefix}/${g}` : g));
  const total = routes.length || 1;
  const sectionOf = new Map(routes.map((r) => [r.template, r.section]));
  const prevTemplates = new Set(prev?.pages.map((p) => p.template) ?? []);
  const volatile = new Set(config.volatile);

  const outPrefix = relative(repoRoot, config.outDir) + "/";
  for (const [file, commits] of changedFiles(repoRoot, plan.base)) {
    if (file.startsWith(outPrefix)) continue;
    if (globals.some((g) => g.test(file))) { plan.globalsHit.push(file); plan.globalsPrs = dedupe([...plan.globalsPrs, ...commits]); continue; }
    const users = importers.get(file) ?? deletedFileUsers(file, repoRoot, routes, importers);
    if (!users?.size) { plan.unmapped.push(file); continue; }
    if (users.size / total <= config.sharedRatio) {
      for (const t of users) {
        const e = plan.own.get(t) ?? { files: [], prs: [] };
        e.files.push(file);
        e.prs = dedupe([...e.prs, ...commits]);
        plan.own.set(t, e);
      }
      continue;
    }
    // Shared code: one sample per section, preferring templates the last run shot so there is something to compare.
    const bySection = new Map<string, string[]>();
    for (const t of [...users].sort()) {
      const s = sectionOf.get(t) ?? "/";
      bySection.set(s, [...(bySection.get(s) ?? []), t]);
    }
    // A volatile screen changes on its own, so it cannot tell whether the file changed anything.
    const steady = (t: string) => !volatile.has(t);
    const samples = [...bySection.values()].map((ts) =>
      ts.find((t) => steady(t) && prevTemplates.has(t) && !t.includes("[")) ?? ts.find((t) => steady(t) && prevTemplates.has(t)) ?? ts.find(steady) ?? ts[0]);
    plan.shared.push({ file, importers: [...users].sort(), samples, prs: commits });
  }
  for (const p of prev?.pending ?? []) {
    if (!routes.some((r) => r.template === p.template)) continue;
    const e = plan.own.get(p.template) ?? { files: [], prs: [] };
    e.files.push(`(pending from ${prev!.id})`);
    e.prs = dedupe([...e.prs, ...p.prs]);
    plan.own.set(p.template, e);
  }
  if (plan.globalsHit.length && !plan.full) { plan.full = true; plan.reason = `globals changed: ${plan.globalsHit.slice(0, 3).join(", ")}`; }
  return plan;
}
