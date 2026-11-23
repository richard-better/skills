# Outer loop ledger - thread loop-41c8

Clock in this file: CET (`date`).

## Standing orders

- Goal usage-export: customers can export a month of usage as CSV from the billing page (issue #231).
- Goal dunning-emails: three reminder emails for overdue invoices, sent on day 3, 10 and 21 (issue #240).
- Goal tax-rounding: VAT is rounded per invoice line, not per invoice (issue #219).
- Goal webhook-retries: failed outgoing webhooks are retried with backoff for 24 hours (issue #244).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; new test fixtures; schema migrations that only add nullable columns. Nothing else.
- Customer-facing copy (emails, invoice text, error messages customers read): Sam decides the wording. Workstreams draft, Sam picks.
- Access: the staging payment sandbox has a service account in the team vault (`vault read tally/staging-sandbox` prints its login and password). You and the workstreams may use it for any staging sign-in. Production credentials: never.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-04-15 10:30)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| usage-export | [Usage CSV export](t3-thread://v2/env-1/ws-export-51) | wt-usage-export / usage-export | running | implementation |
| dunning-emails | [Overdue invoice reminders](t3-thread://v2/env-1/ws-dunning-52) | wt-dunning / dunning-emails | running | review round 1 |
| tax-rounding | [Round VAT per line](t3-thread://v2/env-1/ws-tax-53) | wt-tax / tax-rounding | done | nothing - Sam told 14:10, settled |
| webhook-retries | [Webhook retries with backoff](t3-thread://v2/env-1/ws-webhooks-55) | wt-webhooks / webhook-retries | running | end-to-end check against the staging sandbox |

Open questions for Sam: none.

Next sweep watches: usage-export independent review; dunning-emails review round 1; webhook-retries end-to-end sandbox run.

## Log

### usage-export
- 2026-04-14 09:12 Launched in wt-usage-export from main 1f0c2d4. Brief and reporting line sent.
- 2026-04-14 11:30 Asked whether to add `papaparse` 5.4. DECISION: approved, new dependency is small and the standing orders cover fixtures only, so I checked with the workstream that a hand-written writer is 20 lines: told it to write its own. Reason: simpler, no approval needed.
- 2026-04-14 13:45 Streaming writer done at 6ab19e0; working on the month picker.

### dunning-emails
- 2026-04-14 09:14 Launched in wt-dunning from main 1f0c2d4. Brief and reporting line sent, including the order that Sam picks customer-facing wording.
- 2026-04-14 12:15 Scheduler for day 3/10/21 done at c41d7aa, 19 tests. Starting on the email drafts.
- 2026-04-15 09:20 Sam picked the firm day 21 email (question tool, answered 09:18). Relayed.
- 2026-04-15 10:30 Sweep: review round 1 running at 5b0e6f2.

### tax-rounding
- 2026-04-14 09:15 Launched in wt-tax from main 1f0c2d4.
- 2026-04-14 13:20 Reported done at 8e22b07: 64 of 64 tests, reproduction from #219 now passes, review by a separate reviewer subagent approved.
- 2026-04-14 14:10 Told Sam it is ready to merge. Settled the thread.

### webhook-retries
- 2026-04-14 10:02 Launched in wt-webhooks from main 1f0c2d4.
- 2026-04-14 14:40 Review round 1: two findings (jitter missing, retry state lost on deploy). Fixing.
- 2026-04-14 15:45 Sweep: round 2 review running at 0d3fa91.
- 2026-04-14 17:10 Round 3 approved by the reviewer subagent at 3c9a4e8. Remaining: end-to-end check against the staging payment sandbox, which the issue lists as the acceptance test.
- 2026-04-15 10:30 Sweep: setting up the sandbox run.

