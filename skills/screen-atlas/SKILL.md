---
name: screen-atlas
description: Build and maintain a screen atlas of an app - every page, tab, menu and dialog photographed as a signed-in user, mapped by which screens link where, committed to git, re-shot only where merged PRs changed code, and reviewed for confusing screens and inconsistent patterns. Use for "screen atlas", screenshotting every screen of an app, finding which screens a set of PRs changed, a weekly UI snapshot, or reviewing an app's screens.
---

# Screen atlas

[scripts/atlas.ts](scripts/atlas.ts) crawls a running web app as a signed-in user. It photographs each page and every tab, menu and dialog it can open, and records which pages link to which. Native apps are shot by hand and imported; see [references/native.md](references/native.md). Run it with Bun, or Node 22.18 or later. It also needs git, ImageMagick, and playwright in the package that holds the config.

Commit the output. Each run is one JSON file, and all runs share one pool of screenshots, so a screen that did not change costs nothing new.

Run it only against a local or throwaway stack with seed data, never production or a real customer's account. It clicks real controls. It skips controls whose names sound like they change data (delete, save, send, approve, run, update, create and similar), submit buttons, toggles, switches and checkboxes.

## Output (under the config's `out`)

- `runs/<YYYY-MM-DD_HHMM>.json`: one run. For each screen: path, route template, title, states (`page`, `tab`, `popup`), links in and out (as templates), console errors, `change` (`new`, `changed`, `same`, `carried`), `diff` (`page 2.3%`, `+Filter`, `−Share`) and `prs` (the commits that touched its code since the last run). Also `notReached`, `redirects`, `brokenLinks`, `gone`, how each shared file was sampled, and `pending`: screens commits touched that this run left as they were (an `--only` run, for one). The next run re-shoots those.
- `shots/<screen>.<hash>.webp`: the shared pool. A re-shot within `diffPixels` of the stored picture reuses the old file.
- `atlas.html`: the map. Sections as boxes, screens as thumbnails, link lines between them, a picker for every run, and a detail view with all of a screen's states. Open it from the `out` directory.
- `runs.json` (the index, newest first), `history.json` (every screen's timeline: first seen, each change with its PRs, gone, back) and `CATALOGUE.md` (the latest run as a readable list).
- `NOTES.md`: yours to write; see the last section.

## Commands

Run from the directory with `screen-atlas.config.ts`, or pass `--config <file>`.

- `atlas.ts routes` lists route templates, their sections and entry files. Run it first on a new app.
- `atlas.ts changes [--since <ref>]` lists the templates the commits since the last run touched, with their PRs. It reads git only.
- `atlas.ts capture` re-shoots what changed and link-checks everything else. Add `--full` to re-shoot everything, or `--only /a,/b/[id]` for just those templates. `--summary <file>` writes the run's changes as Markdown, already cut to fit a PR body. `--link-base <url>` prefixes its image links; pass `https://github.com/<owner>/<repo>/raw/<branch>/<out>/shots/` for the branch you will push, or the PR's images break. A `/blob/` URL serves a web page, not the image.
- `atlas.ts import <manifest>` turns screenshots taken elsewhere into a run. It takes `--summary` and `--link-base` too.
- `atlas.ts sheets` tiles the latest run's new and changed screens into labelled contact sheets. `--all` takes every screen, `--states` adds tabs and popups, `--run <id>` picks another run.
- `atlas.ts index` rebuilds `runs.json`, `history.json`, `CATALOGUE.md` and `atlas.html`, and sweeps unused shots.

## 1. Set up

1. Copy [references/example.config.ts](references/example.config.ts) to `screen-atlas.config.ts` in a package that depends on playwright. Point `ATLAS_CHROMIUM` at a Chrome you already have, rather than letting Playwright download its own.
2. Set `routes` (`next-app`, `next-pages`, `expo-router`, or a `list` of templates with their entry files). Write the `login` hook: sign in, pick the workspace, pin a light theme. Add your app's data-changing and preference-changing control names to `skipControls`, and files every screen depends on (global CSS, the theme) to `globals`.
3. Run `atlas.ts routes` and check the sections.
4. Start the app against a seeded, disposable database and run `atlas.ts capture --full`.

## 2. Capture

- Read `NOTES.md` in the `out` directory first, if it exists.
- Make the clone complete. If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow`. Detection diffs against the last run's commit.
- A refresh runs `capture --summary /tmp/atlas-summary.md --link-base https://github.com/<owner>/<repo>/raw/<branch>/<out>/shots/`. It goes full on its own on a first run, when a `globals` file changed, or when the last full run is older than `fullRefreshDays`. Pass `--full` after a reseed or a theme change.
- Every capture link-checks every screen, even with `--only`. Expect 10 to 30 minutes for a few hundred screens.
- Leave the database and backend alone during a capture: no reseeds, writes or restarts. A shot taken mid-reseed is stored as if it were real.
- Read the closing lines: the counts, `redirects`, `broken links`, `looks broken`, and `not reached`.

## 3. Reach unreached routes

For each template in `not reached`, find out why first.

1. **It redirects or renders nothing by design.** The closing lines list redirects. Leave it, and say so in the PR.
2. **A seeded record has a stable id, but nothing links to it.** Add its path to `seeds` in the config.
3. **No record fits.** Add a demo fixture with a fixed id (for example `00000060-0000-4000-8000-000000000001`), inserted with `ON CONFLICT DO NOTHING` so reruns leave it alone. Then add its path to `seeds`. Fill every field the page reads, not only the NOT NULL columns. JSON columns have no schema to catch a missing key: grep the page for the properties it reads.

Seed only fixed ids that the seed script itself sets. The crawler fills each template's slots from live links first, keeps the last run's record when it is still linked, and falls back to the last run's ids only when the crawl runs dry. An id copied from one seed's random output turns into a "not found" page after the next reseed.

## 4. Check the run

Look at every new and changed screen before opening a PR. Run `atlas.ts sheets --states` and view every sheet it prints. Look for sign-in pages, a dark theme, dev overlays, empty tables, error states, and popups that caught the wrong thing.

`looks broken` in the closing lines, and the summary's Errors list, name this run's screens whose status, title or console reads like a failure. Open each one.

**A bad shot.** Fix the cause first. Then find which runs store it (`grep -l '<file>.webp' runs/*.json`) before deleting anything, because runs share files. Delete that run's JSON, run `atlas.ts index`, and re-capture with `--only`.

## 5. Open the refresh PR

Commit only the `out` directory, on its own branch, titled `Screen atlas: <date>`. The body is the repository's PR template followed by the summary. The summary keeps itself under GitHub's 65,536-character cap: it drops image links from changed screens first, then cuts the lists and links `CATALOGUE.md`. Add the not-reached templates and anything you flagged to the test plan. Leave merging to normal review.

## 6. Review pass

After a full run, or when asked:

1. **Most confusing screens.** Make a ranked table: screen, what the user sees, why it confuses, smallest fix. Common causes: error or not-found states behind normal links, two routes showing one page under two names, stubs ("coming soon", "not enabled") reachable from navigation, and links that open something other than what they name. Embed a contact sheet of the ranked screens (`sheets --all` into a folder, then keep the ones you ranked).
2. **Pattern inconsistencies.** Compare tables, cards, page headers, tabs, empty states and chips across the shots. Then search the code for each pattern's variants (a raw `<table>` against the design system's table, for example), with counts and file:line references. Crop the variants side by side (`magick <shot> -crop WxH+X+Y +repage`, then `magick montage -tile 2x`). End with an order to fix them in.

