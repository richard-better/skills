# Extracting a PDF without reading it directly

Use this when your model cannot read PDFs, or a PDF read comes back empty or truncated.

```bash
uv run <skill>/scripts/extract.py <pdf> --out <scratch>/extract --records <records>
```

Each PDF gets a work folder with `page-NNN.txt` (the text layer), page images where needed, and
`meta.json`. Each page's verdict says how to read it:

- `text`: read the `.txt`. When a table's columns come out scrambled, or the page has a chart or
  diagram (the text layer holds none), rerun with `--images all` and read the image too.
- `scan`: read the `.png` with your own vision.
- `text+image`: read both; the image may carry content the text layer lacks.

Where the page image and the text layer disagree on letters, trust the text layer: a rendered page
can drop accented letters such as ő and ű ("Kórel zmény" for "Kórelőzmény").

Set `extraction` to `text` or `vision` by how you read the pages, `mixed` for both.
