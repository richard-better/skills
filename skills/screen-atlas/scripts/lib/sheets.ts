// Labelled contact sheets of a run's screens, for looking at every new and changed shot.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { stateLabel } from "./shots.ts";
import type { PageRecord, Run, Store } from "./store.ts";

const FONTS = [
  "/System/Library/Fonts/Supplemental/Arial.ttf",
  "/System/Library/Fonts/Helvetica.ttc",
  "/Library/Fonts/Arial.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
  "/usr/share/fonts/TTF/DejaVuSans.ttf",
  "/usr/share/fonts/dejavu/DejaVuSans.ttf",
];
const MAX_BYTES = 5 * 1024 * 1024;

export function sheets(opts: {
  store: Store;
  run: Run;
  outDir: string;
  select: (p: PageRecord) => boolean;
  states: boolean;
  perSheet?: number;
}): string[] {
  const per = opts.perSheet ?? 9;
  const items: { label: string; file: string }[] = [];
  const seen = new Set<string>();
  for (const p of opts.run.pages.filter(opts.select)) {
    for (const s of p.shots.filter((x) => opts.states || x.kind === "page")) {
      if (seen.has(s.file)) continue;
      seen.add(s.file);
      items.push({ label: s.kind === "page" ? p.path : `${p.path} · ${stateLabel(s)}`, file: join(opts.store.shotsDir, s.file) });
    }
  }
  if (!items.length) return [];
  mkdirSync(opts.outDir, { recursive: true });
  const font = process.env.ATLAS_FONT ?? FONTS.find((f) => existsSync(f));
  const out: string[] = [];
  for (let i = 0; i < items.length; i += per) {
    const chunk = items.slice(i, i + per);
    const file = join(opts.outDir, `sheet-${String(i / per).padStart(2, "0")}.jpg`);
    for (const quality of [82, 70, 55]) {
      const args = ["montage", ...(font ? ["-font", font] : []), "-pointsize", "18"];
      for (const it of chunk) args.push("-label", it.label.replace(/%/g, "%%"), it.file);
      args.push("-tile", "3x", "-geometry", "720x450+6+6", "-background", "white", "-quality", String(quality), file);
      execFileSync("magick", args, { stdio: ["ignore", "ignore", "pipe"] });
      if (statSync(file).size <= MAX_BYTES) break;
    }
    out.push(file);
  }
  return out;
}