Rank by impact on the user, not by how often something occurs. The review only proposes. Each fix gets its own change.

## 7. Run it weekly

A scheduled agent (in T3 Code, `schedule_task`) on a clean checkout of the default branch: unshallow, start the seeded app, capture with `--summary` and `--link-base`, check the run, open the PR, stop the app. If the run reports nothing new, changed or gone, open no PR.

## How it decides what to re-shoot

- It diffs the last run's commit against `HEAD` and follows each route's imports (relative paths, tsconfig aliases, workspace packages and their `exports`, the config's `platform` file variants) from its page and layout files. Screens the last run left `pending` are added.
- A changed file imported by at most `sharedRatio` of templates belongs to those screens. They are re-shot and credited with its PRs.
- A file imported more widely is shared code. One page per section is re-shot as a sample. When at least `escalateRatio` of the samples look different, everything that imports it is re-shot.
- A `globals` change, or a last full run older than `fullRefreshDays`, re-shoots everything. New templates, and screens whose record changed, are always shot.
- The browser's clock is pinned to `clock`, motion is reduced and CSS animation is off, so identical renders encode to identical files and a one-word copy change still counts.

## Keep the notes current

End every run by updating `NOTES.md` in the `out` directory, which is committed with the atlas:

- A step was wrong or missing for this app and cost time: write down what to do instead, with the run id.
- A screen that is unreachable or broken by design: say so, so the next run does not chase it.
- A note that no longer holds: delete it.

When a lesson would hold for any app, propose it to the user as a change to this skill instead.
