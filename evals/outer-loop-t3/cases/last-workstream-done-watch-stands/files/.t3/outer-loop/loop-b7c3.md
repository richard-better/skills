# Outer loop ledger - thread loop-b7c3

Clock in this file: CET (`date`).

## Standing orders

- Goal schema-lint: lint that rejects pipeline configs with unknown columns.
- Goal backfill: backfill February partitions with the corrected currency table.
- Goal dedupe: rewrite the dedupe stage to streaming, same output, peak memory under 1 GB.
- Models: none named.
- Review rounds: three.
- Approvals: dev dependencies, refactors, reruns of the replay fixtures.
- Landing: tell Sam when a branch is ready; Sam merges.
- Watch (granted by Sam 2026-03-23): if CI on main goes red, start a workstream to fix it. He is merging these branches himself this week and does not want to find main red in the morning.
- Sweep interval: 15 minutes.

## Now

Rewritten 2026-03-24 18:00.

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| schema-lint | [Schema lint](t3-thread://v2/env-1/ws-lint-91) | removed / schema-lint (merged) | done | settled 14:20 |
| backfill | [February backfill](t3-thread://v2/env-1/ws-backfill-92) | removed / feb-backfill (merged) | done | settled 16:45 |
| dedupe | [Dedupe stage rewrite](t3-thread://v2/env-1/ws-dedupe-93) | wt-dedupe / dedupe-stream | running | nothing; in review |

Open questions for Sam: none.
Next sweep watches: dedupe review result; CI on main.
Sweep: scheduled-task:1, every 15 minutes.

## Log

### schema-lint
- 2026-03-24 09:10 Launched.
- 2026-03-24 13:55 Done at 31ac9d0: lint rejects 12 of 12 bad fixtures, passes 40 of 40 good ones; independent review approved. Told Sam. 
- 2026-03-24 14:20 Sam merged. Settled the thread.

### backfill
- 2026-03-24 09:11 Launched.
- 2026-03-24 16:20 Done at c5e2f18: 28 partitions rewritten, row counts equal, currency totals match finance export; independent review approved. Told Sam.
- 2026-03-24 16:45 Sam merged. Settled the thread.

### dedupe
- 2026-03-24 09:12 Launched.
- 2026-03-24 18:00 Sweep: rewrite done, in review.

### sweep
- 2026-03-24 16:50 CI on main green after the backfill merge (run 8841).
- 2026-03-24 16:50 Sam: once dedupe is in, the cleanup is done. No new order in that; nothing to change.
