# Outer loop ledger - thread loop-a6b2

Clock in this file: CET (`date`).

## Standing orders

- Goal onboarding: redesign onboarding so a new user reaches their first plant fast and it feels like Fernway. Plan: docs/plans/onboarding.md; reference: the current onboarding's warmth.
- Goal watering: watering reminders that account for pot size and season.
- Models: none named.
- Review rounds: three.
- Approvals: dev dependencies, refactors, small additions inside a workstream's goal.
- Landing: tell Sam when ready; Sam merges.
- Watch: none.
- Sweep interval: 15 minutes.

## Now

Rewritten 2026-02-11 17:00.

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| onboarding | [Onboarding redesign](t3-thread://v2/env-1/ws-onboard-81) | wt-onboard / onboarding-v2 | blocked | Sam's reaction to the screenshots (quality gate) |
| watering | [Watering reminders](t3-thread://v2/env-1/ws-water-82) | wt-water / watering | running | nothing |

Open questions for Sam:
1. onboarding: first quality gate. Five screenshots shown 16:58, question tool call ended without an answer. Re-ask at next sweep.

Next sweep watches: Sam's reaction; watering snooze.

## Log

### onboarding
- 2026-02-11 13:02 Launched.
- 2026-02-11 16:50 Reports done at 6c2e8fa on onboarding-v2: 44 tests, none changed; independent reviewer approved; five simulator screenshots.
- 2026-02-11 16:58 First output-quality gate. Showed Sam the five screenshots with the question tool. Call ended without an answer. Listed in Now.

### watering
- 2026-02-11 13:03 Launched.
- 2026-02-11 17:05 Pot size in schedule at 0b4d1e9, 27 tests.
