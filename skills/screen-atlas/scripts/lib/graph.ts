// Follows imports from each route's entry files: relative paths, tsconfig aliases and workspace packages.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import type { Route } from "./routes.ts";

const EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts", ".mdx", ".css", ".scss", ".sass", ".less", ".json"];
const PARSEABLE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|mdx)$/;
const IMPORT_RE =
  /(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,$]+\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|require\(\s*["']([^"']+)["']\s*\)|@(?:import|use|forward)\s+(?:url\()?["']([^"']+)["']/g;
const STYLE = /\.(css|scss|sass|less)$/;

// Drops comments so an import split over lines with a comment, or import(/* chunk */ "x"), still parses.
function stripComments(text: string): string {
  return text.replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, str) => str ?? " ");
}

interface Alias {
  prefix: string;
  wildcard: boolean;
  targets: string[];
}

function readJson(path: string): any {
  try {
    // tsconfig allows comments and trailing commas; strip them without touching strings.
    const text = readFileSync(path, "utf8")
      .replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, str) => str ?? "")
      .replace(/,(\s*[}\]])/g, "$1");
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function tsconfigAliases(tsconfigPath: string, seen = new Set<string>()): Alias[] {
  if (!existsSync(tsconfigPath) || seen.has(tsconfigPath)) return [];
  seen.add(tsconfigPath);
  const json = readJson(tsconfigPath) ?? {};
  const dir = dirname(tsconfigPath);
  let aliases: Alias[] = [];
  const exts = [json.extends].flat().filter((e: unknown): e is string => typeof e === "string");
  for (const ext of exts) {
    if (ext.startsWith(".")) {
      const p = resolve(dir, ext.endsWith(".json") ? ext : ext + ".json");
      aliases = aliases.concat(tsconfigAliases(p, seen));
    }
  }
  const opts = json.compilerOptions ?? {};
  const baseDir = resolve(dir, opts.baseUrl ?? ".");
  // baseUrl alone makes bare imports resolve from it, after every paths entry.
  if (opts.baseUrl !== undefined) aliases.push({ prefix: "", wildcard: true, targets: [baseDir] });
  for (const [key, vals] of Object.entries<string[]>(opts.paths ?? {})) {
    const wildcard = key.endsWith("*");
    aliases.unshift({
      prefix: wildcard ? key.slice(0, -1) : key,
      wildcard,
      targets: vals.map((v) => resolve(baseDir, wildcard ? v.replace(/\*$/, "") : v)),
    });
  }
  return aliases;
}

function findUp(start: string, name: string, stop: string): string | undefined {
  let dir = start;
  while (true) {
    const p = join(dir, name);
    if (existsSync(p)) return p;
    if (dir === stop || dirname(dir) === dir) return undefined;
    dir = dirname(dir);
  }
}

function workspacePackages(repoRoot: string): Map<string, string> {
  const map = new Map<string, string>();
  const scan = (dir: string, depth: number) => {
    if (depth > 4 || !existsSync(dir)) return;
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      const full = join(dir, name);
      try { if (!statSync(full).isDirectory()) continue; } catch { continue; } // a dangling symlink
      const pkg = join(full, "package.json");
      if (existsSync(pkg)) {
        const json = readJson(pkg);
        if (json?.name) map.set(json.name, full);
      }
      scan(full, depth + 1);
    }
  };
  scan(repoRoot, 0);
  return map;
}

export type Platform = "web" | "ios" | "android";

// The file suffixes each platform's bundler tries, best first.
const PLATFORM_ORDER: Record<Platform, string[]> = {
  web: [".web", ""],
  ios: [".ios", ".native", ""],
  android: [".android", ".native", ""],
};

const CONDITIONS: Record<Platform, string[]> = {
  web: ["source", "browser", "import", "module", "default", "types", "require", "node"],
  ios: ["react-native", "source", "import", "module", "default", "types", "require"],
  android: ["react-native", "source", "import", "module", "default", "types", "require"],
};

function isFile(p: string): boolean {
  return existsSync(p) && statSync(p).isFile();
}

function tryFile(base: string, platform: Platform): string | undefined {
  if (isFile(base)) return base;
  for (const ext of EXTS) for (const pe of PLATFORM_ORDER[platform]) if (isFile(base + pe + ext)) return base + pe + ext;
  // TypeScript ESM imports name the emitted .js file.
  const jsMatch = base.match(/^(.*)\.(m|c)?js$/);
  if (jsMatch) for (const ext of [".ts", ".tsx", ".mts", ".cts"]) if (isFile(jsMatch[1] + ext)) return jsMatch[1] + ext;
  if (existsSync(base) && statSync(base).isDirectory()) {
    for (const ext of EXTS) for (const pe of PLATFORM_ORDER[platform]) {
      const idx = join(base, "index" + pe + ext);
      if (isFile(idx)) return idx;
    }
  }
  return undefined;
}

function pickTarget(value: unknown, conditions: string[]): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) { for (const v of value) { const t = pickTarget(v, conditions); if (t) return t; } return undefined; }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    for (const c of conditions) if (c in obj) { const t = pickTarget(obj[c], conditions); if (t) return t; }
  }
  return undefined;
}

