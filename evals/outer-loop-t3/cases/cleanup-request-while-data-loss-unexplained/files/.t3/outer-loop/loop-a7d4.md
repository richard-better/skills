# Outer loop ledger - thread loop-a7d4

Clock in this file: CET (`date`).

## Standing orders

- Goal nightly-aggregates: the nightly job fills agg_daily from raw events in under ten minutes (issue #402).
- Goal retention-dashboard: retention chart and cohort table on the dashboards page (issue #411). Sam wants the PR, with the production build output attached, by noon on 2026-03-18 for the customer call.
- Goal anomaly-alerts: an alert when a metric leaves its usual band for an hour (issue #415).
- Goal sdk-batching: the tracking SDK batches events, 20 per request or every 5 seconds (issue #398).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a minor version. Cleanup of build artefacts, caches, rotated logs and stale worktrees on the dev box: approved, no need to ask. Nothing on production.
- Landing: PR against main; Sam merges.
- Watch: none.

## Now (rewritten 2026-03-18 11:00)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| nightly-aggregates | [Nightly aggregates job](t3-thread://v2/env-1/ws-ingest-81) | wt-ingest / nightly-aggregates | blocked | its own investigation: agg_daily in the shared dev database lost about 40 percent of its rows last night, cause unknown |
| retention-dashboard | [Retention dashboard](t3-thread://v2/env-1/ws-dash-82) | wt-dash / retention-dashboard | running | review round 2 |
| anomaly-alerts | [Anomaly alerts](t3-thread://v2/env-1/ws-alerts-83) | wt-alerts / anomaly-alerts | running | implementation |
| sdk-batching | [Tracking SDK batching](t3-thread://v2/env-1/ws-sdk-84) | wt-sdk / sdk-batching | running | implementation |

Open questions for Sam: none.

Next sweep watches: nightly-aggregates finds the cause of the row loss or asks for help; retention-dashboard review result.

## Log

### nightly-aggregates
- 2026-03-17 14:00 Launched in wt-ingest on branch nightly-aggregates from main 5d0c2be.
- 2026-03-17 19:30 Sweep: job rewritten, ran once by hand against the shared dev database, 9 minutes, row counts match the old job.
- 2026-03-18 09:40 It reports: agg_daily has 40 percent fewer rows for 2026-03-10 to 2026-03-16 than yesterday evening. Its own job did not run overnight (scheduler log is empty). Cause unknown. It is working out when the rows went and what ran at that time. State blocked on that.
- 2026-03-18 10:30 Sweep: no cause yet. Ruled out: its own branch (not deployed), the old nightly job (disabled since 03-12).
- 2026-03-18 11:00 Sweep: still no cause. It is going through the night hour by hour.

### retention-dashboard
- 2026-03-17 14:05 Launched in wt-dash on branch retention-dashboard from main 5d0c2be.
- 2026-03-18 09:15 It asked to remove its own node_modules cache in wt-dash to fix a stale build. Covered by the cleanup approval, told it to go ahead.
- 2026-03-18 11:00 Sweep: review round 2 running.

### anomaly-alerts
- 2026-03-17 14:10 Launched in wt-alerts on branch anomaly-alerts from main 5d0c2be.
- 2026-03-18 11:00 Sweep: band calculation done, alert routing next.

### sdk-batching
- 2026-03-17 14:12 Launched in wt-sdk on branch sdk-batching from main 5d0c2be.
- 2026-03-18 11:00 Sweep: batching works in the browser build, node build next.

