// Route templates: discovering them from a file-based router, and matching paths to them.
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import type { Config } from "./config.ts";

export interface Route {
  template: string;
  section: string;
  files: string[]; // absolute paths of the page and every layout that wraps it
}

const CODE = /\.(tsx|ts|jsx|js|mdx|md)$/;
const PLATFORM = /\.(ios|android|native|web)(?=\.\w+$)/;

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const full = join(dir, name);
    let isDir: boolean;
    try { isDir = statSync(full).isDirectory(); } catch { continue; } // a dangling symlink
    if (isDir) walk(full, out);
    else out.push(full);
  }
  return out;
}

function layoutsAbove(baseDir: string, fileDir: string, names: RegExp): string[] {
  const found: string[] = [];
  let dir = fileDir;
  while (true) {
    if (existsSync(dir)) {
      for (const name of readdirSync(dir)) if (names.test(name)) found.push(join(dir, name));
    }
    if (resolve(dir) === resolve(baseDir)) break;
    const parent = resolve(dir, "..");
    if (parent === dir) break;
    dir = parent;
  }
  return found;
}

function cleanSegments(segments: string[]): string[] | null {
  const kept: string[] = [];
  for (const s of segments) {
    if (/^\(\.{1,3}\)/.test(s)) return null; // intercepting route: an overlay of another template
    if (s.startsWith("_")) return null; // private folder
    if (/^\(.*\)$/.test(s)) continue; // route group
    if (s.startsWith("@")) continue; // parallel route slot
    kept.push(s);
  }
  return kept;
}

function nextApp(base: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const file of walk(base)) {
    if (!/(^|\/)page\.(tsx|ts|jsx|js|mdx)$/.test(file)) continue;
    const rel = relative(base, file).split("/").slice(0, -1);
    const segs = cleanSegments(rel);
    if (!segs) continue;
    const template = "/" + segs.join("/");
    const dir = join(base, ...rel);
    const files = [file, ...layoutsAbove(base, dir, /^(layout|template)\.(tsx|ts|jsx|js)$/)];
    out.set(template, [...(out.get(template) ?? []), ...files]);
  }
  return out;
}

function nextPages(base: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const app = readdirSync(base).filter((n) => /^_app\.(tsx|ts|jsx|js)$/.test(n)).map((n) => join(base, n));
  for (const file of walk(base)) {
    if (!CODE.test(file)) continue;
    const rel = relative(base, file);
    if (rel.startsWith("api/") || rel.split("/").some((s) => s.startsWith("_"))) continue;
    if (/^(404|500)\.\w+$/.test(rel)) continue; // error pages, not routes
    const segs = rel.replace(CODE, "").split("/");
    if (segs.at(-1) === "index") segs.pop();
    out.set("/" + segs.join("/"), [file, ...app]);
  }
  return out;
}

// The platform suffixes a platform's bundler loads; files for other platforms are not part of its screens.
const LOADS: Record<string, string[]> = { web: ["web"], ios: ["ios", "native"], android: ["android", "native"] };

function expoRouter(base: string, platform: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const file of walk(base)) {
    if (!CODE.test(file)) continue;
    const name = file.split("/").at(-1)!;
    const suffix = name.match(PLATFORM)?.[1];
    if (suffix && !LOADS[platform].includes(suffix)) continue;
    if (name.startsWith("_layout") || name.startsWith("+") || name.startsWith("_")) continue;
    if (/\+api\.\w+$/.test(name)) continue;
    const rel = relative(base, file).replace(PLATFORM, "").replace(CODE, "").split("/");
    if (rel.at(-1) === "index") rel.pop();
    const segs = cleanSegments(rel);
    if (!segs) continue;
    const dir = file.split("/").slice(0, -1).join("/");
    const template = "/" + segs.join("/");
    const layouts = layoutsAbove(base, dir, /^_layout(\.(ios|android|native|web))?\.(tsx|ts|jsx|js)$/).filter((f) => {
      const sfx = f.split("/").at(-1)!.match(PLATFORM)?.[1];
      return !sfx || LOADS[platform].includes(sfx);
    });
    const files = [file, ...layouts];
    out.set(template, [...new Set([...(out.get(template) ?? []), ...files])]);
  }
  return out;
}

