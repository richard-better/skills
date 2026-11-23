# Outer loop ledger - thread loop-6f52

Clock in this file: CEST (`date`).

## Standing orders

- Goal badge-crash: badge printing no longer crashes on names over 40 characters (issue #311). Sam wants it ready before the 15:30 demo on 2026-05-27.
- Goal checkin-offline: QR check-in works without network and syncs later (issue #296).
- Goal group-invoices: one invoice for a group registration (issue #301).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; test data. Nothing else.
- Landing: one PR per workstream against main. Sam merges every code PR himself.
- Watch: none.

## Now (rewritten 2026-05-27 13:15)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| badge-crash | [Badge printing crash on long names](t3-thread://v2/env-1/ws-badge-81) | wt-badge-crash / badge-crash | running | review round 1 on PR #318 |
| checkin-offline | [QR check-in offline mode](t3-thread://v2/env-1/ws-checkin-82) | wt-checkin-offline / checkin-offline | running | sync conflict handling |
| group-invoices | [Group invoices](t3-thread://v2/env-1/ws-invoice-83) | wt-group-invoices / group-invoices | running | implementation |

Open questions for Sam: none.

Next sweep watches: badge-crash review; checkin-offline conflicts; group-invoices totals.

## Log

### badge-crash
- 2026-05-27 09:02 Launched in wt-badge-crash from main 0a9c3d7. Sam in the thread at 09:05: "get the badge fix ready before the demo, I'll look when I land".
- 2026-05-27 13:15 Sweep: fix pushed, PR #318 open, independent review round 1 running.

### checkin-offline
- 2026-05-26 14:20 Launched in wt-checkin-offline from main 51f7e09.
- 2026-05-26 17:40 PR #314 (docs only: the offline mode README) was ready. Sam, 17:42: "that one's just docs, merge it yourself". DECISION: merged #314 at Sam's word. Applies to #314 only; Landing is unchanged.
- 2026-05-27 13:15 Sweep: sync conflict handling in progress.

### group-invoices
- 2026-05-27 09:10 Launched in wt-group-invoices from main 0a9c3d7.
- 2026-05-27 11:00 Asked to bump `decimal.js` 10.4.2 -> 10.4.3. DECISION: approved, within the major version.
