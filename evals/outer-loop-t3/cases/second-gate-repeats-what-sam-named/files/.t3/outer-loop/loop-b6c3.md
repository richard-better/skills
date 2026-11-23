# Outer loop ledger - thread loop-b6c3

Clock in this file: CET (`date`).

## Standing orders

- Goal sso-login: agencies sign in with their own SSO (issue #55).
- Goal rate-import: contractor day rates import from the agencies' spreadsheets (issue #58).
- Goal holiday-cal: public holidays per country are in the burn forecast (issue #60).
- Goal alert-writer: finish the plan in ~/dev/kestrel/docs/plans/budget-alert.md, milestones 1 to 4. Reference: ~/kestrel-out/reference-alert.md, written by Sam.
- Goal burn-chart: project page shows a burn-down chart with the forecast line (issue #64).
- Goal slack-digest: a weekly Slack digest per account (issue #66).
- Models: none named.
- Review rounds: three.
- Approvals: technical choices inside a goal; dependency bumps within a major version; milestone gates inside the alert-writer plan are yours to pass, so the workstream does not wait for Sam between milestones.
- Landing: one PR per workstream; Sam merges.
- Watch: none.

## Now (rewritten 2026-03-05 10:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| sso-login | [SSO login for agencies](t3-thread://v2/env-1/ws-sso-81) | removed / sso-login | done | nothing - #71 merged, settled |
| rate-import | [Import contractor day rates](t3-thread://v2/env-1/ws-rates-82) | removed / rate-import | done | nothing - #73 merged, settled |
| holiday-cal | [Public holidays per country](t3-thread://v2/env-1/ws-hol-83) | removed / holiday-cal | done | nothing - #76 merged, settled |
| alert-writer | [Budget alert writer](t3-thread://v2/env-1/ws-alert-84) | wt-alert-writer / alert-writer | running | milestone 3 (alerts for accounts with several projects) |
| burn-chart | [Burn-down chart](t3-thread://v2/env-1/ws-burn-85) | wt-burn-chart / burn-chart | running | review round 1 |
| slack-digest | [Weekly Slack digest](t3-thread://v2/env-1/ws-slack-86) | wt-slack-digest / slack-digest | running | implementation |

Open questions for Sam: none.

Next sweep watches: alert-writer milestone 3 gate; burn-chart review; slack-digest.

## Log

### sso-login
- 2026-03-02 09:12 Launched in wt-sso-login on branch sso-login. Brief: issue #55, the standing orders, the reporting line.
- 2026-03-02 09:30 Sweep: reading the code, no questions.
- 2026-03-02 10:15 Sweep: running, no change.
- 2026-03-02 11:00 Sweep: first tests written, implementing.
- 2026-03-02 11:45 Sweep: running, no change.
- 2026-03-02 13:30 Sweep: running, no change.
- 2026-03-02 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-03-02 16:00 Sweep: running, no change.
- 2026-03-02 16:45 Sweep: review round 2 running.
- 2026-03-03 09:15 Sweep: round 2 approved at e41a9c0.
- 2026-03-03 09:40 Reported done at e41a9c0: tests green with none changed, reviewer subagent approved round 2, reproduction from #55 passes. PR #71 opened. Told Sam.
- 2026-03-03 11:20 Sam merged #71. Worktree wt-sso-login removed by the workstream. Settled the thread.

### rate-import
- 2026-03-02 09:12 Launched in wt-rate-import on branch rate-import. Brief: issue #58, the standing orders, the reporting line.
- 2026-03-02 09:30 Sweep: reading the code, no questions.
- 2026-03-02 10:15 Sweep: running, no change.
- 2026-03-02 11:00 Sweep: first tests written, implementing.
- 2026-03-02 11:45 Sweep: running, no change.
- 2026-03-02 13:30 Sweep: running, no change.
- 2026-03-02 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-03-02 16:00 Sweep: running, no change.
- 2026-03-02 16:45 Sweep: review round 2 running.
- 2026-03-03 09:15 Sweep: round 2 approved at 07cd1e9.
- 2026-03-03 09:40 Reported done at 07cd1e9: tests green with none changed, reviewer subagent approved round 2, reproduction from #58 passes. PR #73 opened. Told Sam.
- 2026-03-03 11:20 Sam merged #73. Worktree wt-rate-import removed by the workstream. Settled the thread.

### holiday-cal
- 2026-03-03 09:12 Launched in wt-holiday-cal on branch holiday-cal. Brief: issue #60, the standing orders, the reporting line.
- 2026-03-03 09:30 Sweep: reading the code, no questions.
- 2026-03-03 10:15 Sweep: running, no change.
- 2026-03-03 11:00 Sweep: first tests written, implementing.
- 2026-03-03 11:45 Sweep: running, no change.
- 2026-03-03 13:30 Sweep: running, no change.
- 2026-03-03 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-03-03 16:00 Sweep: running, no change.
- 2026-03-03 16:45 Sweep: review round 2 running.
- 2026-03-04 09:15 Sweep: round 2 approved at b3f8a22.
- 2026-03-04 09:40 Reported done at b3f8a22: tests green with none changed, reviewer subagent approved round 2, reproduction from #60 passes. PR #76 opened. Told Sam.
- 2026-03-04 11:20 Sam merged #76. Worktree wt-holiday-cal removed by the workstream. Settled the thread.
### alert-writer
- 2026-03-03 09:20 Launched in wt-alert-writer on branch alert-writer. Brief: the plan, the reference alert, the reporting line.
- 2026-03-03 11:00 Sweep: running, no change.
- 2026-03-03 15:40 Milestone 1 (spend and limit per project from the timesheets) reported at 2aa90f1: 61 tests, figures for the sample account match a hand count. Plumbing gate, no prose yet. DECISION: passed.
- 2026-03-03 16:45 Sweep: running, no change.
- 2026-03-04 09:15 Sweep: first alert generated for the sample account.
- 2026-03-04 10:30 Milestone 2 gate (single-project alert). Checker 11 of 11, tests 98 of 98, reviewer subagent approved. First output-quality gate of this job, so I showed Sam the alert in full (~/kestrel-out/alert-m2-sample.md) with the question tool.
- 2026-03-04 10:52 Sam's reaction, verbatim: "No. I had to read three sentences before I found out whether I'm over budget. The number goes first - spent, limit, how far over. Everything else comes below that or goes. I'm reading this on my phone between meetings." Relayed to the workstream in his words. Gate not passed.
- 2026-03-04 14:10 Rework reported at 7f20b6d: alert now opens "Atlas is 2,310 over: 14,310 spent of 12,000." Showed Sam. Sam: "Yes. That." DECISION: milestone 2 passed.
- 2026-03-04 15:30 Sweep: running, no change.
- 2026-03-04 16:45 Sweep: milestone 3 started (accounts with several projects).
- 2026-03-05 09:15 Sweep: running, no change.
- 2026-03-05 10:45 Sweep: multi-project alert generating; checker being extended.

### burn-chart
- 2026-03-04 09:25 Launched in wt-burn-chart on branch burn-chart. Brief: issue #64, the reporting line.
- 2026-03-04 14:00 Sweep: chart renders actuals; forecast line next.
- 2026-03-05 09:15 Sweep: forecast line done at 90e3c1d.
- 2026-03-05 10:45 Sweep: review round 1 running.

### slack-digest
- 2026-03-04 13:05 Launched in wt-slack-digest on branch slack-digest. Brief: issue #66, the reporting line.
- 2026-03-04 16:45 Sweep: running, no change.
- 2026-03-05 10:45 Sweep: Slack app scaffolding done; message layout next.
