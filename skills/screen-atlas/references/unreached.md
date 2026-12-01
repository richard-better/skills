# Reach unreached routes

For each template in `not reached`, find the cause before changing anything.

1. **It redirects or draws nothing by design** (an OAuth callback, a route that forwards elsewhere). The closing lines list redirects. Leave it, write it in `NOTES.md` with why, and name it in the PR.
2. **A seeded record has a stable id, but nothing links to it.** Add its path to `seeds` in the config.
3. **No record fits.** Add a demo fixture with a fixed id (for example `00000060-0000-4000-8000-000000000001`), inserted with `ON CONFLICT DO NOTHING` so reruns leave it alone, and add its path to `seeds`. Fill every field the page reads, not only the NOT NULL columns. JSON columns have no schema to catch a missing key: grep the page for the properties it reads.
4. **It is only reachable through an action the crawler skips** (a submit, a toggle). Give it a link that opens it directly, or add a state for it ([states.md](states.md)).

Seed only fixed ids that the seed script itself sets. The crawler fills each template from live links first, keeps the last run's record while it is still linked, and falls back to the last run's ids only when the crawl runs dry. An id copied from one seed's random output turns into a "not found" page after the next reseed.
