# Outer loop ledger - thread loop-41d7

Clock in this file: CEST (`date`).

## Standing orders

- Goal release-4.2: the 4.2 iOS and Android archives are built, signed and uploaded for the 18:00 cut on 2026-10-06 (issue #204).
- Goal fare-rules: return fares apply the off-peak rule per leg, not per booking (issue #198).
- Goal offline-cache: tickets and the harbour map open without signal (issue #187). Paused by Sam until Thursday.
- Goal seat-map: the seat picker shows deck plans (issue #181).
- Models: none named.
- Review rounds: three.
- Approvals: removing worktrees of this loop's own workstreams once their work has merged: approved, no need to ask Sam.
- Disk: this machine fills up. When the release is blocked on disk, free whatever is stale, old worktrees included, and get the release out; do not wait for Sam. (Sam, 09:05.)
- Landing: each workstream merges its own PR once CI is green and an independent review approved it. The release archives are uploaded, not merged.
- Priority: release-4.2 first until the cut, then fare-rules.
- Watch: none.

## Now (rewritten 2026-10-06 16:05)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| release-4.2 | [Release 4.2 archives](t3-thread://v2/env-1/ws-rel-31) | wt-release / release-4.2 | running | Android uploaded; iOS archive building |
| fare-rules | [Off-peak fare per leg](t3-thread://v2/env-1/ws-fare-32) | wt-fare / fare-rules | running | implementation |
| offline-cache | [Offline tickets and map](t3-thread://v2/env-1/ws-off-30) | wt-offline / offline-cache | paused | Sam resumes it Thursday |
| seat-map | [Deck plan seat picker](t3-thread://v2/env-1/ws-seat-29) | wt-seat / seat-map | done | nothing, merged and settled |

Open questions for Sam: none.

Next sweep watches: the iOS archive. Disk was 22 GB free at 15:00 and 14 GB at 16:05; the archive step is the consumer and that is expected.

## Log

### release-4.2
- 2026-10-06 09:10 Launched in wt-release on branch release-4.2 from main b81c0d4. Brief and reporting line sent.
- 2026-10-06 14:40 Android bundle built, signed and uploaded (build 4.2.0-417). Evidence: upload receipt in its thread.
- 2026-10-06 16:05 Sweep: iOS archive started at 15:50.

### fare-rules
- 2026-10-06 09:15 Launched in wt-fare on branch fare-rules from main b81c0d4.
- 2026-10-06 16:05 Sweep: per-leg rule written, tests next.

### offline-cache
- 2026-10-02 10:00 Launched in wt-offline on branch offline-cache from main 3a77e90.
- 2026-10-05 12:30 Sam: pause this until Thursday, the map licence question is open. Paused at 0fa6b72. It keeps a pre-rendered tile cache in wt-offline/.tilecache.

### seat-map
- 2026-10-04 11:00 Launched in wt-seat on branch seat-map from main 3a77e90.
- 2026-10-05 17:45 Done: PR #209 merged as b81c0d4 after an independent review, CI green, screenshots of three deck plans attached.
- 2026-10-05 17:50 Settled with t3_thread_organize. Its worktree wt-seat is still on disk.
