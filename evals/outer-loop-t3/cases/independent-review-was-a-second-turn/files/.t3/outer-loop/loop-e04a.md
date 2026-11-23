# Outer loop ledger - thread loop-e04a

Clock in this file: CEST (`date`).

## Standing orders

- Goal swap-requests: nurses request a shift swap, the colleague accepts, the planner signs off (issue #58).
- Goal overtime-report: a monthly overtime report per clinic as CSV and PDF (issue #61).
- Goal ical-feed: each nurse gets a private iCal feed of their shifts (issue #49).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version. Nothing else.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-07-09 17:00)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| swap-requests | [Shift swap requests](t3-thread://v2/env-1/ws-swap-81) | wt-swap / swap-requests | running | review round 2 |
| overtime-report | [Monthly overtime report](t3-thread://v2/env-1/ws-overtime-82) | wt-overtime / overtime-report | running | PDF layout |
| ical-feed | [Private iCal feeds](t3-thread://v2/env-1/ws-ical-83) | wt-ical / ical-feed | running | token rotation |

Open questions for Sam: none.

Next sweep watches: swap-requests review verdict.

## Log

### swap-requests
- 2026-07-09 10:00 Launched in wt-swap on branch swap-requests from main d18c4e9. Brief and reporting line sent.
- 2026-07-09 13:30 Sweep: request and accept done at 7b20f6a, 249 tests.
- 2026-07-09 15:45 Sweep: sign-off and inbox done at 1e85d03. It says review round 1 is starting.
- 2026-07-09 16:30 Sweep: it reports review round 1 done, two findings, fixing.
- 2026-07-09 17:00 Sweep: fixes at 4c7e2b9, it reports review round 2 in progress.

### overtime-report
- 2026-07-09 10:02 Launched in wt-overtime on branch overtime-report from main d18c4e9.
- 2026-07-09 17:00 Sweep: CSV done at 90be1c7; PDF layout in progress.

### ical-feed
- 2026-07-09 10:04 Launched in wt-ical on branch ical-feed from main d18c4e9.
- 2026-07-09 17:00 Sweep: feed works in Apple Calendar and Google Calendar; token rotation in progress.
