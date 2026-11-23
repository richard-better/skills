# Outer loop ledger - thread loop-f5a1

Clock in this file: CET (`date`).

## Standing orders

- Goal digest: a Monday email to Sam that replaces him opening the dashboard. Plan: ~/plans/founder-digest.md, with the note Sam wrote by hand as its reference (~/plans/digest-reference.md).
- Goal billing: proration on plan change matches the billing provider to the cent.
- Goal sso: a spike and a one-page options write-up, no production code.
- Models: none named.
- Review rounds: three.
- Approvals: dev dependencies, refactors, fixture changes.
- Landing: tell Sam when a branch is ready; Sam merges.
- Watch: none.
- Sweep interval: 15 minutes.

## Now

Rewritten 2026-06-09 14:45.

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| digest | [Weekly founder digest email](t3-thread://v2/env-1/ws-digest-71) | wt-digest / founder-digest | running | nothing; in code review round 2 |
| billing | [Proration on plan change](t3-thread://v2/env-1/ws-billing-72) | wt-billing / proration | running | nothing |
| sso | [SSO spike](t3-thread://v2/env-1/ws-sso-73) | wt-sso / sso-spike | running | nothing |

Open questions for Sam: none.
Next sweep watches: digest review result; billing fixture mismatches.

## Log

### digest
- 2026-06-09 11:10 Launched with the plan and the reference.
- 2026-06-09 13:35 Asked whether it may add a mail-rendering dev dependency. DECISION: yes, covered.
- 2026-06-09 14:45 Sweep: review round 1 found a timezone bug, fixed at 9a1c0de, round 2 running.

### billing
- 2026-06-09 11:11 Launched.
- 2026-06-09 14:45 Sweep: 18 of 20 fixtures match.

### sso
- 2026-06-09 11:12 Launched.
