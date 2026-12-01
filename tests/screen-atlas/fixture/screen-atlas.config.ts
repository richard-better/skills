export default {
  baseUrl: `http://127.0.0.1:${process.env.FIXTURE_PORT}`,
  out: "screen-atlas",
  routes: {
    kind: "list",
    list: [
      { template: "/", files: ["src/pages/Home.tsx"] },
      { template: "/projects", files: ["src/pages/Projects.tsx"] },
      { template: "/projects/[id]", files: ["src/pages/Project.tsx"] },
      { template: "/settings", files: ["src/pages/Settings.tsx"] },
      { template: "/old", files: ["src/pages/Settings.tsx"] },
      { template: "/orphan/[id]", files: ["src/pages/Settings.tsx"] },
      { template: "/secret/[id]", files: ["src/pages/Settings.tsx"] },
      { template: "/docs/[id]", files: ["src/pages/Settings.tsx"] },
    ],
  },
  viewport: { width: 800, height: 500 },
  settleMs: 50,
  sharedRatio: 0.5,
  globals: ["src/theme.css"],
  volatile: ["/"],
  states: { "/projects": [{ name: "Empty", path: "/projects?view=empty" }] },
  login: async ({ page, baseUrl }: { page: any; baseUrl: string }) => {
    await page.goto(`${baseUrl}/login`);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(`${baseUrl}/`);
  },
};
