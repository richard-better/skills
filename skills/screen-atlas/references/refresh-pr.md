# Open the refresh PR

1. Commit only the `out` directory, on its own branch, titled `Screen atlas: <date>`.
2. The body is the repository's PR template followed by the summary from `--summary`. The summary keeps itself under GitHub's 65,536-character cap: it drops image links from changed screens first, then cuts the lists and links `CATALOGUE.md`. Its image links work only if `--link-base` named this branch's `/raw/` URL.
3. Add to the test plan the `not reached` templates, with why, and every bad shot you fixed or flagged.
4. Leave merging to normal review.

A run that reports nothing new, changed or gone gets no PR.
