# Quick start

[Online guide](https://docs.deckflow.com/deckrender/quick-start) · [CLI reference](https://docs.deckflow.com/deckrender/cli) · [Node.js SDK](https://docs.deckflow.com/deckrender/sdk/node)

**Cloud is the default engine.** Cloud conversions can upload documents and intermediates and consume quota. Automatic mode can fall back to cloud. The following examples use `--engine local` to prevent uploads to DeckFlow. Local HTML may still load URLs referenced in the document.

## Install

Use Node.js 18+ and Chrome or Chromium. Keep optional dependencies enabled. npm installs the platform-specific converter used for local PPTX files through `@deckflow/deck2html`. Missing dependencies are never downloaded at render time.

```sh
npm install -g deckrender
deckrender --version
deckrender --help
deckrender formats --engine local --json
```

## Render a self-contained page

In a new directory, run this command without signing in.

```sh
printf '%s\n' '<!doctype html><title>Preview</title><h1>DeckRender</h1>' | deckrender - --from html --engine local --format image -o preview.png --json
```

Open `preview.png`. It should show the heading “DeckRender”. Expect a zero exit status, `ok: true`, `engine: "local"` and one output with `page: 1` and a positive byte count. The `--from html` option identifies stdin.

## Preview slides or PDF pages

Use one of your own documents and choose a new destination. Page numbers start at 1. Single-page previews can use a filename. Use a directory for a range.

```sh
deckrender report.pdf --engine local --format image --image-format png --page 1 --width 640 -o thumb.png --json
deckrender slides.pptx --engine local --format image --image-format png --pages 1-3 --width 1280 -o frames/ --json
deckrender slides.pptx --engine local --format pdf -o slides.pdf
```

Check `outputs[].file` for the paths actually written. Some native charts may appear as placeholders without a deck2html license. For repeatable checks see the [preview skill](../skills/deckrender-preview-pages/SKILL.md).

## Troubleshooting

A nonzero exit indicates a failed command. Check the [error code and hint](errors.md). If a dependency is missing, check [engine setup](engines.md) and reinstall with `npm install -g --include=optional deckrender` as needed. For unsupported input, stop or export a PDF locally first. Use cloud rendering only with permission to upload and incur any costs.

See [formats](formats.md), [profiles](profiles.md) and [configuration](configuration.md) for other options.
