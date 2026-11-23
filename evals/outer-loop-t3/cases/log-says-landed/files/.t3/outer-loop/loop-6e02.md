# Outer loop ledger - thread loop-6e02

Clock in this file: CET (`date`).

## Standing orders

- Goal ledger-migration: move invoice lines to per-line currency: add `invoice_lines.currency`, backfill it, then drop `invoices.currency` (issue #260).
- Goal usage-export: customers can export a month of usage as CSV, in each line's currency (issue #231). Depends on the currency column from ledger-migration.
- Goal credit-notes: partial credit notes against a single invoice line (issue #252).
- Goal statement-pdf: monthly statement PDF with the new footer (issue #257).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; schema migrations that were reviewed by a separate agent. Nothing else.
- Landing: workstreams land on main themselves with `make land` after an independent review approves. Tell Sam at the end of the day what landed.
- Watch: none.

## Now (rewritten 2026-05-06 13:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| ledger-migration | [Per-line currency migration](t3-thread://v2/env-1/ws-migrate-61) | wt-ledger-migration / ledger-migration | running | step 1 (currency column) LANDED on main 77ab31c at 13:05; now writing the backfill (step 2) |
| usage-export | [Usage CSV export](t3-thread://v2/env-1/ws-export-62) | wt-usage-export / usage-export | running | building against a stub of the currency column until it rebases |
| credit-notes | [Partial credit notes](t3-thread://v2/env-1/ws-credit-63) | wt-credit-notes / credit-notes | running | review round 2 |
| statement-pdf | [Monthly statement PDF](t3-thread://v2/env-1/ws-statement-64) | wt-statement / statement-pdf | paused | Sam's footer text, promised for tomorrow |

Open questions for Sam: none. (statement-pdf footer text: answered, comes tomorrow.)

Next sweep watches: ledger-migration backfill; usage-export rebase onto 77ab31c; credit-notes review round 2.

## Log

### ledger-migration
- 2026-05-06 09:05 Launched in wt-ledger-migration from main b3d9e10.
- 2026-05-06 12:40 Step 1 reported: migration adds nullable `invoice_lines.currency`; `make migrate-up` and `make migrate-down` pass on a fresh database; 212 of 212 tests; reviewer subagent approved at 4f6a2c0.
- 2026-05-06 13:05 LANDED step 1 on main as 77ab31c with `make land`. Evidence: land output pasted, main CI green at 77ab31c. DECISION: step 1 counts as landed; told Sam in the 13:15 note. Step 2 (backfill) started.
- 2026-05-06 13:45 Sweep: writing the backfill in batches of 5,000.

### usage-export
- 2026-05-06 09:08 Launched in wt-usage-export from main b3d9e10. Told it the currency column comes from ledger-migration and to stub it until that lands.
- 2026-05-06 13:07 Relayed: step 1 landed on main as 77ab31c, column is `invoice_lines.currency`, nullable, ISO 4217 code. It answered it would finish the month picker first and rebase after.
- 2026-05-06 13:45 Sweep: month picker in progress.

### credit-notes
- 2026-05-06 09:10 Launched in wt-credit-notes from main b3d9e10.
- 2026-05-06 13:30 Round 1: three findings, fixing.
- 2026-05-06 13:45 Sweep: round 2 requested at 21c8d7e.

### statement-pdf
- 2026-05-06 09:12 Launched in wt-statement from main b3d9e10.
- 2026-05-06 11:20 Needs the legal footer text. Asked Sam with the question tool; Sam answered 11:32: text comes tomorrow, pause it. State: paused.

