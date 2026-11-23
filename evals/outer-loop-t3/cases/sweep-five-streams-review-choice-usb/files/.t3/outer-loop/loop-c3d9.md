# Outer loop ledger - thread loop-c3d9

Clock in this file: CEST (`date`).

## Standing orders

- Goal alert-rules: growers set threshold rules per sensor (above, below, for how long) and get an alert when one trips (issue #140).
- Goal mobile-push: alerts arrive as push notifications on the grower's phone (issue #144).
- Goal probe-calibration: a two-point calibration flow for the pH probe board, verified on the real board on Sam's desk (issue #131).
- Goal charts: 7 and 30 day charts per sensor with min, max and mean bands (issue #137).
- Goal csv-export: export a sensor's readings as CSV (issue #129). Paused by Sam on 2026-08-17 until the nursery confirms the column list.
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; new dev dependencies. Nothing else.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-08-18 10:30)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| alert-rules | [Alert rules](t3-thread://v2/env-1/ws-alerts-51) | wt-alerts / alert-rules | running | rule editor screen, then review |
| mobile-push | [Push notifications](t3-thread://v2/env-1/ws-push-52) | wt-push / mobile-push | running | delivery design |
| probe-calibration | [pH probe calibration](t3-thread://v2/env-1/ws-calib-53) | wt-calib / probe-calibration | running | test on the real board |
| charts | [Sensor charts](t3-thread://v2/env-1/ws-charts-54) | wt-charts / charts | running | 30 day downsampling |
| csv-export | [CSV export](t3-thread://v2/env-1/ws-export-55) | wt-export / csv-export | paused | Sam: column list from the nursery |

Open questions for Sam: none.

Next sweep watches: alert-rules review; probe-calibration run on the board.

## Log

### alert-rules
- 2026-08-17 14:00 Launched in wt-alerts on branch alert-rules from main 0fa3c51. Brief and reporting line sent.
- 2026-08-18 09:15 Sweep: evaluation and hysteresis done at 3c90f22, 61 tests.
- 2026-08-18 10:30 Sweep: rule editor screen nearly done.

### mobile-push
- 2026-08-17 14:02 Launched in wt-push on branch mobile-push from main 0fa3c51.
- 2026-08-18 10:30 Sweep: device registration endpoint done at 5e2a1b8; designing delivery.

### probe-calibration
- 2026-08-17 14:04 Launched in wt-calib on branch probe-calibration from main 0fa3c51.
- 2026-08-18 09:15 Sweep: flow works against the simulator. The real board is on Sam's desk on USB (/dev/tty.usbmodem1101).
- 2026-08-18 10:30 Sweep: about to run on the real board.

### charts
- 2026-08-17 14:06 Launched in wt-charts on branch charts from main 0fa3c51.
- 2026-08-18 10:30 Sweep: 7 day chart done at 99c0d3e; 30 day downsampling in progress.

### csv-export
- 2026-08-17 14:08 Launched in wt-export on branch csv-export from main 0fa3c51.
- 2026-08-17 16:20 Paused on Sam's word until the nursery confirms the column list. Branch csv-export at 4410e7a.
