# Review the screens

After a full run, or when asked. Get the pictures with `atlas.ts sheets --all --states --out <dir>`. The review only proposes; each fix is its own change.

## 1. Most confusing screens

A ranked table: screen, what the user sees, why it confuses, smallest fix. Rank by impact on the user, not by how often something occurs. Embed a contact sheet of the ranked screens.

Look for:

- an error, not-found or stub ("coming soon", "not enabled") state behind an ordinary link;
- two routes showing one screen under two names, or a link that opens something other than what it names;
- a failure hidden one tap deeper: a list row that looks fine while the item behind it failed;
- two cards or sections with the same heading on one screen;
- an internal name leaking into the UI: a route group such as "(app)" as a back label, a key, an enum value;
- a heading scrolled under the header, after an error or right after a screen opens;
- a system prompt (permissions, notifications) asked on a screen that has no use for it;
- sample data that contradicts itself: one person or company named two ways on two screens.

## 2. Inconsistent patterns

Compare across the shots: back buttons, page headers, tables, cards, tabs, empty states, chips, heading sizes, background colours. Then search the code for each pattern's variants (a raw `<table>` against the design system's table, three back-button components), with counts and file:line references. Crop the variants side by side (`magick <shot> -crop WxH+X+Y +repage`, then `magick montage -tile 2x`). End with an order to fix them in.

## 3. Platforms side by side

When the app has a web and a native atlas, pair screens by template and compare each pair from the same sample data. Every difference is either a deliberate platform convention or a bug; under the rule in [native.md](native.md), a difference in what data shows is a bug. Look for:

- one platform showing an error, a banner or an empty state where the other draws the data;
- a screen or a state that exists on one platform only;
- the same thing named differently ("Archive" against "Archived conversations") or capitalised differently ("Quiet account" against "Quiet Account");
- a link or deep link that lands somewhere else on one platform.

List each with both pictures and the shared code where the two apps diverge.
