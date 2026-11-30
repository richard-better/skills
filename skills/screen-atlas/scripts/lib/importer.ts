// Turns screenshots taken outside the crawler (a simulator, Maestro, a device) into a run.
import { existsSync, mkdtempSync, copyFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { describeChange, finishPages, pendingFor, prepare } from "./capture.ts";
import type { Config } from "./config.ts";
import { isDirty } from "./git.ts";
import { makeMatcher, slug } from "./routes.ts";
import { storeShots, type RawShot } from "./shots.ts";
import type { PageRecord, Run, ShotKind } from "./store.ts";

export interface Manifest {
  platform: string;
  complete?: boolean; // true when the manifest covers every screen; absent screens are then gone
  screens: {
    path: string;
    template?: string;
    title?: string;
    linksOut?: string[];
    consoleErrors?: string[];
    shots: { kind?: ShotKind; name?: string; file: string }[];
  }[];
}

export function importRun(config: Config, manifestPath: string): Run {
  const manifest: Manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const baseDir = dirname(resolve(manifestPath));
  const prep = prepare(config, {});
  const { store, repo, routes, prev, plan } = prep;
  store.ensure();
  const templates = routes.map((r) => r.template);
  const sectionOf = new Map(routes.map((r) => [r.template, r.section]));
  const matcher = makeMatcher(templates);
  const prevBy = new Map((prev?.pages ?? []).map((p) => [p.template, p]));
  const runId = store.newRunId();
  const tmp = mkdtempSync(join(tmpdir(), "screen-atlas-import-"));
  const pages: PageRecord[] = [];
  let newShots = 0;
  let n = 0;

  for (const s of manifest.screens) {
    const template = s.template ?? matcher(s.path) ?? s.path;
    const raw: RawShot[] = s.shots.map((shot) => {
      const src = resolve(baseDir, shot.file);
      if (!existsSync(src)) throw new Error(`Manifest shot ${src} does not exist.`);
      const png = join(tmp, `${++n}.png`);
      copyFileSync(src, png);
      return { kind: shot.kind ?? "page", name: shot.name ?? (shot.kind && shot.kind !== "page" ? shot.file : "page"), png };
    });
    const p = prevBy.get(template);
    const samePath = p?.path === s.path;
    const r = storeShots({ raw, screenSlug: slug(template), shotsDir: store.shotsDir, previous: samePath ? p!.shots : [], diffPixels: config.diffPixels, fuzz: config.fuzz });
    newShots += r.newFiles;
    const d = describeChange(samePath ? p : undefined, r.shots);
    const links = (s.linksOut ?? []).map((l) => (templates.includes(l) ? l : matcher(l) ?? l));
    pages.push({
      path: s.path, template, section: sectionOf.get(template) ?? config.section(template), title: s.title ?? "",
      capturedRun: runId, change: !p ? "new" : samePath ? d.change : "changed", diff: !p || samePath ? d.diff : [`path ${p.path} -> ${s.path}`],
      prs: plan.own.get(template)?.prs ?? [], linksOut: [...new Set(links)], linksIn: [], consoleErrors: s.consoleErrors ?? [], shots: r.shots,
    });
  }
  const covered = new Set(pages.map((p) => p.template));
  const shotNow = new Set(covered);
  if (!manifest.complete) {
    for (const p of prev?.pages ?? []) {
      if (!covered.has(p.template)) { pages.push({ ...p, change: "carried", diff: [], prs: [] }); covered.add(p.template); }
    }
  }
  const run: Run = {
    id: runId,
    createdAt: new Date().toISOString(),
    platform: manifest.platform,
    commit: plan.head,
    base: plan.base,
    dirty: isDirty(repo, relative(repo, config.outDir) || "."),
    mode: manifest.complete ? "full" : "import",
    reason: manifest.complete ? "complete import" : "partial import",
    counts: { screens: 0, new: 0, changed: 0, same: 0, carried: 0, gone: 0, notReached: 0, newShots },
    notReached: templates.filter((t) => !covered.has(t)),
    gone: (prev?.pages ?? []).filter((p) => !covered.has(p.template)).map((p) => ({ template: p.template, path: p.path })),
    brokenLinks: [],
    redirects: [],
    // Screens the import carried over although commits touched them.
    pending: pendingFor(plan, [...new Set([...plan.own.keys(), ...plan.shared.flatMap((g) => g.importers)])].filter((t) => covered.has(t) && !shotNow.has(t))),
    shared: [],
    pages: pages.sort((a, b) => a.template.localeCompare(b.template)),
  };
  finishPages(run);
  return run;
}
