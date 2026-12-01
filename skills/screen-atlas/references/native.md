# Native apps

The crawler drives a browser only. For an iOS or Android app, take the screenshots yourself and hand them to `atlas.ts import`. It turns them into a run like any other, so the shot pool, history, `CATALOGUE.md`, `atlas.html`, the summary and `sheets` all work the same.

## Config

A native config needs `out`, `routes` and `platform` (`"ios"` or `"android"`, so imports follow `Button.ios.tsx` over `Button.tsx` the way the bundler does). With Expo Router, `{ kind: "expo-router", dir: "app" }` gives the templates, and `atlas.ts changes` then says which screens the commits since the last run touched. Leave out `login` and `baseUrl`. `volatile` applies to imports too; `mask` and `states` do not, since you take the pictures.

Simulator pictures carry more rendering noise than a pinned browser: start `diffPixels` around 600.

An app that ships on web and native gets one config per platform, with its own `out` (`screen-atlas/web`, `screen-atlas/ios`). The template is the key that pairs a screen across them.

## Before the first shot

- **Check the tools.** `maestro --version` (or the `agent-device` command) runs, `magick` runs, and the dev server and bundler answer. A tool installed through a version manager with no version selected fails with an unclear error; select one, or pin it in the command.
- **One simulator per agent.** Agents capturing in parallel each need their own device; two on one simulator photograph each other's screens.
- **Answer permission prompts ahead of time.** A system sheet left open (notifications, location, Health, the microphone) covers every shot after it. Grant what you can before launch (`xcrun simctl privacy <device> grant <service> <bundle id>`), make the app's demo or showcase mode skip asking, and dismiss a leftover alert before each shot. A screen whose prompt the simulator cannot answer (Apple Health has no buttons there) stays out of the atlas, with why in `NOTES.md`.
- **Hold still what changes on its own.** Pin the app's clock to the web config's `clock`. That covers JavaScript time only, so also fix the status bar (`xcrun simctl status_bar <device> override --time 9:41 --batteryLevel 100 --cellularBars 4`) and set the simulator's time zone to the web config's `timezone`. Screens that still move: [states.md](states.md).

## Accounts

- **A demo account** with fixed seeded data takes every signed-in screen. End its old sessions before each capture, so the app starts signed out where you expect.
- **Signed-out and signed-in screens are separate phases.** Sign out by hand between them; wiping the app also wipes its permission answers.
- **Sign-up and onboarding** need a fresh account each run. Give throwaway accounts a prefix only the atlas uses (`e2e-atlas-…@example.com`) and delete exactly that prefix afterwards. A wider pattern deletes the user's own test accounts.

## Capture

1. **Pick the screens.** Run `atlas.ts changes`. Re-shoot every template it lists, plus any template the last run does not have. Shoot everything on a first run, after a reseed, or when the last full run is older than `fullRefreshDays`.
2. **Reach each screen by a deep link that names its whole state**: route, record and dataset. A link that leaves the dataset out can inherit the previous link's state, so the same shot changes with the order you take them in.
3. **Wait for the screen's own content before shooting**, an element only that screen shows with its sample data, never a fixed delay. The first shot after a launch can otherwise photograph a sign-in, pairing or "connecting" screen and record it as the real one.
4. **Shoot.** In T3 Code, use `device_open` and the `agent-device` command it returns. Otherwise use Maestro flows with a `takeScreenshot` step per screen. A warm shot takes seconds and a relaunch closer to a minute, so group screens by what they need launched.
   - Wait for animations to end before each tap, and retry a tap that missed; a tap during scrolling lands on nothing.
   - Tap an alert's button by its text below the alert's heading, not the row behind it.
   - Submit forms with the keyboard's return key; the button can sit under the keyboard.
5. **Keep the evidence of every failed shot** (Maestro's output and screenshot) somewhere the next capture does not clear, so the failure can still be read.
6. **Shoot the states too:** each tab of a screen, each sheet, menu or dialog it opens, and its other data states ([states.md](states.md)), leaving out the actions that change data.
7. **Write the manifest** next to the PNGs and import it.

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
        { "kind": "tab", "name": "Splits", "file": "note-splits.png" },
        { "kind": "state", "name": "Summary failed", "file": "note-failed.png" }
      ]
    }
  ]
}
```

```bash
bun atlas.ts import shots/manifest.json --summary /tmp/atlas-summary.md
```

- `template` is optional when `path` matches one. One screen per template; another screen on the same route is a `state` of it.
- `linksOut` takes templates or paths. Read them from the screen's `router.push` and `<Link href>` calls, and add by hand the ones the code does not show (signing in leads to the first tab).
- Set `complete: true` only when the manifest covers every screen; screens it leaves out then count as gone. Otherwise the last run's shots carry over, and any of them commits touched stay in the run's `pending`, so the next `changes` lists them again.

Then check the run as any other ([check.md](check.md)).

## Same state on both platforms

Both apps draw a state from the same sample data. When one platform needs different data, or shapes the same data differently, to show a state, that is a bug in the app: fix it in the code both apps share, and leave the atlas as it is. Comparing the two is part of the review ([review.md](review.md)).
