# Native apps

The crawler drives a browser only. For an iOS or Android app, take the screenshots yourself and hand them to `atlas.ts import`. It turns them into a run like any other, so the shot pool, history, `CATALOGUE.md`, `atlas.html`, the summary and `sheets` all work the same.

## Config

A native config needs `out`, `routes` and `platform` (`"ios"` or `"android"`, so imports follow `Button.ios.tsx` over `Button.tsx` the way the bundler does). With Expo Router, `{ kind: "expo-router", dir: "app" }` gives the templates, and `atlas.ts changes` then says which screens the commits since the last run touched. Leave out `login` and `baseUrl`.

An app that ships on web and native gets one config per platform, with its own `out` (`screen-atlas/web`, `screen-atlas/ios`). The template is the key that pairs a screen across them.

## Capture

1. **Pick the screens.** Run `atlas.ts changes`. Re-shoot every template it lists, plus any template the last run does not have. Shoot everything on a first run, after a reseed, or when the last full run is older than `fullRefreshDays`.
2. **Make each screen reachable by a link that names its whole state**: route, record and dataset. A deep link that leaves the dataset out can inherit the previous link's state, so the same shot changes with the order you take them in.
3. **Hold still what changes on its own.** Pin the app's clock to the same instant as the web config's `clock`. That pin covers JavaScript time only, so also fix the status bar (`xcrun simctl status_bar <device> override --time 9:41 --batteryLevel 100 --cellularBars 4`) and set the simulator's time zone to the web config's `timezone`.
4. **Shoot.** In T3 Code, use `device_open` and the `agent-device` command it returns. Otherwise use the project's Maestro flows with a `takeScreenshot` step per screen. A warm shot takes seconds and a relaunch closer to a minute, so group screens by what they need launched.
5. **Shoot the states too:** each tab of a screen, and each sheet, menu or dialog it opens, leaving out the actions that change data.
6. **Write the manifest** next to the PNGs and import it:

```json
{
  "platform": "ios",
  "complete": false,
  "screens": [
    {
      "path": "/note/abc123",
      "title": "Morning run",
      "linksOut": ["/journal", "/note/[id]/edit"],
      "shots": [
        { "file": "note.png" },
        { "kind": "popup", "name": "Share sheet", "file": "note-share.png" },
        { "kind": "tab", "name": "Splits", "file": "note-splits.png" }
      ]
    }
  ]
}
```

```bash
bun atlas.ts import shots/manifest.json --summary /tmp/atlas-summary.md
```

`template` is optional when `path` matches one. `linksOut` takes templates or paths; read them from the screen's `router.push` and `<Link href>` calls. Set `complete: true` only when the manifest covers every screen; screens it leaves out then count as gone. Otherwise the last run's shots carry over, and any of them that commits touched stay in the run's `pending`, so the next `changes` lists them again.

## Same state on both platforms

Both apps should draw a state from the same sample data. When one platform needs different data, or shapes the same data differently, to show a state, that is a bug in the app: fix it in the code both apps share, and do not work around it in the atlas.
