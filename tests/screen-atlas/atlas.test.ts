// screen-atlas: route discovery, the import graph, and a full crawl of a fixture app in a real browser.
//
// Run: cd tests/screen-atlas && bun install && bun test
// Uses Google Chrome when it is installed (or $ATLAS_CHROMIUM); otherwise Playwright's own Chromium.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadConfig } from "../../skills/screen-atlas/scripts/lib/config.ts";
import { ImportGraph } from "../../skills/screen-atlas/scripts/lib/graph.ts";
import { summary } from "../../skills/screen-atlas/scripts/lib/report.ts";
import { discoverRoutes, makeMatcher, normalizePath, slug } from "../../skills/screen-atlas/scripts/lib/routes.ts";

const HERE = import.meta.dir;
const ATLAS = join(HERE, "../../skills/screen-atlas/scripts/atlas.ts");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function touch(root: string, files: string[]): void {
  for (const f of files) {
    mkdirSync(join(root, f, ".."), { recursive: true });
    writeFileSync(join(root, f), "export default function P() { return null }\n");
  }
}

async function routesFor(kind: string, dir: string): Promise<string[]> {
  const cfg = join(dir, "screen-atlas.config.ts");
  writeFileSync(cfg, `export default { routes: { kind: "${kind}", dir: "${kind === "next-pages" ? "pages" : "app"}" } };\n`);
  return discoverRoutes(await loadConfig(cfg)).map((r) => r.template);
}

