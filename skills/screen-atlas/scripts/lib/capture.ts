// One capture run: crawl, shoot what changed, link-check the rest, and write the run.
import { relative } from "node:path";
import { Session, type Visit } from "./browser.ts";
import { matchesAny, type Config } from "./config.ts";
import { isDirty, isShallow, repoRoot, type Commit } from "./git.ts";
import { ImportGraph } from "./graph.ts";
import { planChanges, type ChangePlan } from "./plan.ts";
import { discoverRoutes, isDynamic, makeMatcher, normalizePath, slug, type Route } from "./routes.ts";
import { stateLabel, storeShots, type RawShot } from "./shots.ts";
import { Store, type Change, type PageRecord, type Run, type Shot } from "./store.ts";

export interface Prepared {
  config: Config;
  store: Store;
  repo: string;
  routes: Route[];
  importers: Map<string, Set<string>>;
  prev?: Run;
  // Each template's most recent record that has shots, from any run: the baseline when the last run has none.
  lastShot: Map<string, PageRecord>;
  plan: ChangePlan;
}

export function prepare(config: Config, opts: { since?: string; full?: boolean }): Prepared {
  const repo = repoRoot(config.rootDir);
  if (isShallow(repo)) throw new Error("This clone is shallow. Run git fetch --unshallow first; detection diffs against the last run's commit.");
  const store = new Store(config.outDir);
  const routes = discoverRoutes(config);
  const importers = new ImportGraph(config.rootDir, repo, config.platform).importers(routes);
  const runs = store.runs();
  const prev = runs.at(-1);
  const lastFull = [...runs].reverse().find((r) => r.mode === "full");
  const plan = planChanges({ config, repoRoot: repo, routes, importers, prev, lastFull, since: opts.since, forceFull: opts.full });
  const lastShot = new Map<string, PageRecord>();
  for (const r of runs) for (const p of r.pages) if (p.shots.length) lastShot.set(p.template, p);
  return { config, store, repo, routes, importers, prev, lastShot, plan };
}

interface Entry {
  path: string;
  visit: Visit;
  shots?: Shot[];
  changed?: boolean;
}

// Templates left to re-shoot, each with the commits that touched it.
export function pendingFor(plan: ChangePlan, templates: string[]): Run["pending"] {
  return templates.sort().map((template) => {
    const prs = [...(plan.own.get(template)?.prs ?? [])];
    for (const g of plan.shared) if (g.importers.includes(template)) prs.push(...g.prs);
    prs.push(...plan.globalsPrs);
    return { template, prs: [...new Map(prs.map((c) => [c.sha, c])).values()] };
  });
}

function pct(share: number): string {
  const v = share * 100;
  return `${v >= 0.1 ? v.toFixed(1) : v.toFixed(2)}%`;
}

export function describeChange(prev: PageRecord | undefined, shots: Shot[]): { change: Change; diff: string[] } {
  if (!prev) return { change: "new", diff: [] };
  const diff: string[] = [];
  const key = (s: Shot) => `${s.kind}:${s.name}`;
  const before = new Map(prev.shots.map((s) => [key(s), s]));
  const after = new Map(shots.map((s) => [key(s), s]));
  for (const s of shots) {
    const p = before.get(key(s));
    if (!p) { if (s.kind !== "page") diff.push(`+${s.name}`); continue; }
    if (p.file !== s.file) diff.push(`${stateLabel(s)} ${pct(s.diff ?? 1)}`);
  }
  for (const s of prev.shots) if (!after.has(key(s)) && s.kind !== "page") diff.push(`−${s.name}`);
  if (prev.shots.some((s) => s.kind === "page") && !shots.some((s) => s.kind === "page")) diff.push("page missing");
  return { change: diff.length ? "changed" : "same", diff };
}

// A volatile screen's pictures differ every run, so it counts as changed only when commits reached its code.
export function settleVolatile(config: Config, template: string, d: { change: Change; diff: string[] }, prs: Commit[]): { change: Change; diff: string[] } {
  if (d.change !== "changed" || prs.length || !config.volatile.includes(template)) return d;
  return { change: "same", diff: [] };
}

