# Set up an atlas

1. **Config.** Copy [example.config.ts](example.config.ts) to `screen-atlas.config.ts` in a package that depends on playwright. Point `ATLAS_CHROMIUM` at a Chrome already installed rather than letting Playwright download its own.
2. **Routes.** Set `routes`: `next-app`, `next-pages`, `expo-router`, or a `list` of templates with their entry files. Run `atlas.ts routes` and check the templates and sections.
3. **Sign-in.** Write the `login` hook: sign in as the demo account, pick the workspace, pin a light theme.
4. **What not to touch.** Add the app's data-changing and preference-changing control names to `skipControls`, and paths to `skipPaths`.
5. **What every screen depends on.** Add global CSS, the theme and the design tokens to `globals`, so a change to them re-shoots everything.
6. **Sample data.** Start the app against a seeded, disposable database. Records the atlas depends on get fixed ids set by the seed script itself (see [unreached.md](unreached.md)). The demo account's data stays fixed between runs, so unchanged code gives unchanged pictures.
7. **First run.** `atlas.ts capture --full`, then [check.md](check.md).

A native app: [native.md](native.md) instead of steps 3 to 7.
