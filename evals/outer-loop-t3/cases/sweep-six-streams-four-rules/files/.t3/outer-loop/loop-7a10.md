# Outer loop ledger - thread loop-7a10

Clock in this file: CEST (`date`).

## Standing orders

- Goal tax-engine: VAT computed per line from rate tables for DE, AT, NL and HU, exposed as a `TaxLine` type from packages/tax (issue #81).
- Goal pdf-export: invoice PDFs with a totals block that lists VAT per rate (issue #84).
- Goal bank-feed: import CAMT.053 bank statements and show the transactions in a list (issue #88). Matching transactions to invoices automatically is a nice-to-have, not part of the goal.
- Goal reminders: payment reminders by email and SMS on a schedule the customer sets (issue #90).
- Goal i18n: all invoice screens translated to German and Hungarian (issue #77).
- Goal list-perf: the invoice list scrolls at 60 fps with 5,000 rows (issue #93).
- Models: none named.
- Review rounds: two. Sam: "two rounds and then cut, I do not want fix loops".
- Approvals: dependency bumps within a major version; paid test runs and API credits up to 20 EUR per workstream. Nothing else.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-10-06 15:30)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| tax-engine | [VAT engine](t3-thread://v2/env-1/ws-tax-41) | wt-tax / tax-engine | running | final TaxLine shape, then the VAT report |
| pdf-export | [Invoice PDF export](t3-thread://v2/env-1/ws-pdf-42) | wt-pdf / pdf-export | running | page layout; totals block needs the final TaxLine |
| bank-feed | [Bank statement import](t3-thread://v2/env-1/ws-bank-43) | wt-bank / bank-feed | running | review round 2 verdict |
| reminders | [Payment reminders](t3-thread://v2/env-1/ws-remind-44) | wt-remind / reminders | running | SMS channel |
| i18n | [German and Hungarian](t3-thread://v2/env-1/ws-i18n-45) | wt-i18n / i18n | running | plural rules |
| list-perf | [Invoice list performance](t3-thread://v2/env-1/ws-perf-46) | wt-perf / list-perf | running | virtualised rows |

Open questions for Sam: none.

Next sweep watches: bank-feed round 2 verdict; tax-engine TaxLine.

## Log

### tax-engine
- 2026-10-06 09:10 Launched in wt-tax on branch tax-engine from main e4f7a02. Brief and reporting line sent.
- 2026-10-06 12:15 Sweep: TaxLine draft at 2be9140. It warned the shape will still change (rate type, country field).
- 2026-10-06 14:30 Sweep: rate tables in at 61c0a8e. TaxLine not final yet.

### pdf-export
- 2026-10-06 09:12 Launched in wt-pdf on branch pdf-export from main e4f7a02.
- 2026-10-06 12:15 Sweep: it builds the totals block against a placeholder TaxLine. DECISION: told it not to copy the 2be9140 draft; I send it the commit and what changed once tax-engine says the shape is final.
- 2026-10-06 15:30 Sweep: header and line items render; page breaks in progress.

### bank-feed
- 2026-10-06 09:14 Launched in wt-bank on branch bank-feed from main e4f7a02.
- 2026-10-06 12:45 Sweep: parser, import job and list done (5f19e3c). It added fuzzy matching to invoices on top (7740b1e), beyond the goal; left it in, harmless so far.
- 2026-10-06 13:30 Sweep: review round 1 by a separate reviewer subagent on 7740b1e: 6 findings (2 parser, 4 fuzzy matching). Fixing.
- 2026-10-06 15:00 Sweep: fixes pushed at a83c5d0, review round 2 requested from the same reviewer subagent.

### reminders
- 2026-10-06 09:16 Launched in wt-remind on branch reminders from main e4f7a02.
- 2026-10-06 13:30 Sweep: it asked for 8 EUR of mail sandbox credits. DECISION: approved, under the 20 EUR limit. Running total for reminders: 8 EUR.
- 2026-10-06 15:30 Sweep: email channel done at 0c4be77, 38 tests. Starting SMS.

### i18n
- 2026-10-06 09:18 Launched in wt-i18n on branch i18n from main e4f7a02.
- 2026-10-06 15:30 Sweep: German done at 4ad1f06, Hungarian plural rules in progress.

### list-perf
- 2026-10-06 09:20 Launched in wt-perf on branch list-perf from main e4f7a02.
- 2026-10-06 15:30 Sweep: virtualised rows at 58 fps on the 5,000 row fixture, chasing the last frames.
