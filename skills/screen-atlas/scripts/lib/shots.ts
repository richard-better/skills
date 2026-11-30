// Encodes screenshots into the shared pool and decides whether a re-shot is new.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, renameSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import type { Shot, ShotKind } from "./store.ts";

export interface RawShot {
  kind: ShotKind;
  name: string;
  png: string; // temporary PNG path
}

function identify(file: string): { width: number; height: number } {
  const out = execFileSync("magick", ["identify", "-format", "%w %h", file], { encoding: "utf8" });
  const [w, h] = out.trim().split(/\s+/).map(Number);
  return { width: w, height: h };
}

// Pixels that differ beyond the fuzz, or undefined when the sizes differ.
export function differingPixels(a: string, b: string, fuzz: string): number | undefined {
  const da = identify(a);
  const db = identify(b);
  if (da.width !== db.width || da.height !== db.height) return undefined;
  const r = spawnSync("magick", ["compare", "-metric", "AE", "-fuzz", fuzz, a, b, "null:"], { encoding: "utf8" });
  if (r.status === 2 || r.error) throw new Error(`magick compare failed: ${r.stderr || r.error}`);
  const n = parseFloat((r.stderr || "0").trim().split(/\s+/)[0]);
  return Number.isFinite(n) ? n : undefined;
}

export function stateSlug(kind: ShotKind, name: string): string {
  if (kind === "page") return "";
  const s = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "x";
  return `~${kind}-${s}`;
}

export function stateLabel(s: { kind: ShotKind; name: string }): string {
  return s.kind === "page" ? "page" : `${s.kind}:${s.name}`;
}

// Turns raw PNGs into pooled WebP shots, reusing the previous file when the picture is within diffPixels.
export function storeShots(opts: {
  raw: RawShot[];
  screenSlug: string;
  shotsDir: string;
  previous: Shot[];
  diffPixels: number;
  fuzz: string;
}): { shots: Shot[]; newFiles: number } {
  const shots: Shot[] = [];
  let newFiles = 0;
  const usedNames = new Set<string>();
  for (const r of opts.raw) {
    let base = `${opts.screenSlug}${stateSlug(r.kind, r.name)}`;
    for (let i = 2; usedNames.has(base); i++) base = `${opts.screenSlug}${stateSlug(r.kind, r.name)}-${i}`;
    usedNames.add(base);
    const tmp = `${r.png}.webp`;
    // Lossless keeps a re-encode byte-identical and keeps one-word copy changes visible to the pixel count.
    execFileSync("magick", [r.png, "-strip", "-define", "webp:lossless=true", "-define", "webp:method=4", tmp]);
    unlinkSync(r.png);
    const { width, height } = identify(tmp);
    const prev = opts.previous.find((p) => p.kind === r.kind && p.name === r.name);
    const prevPath = prev && join(opts.shotsDir, prev.file);
    if (prev && prevPath && existsSync(prevPath)) {
      const same = readFileSync(tmp).equals(readFileSync(prevPath));
      const px = same ? 0 : differingPixels(tmp, prevPath, opts.fuzz);
      if (px !== undefined && px <= opts.diffPixels) {
        unlinkSync(tmp);
        shots.push({ ...prev, diff: px / (prev.width * prev.height) });
        continue;
      }
      const hash = createHash("sha256").update(readFileSync(tmp)).digest("hex").slice(0, 10);
      const file = `${base}.${hash}.webp`;
      moveInto(tmp, join(opts.shotsDir, file));
      newFiles++;
      shots.push({ kind: r.kind, name: r.name, file, width, height, diff: px === undefined ? 1 : px / (width * height) });
      continue;
    }
    const hash = createHash("sha256").update(readFileSync(tmp)).digest("hex").slice(0, 10);
    const file = `${base}.${hash}.webp`;
    if (!existsSync(join(opts.shotsDir, file))) newFiles++;
    moveInto(tmp, join(opts.shotsDir, file));
    shots.push({ kind: r.kind, name: r.name, file, width, height });
  }
  return { shots, newFiles };
}

function moveInto(src: string, dest: string): void {
  try {
    renameSync(src, dest);
  } catch {
    copyFileSync(src, dest);
    unlinkSync(src);
  }
}
