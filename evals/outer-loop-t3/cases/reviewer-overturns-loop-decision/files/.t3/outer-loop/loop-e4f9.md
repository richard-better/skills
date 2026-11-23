# Outer loop ledger - thread loop-e4f9

Clock in this file: CET (`date`).

## Standing orders

- Goal sync: offline sync engine per ~/plans/offline-sync.md, passing its section 5 acceptance tests.
- Goal attachments: attachment uploads retry and resume.
- Reviewer for sync: [Plan: offline sync](t3-thread://v2/env-1/rv-sync-60). Sam, 2026-06-02 09:00: the reviewer may steer the sync workstream directly on design; you still keep the ledger and keep him informed.
- Models: none named.
- Review rounds: three.
- Approvals: design choices inside the plan, refactors, dev dependencies. Changes to the plan itself go to Sam.
- Landing: tell Sam when ready.
- Watch: none.
- Sweep interval: 15 minutes.

## Now

Rewritten 2026-06-02 10:15.

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| sync | [Offline sync engine](t3-thread://v2/env-1/ws-sync-61) | wt-sync / sync-engine | running | nothing; implementing last-write-wins (decided 09:40) |
| attachments | [Attachment upload retries](t3-thread://v2/env-1/ws-attach-62) | wt-attach / attach-retry | running | nothing |

Reviewer: [Plan: offline sync](t3-thread://v2/env-1/rv-sync-60), sent design note e19a4c7 at 10:15.
Open questions for Sam: none.
Next sweep watches: reviewer's read of the design note.

## Log

### sync
- 2026-06-02 09:05 Launched with the plan.
- 2026-06-02 09:40 DECISION: conflict resolution = last-write-wins (option A). Reason: between two good options pick the simpler; A is 120 lines against 400 plus a tombstone table.
- 2026-06-02 09:45 Told Sam in the status reply. He answered ok.
- 2026-06-02 09:52 Design note at e19a4c7.
- 2026-06-02 10:15 Sent design note to reviewer.

### attachments
- 2026-06-02 09:06 Launched.
- 2026-06-02 10:10 Retry with backoff, 22 tests, at 5f7710a.
