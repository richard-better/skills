// Follows imports from each route's entry files: relative paths, tsconfig aliases and workspace packages.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import type { Route } from "./routes.ts";

const EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts", ".mdx", ".css", ".scss", ".sass", ".less", ".json"];
const PLATFORM_EXTS = [".ios", ".android", ".native", ".web"];
const PARSEABLE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|mdx)$/;
const IMPORT_RE =
  /(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,$]+\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|require\(\s*["']([^"']+)["']\s*\)|@import\s+(?:url\()?["']([^"']+)["']/g;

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
      if (!statSync(full).isDirectory()) continue;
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

function tryFile(base: string): string | undefined {
  const candidates = [base];
  for (const ext of EXTS) {
    candidates.push(base + ext);
    for (const pe of PLATFORM_EXTS) candidates.push(base + pe + ext);
  }
  // TypeScript ESM imports name the emitted .js file.
  const jsMatch = base.match(/^(.*)\.(m|c)?js$/);
  if (jsMatch) for (const ext of [".ts", ".tsx", ".mts", ".cts"]) candidates.push(jsMatch[1] + ext);
  for (const c of candidates) if (existsSync(c) && statSync(c).isFile()) return c;
  if (existsSync(base) && statSync(base).isDirectory()) {
    for (const ext of EXTS) {
      const idx = join(base, "index" + ext);
      if (existsSync(idx)) return idx;
    }
  }
  return undefined;
}

function pkgEntry(dir: string, sub: string): string | undefined {
  if (sub) return tryFile(join(dir, sub)) ?? tryFile(join(dir, "src", sub));
  const json = readJson(join(dir, "package.json")) ?? {};
  const exp = typeof json.exports === "string" ? json.exports : json.exports?.["."];
  const fields = [json.source, typeof exp === "string" ? exp : exp?.import ?? exp?.default ?? exp?.types, json.module, json.main, json.types];
  for (const f of fields) if (typeof f === "string") { const r = tryFile(join(dir, f)); if (r) return r; }
  return tryFile(join(dir, "src", "index")) ?? tryFile(join(dir, "index"));
}

export class ImportGraph {
  readonly repoRoot: string;
  private aliases: Alias[];
  private packages: Map<string, string>;
  private cache = new Map<string, string[]>();

  constructor(rootDir: string, repoRoot: string) {
    this.repoRoot = repoRoot;
    const tsconfig = findUp(rootDir, "tsconfig.json", repoRoot);
    this.aliases = tsconfig ? tsconfigAliases(tsconfig) : [];
    this.packages = workspacePackages(repoRoot);
  }

  private resolveSpec(spec: string, fromFile: string): string | undefined {
    if (spec.startsWith(".") || spec.startsWith("/")) {
      return tryFile(resolve(dirname(fromFile), spec));
    }
    for (const a of this.aliases) {
      if (a.wildcard ? spec.startsWith(a.prefix) : spec === a.prefix) {
        const rest = a.wildcard ? spec.slice(a.prefix.length) : "";
        for (const t of a.targets) { const r = tryFile(join(t, rest)); if (r) return r; }
      }
    }
    const parts = spec.split("/");
    const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
    const dir = this.packages.get(name);
    if (dir) return pkgEntry(dir, parts.slice(spec.startsWith("@") ? 2 : 1).join("/"));
    return undefined;
  }

  imports(file: string): string[] {
    const hit = this.cache.get(file);
    if (hit) return hit;
    const found: string[] = [];
    if (PARSEABLE.test(file) || /\.(css|scss|sass|less)$/.test(file)) {
      let text = "";
      try { text = readFileSync(file, "utf8"); } catch {}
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
