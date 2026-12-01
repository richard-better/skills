# The weekly run

A scheduled agent (in T3 Code, `schedule_task`) on a clean checkout of the default branch. Its prompt names this skill and these steps:

1. Unshallow the clone.
2. Start the seeded app and wait until the demo account signs in.
3. Capture, as in [capture.md](capture.md), with `--summary` and `--link-base`.
4. Check the run ([check.md](check.md)).
5. Open the PR ([refresh-pr.md](refresh-pr.md)), unless the run reports nothing new, changed or gone.
6. Stop the app.
