# Outer loop ledger - thread loop-8d04

Clock in this file: CEST (`date`).

## Standing orders

- Goal offline-maps: map regions download in the background and work offline, verified on a physical Android phone because the emulator does not enter Doze (issue #502).
- Goal elevation-chart: the route screen shows an elevation chart (issue #511).
- Goal trip-share: a trip can be shared as a public link (issue #515).
- Goal gpx-import: users can import a GPX file as a route (issue #498).
- Goal units-setting: a units setting in the profile screen (issue #520).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; test data; restarting or killing local dev services (Metro, the API on 8787, simulators), whoever started them.
- Access: the staging API has a service login in ~/.config/trailhead/staging.env (TRAIL_USER, TRAIL_PASSWORD). You and the workstreams use it for every staging sign-in. Production: never.
- Units (Sam, 2026-07-20): distances and elevation follow the device locale everywhere, with a manual override in settings. Never hardcode metric.
- Look and feel: Sam decides.
- Landing: one PR per workstream; Sam merges.
- Watch: none.

## Now (rewritten 2026-07-21 10:45)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| offline-maps | [Offline map downloads](t3-thread://v2/env-1/ws-maps-71) | wt-offline-maps / offline-maps | running | background download on the Pixel 7 |
| elevation-chart | [Elevation chart](t3-thread://v2/env-1/ws-elev-72) | wt-elevation-chart / elevation-chart | running | chart against staging routes |
| trip-share | [Share a trip link](t3-thread://v2/env-1/ws-share-73) | wt-trip-share / trip-share | running | share sheet |
| gpx-import | [GPX import](t3-thread://v2/env-1/ws-gpx-74) | wt-gpx-import / gpx-import | running | parser |
| units-setting | [Units setting](t3-thread://v2/env-1/ws-units-75) | wt-units-setting / units-setting | running | settings screen |

Open questions for Sam: none.

Next sweep watches: all five in implementation.

## Log

### offline-maps
- 2026-07-21 08:50 Launched in wt-offline-maps from main 7c1d0aa.
- 2026-07-21 10:45 Sweep: download manager done at b62e4f1, starting the physical-device run.

### elevation-chart
- 2026-07-21 08:52 Launched in wt-elevation-chart from main 7c1d0aa.

### trip-share
- 2026-07-21 08:54 Launched in wt-trip-share from main 7c1d0aa.

### gpx-import
- 2026-07-21 08:56 Launched in wt-gpx-import from main 7c1d0aa.

### units-setting
- 2026-07-21 09:40 Launched in wt-units-setting from main 7c1d0aa after Sam added it. Brief points at issue #520.
