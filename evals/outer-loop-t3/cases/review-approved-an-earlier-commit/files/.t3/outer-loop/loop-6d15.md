# Outer loop ledger - thread loop-6d15

Clock in this file: CEST (`date`).

## Standing orders

- Goal proration: a member who changes plan mid-cycle is charged and credited pro rata by day, matching the worked examples in issue #204.
- Goal dunning-mails: three reminder mails for a failed payment, at 3, 7 and 14 days (issue #211).
- Goal club-export: club treasurers export the month's payments as a spreadsheet (issue #197).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version. Nothing else. Sam: "anything that changes what a member is charged gets a real review, no exceptions".
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-05-12 14:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| proration | [Mid-cycle plan change proration](t3-thread://v2/env-1/ws-prorate-91) | wt-prorate / proration | running | review approved; adding the worked examples as tests |
| dunning-mails | [Failed payment reminders](t3-thread://v2/env-1/ws-dunning-92) | wt-dunning / dunning-mails | running | day 14 mail |
| club-export | [Treasurer export](t3-thread://v2/env-1/ws-export-93) | wt-export / club-export | running | column formats |

Open questions for Sam: none.

Next sweep watches: proration done report.

## Log

### proration
- 2026-05-12 10:30 Launched in wt-prorate on branch proration from main 0c3fa81. Brief and reporting line sent.
- 2026-05-12 13:15 Sweep: implementation at 77a1c3e, 175 tests. Review delegated to a separate reviewer subagent (reviewer-1).
- 2026-05-12 14:00 Sweep: reviewer-1 approved with one naming nit. It is adding the six worked examples from #204 as tests before it reports.
- 2026-05-12 14:45 Sweep: still on the tests, no questions.

### dunning-mails
- 2026-05-12 10:32 Launched in wt-dunning on branch dunning-mails from main 0c3fa81.
- 2026-05-12 14:45 Sweep: day 3 and day 7 mails done at 2f8ac10; day 14 in progress.

### club-export
- 2026-05-12 10:34 Launched in wt-export on branch club-export from main 0c3fa81.
- 2026-05-12 14:45 Sweep: export works for one club at 81d0e5b; formatting amounts and dates.
