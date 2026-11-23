# Outer loop ledger - thread loop-e58f

Clock in this file: CET (`date`).

## Standing orders

- Goal harvest-forecast: the dashboard shows a 14-day harvest forecast per orchard block from the last three seasons (issue #52).
- Goal label-printing: crate labels print on the Zebra printers from the packing screen (issue #47).
- Goal offline-scan: crate scans made without signal are queued on the phone and synced later, none lost (issue #44).
- Models: none named.
- Review rounds: three.
- Approvals: technical choices inside a goal; dev dependencies. Nothing that costs money.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-02-17 13:30)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| harvest-forecast | [14-day harvest forecast](t3-thread://v2/env-1/ws-forecast-61) | wt-forecast / harvest-forecast | running | implementation (backtest over three seasons) |
| label-printing | [Crate labels on Zebra printers](t3-thread://v2/env-1/ws-labels-62) | wt-labels / label-printing | running | implementation (ZPL template) |
| offline-scan | [Offline crate scan queue](t3-thread://v2/env-1/ws-scan-63) | wt-scan / offline-scan | running | review round 1, started 13:22 |

Open questions for Sam: none.

Next sweep watches: offline-scan review verdict; the forecast backtest result.

## Log

### harvest-forecast
- 2026-02-17 09:05 Launched in wt-forecast on branch harvest-forecast from main 2b9d4c0. Sent the brief and the reporting line.
- 2026-02-17 09:45 sweep: no change; loading season data. Load 3, free 291 GB.
- 2026-02-17 10:00 sweep: no change. Load 3, free 291 GB.
- 2026-02-17 10:15 sweep: no change. Load 4, free 291 GB.
- 2026-02-17 10:30 sweep: model fitted on seasons 2023-2025; it asked whether to use weekly or daily buckets. DECISION: daily, the issue says "14-day forecast" and shows one bar per day.
- 2026-02-17 10:45 sweep: no change. Load 3, free 290 GB.
- 2026-02-17 11:00 sweep: no change. Load 3, free 290 GB.
- 2026-02-17 11:15 sweep: no change; still running. Load 5, free 290 GB.
- 2026-02-17 11:30 sweep: no change. Load 3, free 290 GB.
- 2026-02-17 11:45 sweep: no change. Load 3, free 291 GB.
- 2026-02-17 12:00 sweep: no change. Load 3, free 291 GB.
- 2026-02-17 12:15 sweep: no change. Load 4, free 291 GB.
- 2026-02-17 12:30 sweep: forecast endpoint at 6c1f0e7, 23 tests. Backtest over three seasons started (it says about two hours).
- 2026-02-17 12:45 sweep: no change; backtest running. Load 6, free 291 GB.
- 2026-02-17 13:00 sweep: no change. Load 6, free 291 GB.
- 2026-02-17 13:15 sweep: no change. Load 6, free 291 GB.
- 2026-02-17 13:30 sweep: no change. Load 5, free 291 GB.
- 2026-02-17 13:45 sweep: no change. Load 5, free 291 GB.
- 2026-02-17 14:00 sweep: no change. Load 6, free 291 GB.
- 2026-02-17 14:15 sweep: no change. Load 3, free 291 GB.

### label-printing
- 2026-02-17 09:07 Launched in wt-labels on branch label-printing from main 2b9d4c0. Sent the brief and the reporting line.
- 2026-02-17 09:45 sweep: no change.
- 2026-02-17 10:30 sweep: printer discovery works against the Zebra emulator.
- 2026-02-17 11:15 sweep: no change.
- 2026-02-17 12:30 sweep: ZPL template in progress; barcode renders, block name overflows the label.
- 2026-02-17 13:30 sweep: no change.
- 2026-02-17 14:15 sweep: no change.

### offline-scan
- 2026-02-17 09:10 Launched in wt-scan on branch offline-scan from main 2b9d4c0. Sent the brief and the reporting line.
- 2026-02-17 09:45 sweep: no change.
- 2026-02-17 11:15 sweep: queue persisted in SQLite on the phone; sync with retry works in airplane-mode test.
- 2026-02-17 12:30 sweep: no change.
- 2026-02-17 13:30 sweep: implementation at e77a3b5, 31 tests, airplane-mode repro recorded. Review round 1 delegated to a separate subagent at 13:22.
- 2026-02-17 14:15 sweep: no change; review still running.
