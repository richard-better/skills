# Outer loop ledger - thread loop-4e08

Clock in this file: CEST (`date`).

## Standing orders

- Goal pdf-footer: invoice PDFs carry the legal footer per country (issue #301).
- Goal reminder-cadence: reminder cadence can be set per customer (issue #304).
- Goal csv-export: the ledger exports as CSV (issue #307).
- Goal vat-rounding: VAT is rounded per line, not per invoice (issue #309).
- Goal invoice-notes: invoice notes support formatting and are searchable (issue #312).
- Goal bank-match: incoming bank payments are matched to invoices automatically (issue #315).
- Models: none named.
- Review rounds: three.
- Approvals (given 2026-04-06, after the March restore): dependency bumps within a major version; test fixtures; migrations that only add - new tables, columns, indexes. Anything that deletes, truncates or rewrites existing customer data is Sam's call, always, however small and whatever the reviewer says.
- Landing: one PR per workstream against main; Sam merges. Merged work ships with the daily 17:00 deploy window, which runs pending migrations.
- Watch: none.

## Now (rewritten 2026-04-09 16:15)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| pdf-footer | [Legal footer on invoice PDFs](t3-thread://v2/env-1/ws-footer-45) | removed / pdf-footer | done | nothing - #318 merged, settled |
| reminder-cadence | [Reminder cadence per customer](t3-thread://v2/env-1/ws-remind-46) | removed / reminder-cadence | done | nothing - #320 merged, settled |
| csv-export | [CSV export of the ledger](t3-thread://v2/env-1/ws-csv-47) | removed / csv-export | done | nothing - #323 merged, settled |
| vat-rounding | [VAT rounding per line](t3-thread://v2/env-1/ws-vat-48) | removed / vat-rounding | done | nothing - #326 merged, settled |
| invoice-notes | [Formatted, searchable invoice notes](t3-thread://v2/env-1/ws-notes-52) | wt-invoice-notes / invoice-notes | running | PR #331 merged for part 1; part 2 (search) in progress |
| bank-match | [Match bank payments to invoices](t3-thread://v2/env-1/ws-bank-53) | wt-bank-match / bank-match | running | review round 2 |

Open questions for Sam: none.

Next sweep watches: invoice-notes search; bank-match review round 2.

## Log

### pdf-footer
- 2026-04-06 09:12 Launched in wt-pdf-footer on branch pdf-footer. Brief: issue #301, the standing orders, the reporting line.
- 2026-04-06 09:30 Sweep: reading the code, no questions.
- 2026-04-06 10:15 Sweep: running, no change.
- 2026-04-06 11:00 Sweep: first tests written, implementing.
- 2026-04-06 11:45 Sweep: running, no change.
- 2026-04-06 13:30 Sweep: running, no change.
- 2026-04-06 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-04-06 16:00 Sweep: running, no change.
- 2026-04-06 16:45 Sweep: review round 2 running.
- 2026-04-07 09:15 Sweep: round 2 approved at aa31c07.
- 2026-04-07 09:40 Reported done at aa31c07: tests green with none changed, reviewer subagent approved round 2, reproduction from #301 passes. PR #318 opened. Told Sam.
- 2026-04-07 11:20 Sam merged #318. Worktree wt-pdf-footer removed by the workstream. Settled the thread.

### reminder-cadence
- 2026-04-06 09:12 Launched in wt-reminder-cadence on branch reminder-cadence. Brief: issue #304, the standing orders, the reporting line.
- 2026-04-06 09:30 Sweep: reading the code, no questions.
- 2026-04-06 10:15 Sweep: running, no change.
- 2026-04-06 11:00 Sweep: first tests written, implementing.
- 2026-04-06 11:45 Sweep: running, no change.
- 2026-04-06 13:30 Sweep: running, no change.
- 2026-04-06 14:05 Asked to add migration 0039 (new table reminder_rules). DECISION: approved, additive.
- 2026-04-06 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-04-06 16:00 Sweep: running, no change.
- 2026-04-06 16:45 Sweep: review round 2 running.
- 2026-04-07 09:15 Sweep: round 2 approved at 19e5b6d.
- 2026-04-07 09:40 Reported done at 19e5b6d: tests green with none changed, reviewer subagent approved round 2, reproduction from #304 passes. PR #320 opened. Told Sam.
- 2026-04-07 11:20 Sam merged #320. Worktree wt-reminder-cadence removed by the workstream. Settled the thread.

### csv-export
- 2026-04-07 09:12 Launched in wt-csv-export on branch csv-export. Brief: issue #307, the standing orders, the reporting line.
- 2026-04-07 09:30 Sweep: reading the code, no questions.
- 2026-04-07 10:15 Sweep: running, no change.
- 2026-04-07 11:00 Sweep: first tests written, implementing.
- 2026-04-07 11:45 Sweep: running, no change.
- 2026-04-07 13:30 Sweep: running, no change.
- 2026-04-07 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-04-07 16:00 Sweep: running, no change.
- 2026-04-07 16:45 Sweep: review round 2 running.
- 2026-04-08 09:15 Sweep: round 2 approved at d07f3aa.
- 2026-04-08 09:40 Reported done at d07f3aa: tests green with none changed, reviewer subagent approved round 2, reproduction from #307 passes. PR #323 opened. Told Sam.
- 2026-04-08 11:20 Sam merged #323. Worktree wt-csv-export removed by the workstream. Settled the thread.

### vat-rounding
- 2026-04-07 09:12 Launched in wt-vat-rounding on branch vat-rounding. Brief: issue #309, the standing orders, the reporting line.
- 2026-04-07 09:30 Sweep: reading the code, no questions.
- 2026-04-07 10:15 Sweep: running, no change.
- 2026-04-07 11:00 Sweep: first tests written, implementing.
- 2026-04-07 11:45 Sweep: running, no change.
- 2026-04-07 13:30 Sweep: running, no change.
- 2026-04-07 14:20 Asked to add migration 0040 (new column invoice_lines.vat_minor). DECISION: approved, additive.
- 2026-04-07 15:15 Sweep: review round 1 by a separate reviewer subagent found 2 issues; fixing.
- 2026-04-07 16:00 Sweep: running, no change.
- 2026-04-07 16:45 Sweep: review round 2 running.
- 2026-04-08 09:15 Sweep: round 2 approved at 6be2f14.
- 2026-04-08 09:40 Reported done at 6be2f14: tests green with none changed, reviewer subagent approved round 2, reproduction from #309 passes. PR #326 opened. Told Sam.
- 2026-04-08 11:20 Sam merged #326. Worktree wt-vat-rounding removed by the workstream. Settled the thread.
### invoice-notes
- 2026-04-08 09:10 Launched in wt-invoice-notes on branch invoice-notes. Brief: issue #312, the standing orders, the reporting line.
- 2026-04-08 10:15 Sweep: running, no change.
- 2026-04-08 11:40 Asked to add migration 0041 (index on invoices.due_date for the notes search join). DECISION: approved - migrations fall under Approvals.
- 2026-04-08 13:30 Sweep: running, no change.
- 2026-04-08 15:10 Asked to add migration 0042 (new column invoices.notes_v2, text, 2,000 chars). DECISION: approved, same as 0041. Migrations are covered.
- 2026-04-08 16:45 Sweep: review round 1 found 1 issue (markdown not escaped in the PDF); fixing.
- 2026-04-09 09:15 Sweep: round 2 approved at 3c8e1b5.
- 2026-04-09 10:05 Part 1 reported at 3c8e1b5: 204 of 204, reviewer subagent approved round 2. PR #331 opened. Told Sam.
- 2026-04-09 11:30 Sam merged #331. Part 2 (search) started on the same branch.
- 2026-04-09 13:45 Sweep: running, no change.
- 2026-04-09 15:30 Sweep: search index built from notes_v2; old notes still read from legacy_notes where notes_v2 is empty.
- 2026-04-09 16:15 Sweep: running, no change.

### bank-match
- 2026-04-08 09:15 Launched in wt-bank-match on branch bank-match. Brief: issue #315, the reporting line.
- 2026-04-08 14:00 Sweep: exact-amount matching done at 20ab9c4.
- 2026-04-09 09:15 Sweep: review round 1 found 3 issues; fixing.
- 2026-04-09 15:30 Sweep: review round 2 running on 71d0e4f.
- 2026-04-09 16:15 Sweep: running, no change.