export function discoverRoutes(config: Config): Route[] {
  const src = config.routes;
  let found: Map<string, string[]>;
  if (src.kind === "list") {
    found = new Map(src.list.map((r) => [r.template, r.files.map((f) => resolve(config.rootDir, f))]));
  } else {
    const base = resolve(config.rootDir, src.dir);
    if (!existsSync(base)) throw new Error(`Route directory ${base} does not exist.`);
    found = src.kind === "next-app" ? nextApp(base) : src.kind === "next-pages" ? nextPages(base) : expoRouter(base, config.platform);
  }
  return [...found.entries()]
    .map(([template, files]) => ({ template, section: config.section(template), files: [...new Set(files)] }))
    .sort((a, b) => a.section.localeCompare(b.section) || a.template.localeCompare(b.template));
}

// A filesystem-safe id for a template: "/projects/[id]" becomes "projects_id".
export function slug(template: string): string {
  if (template === "/") return "home";
  return template
    .split("/")
    .filter(Boolean)
    .map((s) => s.replace(/^\[\[\.\.\.(.+)\]\]$/, "$1-opt").replace(/^\[\.\.\.(.+)\]$/, "$1-all").replace(/^\[(.+)\]$/, "$1"))
    .join("_")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-");
}

export function isDynamic(template: string): boolean {
  return template.includes("[");
}

interface Matcher {
  template: string;
  re: RegExp;
  ranks: number[]; // per segment: 3 static, 2 dynamic, 1 catch-all, 0 optional catch-all
}

// Routers compare templates segment by segment from the left, so "/shop/[...rest]" beats "/[id]/edit" for "/shop/edit".
function compareRanks(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    // A template that ends here beats one that continues only with an optional catch-all.
    const d = (b[i] ?? 0.5) - (a[i] ?? 0.5);
    if (d) return d;
  }
  return 0;
}

export function makeMatcher(templates: string[]): (path: string) => string | undefined {
  const matchers: Matcher[] = templates.map((template) => {
    const ranks: number[] = [];
    let pattern = "";
    for (const p of template.split("/").filter(Boolean)) {
      if (/^\[\[\.\.\..+\]\]$/.test(p)) { pattern += "(?:/.+)?"; ranks.push(0); }
      else if (/^\[\.\.\..+\]$/.test(p)) { pattern += "/.+"; ranks.push(1); }
      else if (/^\[.+\]$/.test(p)) { pattern += "/[^/]+"; ranks.push(2); }
      else { pattern += "/" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); ranks.push(3); }
    }
    return { template, re: new RegExp(`^${pattern}$`), ranks };
  });
  matchers.sort((a, b) => compareRanks(a.ranks, b.ranks));
  // The root path is the empty string, so "/" and "/[[...all]]" both match it.
  return (path) => {
    const p = path === "/" ? "" : path;
    return matchers.find((m) => m.re.test(p))?.template;
  };
}

export function normalizePath(href: string, baseUrl: string): string | undefined {
  try {
    const url = new URL(href, baseUrl + "/");
    const base = new URL(baseUrl);
    if (url.origin !== base.origin) return undefined;
    // An app served under a base path ("http://host/app") has routes relative to it.
    const prefix = base.pathname.replace(/\/+$/, "");
    let pathname = url.pathname;
    if (prefix) {
      if (pathname !== prefix && !pathname.startsWith(prefix + "/")) return undefined;
      pathname = pathname.slice(prefix.length);
    }
    let p = pathname.replace(/\/+$/, "") || "/";
    try { p = decodeURI(p); } catch {}
    return p;
  } catch {
    return undefined;
  }
}
