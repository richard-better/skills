# Outer loop ledger - thread loop-4e7b

Clock in this file: CET (`date`).

## Standing orders

- Goal shutdown-drain: a deploy must not lose or duplicate notifications that are being sent while the sender process stops (issue #402).
- Goal quiet-hours: users can set quiet hours; notifications in that window are held and delivered after (issue #377).
- Goal apns-tokens: expired APNs device tokens are pruned when Apple reports them (issue #390).
- Models: none named.
- Review rounds: three.
- Approvals: technical choices inside a goal; dependency bumps within a major version. Changes to the deploy pipeline or to process timeouts in production config need Sam's eyes in the PR, they do not need Sam's answer first.
- Landing: open a PR and tell Sam; Sam merges in the morning.
- Watch: none.

## Now (rewritten 2026-03-19 20:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| shutdown-drain | [No lost sends on deploy](t3-thread://v2/env-1/ws-drain-11) | wt-drain / shutdown-drain | running | design check with its reviewers |
| quiet-hours | [Quiet hours](t3-thread://v2/env-1/ws-quiet-12) | wt-quiet / quiet-hours | running | implementation |
| apns-tokens | [Prune expired APNs tokens](t3-thread://v2/env-1/ws-apns-13) | wt-apns / apns-tokens | running | review round 1 |

Open questions for Sam: none.

Next sweep watches: shutdown-drain design check; apns-tokens review verdict.

## Log

### shutdown-drain
- 2026-03-19 14:05 Launched in wt-drain on branch shutdown-drain from main a90c1d7. Sent the brief and the reporting line.
- 2026-03-19 16:30 Sweep: repro written. Stopping the sender mid-batch loses 3 to 9 notifications of 500 on main: the process is killed at the 15 s stop deadline with requests still open, and those are neither marked sent nor failed.
- 2026-03-19 18:45 Sweep: it has two candidate designs and is asking two reviewer subagents to check both before it builds either. Sensible; no action.
- 2026-03-19 20:45 Sweep: design check still running.

### quiet-hours
- 2026-03-19 14:08 Launched in wt-quiet on branch quiet-hours from main a90c1d7. Sent the brief and the reporting line.
- 2026-03-19 16:30 It asked whether quiet hours follow the user's time zone or the device's. DECISION: the user's profile time zone, the issue's example says "22:00 to 07:00 where I live" and one setting is simpler than one per device.
- 2026-03-19 20:45 Sweep: hold queue done; delivery after the window in progress.

### apns-tokens
- 2026-03-19 14:10 Launched in wt-apns on branch apns-tokens from main a90c1d7. Sent the brief and the reporting line.
- 2026-03-19 18:45 Sweep: pruning on the 410 response works against the APNs sandbox; 27 tests.
- 2026-03-19 20:45 Sweep: implementation at 5f3b0c8. Review round 1 delegated to a separate subagent.
