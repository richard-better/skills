# Check a run

Look at every new and changed screen before it is committed. A bad shot is stored as if it were real, and the next run compares against it.

1. Run `atlas.ts sheets --states` and view every sheet it prints.
2. Open each screen in `looks broken` (the closing lines, and the summary's Errors list): this run's screens whose status, title or console reads like a failure.
3. On every sheet, look for the wrong screen photographed under a screen's name:
   - a sign-in, pairing, onboarding or "connecting" screen: the shot ran before the session or data was ready;
   - a permission prompt or system alert over the screen;
   - a dark theme, a dev overlay, or a keyboard covering the content;
   - an empty table, an error or a not-found state where the sample data should show;
   - a popup that caught the wrong thing.
4. Fix each **bad shot** at its cause first: wait for the screen's own content, answer the prompt ahead of time, fix the data. Then find which runs store the file (`grep -l '<file>.webp' runs/*.json`) before deleting anything, because runs share files. Delete this run's JSON, run `atlas.ts index`, and re-capture with `--only`.

The check is done when every new and changed shot shows the screen its name says, with its sample data.