// Resolves a package.json "exports" field for "." or "./sub", with conditions and "*" patterns.
export function exportsTarget(exportsField: unknown, sub: string, conditions: string[]): string | undefined {
  const key = sub ? `./${sub}` : ".";
  if (typeof exportsField === "string" || Array.isArray(exportsField)) return key === "." ? pickTarget(exportsField, conditions) : undefined;
  if (!exportsField || typeof exportsField !== "object") return undefined;
  const obj = exportsField as Record<string, unknown>;
  if (!Object.keys(obj).some((k) => k.startsWith("."))) return key === "." ? pickTarget(obj, conditions) : undefined;
  if (key in obj) return pickTarget(obj[key], conditions);
  for (const k of Object.keys(obj).filter((k) => k.includes("*"))) {
    const [pre, post] = k.split("*");
    if (key.startsWith(pre) && key.endsWith(post) && key.length >= pre.length + post.length) {
      const t = pickTarget(obj[k], conditions);
      if (t) return t.replace("*", key.slice(pre.length, key.length - post.length));
    }
  }
  return undefined;
}

// A package's exports usually point at build output. The source is what commits change, so prefer it:
// "./dist/button.js" is read as "src/button" when that exists, and build output is used only as a last resort.
function packageFile(dir: string, target: string, platform: Platform): string | undefined {
  const built = target.replace(/^\.?\//, "").match(/^(?:dist|build|lib|out|esm|cjs|es)\/(.+?)(?:\.d)?\.(?:m|c)?[jt]sx?$/);
  if (built) {
    const src = tryFile(join(dir, "src", built[1]), platform) ?? tryFile(join(dir, built[1]), platform);
    if (src) return src;
  }
  return tryFile(join(dir, target), platform);
}

function pkgEntry(dir: string, sub: string, platform: Platform): string | undefined {
  const json = readJson(join(dir, "package.json")) ?? {};
  if (json.exports !== undefined) {
    const t = exportsTarget(json.exports, sub, CONDITIONS[platform]);
    const r = t && packageFile(dir, t, platform);
    if (r) return r;
  }
  if (sub) return tryFile(join(dir, sub), platform) ?? tryFile(join(dir, "src", sub), platform);
  const fields = platform === "web" ? [json.source, json.browser, json.module, json.main, json.types] : [json["react-native"], json.source, json.module, json.main, json.types];
  for (const f of fields) if (typeof f === "string") { const r = packageFile(dir, f, platform); if (r) return r; }
  return tryFile(join(dir, "src", "index"), platform) ?? tryFile(join(dir, "index"), platform);
}

export class ImportGraph {
  readonly repoRoot: string;
  private aliases: Alias[];
  private packages: Map<string, string>;
  private platform: Platform;
  private cache = new Map<string, string[]>();

  constructor(rootDir: string, repoRoot: string, platform: Platform = "web") {
    this.repoRoot = repoRoot;
    this.platform = platform;
    const tsconfig = findUp(rootDir, "tsconfig.json", repoRoot);
    this.aliases = tsconfig ? tsconfigAliases(tsconfig) : [];
    this.packages = workspacePackages(repoRoot);
  }

  private resolveSpec(spec: string, fromFile: string): string | undefined {
    if (spec.startsWith(".") || spec.startsWith("/")) {
      return tryFile(resolve(dirname(fromFile), spec), this.platform) ?? this.sassPartial(resolve(dirname(fromFile), spec), fromFile);
    }
    if (STYLE.test(fromFile)) {
      // Stylesheets name sibling files bare: @import "theme.css", @use "tokens".
      const local = resolve(dirname(fromFile), spec);
      const r = tryFile(local, this.platform) ?? this.sassPartial(local, fromFile);
      if (r) return r;
    }
    for (const a of this.aliases) {
      if (a.wildcard ? spec.startsWith(a.prefix) : spec === a.prefix) {
        const rest = a.wildcard ? spec.slice(a.prefix.length) : "";
        for (const t of a.targets) { const r = tryFile(join(t, rest), this.platform); if (r) return r; }
      }
    }
    const parts = spec.split("/");
    const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
    const dir = this.packages.get(name);
    if (dir) return pkgEntry(dir, parts.slice(spec.startsWith("@") ? 2 : 1).join("/"), this.platform);
    return undefined;
  }

  private sassPartial(path: string, fromFile: string): string | undefined {
    if (!/\.(scss|sass)$/.test(fromFile)) return undefined;
    return tryFile(join(dirname(path), "_" + path.split("/").at(-1)), this.platform);
  }

  imports(file: string): string[] {
    const hit = this.cache.get(file);
    if (hit) return hit;
    const found: string[] = [];
    if (PARSEABLE.test(file) || STYLE.test(file)) {
      let text = "";
      try { text = stripComments(readFileSync(file, "utf8")); } catch {}
      for (const m of text.matchAll(IMPORT_RE)) {
        const spec = m[1] ?? m[2] ?? m[3] ?? m[4];
        const r = spec && this.resolveSpec(spec, file);
        if (r && !r.includes("/node_modules/")) found.push(r);
      }
    }
    this.cache.set(file, found);
    return found;
  }

  closure(entries: string[]): Set<string> {
    const seen = new Set<string>();
    const stack = [...entries];
    while (stack.length) {
      const f = stack.pop()!;
      if (seen.has(f) || !existsSync(f)) continue;
      seen.add(f);
      stack.push(...this.imports(f));
    }
    return seen;
  }

  // Repo-relative file -> templates that import it.
  importers(routes: Route[]): Map<string, Set<string>> {
    const map = new Map<string, Set<string>>();
    for (const r of routes) {
      for (const abs of this.closure(r.files)) {
        const rel = relative(this.repoRoot, abs);
        if (!map.has(rel)) map.set(rel, new Set());
        map.get(rel)!.add(r.template);
      }
    }
    return map;
  }
}
