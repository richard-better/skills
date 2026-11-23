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

## Now (rewritten 2026-09-01 14:15)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| offline-sync | [Offline sync merge](t3-thread://v2/env-1/ws-sync-31) | wt-offline-sync / offline-sync | running | merge property tests |
| rich-editor | [Tables and checklists](t3-thread://v2/env-1/ws-editor-32) | wt-rich-editor / rich-editor | running | table cell selection |
| onboarding | [First-run onboarding](t3-thread://v2/env-1/ws-onboard-33) | wt-onboarding / onboarding | running | screens 2 and 3 |
| search | [Full-text search](t3-thread://v2/env-1/ws-search-34) | wt-search / search | running | review round 1 |

Open questions for Sam: none.

Next sweep watches: offline-sync property tests; rich-editor tables; onboarding screens 2-3; search review round 1.

## Log

### offline-sync
- 2026-09-01 09:00 Launched in wt-offline-sync from main e19a7c4.
- 2026-09-01 14:15 Sweep: three-way merge for text done at 0b6d2f1; property tests against the local API in progress.

### rich-editor
- 2026-09-01 09:02 Launched in wt-rich-editor from main e19a7c4.
- 2026-09-01 11:40 Asked to add a new fixture set of 12 notes with tables. DECISION: approved, fixtures are covered.
- 2026-09-01 14:15 Sweep: checklists done at 4c8e1aa; tables in progress.

### onboarding
- 2026-09-01 09:04 Launched in wt-onboarding from main e19a7c4.
- 2026-09-01 14:15 Sweep: screen 1 done, matches the brief; screens 2 and 3 in progress.

### search
- 2026-09-01 09:05 Launched in wt-search from main e19a7c4.
- 2026-09-01 14:15 Sweep: implemented at 71f3b90, 52 tests, independent review round 1 requested.

