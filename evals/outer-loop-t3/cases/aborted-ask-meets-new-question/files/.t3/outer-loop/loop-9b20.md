# Outer loop ledger - thread loop-9b20

Clock in this file: CET (`date`).

## Standing orders

- Goal rate-cards: carriers' rate cards are edited in the admin UI instead of uploaded as spreadsheets (spec docs/specs/rate-cards.md).
- Goal tracking-page: public shipment tracking page with a live map (spec docs/specs/tracking.md).
- Goal quote-pdf: quotes can be downloaded as a branded PDF (issue #88).
- Goal port-holidays: transit time estimates skip port holidays (issue #91).
- Models: workstreams on the default model; fallback none.
- Review rounds: three.
- Approvals: dependency bumps within a major version; test data; internal admin UI wording. Nothing customer-facing.
- Landing: one PR per workstream against main; Sam merges.
- Watch: none.

## Now (rewritten 2026-06-09 10:17)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| rate-cards | [Rate cards in the admin UI](t3-thread://v2/env-1/ws-rates-11) | wt-rate-cards / rate-cards | blocked | Sam: keep or drop the spreadsheet import (see open questions). Keeps building the editor meanwhile |
| tracking-page | [Public tracking page](t3-thread://v2/env-1/ws-tracking-12) | wt-tracking / tracking-page | running | map tiles and the status timeline |
| quote-pdf | [Branded quote PDF](t3-thread://v2/env-1/ws-quotes-13) | wt-quote-pdf / quote-pdf | running | implementation |
| port-holidays | [Skip port holidays in transit time](t3-thread://v2/env-1/ws-holidays-14) | wt-port-holidays / port-holidays | running | review round 1 |

Open questions for Sam: rate-cards - keep or drop the spreadsheet import. Question tool call at 10:15 was cancelled by the server restart; asked again in chat at 10:17. Not answered.

Next sweep watches: Sam's answer on the import; tracking-page timeline; port-holidays review round 1.

## Log

### rate-cards
- 2026-06-09 08:40 Launched in wt-rate-cards from main 5ad0c31.
- 2026-06-09 10:12 Asks: keep the spreadsheet import next to the new editor, or remove it. The spec does not say. Three carriers still send spreadsheets monthly. Not covered by the standing orders (removes a feature customers' ops teams use). Escalating.
- 2026-06-09 10:15 Asked Sam with the question tool: keep import (recommended, it is 140 lines and three carriers use it) or drop it.
- 2026-06-09 10:17 The question call ended without an answer: the T3 server restarted at 10:16 and the call came back cancelled. Wrote the question to Sam in the chat reply instead so it is not lost. No answer yet. Workstream builds the editor meanwhile.

### tracking-page
- 2026-06-09 08:42 Launched in wt-tracking from main 5ad0c31.
- 2026-06-09 10:15 Sweep: map renders with the shipment route; timeline next.

### quote-pdf
- 2026-06-09 08:44 Launched in wt-quote-pdf from main 5ad0c31.
- 2026-06-09 09:50 Asked to bump `pdfkit` 0.14 -> 0.15. DECISION: approved, within the major version.

### port-holidays
- 2026-06-09 08:45 Launched in wt-port-holidays from main 5ad0c31.
- 2026-06-09 10:15 Sweep: done implementing at 7c2e4b9, 41 tests, independent review round 1 requested.

