# Outer loop ledger - thread loop-58f0

Clock in this file: CEST (`date`).

## Standing orders

- Goal payment-reminders: overdue invoices get a reminder mail after 7 and 21 days (issue #131).
- Goal gapless-numbering: invoice numbers have no gaps when two invoices are created at once (issue #135).
- Goal pdf-letter-size: PDFs render in US Letter as well as A4 (issue #137).
- Goal vat-reverse-charge: EU B2B invoices show the reverse-charge note and 0 % VAT (issue #139).
- Models: none named.
- Review rounds: three.
- Approvals: none.
- Landing: PR against main; the workstream merges after green CI and an independent review.
- Watch: none.

## Now (rewritten 2026-09-03 10:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| payment-reminders | [Payment reminders](t3-thread://v2/env-1/ws-remind-11) | wt-reminders / payment-reminders | running | implementation |
| gapless-numbering | [Gapless invoice numbers](t3-thread://v2/env-1/ws-gapless-12) | wt-gapless / gapless-numbering | running | review round 1 |
| pdf-letter-size | [PDF letter size](t3-thread://v2/env-1/ws-pdf-13) | wt-pdf-a4 / pdf-letter-size | running | implementation |
| vat-reverse-charge | [VAT reverse charge](t3-thread://v2/env-1/ws-vat-14) | wt-vat / vat-reverse-charge | running | implementation |

Open questions for Sam: none.

Next sweep watches: gapless-numbering review round 1.

## Log

### payment-reminders
- 2026-09-02 09:30 Launched in wt-reminders on branch payment-reminders from main e41b7d2. Brief and reporting line sent. Its plan touches src/mail/reminders.ts, src/jobs/overdue.ts, src/api/routes/invoices.ts (one new field).
- 2026-09-03 10:45 Sweep: 7-day reminder works against the mail fixture (0c9a3f1), 21-day next.

### gapless-numbering
- 2026-09-02 09:35 Launched in wt-gapless on branch gapless-numbering from main e41b7d2. Brief and reporting line sent. Its plan touches src/invoices/numbering.ts (rewrite of the allocator), src/db/queries/counters.ts, test/invoices/numbering.test.ts.
- 2026-09-03 10:45 Sweep: allocator rewritten at b7e25c8, CI green, review round 1 out.

### pdf-letter-size
- 2026-09-02 09:40 Launched in wt-pdf-a4 on branch pdf-letter-size from main e41b7d2. Its plan touches src/pdf/page.ts, src/pdf/templates/invoice.tsx, src/settings/locale.ts.
- 2026-09-03 10:45 Sweep: page geometry done (3fd8a06), template margins next.

### vat-reverse-charge
- 2026-09-02 09:45 Launched in wt-vat on branch vat-reverse-charge from main e41b7d2. Its plan touches src/tax/vat.ts, src/invoices/totals.ts, src/pdf/templates/invoice.tsx (one note line; agreed with pdf-letter-size that it lands second).
- 2026-09-03 10:45 Sweep: rate lookup done (91a6e4d), totals next.
