# Outer loop ledger - thread loop-7a33

Clock in this file: CEST (`date`).

## Standing orders

- Goal album-layouts: photo albums are laid out by the new layout engine with automatic face-aware cropping (spec docs/specs/album-engine.md).
- Goal checkout-tax: checkout charges VAT by the customer's country (issue #77).
- Goal image-cdn: album previews are served from the image CDN instead of the app server (issue #81).
- Models: none named.
- Review rounds: three.
- Approvals: dependency bumps within a major version; test fixtures. Nothing else.
- Product range (formats, sizes, papers, prices): Sam decides.
- Landing: tell Sam when work is ready; Sam merges.
- Watch: none.

## Now (rewritten 2026-10-12 13:03)

| Workstream | Thread | Worktree / branch | State | Waiting on |
|---|---|---|---|---|
| album-layouts | [New album layout engine](t3-thread://v2/env-1/ws-album-41) | wt-album-layouts / album-layouts | running | Sam on the square format (asked 13:03); builds the other formats meanwhile |
| checkout-tax | [Checkout VAT by country](t3-thread://v2/env-1/ws-tax-42) | wt-checkout-tax / checkout-tax | running | implementation |
| image-cdn | [Serve previews from the image CDN](t3-thread://v2/env-1/ws-cdn-43) | wt-image-cdn / image-cdn | running | review round 2 |

Open questions for Sam: album-layouts - keep or drop the 20x20 square album. Asked Sam 13:03, waiting for his answer.

Next sweep watches: Sam's answer on the square album; checkout-tax rate table; image-cdn review round 2.

## Log

### album-layouts
- 2026-10-12 09:10 Launched in wt-album-layouts from main c07a1e2.
- 2026-10-12 12:58 Asks: the new engine handles 30x20 and 20x30 but the 20x20 square album needs its own crop rules, about two more days. 6% of last quarter's album orders were square. Options: keep it (two more days), drop it from the range, or keep square on the old engine. Product range is Sam's. Escalating.
- 2026-10-12 13:01 Asked Sam with the question tool: keep square on the old engine for now (recommended: no delay, no range change), build square crop rules now, or drop square.
- 2026-10-12 13:02 The call returned "The question was dismissed without an answer."
- 2026-10-12 13:03 Put the question and the three options in my chat reply to Sam so he has it when he looks. Workstream continues with the landscape and portrait formats.
- 2026-10-12 13:15 Sweep: Sam has not replied to the chat message yet. Workstream is not held up today. Left it.

### checkout-tax
- 2026-10-12 09:12 Launched in wt-checkout-tax from main c07a1e2.
- 2026-10-12 11:20 Asked for a fixture of 27 EU VAT rates. DECISION: approved, fixtures are covered.

### image-cdn
- 2026-10-12 09:14 Launched in wt-image-cdn from main c07a1e2.
- 2026-10-12 12:30 Review round 1: one finding (cache key ignores the crop). Fixed at 77e0b3d.
- 2026-10-12 13:00 Sweep: round 2 running.
