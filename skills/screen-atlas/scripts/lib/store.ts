// The committed atlas: run files, the shared shot pool, and the history built from them.
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Commit } from "./git.ts";

export type ShotKind = "page" | "tab" | "popup" | "state";
export type Change = "new" | "changed" | "same" | "carried";

export interface Shot {
  kind: ShotKind;
  name: string;
  file: string; // file name inside shots/
  width: number;
  height: number;
  diff?: number; // share of pixels that differ from the previous shot, 0..1
}

export interface PageRecord {
  path: string;
  template: string;
  section: string;
  title: string;
  status?: number;
  redirectedTo?: string;
  error?: string;
  capturedRun: string;
  change: Change;
  diff: string[];
  prs: Commit[];
  linksOut: string[]; // templates
  linksIn: string[]; // templates
  consoleErrors: string[];
  shots: Shot[];
}

export interface SharedRecord {
  file: string;
  importers: number;
  samples: string[];
  changedSamples: string[];
  escalated: boolean;
}

export interface Run {
  id: string;
  createdAt: string;
  platform: string;
  commit: string;
  base?: string;
  dirty: boolean;
  mode: "full" | "changes" | "only" | "import";
  reason: string;
  only?: string[];
  baseUrl?: string;
  viewport?: { width: number; height: number };
  counts: Record<"screens" | "new" | "changed" | "same" | "carried" | "gone" | "notReached" | "newShots", number>;
  notReached: string[];
  gone: { template: string; path: string }[];
  brokenLinks: { from: string; to: string; status: number | string }[];
  redirects: { template: string; path: string; to: string }[];
  pending?: { template: string; prs: Commit[] }[]; // re-shoots a partial run left for the next one
  shared: SharedRecord[];
  pages: PageRecord[];
}

export class Store {
  readonly dir: string;
  readonly runsDir: string;
  readonly shotsDir: string;

  constructor(dir: string) {
    this.dir = dir;
    this.runsDir = join(dir, "runs");
    this.shotsDir = join(dir, "shots");
  }

  ensure(): void {
    mkdirSync(this.runsDir, { recursive: true });
    mkdirSync(this.shotsDir, { recursive: true });
  }

  runIds(): string[] {
    if (!existsSync(this.runsDir)) return [];
    return readdirSync(this.runsDir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.slice(0, -5))
      .sort();
  }

  readRun(id: string): Run {
    return JSON.parse(readFileSync(join(this.runsDir, `${id}.json`), "utf8"));
  }

  // Oldest first, by when each run was taken: ids from machines in different time zones do not sort by name.
  runs(): Run[] {
    return this.runIds().map((id) => this.readRun(id)).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  }

  latest(): Run | undefined {
    return this.runs().at(-1);
  }

  // UTC, so runs from a laptop and from CI name the same moment the same way.
  newRunId(now = new Date()): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    const base = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}_${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}`;
    const taken = new Set(this.runIds());
    if (!taken.has(base)) return base;
    const withSeconds = `${base}${pad(now.getUTCSeconds())}`;
    let id = withSeconds;
    for (let i = 2; taken.has(id); i++) id = `${withSeconds}-${i}`;
    return id;
  }

  writeRun(run: Run): void {
    this.ensure();
    writeFileSync(join(this.runsDir, `${run.id}.json`), JSON.stringify(run, null, 2) + "\n");
  }

  // Deletes shots no run references. Returns how many went.
  sweep(runs: Run[]): number {
    if (!existsSync(this.shotsDir)) return 0;
    const used = new Set(runs.flatMap((r) => r.pages.flatMap((p) => p.shots.map((s) => s.file))));
    let n = 0;
    for (const f of readdirSync(this.shotsDir)) {
      if (!used.has(f)) { unlinkSync(join(this.shotsDir, f)); n++; }
    }
    return n;
  }
}

export interface HistoryEvent {
  run: string;
  change: "new" | "changed" | "gone" | "back";
  diff?: string[];
  prs?: Commit[];
}

export interface HistoryEntry {
  section: string;
  firstSeen: string;
  lastSeen: string;
  live: boolean;
  path: string;
  events: HistoryEvent[];
}

export function buildHistory(runs: Run[]): Record<string, HistoryEntry> {
  const h: Record<string, HistoryEntry> = {};
  for (const run of runs) {
    const present = new Set<string>();
    for (const p of run.pages) {
      present.add(p.template);
      const e = h[p.template];
      if (!e) {
        h[p.template] = { section: p.section, firstSeen: run.id, lastSeen: run.id, live: true, path: p.path, events: [{ run: run.id, change: "new", prs: p.prs.length ? p.prs : undefined }] };
        continue;
      }
      if (!e.live) e.events.push({ run: run.id, change: "back" });
      else if (p.change === "changed") e.events.push({ run: run.id, change: "changed", diff: p.diff, prs: p.prs.length ? p.prs : undefined });
      e.live = true;
      e.lastSeen = run.id;
      e.path = p.path;
      e.section = p.section;
    }
    for (const [t, e] of Object.entries(h)) {
      if (e.live && !present.has(t)) {
        e.live = false;
        e.events.push({ run: run.id, change: "gone" });
      }
    }
  }
  return h;
}
