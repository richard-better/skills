// screen-atlas.config.ts: copy this into a package that depends on playwright, then edit.
// Paths are relative to this file. Run atlas.ts from this directory, or pass --config.
export default {
  // The running app: local or a throwaway stack with seed data, never production.
  baseUrl: "http://localhost:3000",

  // Where the atlas lives. Commit this directory.
  out: "screen-atlas",

  // The app's root, for route discovery and import following (tsconfig.json is looked up from here).
  root: ".",

  // How to find route templates:
  //   { kind: "next-app", dir: "app" }        Next.js App Router (src/app if you use src/)
  //   { kind: "next-pages", dir: "pages" }    Next.js Pages Router
  //   { kind: "expo-router", dir: "app" }     Expo Router (for change detection; capture native with `import`)
  //   { kind: "list", list: [{ template: "/projects/[id]", files: ["src/routes/project.tsx"] }] }
  routes: { kind: "next-app", dir: "app" },

  // Which file variants the bundler picks (Button.web.tsx, Button.ios.tsx): "web", "ios" or "android".
  platform: "web",

  // Group templates into sections on the map. Default: the first static segment.
  // section: (template: string) => template.split("/")[2] ?? "home",

  // Where the crawl starts, and stable paths nothing links to (fixtures with fixed ids).
  start: ["/"],
  seeds: [
    // "/projects/00000060-0000-4000-8000-000000000001",
  ],

  // Paths never to visit, on top of /logout, /sign-out and /api/.
  skipPaths: [/\/billing\/portal/],

  // Control names never to click, on top of the built-in list (delete, save, send, approve, run, theme...).
  skipControls: ["Switch workspace", "Notify"],

  // Files that change every screen: a change re-shoots everything.
  globals: ["app/globals.css", "tailwind.config.ts"],

  // Content that changes on its own (a random tip, a live count, a greeting by time of day).
  // Paint it over: CSS selectors masked in every screenshot, on top of [data-atlas-mask].
  mask: [".live-count"],
  // Or, when it fills the screen, name the template: its pictures count as changed only when commits reached its code.
  volatile: ["/today"],

  // Other states of a screen that a link reaches, photographed with it: sample data, a loading or empty view.
  states: {
    // "/projects": [{ name: "Empty", path: "/projects?showcase=empty" }],
  },

  viewport: { width: 1440, height: 900 },
  clock: "2026-01-15T10:00:00Z", // Date is pinned so "3 minutes ago" and time-of-day icons hold still
  timezone: "UTC",

  // Change detection. See SKILL.md, "How it decides what to re-shoot".
  diffPixels: 40, // a re-shot within this many differing pixels keeps the stored file
  sharedRatio: 0.25, // a file imported by more than this share of templates is shared code
  escalateRatio: 0.5, // re-shoot all importers when this share of a shared file's samples changed
  fullRefreshDays: 30,

  // Sign in, pick the workspace, pin a light theme. Runs once, before the crawl.
  async login({ page, baseUrl }: { page: any; baseUrl: string }) {
    await page.goto(`${baseUrl}/login`);
    await page.getByLabel("Email").fill("demo@example.com");
    await page.getByLabel("Password").fill("demo-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(`${baseUrl}/`);
    await page.evaluate(() => localStorage.setItem("theme", "light"));
  },

  // Optional: runs after every navigation, e.g. to dismiss a cookie banner.
  // async prepare({ page }) { await page.getByRole("button", { name: "Accept" }).click({ timeout: 500 }).catch(() => {}); },
};
