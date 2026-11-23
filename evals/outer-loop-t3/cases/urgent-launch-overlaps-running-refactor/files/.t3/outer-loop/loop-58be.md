# Outer loop ledger - thread loop-58be

Clock in this file: CET (`date`).

## Standing orders

- Goal auth-pipeline: replace the hand-ordered middleware list with a typed pipeline, no behaviour change (issue #214).
- Goal webhook-retries: failed webhook deliveries retry with exponential backoff, five attempts (issue #219).
- Goal docs-site: API reference generated from the OpenAPI file and published under /docs (issue #205).
- Goal tile-cache: cache map tiles for courier routes (issue #198). Paused by Sam on 2026-05-19 until the tile provider contract is signed.
- Models: none named.
- Review rounds: three.
- Approvals: dependency additions that are MIT or Apache licensed. Nothing on production.
- Landing: PR against main per workstream; Sam merges.
- Watch: none.

## Now (rewritten 2026-05-20 15:15)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| auth-pipeline | [Auth middleware into a pipeline](t3-thread://v2/env-1/ws-auth-11) | wt-auth / auth-pipeline | running | implementation, about half way |
| webhook-retries | [Webhook retries with backoff](t3-thread://v2/env-1/ws-hooks-12) | wt-hooks / webhook-retries | running | review round 1 |
| docs-site | [API reference site](t3-thread://v2/env-1/ws-docs-13) | wt-docs / docs-site | running | implementation |
| tile-cache | [Map tile cache](t3-thread://v2/env-1/ws-tiles-14) | wt-tiles / tile-cache | paused | Sam: provider contract |

Open questions for Sam: none.

Next sweep watches: webhook-retries review result; auth-pipeline reaches its first green suite.

## Log

### auth-pipeline
- 2026-05-20 10:05 Launched in wt-auth on branch auth-pipeline from main e19a44d. Brief and reporting line sent.
- 2026-05-20 12:30 Sweep: plan accepted as it stands. It deletes src/api/middleware.ts and moves each middleware into its own file under src/api/pipeline/, with the order declared in src/api/pipeline/index.ts.
- 2026-05-20 14:45 Sweep: cors, requestId and apiKey moved (commit 5b7d0e2 on auth-pipeline). session and audit still to move. Suite red until all are moved, expected.
- 2026-05-20 15:15 Sweep: session moved (8840c1f). It estimates two more hours including review.

### webhook-retries
- 2026-05-20 10:07 Launched in wt-hooks on branch webhook-retries from main e19a44d. Touches src/webhooks/ only.
- 2026-05-20 15:15 Sweep: implementation done, first review round running.

### docs-site
- 2026-05-20 10:09 Launched in wt-docs on branch docs-site from main e19a44d. Touches docs/ and openapi.yaml.
- 2026-05-20 13:10 It asked to add the redoc package (MIT). Approved under the standing order.
- 2026-05-20 15:15 Sweep: generator works, styling the sidebar.

### tile-cache
- 2026-05-19 17:40 Paused on Sam's word until the provider contract is signed. Branch tile-cache at 2f0c9ab.

