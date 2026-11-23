# Outer loop ledger - thread loop-3d77

Clock in this file: CET (`date`).

## Standing orders

- Goal offline-sync: notes edited offline merge without losing either side's edits (issue #310).
- Goal rich-editor: tables and checklists in the note editor (issue #322).
- Goal onboarding: three-screen first-run flow from the design brief (docs/design/onboarding.md).
- Goal search: full-text search across notes with highlighted matches (issue #305).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; new test fixtures; changes to dev tooling. Nothing else.
- Dev services: the local API (`make api-up`, port 8787), the simulators and the seed database are shared tooling. Any workstream may start, restart or reseed them without asking.
- Look and feel (illustrations, colours, animation, copy on user-facing screens): Sam's taste decides. Show Sam the options.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-09-01 16:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| offline-sync | [Offline sync merge](t3-thread://v2/env-1/ws-sync-31) | wt-offline-sync / offline-sync | running | review round 1 |
| rich-editor | [Tables and checklists](t3-thread://v2/env-1/ws-editor-32) | wt-rich-editor / rich-editor | running | column resize, then review |
| onboarding | [First-run onboarding](t3-thread://v2/env-1/ws-onboard-33) | wt-onboarding / onboarding | done | nothing - Sam told 16:20, settled |
| search | [Full-text search](t3-thread://v2/env-1/ws-search-34) | wt-search / search | running | review round 2 fixes |

Open questions for Sam: none.

Next sweep watches: offline-sync review round 1 result; rich-editor column resize; search round 3 (last round before a scope cut).

## Log

### offline-sync
- 2026-09-01 14:31 Told it to start the local API itself (standing orders: dev services are shared).
- 2026-09-01 15:40 Merge tests against the real API pass, 400 pairs, at 2d9f6a0. Independent review round 1 requested.
- 2026-09-01 16:00 Sweep: no change. Load 3.1, free 291 GB.
- 2026-09-01 16:15 Sweep: no change. Load 2.9, free 291 GB.
- 2026-09-01 16:30 Sweep: no change, reviewer still running. Load 3.4, free 290 GB.
- 2026-09-01 16:45 Sweep: no change. Load 3.0, free 291 GB.

### rich-editor
- 2026-09-01 14:31 DECISION: approved `prosemirror-tables` 1.3.4 -> 1.5.0, within the major version.
- 2026-09-01 15:45 Cell selection fixed at 6e0b3c9. Column resize next.
- 2026-09-01 16:00 Sweep: no change.
- 2026-09-01 16:15 Sweep: no change.
- 2026-09-01 16:30 Sweep: no change.
- 2026-09-01 16:45 Sweep: no change.

### onboarding
- 2026-09-01 14:40 Sam picked the ink illustrations (question tool). Relayed.
- 2026-09-01 16:05 Reported done at b17c4e2: screenshots of all three screens in light and dark, 28 of 28 tests, reviewer subagent approved.
- 2026-09-01 16:20 Sam saw the screenshots: 'yes, that's it'. Told Sam it is ready to merge. Settled the thread.

### search
- 2026-09-01 15:10 Round 1: two findings (highlight offsets wrong for emoji, query not debounced).
- 2026-09-01 16:00 Sweep: fixing round 1 findings.
- 2026-09-01 16:15 Sweep: no change.
- 2026-09-01 16:30 Sweep: round 2 requested at c05a9d7.
- 2026-09-01 16:45 Sweep: round 2 found one more (debounce drops the last keystroke). Fixing. Round 2 of 3.

