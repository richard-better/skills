# How it decides what to re-shoot

`atlas.ts changes` prints this decision without a browser.

- It diffs the last run's commit against `HEAD` and follows each route's imports from its page and layout files: relative paths, tsconfig aliases and `baseUrl`, workspace packages and their `exports` (source over build output), and the config's `platform` file variants. A deleted file maps to the screens its platform sibling or its layout's directory served.
- A changed file imported by at most `sharedRatio` of templates belongs to those screens. They are re-shot and credited with its PRs.
- A file imported more widely is shared code. One screen per section is re-shot as a sample, preferring screens the last run shot and leaving out volatile ones. When at least `escalateRatio` of the samples look different, everything that imports it is re-shot. Every screen shot this run is credited with the shared and global commits that reached it.
- A `globals` change, a last full run older than `fullRefreshDays`, or a last run on a commit the clone lacks re-shoots everything. New templates, and screens whose record changed, are always shot.
- Screens the last run left `pending` (an `--only` run skipped them, or a shared file's samples could not be judged) are added.
- A re-shot within `diffPixels` differing pixels of the last shot of the same record keeps the stored file.

Known gaps: aliases from a workspace package's own tsconfig, and dynamic imports built from template strings, are not followed. A change there is caught only by the next full run.
