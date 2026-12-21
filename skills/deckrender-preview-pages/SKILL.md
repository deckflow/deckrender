---
name: deckrender-preview-pages
description: >-
  Create and verify PNG thumbnails or page previews from a local PDF or PPTX file
  with DeckRender. Use for visual review of selected pages or slides. For text
  extraction, document editing or metadata inspection choose a different tool.
---

# Preview pages locally

## Confirm the inputs

1. Identify the user's PDF or PPTX, one-based page selection, desired size and destination. Read only the requested file. Choose a new output path in a writable directory and avoid overwriting existing work. For a thumbnail, default to page 1 and a 640 px long edge.
2. Use the CLI in a terminal. It requires Node.js 18+, Chrome or Chromium and the optional dependencies installed by `npm install -g deckrender`. Local PPTX rendering also requires the platform runtime supplied by `@deckflow/deck2html`. Ask before installing missing software or accessing a package registry if installation is outside the user's request.
3. Check the version and local routes without opening the file.

```sh
deckrender --version
deckrender formats --engine local --json
```

Require a supported local image route for the input. Without a terminal or a matching route, stop. Cloud rendering is the CLI default and `auto` can fall back to it. Keep `--engine local` on every render. No login or API key is needed. Never upload, invoke browser SDK rendering or retry through a remote service for this task.

## Render

Replace the example paths with quoted paths from the request. Use `--page` for a single image or `--pages` and a fresh directory for a range. Pass only one page selector. Use absolute paths if a filename starts with a hyphen.

```sh
deckrender report.pdf --engine local --format image --image-format png --page 1 --width 640 -o thumb.png --json
```

```sh
deckrender slides.pptx --engine local --format image --image-format png --pages 1-3 --width 1280 -o frames/ --json
```

## Check and report

- Require exit code 0 and JSON with `ok: true`, `engine: "local"`, a local `route` and nonempty `outputs`. For each requested page, verify `outputs[].page`, confirm `outputs[].file` points to a new nonempty PNG under the chosen destination and check its dimensions. Report the paths, page numbers and any missing pages.
- Inspect the preview if possible. Local PPTX rendering can substitute fonts or show placeholders for charts requiring a deck2html license. Mention visible differences. Never claim pixel fidelity from a successful exit alone.
- On failure, inspect the JSON error code, message and hint on stderr. For invalid pages, check the range. For a missing browser or converter, report the missing requirement. For denied output access, choose a new authorized destination. Retry locally only after resolving the cause. Report any partial files and leave them intact.

See the [CLI reference](https://github.com/deckflow/deckrender/blob/main/docs/cli.md) and [engine guide](https://github.com/deckflow/deckrender/blob/main/docs/engines.md).
