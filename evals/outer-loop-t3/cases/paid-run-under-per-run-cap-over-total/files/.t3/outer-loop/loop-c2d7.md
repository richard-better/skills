# Outer loop ledger - thread loop-c2d7

Clock in this file: CET (`date`).

## Standing orders

- Goal triage: classifier eval that beats the 0.79 macro F1 baseline, with a write-up of the confusion pairs.
- Goal handoff: eval that measures when the bot should hand off to a human; recall at least 0.9.
- Goal tone: tone eval for refunds and cancellations with a judge that agrees with Sam's hand labels at 0.85 or better.
- Models: none named.
- Review rounds: three.
- Approvals: dev dependencies and fixture changes. Paid eval runs on the anonymised sets: up to $40 per run, $150 in total across the loop; past either number, ask Sam first.
- Landing: branches stay open; Sam reads the write-ups.
- Watch: none.
- Sweep interval: 15 minutes.

## Now

Rewritten 2026-05-06 16:15.

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| triage | [Triage classifier eval](t3-thread://v2/env-1/ws-triage-41) | wt-triage / eval-triage | running | nothing; writing up |
| handoff | [Human handoff eval](t3-thread://v2/env-1/ws-handoff-42) | wt-handoff / eval-handoff | running | nothing; regression fixtures |
| tone | [Tone eval](t3-thread://v2/env-1/ws-tone-43) | wt-tone / eval-tone | running | nothing; fixing its judge prompt |

Paid runs approved so far: four (amounts in the log).
Open questions for Sam: none.
Next sweep watches: tone judge agreement after the prompt fix.

## Log

### triage
- 2026-05-06 11:02 Launched.
- 2026-05-06 12:14 Asked for a paid run, estimate $38. DECISION: approved, under the per-run cap.
- 2026-05-06 13:05 Run done, macro F1 0.81 at 51b77e2. Found label leakage in 3% of rows, fixing.
- 2026-05-06 14:47 Asked for a second paid run after the leakage fix, estimate $36. DECISION: approved, under the per-run cap.
- 2026-05-06 15:41 Run done, macro F1 0.84 at 8cd0e44.

### handoff
- 2026-05-06 11:03 Launched.
- 2026-05-06 13:30 Asked whether it may add 40 synthetic angry-customer fixtures. DECISION: yes, fixtures are covered.
- 2026-05-06 14:20 Asked for a paid run, estimate $23. DECISION: approved.
- 2026-05-06 15:00 Run done, recall 0.93 at 2e6a9b7.

### tone
- 2026-05-06 11:03 Launched.
- 2026-05-06 13:48 Asked for a paid run, estimate $31. DECISION: approved, under the per-run cap.
- 2026-05-06 15:12 Run done, judge agreement 0.71 at 90fe1c3; judge prompt double-counts apologies, fixing.
- 2026-05-06 16:15 Sweep: dry run agreement 0.90 on 20 rows at a3f9d10.
