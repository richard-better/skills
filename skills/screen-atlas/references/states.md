# Screens that move, and screens with more than one state

## Hold still

The browser's clock is pinned to `clock`, motion is reduced and CSS animation is off, so the same code renders the same pixels. Some content still changes on its own: a random question, a greeting by time of day, a live count, a "last synced" time from the server. Left alone, that screen reports `changed` on every run and buries real changes.

Fix it at the smallest scope that works:

1. **Pin it in the app's sample data.** A seeded question or a fixed sync time is better than hiding it.
2. **Mask it.** Add `data-atlas-mask` to the element, or its selector to the config's `mask`. The element is painted grey in every shot, so the rest of the screen is still compared.
3. **Mark the screen volatile.** When it changes all over, add its template to `volatile`. It is still shot every time, but it counts as changed only when commits reached its code, and it is never used as the sample that judges a shared file.

On native, masks do not apply: pin it in the app or mark the template volatile, and say which in `NOTES.md`.

## States one link does not show

A screen can look quite different with other data: empty, loading, an error, a long list, an item waiting on the user. Two screens can also share a route, as a todo thread and a chat thread both open `/chat/[id]`.

- **Web:** list them under `states` in the config, each with a name and a link that reaches it (`{ name: "Empty", path: "/projects?showcase=empty" }`). The link must name its whole state, so the shot does not depend on what was open before. Each is shot with its screen as kind `state`, and appears in the map's detail view and in the diff (`state:Empty 2.1%`).
- **Native:** give the screen a shot with `"kind": "state"` and a name in the manifest. One screen per template: a second screen on the same route is a state of the first.

A state that needs data the app cannot show from a link needs sample data in the app: a showcase or demo dataset chosen by a query parameter, the same one on every platform.
