---
name: ui-smells
description: Find and remove the decoration, copy and badges models add to interfaces by default (eyebrows, glow, pulsing dots, emoji, marketing copy, leaked prompt context). Use when building or reviewing a UI, or when asked to de-slop a screen.
---

# UI smells

Every element on a screen is **motivated**: it orients the user, shows a state, or points at the
next action. A film director moves the camera only to follow something that matters; a move
that only shows off the director's skill is unmotivated, and so is a glow, a gradient border or a
monospace label added because it "looks like modern software". Cut what is unmotivated.

Models drift toward these smells for three reasons, and naming the reason finds the smell:

- **The statistical mean.** Unconstrained choices converge on the average template page: indigo
  gradients, rounded cards, Inter, three-column feature grids.
- **Looking finished.** Fast human raters reward output that looks high-effort at a glance, so
  flourish and enthusiastic copy win over quiet function.
- **Context leakage.** Words from the prompt, the stack or the data model land in user-facing
  copy, because the model does not separate what it was told from what the user needs to read.

## Building

Write every screen to the **Instead** column of the smells below from the first draft. Pick the
palette, type and density from the product's domain and its users, not from a style.

## Reviewing

1. Name the screens or components in scope and read their markup, styles and copy. A screenshot
   alone misses strings in empty, error and disabled states, so read the source too.
2. Check each one against every smell below, and every user-facing string against smells 2 and
   7.
3. For each hit, report the screen, the element or exact string, the smell, and the motivated
   replacement: the rewritten string, or the element removed. When the user asked for fixes,
   make them.

Done when every screen in scope has been checked against all eight smells, and each hit has a
concrete replacement, not just a name.

## The smells

| # | Smell | Look for | Instead |
|---|-------|----------|---------|
| 1 | **Eyebrows** | A tiny uppercase, letter-spaced monospace label over headings or cards: `01 - OVERVIEW // ACTIVE`, `// SYSTEM STATUS: OPTIMAL` | The heading alone. Monospace is for real terminal output, code and serial numbers. |
| 2 | **Context leakage** | Copy about how the thing was built or how the server sees it: "Built with Hugo", "Processed locally in your browser" on an internal tool, "One campus. One app." lifted from the brief, "Real services, no mocks" in test names, "Your upload is in the queue", a button named after a field (`Save 3 contacts as known people` from `relation: known`) | Copy about the user's task, in the user's words. Delete what the user would not miss. |
| 3 | **Fake telemetry** | Badges and pulsing dots on states that never change: `ACTIVE` on a profile that is always active while signed in, `VERIFIED` on an internal logo, `LIVE`, `SYNCED`, `SYSTEM READY` on a static page | A badge only for an exceptional or changing state (`Disconnected`, `Error`, `Syncing, 3 left`). Animate it only while a background process is running. |
| 4 | **Purple monoculture** | Indigo or violet primaries (`#6366f1`, `#8b5cf6`), 135° gradients, blurry aurora blobs behind content | High-contrast neutrals and one deliberate accent from the brand. A flat solid colour wherever a gradient adds nothing. |
| 5 | **Card inception** | Every block in a bordered rounded card, cards inside cards, a notch or coloured pill tab on a card's top edge, a grid of identical cards | Spacing, dividers and type scale separate content. The primary workspace is large; secondary detail is compact. |
| 6 | **Emoji decoration** | Emoji in headings, nav items, buttons and bullets: `🚀 Fast Performance`, `✨ Smart Workflows`, `💡 Pro Tip` | No emoji in controls or headings. Where an icon adds meaning, one consistent single-weight set (Lucide, Phosphor, Heroicons). |
| 7 | **Marketing copy** | Elevate, Supercharge, Unleash, Streamline, Empower, Unlock, Transform, Seamless, Intuitive; "It's not just a dashboard, it's your command center"; several slogans on a sign-in screen; a hint that repeats its button; a disabled button labelled with an instruction (`Select items to import`) | Literal, plain copy: "Assign bugs, track progress, and ship updates." Headings are nouns ("Projects", "Open tasks"). A button label that needs no hint. A disabled button keeps its action name. |
| 8 | **Tasteful-AI default** | The over-correction away from smell 4: cream paper background (`#FBF9F5`), an editorial serif (Fraunces, Playfair, Cormorant) with JetBrains Mono, terracotta, clay or sage accents, `//` before headings | A design language taken from the medium and domain. An inventory tool looks like an inventory tool, not an apothecary catalogue. |

When a choice is not on this list, apply the rule behind all eight: if it exists only to show
that its maker knew how to make it, delete it.