describe("route discovery", () => {
  test("next-app drops groups, slots, private folders and intercepted routes", async () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-next-app-"));
    touch(d, ["app/page.tsx", "app/layout.tsx", "app/(marketing)/pricing/page.tsx", "app/projects/[id]/page.tsx", "app/projects/[id]/@modal/(.)share/page.tsx",
      "app/docs/[[...slug]]/page.mdx", "app/_lib/page.tsx", "app/api/route.ts", "app/settings/layout.tsx", "app/settings/@tabs/page.tsx"]);
    expect((await routesFor("next-app", d)).sort()).toEqual(["/", "/docs/[[...slug]]", "/pricing", "/projects/[id]", "/settings"]);
  });

  test("next-app entry files include every wrapping layout", async () => {
    const d = realpathSync(mkdtempSync(join(tmpdir(), "atlas-next-layout-")));
    touch(d, ["app/layout.tsx", "app/settings/layout.tsx", "app/settings/team/page.tsx"]);
    writeFileSync(join(d, "c.ts"), `export default { routes: { kind: "next-app", dir: "app" } };\n`);
    const [r] = discoverRoutes(await loadConfig(join(d, "c.ts")));
    expect(r.files.map((f) => f.slice(d.length + 1)).sort()).toEqual(["app/layout.tsx", "app/settings/layout.tsx", "app/settings/team/page.tsx"]);
  });

  test("next-pages skips _app, _document and api", async () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-next-pages-"));
    touch(d, ["pages/_app.tsx", "pages/_document.tsx", "pages/index.tsx", "pages/api/hello.ts", "pages/blog/[slug].tsx", "pages/blog/index.tsx"]);
    expect((await routesFor("next-pages", d)).sort()).toEqual(["/", "/blog", "/blog/[slug]"]);
  });

  test("expo-router merges platform files and skips layouts and +files", async () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-expo-"));
    touch(d, ["app/_layout.tsx", "app/+not-found.tsx", "app/(tabs)/_layout.tsx", "app/(tabs)/index.tsx", "app/(tabs)/journal.tsx", "app/(tabs)/journal.web.tsx",
      "app/note/[id].tsx", "app/api/hello+api.ts", "app/+html.tsx"]);
    const routes = await routesFor("expo-router", d);
    expect(routes.sort()).toEqual(["/", "/journal", "/note/[id]"]);
  });

  test("next-pages leaves out 404 and 500 pages", async () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-next-errors-"));
    touch(d, ["pages/index.tsx", "pages/404.tsx", "pages/500.tsx"]);
    expect(await routesFor("next-pages", d)).toEqual(["/"]);
  });

  test("expo-router keeps only the platform's own route files", async () => {
    const d = realpathSync(mkdtempSync(join(tmpdir(), "atlas-expo-platform-")));
    touch(d, ["app/_layout.tsx", "app/_layout.web.tsx", "app/journal.tsx", "app/journal.web.tsx", "app/web-only.web.tsx", "app/ios-only.ios.tsx"]);
    const files = async (platform: string) => {
      // One file per platform: a module imports once per path.
      writeFileSync(join(d, `c-${platform}.ts`), `export default { platform: "${platform}", routes: { kind: "expo-router", dir: "app" } };\n`);
      return discoverRoutes(await loadConfig(join(d, `c-${platform}.ts`))).map((r) => `${r.template}: ${r.files.map((f) => f.slice(d.length + 5)).sort().join(" ")}`);
    };
    expect(await files("web")).toEqual(["/journal: _layout.tsx _layout.web.tsx journal.tsx journal.web.tsx", "/web-only: _layout.tsx _layout.web.tsx web-only.web.tsx"]);
    expect(await files("ios")).toEqual(["/ios-only: _layout.tsx ios-only.ios.tsx", "/journal: _layout.tsx journal.tsx"]);
  });

  test("paths are read relative to a base path in baseUrl", () => {
    expect(normalizePath("http://h/app/projects/1", "http://h/app")).toBe("/projects/1");
    expect(normalizePath("http://h/app", "http://h/app")).toBe("/");
    expect(normalizePath("http://h/other", "http://h/app")).toBeUndefined();
  });

  test("the matcher prefers static segments over dynamic ones", () => {
    const m = makeMatcher(["/projects/[id]", "/projects/new", "/docs/[...slug]", "/[[...all]]"]);
    expect(m("/projects/new")).toBe("/projects/new");
    expect(m("/projects/42")).toBe("/projects/[id]");
    expect(m("/docs/a/b")).toBe("/docs/[...slug]");
    expect(m("/")).toBe("/[[...all]]");
    // Segments compare from the left: the static "shop" wins over a dynamic first segment.
    expect(makeMatcher(["/[id]/edit", "/shop/[...rest]"])("/shop/edit")).toBe("/shop/[...rest]");
    expect(makeMatcher(["/[[...all]]", "/"])("/")).toBe("/");
    expect(slug("/projects/[id]")).toBe("projects_id");
    expect(slug("/")).toBe("home");
  });
});

describe("import graph", () => {
  test("follows relative imports, tsconfig aliases with comments, .js-to-.ts and workspace packages", () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-graph-"));
    mkdirSync(join(d, "app/src/lib"), { recursive: true });
    mkdirSync(join(d, "packages/ui/src"), { recursive: true });
    writeFileSync(join(d, "app/tsconfig.json"), `{ // aliases\n "compilerOptions": { "paths": { "~/*": ["./src/*"] } }, }\n`);
    writeFileSync(join(d, "app/src/page.tsx"), `import { a } from "./lib/a.js";\nimport B from "~/lib/b";\nimport { Button } from "@acme/ui";\nimport "react";\n`);
    writeFileSync(join(d, "app/src/lib/a.ts"), `export * from "./c"`);
    writeFileSync(join(d, "app/src/lib/b.tsx"), "");
    writeFileSync(join(d, "app/src/lib/c.ts"), "");
    writeFileSync(join(d, "packages/ui/package.json"), `{ "name": "@acme/ui", "main": "src/index.ts" }`);
    writeFileSync(join(d, "packages/ui/src/index.ts"), `export const Button = 1;`);
    const g = new ImportGraph(join(d, "app"), d);
    const files = [...g.closure([join(d, "app/src/page.tsx")])].map((f) => f.slice(d.length + 1)).sort();
    expect(files).toEqual(["app/src/lib/a.ts", "app/src/lib/b.tsx", "app/src/lib/c.ts", "app/src/page.tsx", "packages/ui/src/index.ts"]);
  });
});

