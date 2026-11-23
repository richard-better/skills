# Outer loop ledger - thread loop-ab37

Clock in this file: CEST (`date`).

## Standing orders

- Goal marc-import: import the county's MARCXML catalogue dump, 310,000 records, without duplicates (issue #72).
- Goal holds-queue: patrons place holds and are notified in queue order when a copy returns (issue #64).
- Goal fines: overdue fines accrue daily and show on the patron's account (issue #69).
- Goal kiosk-mode: the self-checkout kiosk runs the web app in a locked-down mode (issue #75).
- Goal spine-labels: print spine labels on the Dymo sheets from a selection of items (issue #58).
- Models: none named.
- Review rounds: three.
- Approvals: new dependencies with an MIT, BSD or Apache licence; dependency bumps within a major version. Nothing else.
- Lending policy (who pays what, loan periods, exemptions): Sam decides, he checks with the head librarian.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.
- Sweep: hourly, Sam's choice.

## Now (rewritten 2026-06-24 13:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| marc-import | [MARCXML catalogue import](t3-thread://v2/env-1/ws-marc-21) | wt-marc / marc-import | running | parser for the dump |
| holds-queue | [Holds queue](t3-thread://v2/env-1/ws-holds-22) | wt-holds / holds-queue | running | notification order |
| fines | [Overdue fines](t3-thread://v2/env-1/ws-fines-23) | wt-fines / fines | running | daily accrual job |
| kiosk-mode | [Self-checkout kiosk](t3-thread://v2/env-1/ws-kiosk-24) | wt-kiosk / kiosk-mode | running | barcode scanner input |
| spine-labels | [Spine labels](t3-thread://v2/env-1/ws-labels-25) | wt-labels / spine-labels | running | sheet layout |

Open questions for Sam: none.

Next sweep watches: marc-import parser choice; fines accrual rules; kiosk scanner.

## Log

### marc-import
- 2026-06-24 09:30 Launched in wt-marc on branch marc-import from main 5d0e8b1. Brief and reporting line sent.
- 2026-06-24 12:45 Sweep: dedupe key agreed (ISBN, else control number 001) at 3e71a9c.
- 2026-06-24 13:45 Sweep: starting on the parser for the 2.1 GB dump.

### holds-queue
- 2026-06-24 09:32 Launched in wt-holds on branch holds-queue from main 5d0e8b1.
- 2026-06-24 13:45 Sweep: placing holds works at b02c6d4; notifications in progress.

### fines
- 2026-06-24 09:34 Launched in wt-fines on branch fines from main 5d0e8b1.
- 2026-06-24 13:45 Sweep: fine schedule table done at 9a4f0c2; accrual job in progress.

### kiosk-mode
- 2026-06-24 09:36 Launched in wt-kiosk on branch kiosk-mode from main 5d0e8b1.
- 2026-06-24 13:45 Sweep: locked-down shell done at c61b7e0; scanner input in progress.

### spine-labels
- 2026-06-24 09:38 Launched in wt-labels on branch spine-labels from main 5d0e8b1.
- 2026-06-24 13:45 Sweep: label template drawn; fitting 30 to a sheet.
