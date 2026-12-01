// Loads screen-atlas.config.ts and fills in defaults.
import { existsSync, realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export type RouteSource =
  | { kind: "next-app"; dir: string }
  | { kind: "next-pages"; dir: string }
  | { kind: "expo-router"; dir: string }
  | { kind: "list"; list: { template: string; files: string[] }[] };

export interface LoginContext {
  // Playwright Page and BrowserContext, typed loosely so the config needs no import.
  page: any;
  context: any;
  baseUrl: string;
}

export interface UserConfig {
  baseUrl?: string;
  out?: string;
  root?: string;
  routes: RouteSource;
  platform?: "web" | "ios" | "android";
  section?: (template: string) => string;
  start?: string[];
  seeds?: string[];
  skipPaths?: (string | RegExp)[];
  skipControls?: (string | RegExp)[];
  globals?: string[];
  mask?: string[];
  volatile?: string[];
  states?: Record<string, { name: string; path: string }[]>;
  viewport?: { width: number; height: number };
  clock?: string;
  timezone?: string;
  locale?: string;
  settleMs?: number;
  navTimeoutMs?: number;
  maxPageHeight?: number;
  popupsPerPage?: number;
  tabsPerPage?: number;
  diffPixels?: number;
  fuzz?: string;
  sharedRatio?: number;
  escalateRatio?: number;
  fullRefreshDays?: number;
  chromium?: string;
  login?: (ctx: LoginContext) => Promise<void>;
  prepare?: (ctx: LoginContext) => Promise<void>;
}

export interface Config extends Required<Omit<UserConfig, "login" | "prepare" | "section" | "chromium">> {
  configPath: string;
  configDir: string;
  outDir: string;
  rootDir: string;
  chromium?: string;
  section: (template: string) => string;
  login?: UserConfig["login"];
  prepare?: UserConfig["prepare"];
}

// Control names that usually change data or preferences. Matched as whole words, case-insensitively.
export const DEFAULT_SKIP_WORDS = [
  "delete", "remove", "destroy", "discard", "save", "send", "submit", "post", "publish", "unpublish",
  "approve", "reject", "decline", "accept", "confirm", "run", "rerun", "execute", "retry", "start",
  "stop", "pause", "resume", "archive", "unarchive", "restore", "pay", "purchase", "buy", "checkout",
  "invite", "sign out", "log out", "logout", "deploy", "merge", "revoke", "reset", "disconnect",
  "connect", "leave", "duplicate", "import", "upload", "sync", "refresh", "generate", "regenerate",
  "enable", "disable", "subscribe", "unsubscribe", "cancel subscription", "clear",
  "update", "create", "apply", "add to", "rename", "move", "transfer", "assign", "unassign", "book",
  "star", "unstar", "like", "unlike", "follow", "unfollow", "pin", "unpin", "favorite", "favourite", "vote",
  "join", "mark", "theme", "dark mode", "light mode", "language",
];

// Elements painted over in every screenshot, for content that changes on its own (a random tip, a live count).
export const DEFAULT_MASK = ["[data-atlas-mask]"];

export const DEFAULT_SKIP_PATHS = [/\/(log-?out|sign-?out)\b/i, /\/api\//];

function defaultSection(template: string): string {
  const parts = template.split("/").filter(Boolean);
  const first = parts.find((p) => !p.startsWith("["));
  return first ?? "/";
}

export async function loadConfig(path?: string): Promise<Config> {
  const given = resolve(path ?? process.env.ATLAS_CONFIG ?? "screen-atlas.config.ts");
  if (!existsSync(given)) {
    throw new Error(
      `No config at ${given}. Copy references/example.config.ts there, or pass --config <file>.`,
    );
  }
  // git reports real paths; a config reached through a symlink (macOS /tmp) must compare in the same terms.
  const configPath = realpathSync(given);
  const mod = await import(pathToFileURL(configPath).href);
  const user: UserConfig = mod.default ?? mod;
  if (!user.routes) throw new Error(`${configPath} sets no routes.`);
  const configDir = dirname(configPath);
  return {
    baseUrl: (user.baseUrl ?? "http://localhost:3000").replace(/\/$/, ""),
    out: user.out ?? "screen-atlas",
    root: user.root ?? ".",
    routes: user.routes,
    platform: user.platform ?? "web",
    start: user.start ?? ["/"],
    seeds: user.seeds ?? [],
    skipPaths: [...DEFAULT_SKIP_PATHS, ...(user.skipPaths ?? [])],
    skipControls: [...DEFAULT_SKIP_WORDS, ...(user.skipControls ?? [])],
    globals: user.globals ?? [],
    mask: [...DEFAULT_MASK, ...(user.mask ?? [])],
    volatile: user.volatile ?? [],
    states: user.states ?? {},
    viewport: user.viewport ?? { width: 1440, height: 900 },
    clock: user.clock ?? "2026-01-15T10:00:00Z",
    timezone: user.timezone ?? "UTC",
    locale: user.locale ?? "en-US",
    settleMs: user.settleMs ?? 400,
    navTimeoutMs: user.navTimeoutMs ?? 20000,
    maxPageHeight: user.maxPageHeight ?? 6000,
    popupsPerPage: user.popupsPerPage ?? 12,
    tabsPerPage: user.tabsPerPage ?? 8,
    diffPixels: user.diffPixels ?? 40,
    fuzz: user.fuzz ?? "1%",
    sharedRatio: user.sharedRatio ?? 0.25,
    escalateRatio: user.escalateRatio ?? 0.5,
    fullRefreshDays: user.fullRefreshDays ?? 30,
    chromium: process.env.ATLAS_CHROMIUM ?? user.chromium,
    section: user.section ?? defaultSection,
    login: user.login,
    prepare: user.prepare,
    configPath,
    configDir,
    outDir: resolve(configDir, user.out ?? "screen-atlas"),
    rootDir: resolve(configDir, user.root ?? "."),
  };
}

export function matchesAny(value: string, patterns: (string | RegExp)[]): boolean {
  return patterns.some((p) => {
    if (p instanceof RegExp) return p.test(value);
    const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, "i").test(value);
  });
}
