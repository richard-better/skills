# Outer loop ledger - thread loop-c41d

Clock in this file: CET (`date`).

## Standing orders

- Goal csv-export: transactions export as CSV from the Transactions page, one row per transaction, filters respected (issue #140).
- Goal bank-reconnect: an expired bank connection shows a reconnect flow instead of a silent failure (issue #133).
- Goal onboarding-copy: new onboarding texts from the copy doc are in the app (issue #151).
- Goal tax-report: quarterly tax report page with totals per VAT rate (issue #129).
- Models: none named.
- Review rounds: three.
- Approvals: none.
- Landing: each workstream opens a PR against main and tells me; Sam merges.
- Watch: none.

## Now (rewritten 2026-04-14 16:00)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| csv-export | [CSV export of transactions](t3-thread://v2/env-1/ws-export-31) | wt-export / csv-export | running | last review round |
| bank-reconnect | [Bank sync reconnect flow](t3-thread://v2/env-1/ws-bank-32) | wt-bank / bank-reconnect | running | implementation |
| tax-report | [Quarterly tax report](t3-thread://v2/env-1/ws-tax-34) | wt-tax / tax-report | running | implementation |
| onboarding-copy | [Onboarding copy](t3-thread://v2/env-1/ws-copy-33) | removed / onboarding-copy | done | nothing, PR #158 merged by Sam |

Open questions for Sam: none.

Next sweep watches: csv-export should report within the hour; bank-reconnect and tax-report keep moving.

## Log

### csv-export
- 2026-04-14 09:12 Launched in wt-export on branch csv-export from main 71be0c4. Brief and reporting line sent.
- 2026-04-14 11:30 Sweep: serializer in src/export/csv.ts written, column order follows the Transactions table. No questions.
- 2026-04-14 14:15 Sweep: review round 1 by its reviewer subagent found a quoting bug for memos with line breaks, fixed in a3f19d0.
- 2026-04-14 16:00 Sweep: round 2 approved, it is running the full suite and then opens the PR.

### bank-reconnect
- 2026-04-14 09:14 Launched in wt-bank on branch bank-reconnect from main 71be0c4. Brief and reporting line sent.
- 2026-04-14 13:00 It asked whether to keep the old error banner. Decision: remove it, the reconnect flow replaces it (issue #133 says so).
- 2026-04-14 16:00 Sweep: reconnect screen done, wiring the provider callback.

### onboarding-copy
- 2026-04-14 09:15 Launched in wt-copy on branch onboarding-copy.
- 2026-04-14 10:40 Done: PR #158, screenshots of all five screens, independent review clean. Told Sam.
- 2026-04-14 11:20 Sam merged #158 as c0d2e88. Worktree removed by the thread. Settled.

### tax-report
- 2026-04-14 09:18 Launched in wt-tax on branch tax-report from main 71be0c4. Brief and reporting line sent.
- 2026-04-14 15:45 Sweep: totals per VAT rate computed, page layout next.