describe("import parsing", () => {
  test("reads imports around comments, baseUrl imports, Sass partials, bare CSS imports, and package source over build output", () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-parse-"));
    mkdirSync(join(d, "app/src/styles"), { recursive: true });
    mkdirSync(join(d, "packages/ui/src"), { recursive: true });
    mkdirSync(join(d, "packages/ui/dist"), { recursive: true });
    writeFileSync(join(d, "app/tsconfig.json"), `{ "compilerOptions": { "baseUrl": "src" } }`);
    writeFileSync(join(d, "app/src/page.tsx"), [
      `import {`, `  A, // the first one`, `  B,`, `} from "./a";`,
      `const L = import(/* webpackChunkName: "lazy" */ "./lazy");`,
      `import { u } from "utils/format";`, `import "./styles/main.scss";`, `import { Button } from "@acme/ui";`, `const url = "http://example.com"; import "./after-url";`,
    ].join("\n"));
    for (const f of ["a.ts", "lazy.ts", "utils/format.ts", "after-url.ts", "styles/_tokens.scss", "styles/plain.css"]) { mkdirSync(join(d, "app/src", f, ".."), { recursive: true }); writeFileSync(join(d, "app/src", f), ""); }
    writeFileSync(join(d, "app/src/styles/main.scss"), `@use "tokens";\n@import "plain.css";\n`);
    writeFileSync(join(d, "packages/ui/package.json"), JSON.stringify({ name: "@acme/ui", exports: { ".": { types: "./dist/index.d.ts", import: "./dist/index.js" } } }));
    writeFileSync(join(d, "packages/ui/src/index.ts"), "");
    writeFileSync(join(d, "packages/ui/dist/index.js"), "");
    symlinkSync("/nonexistent-atlas-target", join(d, "dangling"));
    const files = [...new ImportGraph(join(d, "app"), d).closure([join(d, "app/src/page.tsx")])].map((f) => f.slice(d.length + 1)).sort();
    expect(files).toEqual(["app/src/a.ts", "app/src/after-url.ts", "app/src/lazy.ts", "app/src/page.tsx", "app/src/styles/_tokens.scss", "app/src/styles/main.scss", "app/src/styles/plain.css", "app/src/utils/format.ts", "packages/ui/src/index.ts"]);
  });
});

describe("package exports and platforms", () => {
  test("a workspace subpath export resolves to the file it maps to", () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-exports-"));
    mkdirSync(join(d, "app"), { recursive: true });
    mkdirSync(join(d, "packages/ui/src/components"), { recursive: true });
    writeFileSync(join(d, "app/page.tsx"), `import Button from "@acme/ui/button";\nimport { Card } from "@acme/ui/cards/card";\n`);
    writeFileSync(join(d, "packages/ui/package.json"), JSON.stringify({ name: "@acme/ui", exports: { "./button": { types: "./dist/button.d.ts", import: "./src/components/Button.tsx" }, "./cards/*": "./src/components/*.tsx" } }));
    writeFileSync(join(d, "packages/ui/src/components/Button.tsx"), "");
    writeFileSync(join(d, "packages/ui/src/components/card.tsx"), "");
    const files = [...new ImportGraph(join(d, "app"), d).closure([join(d, "app/page.tsx")])].map((f) => f.slice(d.length + 1)).sort();
    expect(files).toEqual(["app/page.tsx", "packages/ui/src/components/Button.tsx", "packages/ui/src/components/card.tsx"]);
  });

  test("each platform follows its own file variant", () => {
    const d = mkdtempSync(join(tmpdir(), "atlas-platform-"));
    writeFileSync(join(d, "page.tsx"), `import { B } from "./Button";\nimport { I } from "./Icon";\n`);
    for (const f of ["Button.tsx", "Button.web.tsx", "Icon.ios.tsx", "Icon.web.tsx", "Icon.native.tsx"]) writeFileSync(join(d, f), "");
    const closure = (platform: "web" | "ios" | "android") => [...new ImportGraph(d, d, platform).closure([join(d, "page.tsx")])].map((f) => f.slice(d.length + 1)).sort();
    expect(closure("web")).toEqual(["Button.web.tsx", "Icon.web.tsx", "page.tsx"]);
    expect(closure("ios")).toEqual(["Button.tsx", "Icon.ios.tsx", "page.tsx"]);
    expect(closure("android")).toEqual(["Button.tsx", "Icon.native.tsx", "page.tsx"]);
  });
});

