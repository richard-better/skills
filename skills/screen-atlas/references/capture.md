# Take a capture

1. **Read `NOTES.md`** in the `out` directory, if it exists.
2. **Make the clone complete.** If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow`. Detection diffs against the last run's commit.
3. **Check the stack is up**: the app answers at `baseUrl`, and the demo account signs in. A dev server started in the background can stop on its own (a session's time limit for background commands, for one), and every screen then shoots as an error.
4. **Capture.**
   - A refresh: `atlas.ts capture --summary /tmp/atlas-summary.md --link-base https://github.com/<owner>/<repo>/raw/<branch>/<out>/shots/`, naming the branch the PR will push. A `/blob/` URL serves a web page, not the image, and the PR's pictures break.
   - It goes full on its own on a first run, when a `globals` file changed, or when the last full run is older than `fullRefreshDays`. Pass `--full` after a reseed or a theme change.
   - `--only /a,/b/[id]` re-shoots just those templates. What commits touched and it skipped stays `pending`, and the next run shoots it.
   - Every capture link-checks every screen, even with `--only`. Expect 10 to 30 minutes for a few hundred screens.
5. **Leave the database and backend alone** while it runs: no reseeds, writes or restarts. A shot taken mid-reseed is stored as if it were real.
6. **Read the closing lines**: the counts, `redirects`, `broken links`, `looks broken`, and `not reached`. Each `not reached` template goes through [unreached.md](unreached.md); then the whole run goes through [check.md](check.md).
