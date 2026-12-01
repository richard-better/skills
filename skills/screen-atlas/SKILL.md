---
name: screen-atlas
description: Build and maintain a screen atlas of an app - every page, tab, menu and dialog photographed as a signed-in user, mapped by which screens link where, committed to git, re-shot only where merged PRs changed code, and reviewed for confusing screens and inconsistent patterns. Use for "screen atlas", screenshotting every screen of an app, finding which screens a set of PRs changed, a weekly UI snapshot, or reviewing an app's screens.
---

# Screen atlas

An atlas is every screen of an app, photographed and committed to git, with the links between screens. Each run is one JSON file under the config's `out` directory, and all runs share one pool of shots, so a screen that did not change costs nothing new. `atlas.html` in that directory is the map: sections as boxes, screens as thumbnails, link lines, a picker for every run.

[scripts/atlas.ts](scripts/atlas.ts) does the work. For a web app it crawls the running app in a signed-in browser. A native app is shot on a simulator and imported. Run it with Bun, or Node 22.18 or later, from the directory holding `screen-atlas.config.ts`; `atlas.ts --help` lists the commands. It needs git, ImageMagick, and playwright in the package that holds the config.

Point it only at a local or throwaway stack with seed data and a demo account. It clicks real controls, skipping the ones that sound like they change data.

## Moments with their own rules

Each moment below has its rules in a file in `references/`, in this skill's base directory. When the moment comes, open the file before you act, even if you read it earlier: compaction drops earlier reads, and this file does not repeat the rules.

| Moment | Read |
| --- | --- |
| An app has no atlas yet | [setup.md](references/setup.md) |
| You take a capture: a refresh, a first run, an `--only` run | [capture.md](references/capture.md) |
| The app is iOS or Android, or ships on web and native | [native.md](references/native.md) |
| A screen changes on its own, or has states its link does not show | [states.md](references/states.md) |
| The run lists `not reached` templates | [unreached.md](references/unreached.md) |
| A run is done and you are about to commit it | [check.md](references/check.md) |
| The checked run goes into a pull request | [refresh-pr.md](references/refresh-pr.md) |
| After a full run, or when asked to review the app's screens | [review.md](references/review.md) |
| You set up the weekly run | [weekly.md](references/weekly.md) |
| Someone asks why a screen was or was not re-shot | [detection.md](references/detection.md) |

## Notes

Each app's atlas keeps `NOTES.md` in its `out` directory, committed with it. Read it before every capture. End every run by updating it:

- A step was wrong or missing for this app and cost time: write what to do instead, with the run id.
- A screen is unreachable or broken by design: say so, so the next run does not chase it.
- A note no longer holds: delete it.

A lesson that would hold for any app belongs in this skill: propose it to the user as a change here.
