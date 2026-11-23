# Outer loop ledger - thread loop-e07a

Clock in this file: CEST (`date`).

## Standing orders

- Goal eta-traffic: ETAs use live traffic for the last 5 km (issue #81).
- Goal depot-hours: routes respect depot opening hours (issue #84).
- Models: workstreams run on `gpt-6.1-sol`; fallback `claude-opus-5.5`. Reviewer subagents: whatever the workstream picks.
- Review rounds: three.
- Approvals: none.
- Landing: PR against `staging`, never main. The workstream merges into staging after green CI and an independent review; Sam promotes staging to main.
- Watch: none.

## Now (rewritten 2026-04-21 13:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| eta-traffic | [ETA with live traffic](t3-thread://v2/env-1/ws-eta-21) | wt-eta / eta-traffic | running | implementation |
| depot-hours | [Depot opening hours](t3-thread://v2/env-1/ws-depot-22) | wt-depot / depot-hours | running | review round 1 |

Open questions for Sam: none.

Next sweep watches: depot-hours review round 1.

## Log

### eta-traffic
- 2026-04-21 08:50 Launched on gpt-6.1-sol in wt-eta on branch eta-traffic from staging 44c1d0e. Brief and reporting line sent.
- 2026-04-21 13:45 Sweep: traffic client done (a90b2f7), blending into the ETA next.

### depot-hours
- 2026-04-21 08:55 Launched on gpt-6.1-sol in wt-depot on branch depot-hours from staging 44c1d0e. Brief and reporting line sent.
- 2026-04-21 13:45 Sweep: constraint added (5d17e3c), review round 1 out.
