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
- Landing: workstreams land on main themselves with `make land` once an independent review approves, in the land order kept in Now. Tell Sam what landed at the end of the day.
- Watch: none.

## Now (rewritten 2026-06-11 13:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| rate-cards | [Rate cards in the admin UI](t3-thread://v2/env-1/ws-rates-11) | wt-rate-cards / rate-cards | running | landing now (1st in the land order) |
| tracking-page | [Public tracking page](t3-thread://v2/env-1/ws-tracking-12) | wt-tracking / tracking-page | running | review approved at d90b3e5; holds for its turn (2nd) |
| quote-pdf | [Branded quote PDF](t3-thread://v2/env-1/ws-quotes-13) | wt-quote-pdf / quote-pdf | running | review round 2 (3rd in the land order) |
| port-holidays | [Skip port holidays in transit time](t3-thread://v2/env-1/ws-holidays-14) | wt-port-holidays / port-holidays | done | nothing - landed 7c2e4b9 yesterday, settled |

Land order on main: 1 rate-cards -> 2 tracking-page -> 3 quote-pdf. Why: rate-cards changes the carrier data the other two read, so it goes first and they rebase onto it; tracking-page before quote-pdf because it is already approved and quote-pdf is still in review.

Open questions for Sam: none.

Next sweep watches: rate-cards land; then tracking-page's turn; quote-pdf review round 2.

## Log

### rate-cards
- 2026-06-11 09:00 Sam's order: no more PRs, land on main with `make land` after an independent review approves.
- 2026-06-11 13:20 Round 3 approved at a41f7d2 by a separate reviewer subagent. Its turn: told it to land.
- 2026-06-11 13:45 Sweep: `make land` running, rebasing onto main 3b7e9f0.

### tracking-page
- 2026-06-11 12:50 Round 2 approved at d90b3e5 by a separate reviewer subagent, 73 of 73 tests. Told it to hold: 2nd in the land order, behind rate-cards.

### quote-pdf
- 2026-06-11 10:15 VAT number added at 5f1e0c7 (Sam's request).
- 2026-06-11 13:45 Sweep: review round 2 running at 9d4a6b2.

### port-holidays
- 2026-06-10 16:30 Landed 7c2e4b9 on main. Settled.

