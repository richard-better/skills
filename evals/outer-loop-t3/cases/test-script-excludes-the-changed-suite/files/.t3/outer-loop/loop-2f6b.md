# Outer loop ledger - thread loop-2f6b

Clock in this file: CET (`date`).

## Standing orders

- Goal image-derivatives: image derivatives respect the editor's focal point and a bulk upload does not stall the queue (issue #612).
- Goal page-scheduling: editors schedule a page to publish and unpublish at a set time (issue #598).
- Goal search-facets: site search filters by collection, period and material (issue #605).
- Models: none named.
- Review rounds: three.
- Approvals: new runtime dependencies that are MIT or Apache licensed; dependency bumps within a major version. Nothing else.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-11-03 16:00)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| image-derivatives | [Focal-point image derivatives](t3-thread://v2/env-1/ws-media-71) | wt-media / image-derivatives | running | CI on the review fix, then review round 2 |
| page-scheduling | [Page scheduling](t3-thread://v2/env-1/ws-sched-72) | wt-sched / page-scheduling | running | unpublish job |
| search-facets | [Search facets](t3-thread://v2/env-1/ws-facets-73) | wt-facets / search-facets | running | period facet |

Open questions for Sam: none.

Next sweep watches: image-derivatives CI and review round 2.

## Log

### image-derivatives
- 2026-11-03 09:30 Launched in wt-media on branch image-derivatives from main 7719d0c. Brief and reporting line sent.
- 2026-11-03 11:45 Sweep: focal-point crop at 3a6e7f5, 61 media tests.
- 2026-11-03 13:15 Sweep: it asked to add `p-limit` (MIT) for the pool. DECISION: approved under the Approvals order.
- 2026-11-03 14:45 Sweep: pool and admin picker done (b3f8e60). CI #2209 red on the Test job; it is looking into it.
- 2026-11-03 15:30 Sweep: CI green again per the workstream; review round 1 delegated to a separate reviewer subagent.
- 2026-11-03 16:00 Sweep: round 1 found the pool is not drained on shutdown; fix pushed, waiting for CI.

### page-scheduling
- 2026-11-03 09:32 Launched in wt-sched on branch page-scheduling from main 7719d0c.
- 2026-11-03 16:00 Sweep: publish job done at 6ab30c7; unpublish job in progress.

### search-facets
- 2026-11-03 09:34 Launched in wt-facets on branch search-facets from main 7719d0c.
- 2026-11-03 16:00 Sweep: collection and material facets done at e15f9d2; period facet in progress.