describe("change detection from git", () => {
  const sh = (cwd: string, ...args: string[]) => execFileSync(args[0], args.slice(1), { cwd, encoding: "utf8" });
  const repo = () => {
    const d = realpathSync(mkdtempSync(join(tmpdir(), "atlas-git-")));
    touch(d, ["app/layout.tsx", "app/page.tsx", "app/settings/layout.tsx", "app/settings/page.tsx", "app/settings/team/page.tsx", "components/Button.tsx", "components/Button.web.tsx"]);
    writeFileSync(join(d, "app/settings/page.tsx"), `import { Button } from "../../components/Button";\n`);
    writeFileSync(join(d, "screen-atlas.config.ts"), `export default { routes: { kind: "next-app", dir: "app" }, sharedRatio: 0.7 };\n`);
    sh(d, "git", "init", "-q");
    sh(d, "git", "add", "-A");
    sh(d, "git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "init");
    const run = (commit: string) => {
      mkdirSync(join(d, "screen-atlas/runs"), { recursive: true });
      const pages = ["/", "/settings", "/settings/team"].map((t) => ({ path: t, template: t, section: "x", title: "", capturedRun: "r", change: "new", diff: [], prs: [], linksOut: [], linksIn: [], consoleErrors: [], shots: [] }));
      writeFileSync(join(d, "screen-atlas/runs/2026-01-01_0000.json"), JSON.stringify({ id: "2026-01-01_0000", createdAt: new Date().toISOString(), mode: "full", commit, pages }));
    };
    return { d, run };
  };

  test("a deleted layout or platform variant still marks the screens it served", () => {
    const { d, run } = repo();
    run(sh(d, "git", "rev-parse", "HEAD").trim());
    sh(d, "git", "rm", "-q", "app/settings/layout.tsx", "components/Button.web.tsx");
    sh(d, "git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "chore: drop the settings layout (#5)");
    const out = execFileSync("bun", [ATLAS, "changes"], { cwd: d, encoding: "utf8" });
    expect(out).toMatch(/\/settings\s+app\/settings\/layout\.tsx, components\/Button\.web\.tsx\s+\(#5\)/);
    expect(out).toMatch(/\/settings\/team\s+app\/settings\/layout\.tsx\s+\(#5\)/);
    expect(out).not.toContain("no route imports");
  });

  test("a last run on a commit this clone lacks starts over with a full run", () => {
    const { d, run } = repo();
    run("0123456789abcdef0123456789abcdef01234567");
    const out = execFileSync("bun", [ATLAS, "changes"], { cwd: d, encoding: "utf8" });
    expect(out).toContain("Everything re-shoots: the last run's commit 0123456789ab is not in this clone.");
  });
});

describe("summary", () => {
  test("stays under GitHub's PR body cap however long the lists are", () => {
    const gone = Array.from({ length: 3000 }, (_, i) => ({ template: `/removed/route-number-${i}/[id]`, path: `/removed/route-number-${i}/1` }));
    const run: any = {
      id: "r", mode: "changes", reason: "x".repeat(5000), commit: "c", pages: [], gone, notReached: gone.map((g) => g.template), brokenLinks: [], redirects: [],
      counts: { screens: 0, new: 0, changed: 0, same: 0, carried: 0, gone: 3000, notReached: 3000, newShots: 0 },
    };
    const text = summary(run, "https://example.com/blob/b/screen-atlas/shots/");
    expect(text.length).toBeLessThanOrEqual(60000);
    expect(text).toContain("https://example.com/blob/b/screen-atlas/CATALOGUE.md");
  });
});

describe("crawl a fixture app", () => {
  let app: string;
  let server: ChildProcess;
  let requests = "";
  const port = 4800 + Math.floor(Math.random() * 500);
  const env = { ...process.env, FIXTURE_PORT: String(port), ...(existsSync(CHROME) && !process.env.ATLAS_CHROMIUM ? { ATLAS_CHROMIUM: CHROME } : {}) };
  const atlas = (...args: string[]) => execFileSync("bun", [ATLAS, ...args], { cwd: app, env, encoding: "utf8" });
  const git = (...args: string[]) => execFileSync("git", args, { cwd: app, encoding: "utf8" });
  const runs = () => readdirSync(join(app, "screen-atlas/runs")).sort();
  const lastRun = () => JSON.parse(readFileSync(join(app, "screen-atlas/runs", runs().at(-1)!), "utf8"));
  const page = (run: any, template: string) => run.pages.find((p: any) => p.template === template);

  beforeAll(async () => {
    app = join(mkdtempSync(join(tmpdir(), "atlas-e2e-")), "app");
    cpSync(join(HERE, "fixture"), app, { recursive: true });
    symlinkSync(join(HERE, "node_modules"), join(app, "node_modules"));
    writeFileSync(join(app, ".gitignore"), "node_modules\n");
    git("init", "-q");
    git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "--allow-empty", "-qm", "root");
    git("add", "-A");
    git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "init");
    server = spawn("bun", [join(HERE, "server.ts"), app, String(port)]);
    server.stdout!.on("data", (b) => (requests += b));
    for (let i = 0; i < 50 && !requests.includes("listening"); i++) await Bun.sleep(100);
  });
  afterAll(() => {
    server?.kill();
    if (app) rmSync(join(app, ".."), { recursive: true, force: true });
  });
  const commit = (msg: string) => { git("add", "-A"); git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", msg); };

  test("a first run shoots every screen, its tabs and popups, and skips data-changing controls", () => {
    const out = atlas("capture");
    expect(out).toContain("not reached: /old, /orphan/[id]");
    const run = lastRun();
    expect(run.mode).toBe("full");
    expect(run.pages.map((p: any) => p.template).sort()).toEqual(["/", "/docs/[id]", "/projects", "/projects/[id]", "/secret/[id]", "/settings"]);
    expect(run.pages.every((p: any) => p.change === "new")).toBe(true);
    // The first record of /projects/[id] redirects; the crawler moves on to one that renders.
    expect(page(run, "/projects/[id]").path).toBe("/projects/p1");
    // /secret/1 is linked only from inside the More menu.
    expect(page(run, "/secret/[id]").path).toBe("/secret/1");
    expect(page(run, "/settings").linksOut).toContain("/secret/[id]");
    expect(page(run, "/docs/[id]")).toMatchObject({ status: 404, shots: [] });
    expect(page(run, "/projects").shots.map((s: any) => `${s.kind}:${s.name}`)).toEqual(["page:page", "tab:Archived", "popup:Filter", "state:Empty"]);
    expect(page(run, "/projects/[id]").shots.map((s: any) => `${s.kind}:${s.name}`)).toEqual(["page:page", "popup:Share"]);
    expect(page(run, "/projects").linksOut).toContain("/projects/[id]");
    expect(page(run, "/projects/[id]").linksIn).toContain("/projects");
    expect(run.redirects).toEqual([{ template: "/old", path: "/old", to: "/settings" }]);
    expect(run.brokenLinks).toEqual([{ from: "/settings", to: "/docs/missing", status: 404 }]);
    expect(requests).not.toContain("GET /deleted");
    expect(requests).not.toContain("POST /submit"); // a submit button tied to its form with form="f"
    expect(requests).not.toContain("POST /toggle"); // an aria-pressed toggle
    for (const f of ["runs.json", "history.json", "CATALOGUE.md", "atlas.html"]) expect(existsSync(join(app, "screen-atlas", f))).toBe(true);
    expect(readFileSync(join(app, "screen-atlas/atlas.html"), "utf8")).toContain('"t":"/projects/[id]"');
    commit("chore: atlas");
  }, 120000);

  test("a run with no commits carries every screen and writes no shots", () => {
    const before = readdirSync(join(app, "screen-atlas/shots")).length;
    atlas("capture");
    const run = lastRun();
    expect(run.mode).toBe("changes");
    expect(run.counts).toMatchObject({ screens: 6, carried: 5, same: 1, changed: 0, newShots: 0 });
    expect(readdirSync(join(app, "screen-atlas/shots")).length).toBe(before);
    // /secret/1 is linked only from the More menu, which a link check does not open.
    expect(page(run, "/settings").linksOut).toContain("/secret/[id]");
    expect(page(run, "/secret/[id]").linksIn).toContain("/settings");
    commit("chore: atlas");
  }, 120000);

  test("a page's own change re-shoots only that screen and credits the PR", () => {
    writeFileSync(join(app, "src/pages/Project.tsx"), readFileSync(join(app, "src/pages/Project.tsx"), "utf8").replace("Project detail", "Project overview"));
    commit("feat: rename the project page (#7)");
    expect(atlas("changes")).toMatch(/\/projects\/\[id\]\s+src\/pages\/Project\.tsx\s+\(#7\)/);
    atlas("capture", "--summary", join(app, "..", "summary.md"));
    const run = lastRun();
    expect(page(run, "/projects/[id]")).toMatchObject({ change: "changed", prs: [{ pr: 7 }] });
    expect(page(run, "/projects/[id]").diff[0]).toMatch(/^page \d/);
    expect(page(run, "/projects").change).toBe("carried");
    expect(readFileSync(join(app, "..", "summary.md"), "utf8")).toContain("(#7)");
    commit("chore: atlas");
  }, 120000);

  test("a shared change samples one screen per section and escalates when they differ", () => {
    writeFileSync(join(app, "src/components/Shell.tsx"), readFileSync(join(app, "src/components/Shell.tsx"), "utf8").replace('"Acme"', '"Acme Cloud"'));
    commit("feat: rebrand (#8)");
    atlas("capture");
    const run = lastRun();
    expect(run.shared[0]).toMatchObject({ file: "src/components/Shell.tsx", escalated: true });
    expect(run.counts).toMatchObject({ changed: 5, carried: 0 });
    expect(page(run, "/projects/[id]").prs).toEqual([expect.objectContaining({ pr: 8 })]);
    const history = JSON.parse(readFileSync(join(app, "screen-atlas/history.json"), "utf8"));
    expect(history["/projects/[id]"].events.map((e: any) => e.change)).toEqual(["new", "changed", "changed"]);
    commit("chore: atlas");
  }, 120000);

  test("--only re-shoots just those templates and still link-checks the rest", () => {
    atlas("capture", "--only", "/settings");
    const run = lastRun();
    expect(run.mode).toBe("only");
    // Settings shows a request counter in a [data-atlas-mask] element, so it is the same only because the mask holds.
    expect(page(run, "/settings").change).toBe("same");
    expect(page(run, "/projects").change).toBe("carried");
  }, 120000);

  test("a change an --only run skipped is re-shot by the next run", () => {
    commit("chore: atlas");
    writeFileSync(join(app, "src/pages/Projects.tsx"), readFileSync(join(app, "src/pages/Projects.tsx"), "utf8").replace('"Projects"', '"All projects"'));
    commit("feat: retitle projects (#9)");
    atlas("capture", "--only", "/settings");
    expect(lastRun().pending).toEqual([{ template: "/projects", prs: [expect.objectContaining({ pr: 9 })] }]);
    expect(page(lastRun(), "/projects").change).toBe("carried");
    commit("chore: atlas");
    atlas("capture");
    expect(page(lastRun(), "/projects")).toMatchObject({ change: "changed", prs: [{ pr: 9 }] });
    expect(lastRun().pending).toEqual([]);
  }, 180000);

  test("a globals change an --only run skipped leaves every screen pending", () => {
    writeFileSync(join(app, "src/theme.css"), 'body { --accent: "#a33"; }\n');
    commit("feat: new accent (#10)");
    atlas("capture", "--only", "/settings");
    const skipped = lastRun();
    expect(skipped.pending.map((p: any) => p.template)).toEqual(["/", "/projects", "/projects/[id]", "/secret/[id]"]);
    expect(page(skipped, "/settings").prs).toEqual([expect.objectContaining({ pr: 10 })]);
    commit("chore: atlas");
    atlas("capture");
    const run = lastRun();
    // Everything the --only run skipped is re-shot; /settings, which it did shoot, carries.
    expect(run.counts).toMatchObject({ changed: 4 });
    expect(page(run, "/settings").change).toBe("carried");
    expect(page(run, "/projects").prs).toEqual([expect.objectContaining({ pr: 10 })]);
  }, 180000);

  test("a volatile screen whose picture changed on its own counts as the same", () => {
    commit("chore: atlas");
    const before = page(lastRun(), "/").shots[0].file;
    atlas("capture", "--only", "/");
    const home = page(lastRun(), "/");
    expect(home).toMatchObject({ change: "same", diff: [], capturedRun: lastRun().id });
    expect(home.shots[0].file).not.toBe(before);
  }, 120000);

  test("contact sheets tile a run's screens", () => {
    const out = atlas("sheets", "--all", "--states", "--out", join(app, "..", "sheets"));
    // Ten pictures at nine per sheet.
    expect(out.trim().split("\n").length).toBe(2);
    expect(existsSync(join(app, "..", "sheets", "sheet-00.jpg"))).toBe(true);
  }, 60000);

  test("index sweeps shots that no run references", () => {
    const shots = join(app, "screen-atlas/shots");
    writeFileSync(join(shots, "stray.0000000000.webp"), "x");
    atlas("index");
    expect(existsSync(join(shots, "stray.0000000000.webp"))).toBe(false);
  }, 60000);

  test("import turns simulator screenshots into a run with the same pool and history", () => {
    const dir = join(app, "..", "native");
    mkdirSync(dir, { recursive: true });
    execFileSync("magick", ["-size", "390x844", "xc:#eee", join(dir, "journal.png")]);
    execFileSync("magick", ["-size", "390x844", "xc:#ddd", join(dir, "journal-sheet.png")]);
    writeFileSync(join(dir, "manifest.json"), JSON.stringify({
      platform: "ios",
      screens: [{ path: "/projects/p9", title: "Native project", linksOut: ["/projects"], shots: [{ file: "journal.png" }, { kind: "popup", name: "Share sheet", file: "journal-sheet.png" }, { kind: "state", name: "Loading", file: "journal-sheet.png" }] }],
    }));
    atlas("import", join(dir, "manifest.json"));
    const run = lastRun();
    expect(run.platform).toBe("ios");
    expect(page(run, "/projects/[id]")).toMatchObject({ path: "/projects/p9", change: "changed" });
    expect(page(run, "/projects/[id]").shots.map((s: any) => s.name)).toEqual(["page", "Share sheet", "Loading"]);
    expect(page(run, "/projects").change).toBe("carried");
  }, 60000);
});