export function finishPages(run: Run): void {
  const known = new Set(run.pages.map((p) => p.template));
  for (const p of run.pages) p.linksOut = p.linksOut.filter((t) => known.has(t) && t !== p.template);
  const ins = new Map<string, Set<string>>();
  for (const p of run.pages) for (const t of p.linksOut) { if (!ins.has(t)) ins.set(t, new Set()); ins.get(t)!.add(p.template); }
  for (const p of run.pages) p.linksIn = [...(ins.get(p.template) ?? [])].sort();
  const c = run.counts;
  c.screens = run.pages.length;
  for (const k of ["new", "changed", "same", "carried"] as const) c[k] = run.pages.filter((p) => p.change === k).length;
  c.gone = run.gone.length;
  c.notReached = run.notReached.length;
}

export async function capture(
  config: Config,
  opts: { full?: boolean; only?: string[]; log?: (s: string) => void },
): Promise<Run> {
  const log = opts.log ?? ((s: string) => console.log(s));
  const prep = prepare(config, { full: opts.full });
  const { store, repo, routes, prev, plan, lastShot } = prep;
  store.ensure();
  const templates = routes.map((r) => r.template);
  const sectionOf = new Map(routes.map((r) => [r.template, r.section]));
  const matcher = makeMatcher(templates);
  const prevBy = new Map((prev?.pages ?? []).map((p) => [p.template, p]));

  let only: Set<string> | undefined;
  if (opts.only?.length) {
    const unknown = opts.only.filter((t) => !templates.includes(t));
    if (unknown.length) throw new Error(`Unknown templates in --only: ${unknown.join(", ")}. Run atlas.ts routes to list them.`);
    only = new Set(opts.only);
  }
  const mode: Run["mode"] = only ? "only" : plan.full ? "full" : "changes";
  const shoot = new Set<string>([...plan.own.keys(), ...plan.shared.flatMap((g) => g.samples)]);
  const needsShot = (t: string, path: string): boolean => {
    if (mode === "full") return true;
    const p = prevBy.get(t);
    // Even an --only run shoots new templates and changed records; carrying a different record's shot would be wrong.
    if (only) return only.has(t) || !p || p.path !== path;
    return shoot.has(t) || !p || p.path !== path || !p.shots.length;
  };

  const runId = store.newRunId();
  log(`Run ${runId}: ${mode} (${only ? "--only" : plan.reason}). ${templates.length} templates.`);
  if (mode === "changes") log(`Re-shooting ${plan.own.size} templates their own code touched, sampling ${plan.shared.length} shared files.`);

  const session = await Session.open(config);
  const entries = new Map<string, Entry>();
  const candidates = new Map<string, string[]>();
  const referrer = new Map<string, string>();
  const tried = new Set<string>();
  const queue: string[] = [];
  const queued = new Set<string>();
  const brokenLinks: Run["brokenLinks"] = [];
  const redirects: Run["redirects"] = [];
  let newShots = 0;

  const attempts = new Map<string, number>();
  const MAX_ATTEMPTS = 6; // candidate paths tried per template before giving up on it
  const hasUntried = (t: string) => (attempts.get(t) ?? 0) < MAX_ATTEMPTS && (candidates.get(t) ?? []).some((p) => !tried.has(p));
  // `queued` holds what is waiting in the queue; a template comes back whenever a new candidate turns up for it.
  // Takes a URL from the page, or an app path ("/projects/1") from the config or an earlier run.
  const offer = (href: string, from?: string) => {
    const path = href.startsWith("/") && !href.startsWith("//") ? href.replace(/\/+$/, "") || "/" : normalizePath(href, config.baseUrl);
    if (!path || matchesAny(path, config.skipPaths)) return;
    const t = matcher(path);
    if (!t) return;
    const list = candidates.get(t) ?? [];
    if (!list.includes(path) && list.length < 25) list.push(path);
    candidates.set(t, list);
    if (from && !referrer.has(path)) referrer.set(path, from);
    if (!entries.has(t) && !queued.has(t) && hasUntried(t)) { queued.add(t); queue.push(t); }
  };

  // What a new shot of this record compares against: the last shot of the same record, even if the last run had none.
  const baselineFor = (t: string, path: string): PageRecord | undefined => {
    const p = prevBy.get(t);
    if (p?.path === path && p.shots.length) return p;
    const l = lastShot.get(t);
    return l?.path === path ? l : undefined;
  };
  const volatile = new Set(config.volatile);
  const shootEntry = async (t: string, e: Entry) => {
    if (!e.visit.shots.length) return;
    for (const s of config.states[t] ?? []) {
      const r = await session.shootState(s.path, (fp) => matcher(fp) === t);
      if (r.png) e.visit.shots.push({ kind: "state", name: s.name, png: r.png });
      else log(`         state "${s.name}" (${s.path}): ${r.problem}`);
    }
    const base = baselineFor(t, e.path);
    const r = storeShots({ raw: e.visit.shots as RawShot[], screenSlug: slug(t), shotsDir: store.shotsDir, previous: base?.shots ?? [], diffPixels: config.diffPixels, fuzz: config.fuzz });
    newShots += r.newFiles;
    e.shots = r.shots;
    // A screen that changes on its own says nothing about whether shared code changed it.
    e.changed = !volatile.has(t) && !!base && describeChange(base, r.shots).change !== "same";
  };

  try {
    for (const p of [...config.start, ...config.seeds]) offer(p);
    for (const t of templates) if (!isDynamic(t)) offer(t);
    let n = 0;
    let fellBack = false;
    const failedBy = new Map<string, Entry>();
    const redirectBy = new Map<string, { template: string; path: string; to: string }>();
    while (true) {
      if (!queue.length && !fellBack) {
        // The crawl ran dry: fall back to the last run's paths for what it could not reach.
        fellBack = true;
        for (const [t, p] of prevBy) if (!entries.has(t) && !tried.has(p.path)) offer(p.path);
      }
      const t = queue.shift();
      if (!t) break;
      queued.delete(t);
      if (entries.has(t)) continue;
      const list = candidates.get(t) ?? [];
      const preferred = prevBy.get(t)?.path;
      const ordered = preferred && list.includes(preferred) ? [preferred, ...list.filter((p) => p !== preferred)] : list;
      for (const path of ordered.filter((p) => !tried.has(p))) {
        if ((attempts.get(t) ?? 0) >= MAX_ATTEMPTS) break;
        attempts.set(t, (attempts.get(t) ?? 0) + 1);
        tried.add(path);
        const wantShot = needsShot(t, path);
        const v = await session.visit(path, wantShot, (href) => offer(href, t), (fp) => matcher(fp) === t);
        n++;
        const landed = matcher(v.finalPath);
        for (const href of v.links) offer(href, landed ?? t);
        const failed = !!v.error || (v.status ?? 200) >= 400;
        if (failed) {
          brokenLinks.push({ from: referrer.get(path) ?? "(start)", to: path, status: v.error ? "error" : v.status! });
          log(`  ${String(n).padStart(4)} ${path}  ${v.error ?? `HTTP ${v.status}`}`);
          failedBy.set(t, { path, visit: v });
          continue;
        }
        if (landed !== t) {
          // This record redirects; another record of the same template may still render.
          redirectBy.set(t, { template: t, path, to: v.finalPath });
          offer(v.finalPath, referrer.get(path));
          log(`  ${String(n).padStart(4)} ${path}  redirects to ${v.finalPath}`);
          continue;
        }
        const e: Entry = { path, visit: v };
        if (!wantShot) {
          // A link check does not open tabs or popups, so offer what they linked to last time.
          for (const lt of prevBy.get(t)?.linksOut ?? []) { const lp = prevBy.get(lt)?.path; if (lp) offer(lp, t); }
        }
        await shootEntry(t, e);
        entries.set(t, e);
        log(`  ${String(n).padStart(4)} ${path}  ${wantShot ? `${v.shots.length} states${!prevBy.has(t) ? ", new" : e.changed ? ", changed" : ""}` : "checked"}${v.consoleErrors.length ? `, ${v.consoleErrors.length} console errors` : ""}`);
        break;
      }
    }
    for (const t of templates) {
      if (entries.has(t)) continue;
      const r = redirectBy.get(t);
      if (r) redirects.push(r);
      // Every candidate failed and none redirected: keep the failure as the screen, so the error shows in the run.
      else if (failedBy.has(t)) entries.set(t, failedBy.get(t)!);
    }

    // Shared code: when enough samples changed, re-shoot everything that imports it.
    const escalated = new Set<string>();
    const shared = plan.shared.map((g) => {
      const shot = g.samples.filter((t) => entries.get(t)?.shots && !volatile.has(t));
      const changedSamples = shot.filter((t) => entries.get(t)!.changed);
      const esc = mode === "changes" && shot.length > 0 && changedSamples.length / shot.length >= config.escalateRatio;
      if (esc) for (const t of g.importers) escalated.add(t);
      return { file: g.file, importers: g.importers.length, samples: g.samples, changedSamples, escalated: esc };
    });
    const pending = [...escalated].filter((t) => entries.get(t) && !entries.get(t)!.shots && !entries.get(t)!.visit.error);
    if (pending.length) log(`Shared code changed on ${shared.filter((s) => s.escalated).length} files; re-shooting ${pending.length} more screens.`);
    for (const t of pending) {
      const e = entries.get(t)!;
      const v = await session.visit(e.path, true, undefined, (fp) => matcher(fp) === t);
      if (!v.error) { e.visit = v; await shootEntry(t, e); }
    }

    // Records.
    // A screen shot this run is credited with every commit that reached its code: its own, shared and global files.
    const prsFor = (t: string): Commit[] => {
      const all = [...(plan.own.get(t)?.prs ?? [])];
      if (entries.get(t)?.shots) {
        for (const g of plan.shared) if (g.importers.includes(t)) all.push(...g.prs);
        all.push(...plan.globalsPrs);
      }
      return [...new Map(all.map((c) => [c.sha, c])).values()];
    };
    const pages: PageRecord[] = [];
    for (const t of templates) {
      const e = entries.get(t);
      if (!e) continue;
      const p = prevBy.get(t);
      const links = [...new Set(e.visit.links.map((h) => normalizePath(h, config.baseUrl)).filter((x): x is string => !!x).map((x) => matcher(x)).filter((x): x is string => !!x))].sort();
      const base = {
        path: e.path, template: t, section: sectionOf.get(t) ?? "/", title: e.visit.title, status: e.visit.status,
        error: e.visit.error, prs: prsFor(t), linksOut: links, linksIn: [], consoleErrors: e.visit.consoleErrors,
      };
      if (e.shots) {
        const baseline = baselineFor(t, e.path);
        const d = settleVolatile(config, t, describeChange(baseline, e.shots), base.prs);
        const diff = !p ? [] : baseline ? d.diff : p.path !== e.path ? [`path ${p.path} -> ${e.path}`] : ["first shot of this record"];
        pages.push({ ...base, capturedRun: runId, change: !p ? "new" : baseline ? d.change : "changed", diff, shots: e.shots });
      } else if (p && p.path === e.path && !e.visit.error && (e.visit.status ?? 200) < 400) {
        const linksOut = [...new Set([...base.linksOut, ...p.linksOut])].sort();
        pages.push({ ...base, linksOut, title: base.title || p.title, capturedRun: p.capturedRun, change: "carried", diff: [], shots: p.shots });
      } else {
        // A screen that failed again the same way is unchanged; one that lost its shots changed.
        const again = p && p.path === e.path && !p.shots.length;
        pages.push({ ...base, capturedRun: runId, change: !p ? "new" : again ? "same" : "changed", diff: p && !again ? ["no shot"] : [], shots: [] });
      }
    }
    const reached = new Set(pages.map((p) => p.template));
    // What this run should have re-shot but did not stays pending, so the next run's diff does not skip it.
    const wanted = new Set<string>([...plan.own.keys(), ...escalated, ...plan.shared.flatMap((g) => g.samples)]);
    // A shared file whose samples could not be judged is still owed to everything that imports it.
    for (const g of plan.shared) {
      const judged = mode === "changes" && g.samples.some((t) => entries.get(t)?.shots && !volatile.has(t));
      if (!judged) for (const t of g.importers) wanted.add(t);
    }
    // A run that should have been full (globals changed, the last full run is stale) but was not owes every screen.
    if (plan.full && mode !== "full") for (const t of templates) wanted.add(t);
    // Only screens that rendered and were skipped: an unreached or failing screen is shot anyway once it renders again.
    const skipped = (t: string) => { const e = entries.get(t); return !!e && !e.shots && !e.visit.error && (e.visit.status ?? 200) < 400; };
    const pendingWork = pendingFor(plan, [...wanted].filter(skipped));
    const run: Run = {
      id: runId,
      createdAt: new Date().toISOString(),
      platform: "web",
      commit: plan.head,
      base: plan.base,
      dirty: isDirty(repo, relative(repo, config.outDir) || "."),
      mode,
      reason: only ? `--only ${[...only].join(",")}` : plan.reason,
      only: only ? [...only] : undefined,
      baseUrl: config.baseUrl,
      viewport: config.viewport,
      counts: { screens: 0, new: 0, changed: 0, same: 0, carried: 0, gone: 0, notReached: 0, newShots },
      notReached: templates.filter((t) => !reached.has(t)),
      gone: (prev?.pages ?? []).filter((p) => !reached.has(p.template)).map((p) => ({ template: p.template, path: p.path })),
      brokenLinks,
      redirects,
      pending: pendingWork,
      shared,
      pages,
    };
    finishPages(run);
    return run;
  } finally {
    await session.close();
  }
}
