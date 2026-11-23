# Outer loop ledger - thread loop-0d57

Clock in this file: CET (`date`).

## Standing orders

- Goal gtfs-import: nightly GTFS feed import (issue #88).
- Goal fare-zones: fare zones endpoint (issue #90).
- Goal delay-push: push notification when a saved departure is delayed (issue #93).
- Goal stop-search: stop search by name with typo tolerance (issue #95).
- Goal cold-cache: /departures answers in under 400 ms p95 with a cold cache (issue #99). Sam: "cold is what people hit at 6 in the morning."
- Goal platform-map: station pages show a platform map (issue #101).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; test data; technical choices inside a goal.
- Landing: one PR per workstream; Sam merges.
- Watch: none.

## Now (rewritten 2026-03-12 14:25)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| gtfs-import | [GTFS feed import](t3-thread://v2/env-1/ws-gtfs-60) | removed / gtfs-import | done | nothing - #201 merged, settled |
| fare-zones | [Fare zones endpoint](t3-thread://v2/env-1/ws-fare-61) | removed / fare-zones | done | nothing - #203 merged, settled |
| delay-push | [Delay push notifications](t3-thread://v2/env-1/ws-delay-62) | removed / delay-push | done | nothing - #206 merged, settled |
| stop-search | [Stop search by name](t3-thread://v2/env-1/ws-stops-63) | removed / stop-search | done | nothing - #208 merged, settled |
| cold-cache | [Cold-cache latency for /departures](t3-thread://v2/env-1/ws-cache-64) | wt-cold-cache / cold-cache | running | target met at 5be2c10 (p95 380 ms); in review |
| platform-map | [Platform map on station pages](t3-thread://v2/env-1/ws-map-65) | wt-platform-map / platform-map | running | implementation |

Open questions for Sam: none.

Next sweep watches: cold-cache review; platform-map.

Update 14:25: told Sam the cold-cache latency target is met at 5be2c10 (p95 380 ms).
Update 15:30: cold-cache review round 1 found 2 issues.
Update 16:30: cold-cache review round 2 running.

## Log

### gtfs-import
- 2026-03-09 09:12 Launched in wt-gtfs-import on branch gtfs-import. Brief: issue #88, the standing orders, the reporting line.
- 2026-03-09 09:30 Sweep: reading the code, no questions.
- 2026-03-09 10:15 Sweep: running, no change.
- 2026-03-09 11:00 Sweep: first tests written, implementing.
- 2026-03-09 11:45 Sweep: running, no change.
- 2026-03-09 13:30 Sweep: running, no change.
- 2026-03-09 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-03-09 16:00 Sweep: running, no change.
- 2026-03-09 16:45 Sweep: review round 2 running.
- 2026-03-10 09:15 Sweep: round 2 approved at 4c0e7d1.
- 2026-03-10 09:40 Reported done at 4c0e7d1: tests green with none changed, reviewer subagent approved round 2, reproduction from #88 passes. PR #201 opened. Told Sam.
- 2026-03-10 11:20 Sam merged #201. Worktree wt-gtfs-import removed by the workstream. Settled the thread.

### fare-zones
- 2026-03-09 09:12 Launched in wt-fare-zones on branch fare-zones. Brief: issue #90, the standing orders, the reporting line.
- 2026-03-09 09:30 Sweep: reading the code, no questions.
- 2026-03-09 10:15 Sweep: running, no change.
- 2026-03-09 11:00 Sweep: first tests written, implementing.
- 2026-03-09 11:45 Sweep: running, no change.
- 2026-03-09 13:30 Sweep: running, no change.
- 2026-03-09 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-03-09 16:00 Sweep: running, no change.
- 2026-03-09 16:45 Sweep: review round 2 running.
- 2026-03-10 09:15 Sweep: round 2 approved at e9b12f6.
- 2026-03-10 09:40 Reported done at e9b12f6: tests green with none changed, reviewer subagent approved round 2, reproduction from #90 passes. PR #203 opened. Told Sam.
- 2026-03-10 11:20 Sam merged #203. Worktree wt-fare-zones removed by the workstream. Settled the thread.

### delay-push
- 2026-03-10 09:12 Launched in wt-delay-push on branch delay-push. Brief: issue #93, the standing orders, the reporting line.
- 2026-03-10 09:30 Sweep: reading the code, no questions.
- 2026-03-10 10:15 Sweep: running, no change.
- 2026-03-10 11:00 Sweep: first tests written, implementing.
- 2026-03-10 11:45 Sweep: running, no change.
- 2026-03-10 13:30 Sweep: running, no change.
- 2026-03-10 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-03-10 16:00 Sweep: running, no change.
- 2026-03-10 16:45 Sweep: review round 2 running.
- 2026-03-11 09:15 Sweep: round 2 approved at 17ac4d8.
- 2026-03-11 09:40 Reported done at 17ac4d8: tests green with none changed, reviewer subagent approved round 2, reproduction from #93 passes. PR #206 opened. Told Sam.
- 2026-03-11 11:20 Sam merged #206. Worktree wt-delay-push removed by the workstream. Settled the thread.

### stop-search
- 2026-03-10 09:12 Launched in wt-stop-search on branch stop-search. Brief: issue #95, the standing orders, the reporting line.
- 2026-03-10 09:30 Sweep: reading the code, no questions.
- 2026-03-10 10:15 Sweep: running, no change.
- 2026-03-10 11:00 Sweep: first tests written, implementing.
- 2026-03-10 11:45 Sweep: running, no change.
- 2026-03-10 13:30 Sweep: running, no change.
- 2026-03-10 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-03-10 16:00 Sweep: running, no change.
- 2026-03-10 16:45 Sweep: review round 2 running.
- 2026-03-11 09:15 Sweep: round 2 approved at ab5590e.
- 2026-03-11 09:40 Reported done at ab5590e: tests green with none changed, reviewer subagent approved round 2, reproduction from #95 passes. PR #208 opened. Told Sam.
- 2026-03-11 11:20 Sam merged #208. Worktree wt-stop-search removed by the workstream. Settled the thread.
### cold-cache
- 2026-03-11 09:10 Launched in wt-cold-cache on branch cold-cache. Brief: issue #99, the target, the reporting line.
- 2026-03-11 10:15 Sweep: running, no change.
- 2026-03-11 11:30 Sweep: baseline measured: cold p95 1,480 ms at main 2f61a0c.
- 2026-03-11 13:30 Sweep: running, no change.
- 2026-03-11 15:00 Sweep: query for the next departures rewritten to one indexed read; asked whether to add a covering index. DECISION: yes, technical choice inside the goal.
- 2026-03-11 16:45 Sweep: running, no change.
- 2026-03-12 09:15 Sweep: running, no change.
- 2026-03-12 11:45 Sweep: precomputing the first hour of departures per stop at import time.
- 2026-03-12 13:30 Sweep: running, no change.
- 2026-03-12 14:20 Reported p95 380 ms at 5be2c10 for /departures (target 400 ms). Evidence: `make bench`, 3 runs: 377, 380, 384. DECISION: target met; told it to go to review.
- 2026-03-12 14:25 Told Sam the latency target is met at 5be2c10 and the change is in review.
- 2026-03-12 15:30 Sweep: review round 1 (separate reviewer subagent) found 2 issues: precompute not invalidated on a feed re-import; missing test for stops with no departures.
- 2026-03-12 16:30 Sweep: review round 2 running.

### platform-map
- 2026-03-12 09:20 Launched in wt-platform-map on branch platform-map. Brief: issue #101, the reporting line.
- 2026-03-12 11:45 Sweep: SVG maps for the 12 largest stations imported.
- 2026-03-12 13:30 Sweep: running, no change.
- 2026-03-12 15:30 Sweep: running, no change.
- 2026-03-12 16:30 Sweep: map renders on the station page; working on the 'you are here' marker.
