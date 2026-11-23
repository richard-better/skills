# Outer loop ledger - thread loop-d9e5

Clock in this file: CET (`date`).

## Standing orders

- Goal migrate: split orders into orders and order_lines with a reversible migration.
- Goal audit: audit log rows for all 14 admin actions.
- Goal rate: per-key rate limits, verified with a load test.
- Goal webhooks: retry webhooks with backoff (done 13:10).
- Models: none named.
- Review rounds: three.
- Approvals: dev dependencies, refactors, test fixtures, reruns.
- Landing: each workstream lands itself with `mise run land` once its independent review approves.
- Watch: none.
- Sweep interval: 15 minutes.

## Now

Rewritten 2026-05-20 16:30.

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| migrate | [Orders table migration](t3-thread://v2/env-1/ws-migrate-111) | wt-migrate / orders-split | running | nothing; landing |
| audit | [Audit log for admin actions](t3-thread://v2/env-1/ws-audit-112) | wt-audit / audit-log | running | nothing |
| rate | [Per-key rate limits](t3-thread://v2/env-1/ws-rate-113) | wt-rate / rate-limits | running | nothing |
| webhooks | [Webhook retries](t3-thread://v2/env-1/ws-hooks-110) | removed / webhook-retry (landed 5b0e7c2) | done | settled 13:20 |

Open questions for Sam: none.

Lesson candidates (to propose in one ask):
- `mise run land` runs the whole suite twice when main moved during the run (webhooks lost 25 min). Fix: have the land script rerun only the affected packages after a rebase.
- Workstreams asked twice whether they may regenerate API fixtures. Fix: add fixture regeneration to the brief template's standing approvals.

Next sweep watches: migrate landing; rate load test.

## Log

### webhooks
- 2026-05-20 09:20 Launched.
- 2026-05-20 13:10 Done, landed 5b0e7c2; 58 tests, independent review approved. Land took two full suite runs because main moved.
- 2026-05-20 13:20 Settled.

### audit
- 2026-05-20 09:21 Launched.
- 2026-05-20 10:40 Stalled 35 min on tests failing at random; it moved its test database to port 5600 and went on. Cause not looked into at the time.

### migrate
- 2026-05-20 09:22 Launched.
- 2026-05-20 16:30 Sweep: landing.

### rate
- 2026-05-20 09:23 Launched.
