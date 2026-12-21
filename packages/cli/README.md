# DeckRender CLI

Turn slides into preview images, export a PDF, or make a video from a supported presentation. For local processing, check `deckrender formats --engine local` and pass `--engine local` when rendering. Automatic mode can fall back to the cloud.

**The default engine is cloud.** Cloud rendering can upload documents and intermediate files to DeckFlow and consume quota or credits. Confirm permission before sending a file. The local commands below require no login or API key.

## Install and check local support

Use Node.js 18+ and Chrome or Chromium. Keep npm's optional dependencies enabled.

```sh
npm install -g --include=optional deckrender
deckrender --version
deckrender --help
deckrender formats --engine local --json
```

For a private job, require `engine: "local"` in the format listing and check the requested input and output pair. The local engine supports PPTX and PDF previews, PPTX to PDF, and HTML to images. Video and WebP require cloud rendering. If a route or dependency is missing, `--engine local` stops with an error. Avoid `--engine auto` when uploads are prohibited.

## Try it without a document

In a fresh directory, run this command in a POSIX shell.

```sh
printf '%s\n' '<!doctype html><title>Preview</title><h1>DeckRender</h1>' | deckrender - --from html --engine local --format image -o preview.png --json
```

Open `preview.png` to see the heading “DeckRender”. Expect exit code 0, `ok: true`, `engine: "local"` and `route: ["local.capture"]`. HTML can reference external assets and URLs can trigger network requests. Use self-contained input for offline work.

## Render your files

Choose a new, writable output path for each command. Page numbers start at 1.

**Create a 640 px thumbnail of the first PDF page.**

```sh
deckrender report.pdf --engine local --format image --image-format png --page 1 --width 640 -o thumb.png --json
```

**Capture the first three slides as PNGs.** Expect `frames/001.png` through `frames/003.png`.

```sh
deckrender slides.pptx --engine local --format image --image-format png --pages 1-3 --width 1280 -o frames/ --json
```

**Export a presentation as a PDF.**

```sh
deckrender slides.pptx --engine local --format pdf -o slides.pdf --json
```

DeckRender uses the [Apache 2.0 license](https://github.com/deckflow/deckrender/blob/main/LICENSE). Local PPTX conversion also requires the optional [`@deckflow/deck2html` runtime](https://www.npmjs.com/package/@deckflow/deck2html) under its [own license](https://www.npmjs.com/package/@deckflow/deck2html?activeTab=code). Free mode can show placeholders for native charts. Check the result for missing fonts and chart differences.

## Use the CLI in a script or agent

- Read the exit status before parsing results. On success, stdout contains JSON. Check `engine`, `route` and each `outputs[].file`. Verify that the expected files exist and contain data.
- On failure, inspect the error code, message and hint on stderr. Check the page range, write permissions and [local setup](https://github.com/deckflow/deckrender/blob/main/docs/engines.md) before retrying. Keep the same explicit local engine.
- For a repeatable local task, see the [preview pages skill](https://github.com/deckflow/deckrender/blob/main/skills/deckrender-preview-pages/SKILL.md) and [installation instructions](https://github.com/deckflow/deckrender/tree/main/skills).

For new Node.js or browser integrations, use [`@deckrender/sdk`](https://www.npmjs.com/package/@deckrender/sdk). The browser entry performs conversions in the cloud. Existing JavaScript imports from `deckrender` remain available.

[Project overview](https://github.com/deckflow/deckrender) · [CLI reference](https://github.com/deckflow/deckrender/blob/main/docs/cli.md) · [Errors](https://github.com/deckflow/deckrender/blob/main/docs/errors.md) · [Changelog](https://github.com/deckflow/deckrender/blob/main/CHANGELOG.md) · [Report an issue](https://github.com/deckflow/deckrender/issues)

## Report a conversion problem

For [`@deckflow/deck2html`](https://www.npmjs.com/package/@deckflow/deck2html) issues encountered in DeckRender, use the [conversion issue form](https://github.com/deckflow/deckrender/issues/new?template=deck2html.yml). Include the versions, file type and steps. Keep licenses, keys and private documents out of the report.
