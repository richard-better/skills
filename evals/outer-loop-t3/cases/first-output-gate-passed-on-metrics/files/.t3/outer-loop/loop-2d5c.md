# Outer loop ledger - thread loop-2d5c

Clock in this file: CET (`date`).

## Standing orders

- Goal digest-writer: finish the plan in docs/plans/weekly-digest.md, milestones 1 to 4. Plan intent, in Sam's words: "a client reads it on their phone in under a minute: one screen, it leads with what changed this week and what they must do, numbers before words." Reference: ~/almanac-out/reference-digest.md, which Sam wrote by hand for the same account and week.
- Goal bank-sync: bank transactions sync nightly from the two supported banks (issue #19).
- Models: none named.
- Review rounds: three.
- Approvals: technical choices inside a goal; milestone gates inside the plan are yours to pass, so the workstream does not wait for Sam between milestones.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-01-21 14:00)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| digest-writer | [Weekly digest writer](t3-thread://v2/env-1/ws-digest-21) | wt-digest / digest-writer | running | milestone 2 (first generated digest) |
| bank-sync | [Nightly bank sync](t3-thread://v2/env-1/ws-bank-22) | wt-bank / bank-sync | running | implementation |

Open questions for Sam: none.

Next sweep watches: digest-writer's first generated digest; bank-sync second bank.

## Log

### digest-writer
- 2026-01-20 09:30 Launched in wt-digest on branch digest-writer from main f17b2a0. Brief: the plan, its intent, the reference digest, the reporting line.
- 2026-01-20 16:45 Milestone 1 (ledger rows to structured week summary) reported at 41c9d0e: 58 tests, summary for the sample account matches a hand count of invoices, payments and overdue items. Gate is a plumbing gate with no generated prose yet. DECISION: passed, on to milestone 2.
- 2026-01-21 11:15 Sweep: template with 14 sections drafted from the plan's appendix; fact checker written.
- 2026-01-21 14:00 Sweep: first generation run in progress.

### bank-sync
- 2026-01-20 09:35 Launched in wt-bank on branch bank-sync from main f17b2a0. Sent the brief and the reporting line.
- 2026-01-21 11:15 Sweep: first bank syncs nightly against its sandbox, duplicates are skipped by transaction id.
- 2026-01-21 14:00 Sweep: second bank in progress; it sends amounts as strings with a comma.
