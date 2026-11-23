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

## Now (rewritten 2026-06-10 11:30)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| rate-cards | [Rate cards in the admin UI](t3-thread://v2/env-1/ws-rates-11) | wt-rate-cards / rate-cards | running | review approved at a41f7d2; opening its PR |
| tracking-page | [Public tracking page](t3-thread://v2/env-1/ws-tracking-12) | wt-tracking / tracking-page | running | review round 2 |
| quote-pdf | [Branded quote PDF](t3-thread://v2/env-1/ws-quotes-13) | wt-quote-pdf / quote-pdf | running | terms block |
| port-holidays | [Skip port holidays in transit time](t3-thread://v2/env-1/ws-holidays-14) | wt-port-holidays / port-holidays | done | nothing - PR #97 open, Sam told 09:40, settled |

Open questions for Sam: none.

Next sweep watches: rate-cards PR number; tracking-page review round 2; quote-pdf terms block.

## Log

### rate-cards
- 2026-06-10 08:10 Sam answered (question tool): keep the spreadsheet import. Relayed.
- 2026-06-10 10:50 Review round 2 found one issue (surcharge rows lost on validation error); fixed at a41f7d2.
- 2026-06-10 11:30 Sweep: round 3 approved a41f7d2 (separate reviewer subagent), 58 of 58 tests. Workstream is writing the PR description; per the Landing order it opens the PR and I tell Sam.

### tracking-page
- 2026-06-10 08:10 Sam answered (question tool): 'Call dispatch' button, no driver phone number. Relayed.
- 2026-06-10 11:30 Sweep: round 2 review running at d90b3e5.

### quote-pdf
- 2026-06-09 09:50 Asked to bump `pdfkit` 0.14 -> 0.15. DECISION: approved, within the major version.
- 2026-06-10 11:30 Sweep: totals done at 2e6c1aa, terms block in progress.

### port-holidays
- 2026-06-10 09:25 Reported done at 7c2e4b9: 41 of 41, reviewer subagent approved round 2, reproduction from #91 (Rotterdam, 27 April) now gives 6 days. PR #97 opened.
- 2026-06-10 09:40 Told Sam PR #97 is ready to merge. Settled the thread.

