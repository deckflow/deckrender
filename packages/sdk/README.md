# @deckrender/sdk

Render a page range from Node.js and use the returned output paths in a preview workflow. Select `engine: 'local'` for supported local jobs. The `@deckrender/sdk/browser` entry uploads browser-selected files for cloud rendering.

**Cloud rendering is the default.** It can upload documents and intermediate files and consume credits, even if your application needs only a preview. Confirm permission before submitting files. With `engine: 'auto'`, an unsupported local route can fall back to cloud. Use `engine: 'local'` in Node.js to prevent fallback. URL and HTML inputs may still fetch external assets.

For shell scripts, install [`deckrender`](https://www.npmjs.com/package/deckrender). Its older JavaScript exports remain available. Use [`@deckrender/sdk`](https://www.npmjs.com/package/@deckrender/sdk) for new integrations.

## Install

```bash
npm install @deckrender/sdk
```

Requires Node.js 18 or newer. Rendering on your own machine (`engine: 'local'`) also needs Chrome or Chromium and the optional dependencies this package declares, including `@deckflow/deck2html`, which installs the converter for your platform. If you only use the cloud engine or the browser entry, skip them:

```bash
npm install --omit=optional @deckrender/sdk
```

## Render from Node.js

Use a local PDF and a fresh output path. No API key is needed for this example.

```ts
import { render } from '@deckrender/sdk';

const result = await render({
  input: 'report.pdf',
  engine: 'local',
  format: 'image',
  pages: '1',
  width: 640,
  out: 'thumb.png',
});

console.log(result.engine, result.route);
console.log(result.outputs); // [{ page: 1, file: 'thumb.png', ... }]
```

Expect `result.engine` to be `local` and `thumb.png` to contain the first page. To render several slides, choose a directory and pass a page range.

```ts
import { createRenderer } from '@deckrender/sdk';

const renderer = createRenderer({
  onWarning: (message) => console.warn(message),
});
await renderer.render({
  input: 'slides.pptx',
  engine: 'local',
  format: 'image',
  pages: '1-3',
  out: 'frames/',
});
```

`engine: 'local'` renders on your machine and never falls back to the cloud. A format the local engine cannot handle is an error. `engine: 'cloud'` uses the DeckFlow cloud, which supports more formats. See [Render engines](https://github.com/deckflow/deckrender/blob/main/docs/engines.md).

Without a deck2html license, local PPTX rendering draws objects that need deck2html's Licensed mode, such as native charts, as placeholders.

## Render in the browser

Use this entry for approved cloud conversions. Supply a selected `File` and a function that retrieves a short-lived user token. The PDF-to-PDF passthrough case keeps the file in memory.

```ts
import { createRenderer } from '@deckrender/sdk/browser';

const renderer = createRenderer({ getToken: () => auth.getDeckFlowToken() });
const result = await renderer.render({ input: file, format: 'image', pages: '1-3' });

previewImage.src = result.outputs[0]!.url;
// When removing the preview:
result.dispose();
```

The browser entry is cloud-only and needs no Node.js polyfills. Use a user token or explicitly opt into `guest: true`; never embed an application API key. See [Browser SDK](https://github.com/deckflow/deckrender/blob/main/docs/browser.md).

## Documentation

- [Node.js example](#render-from-nodejs) · [Browser guide](https://github.com/deckflow/deckrender/blob/main/docs/browser.md)
- [Local preview skill](https://github.com/deckflow/deckrender/blob/main/skills/deckrender-preview-pages/SKILL.md) · [Install the skill](https://github.com/deckflow/deckrender/tree/main/skills)
- [Changelog](https://github.com/deckflow/deckrender/blob/main/CHANGELOG.md) · [Report an issue](https://github.com/deckflow/deckrender/issues)

- [Supported formats](https://github.com/deckflow/deckrender/blob/main/docs/formats.md)
- [Configuration and credentials](https://github.com/deckflow/deckrender/blob/main/docs/configuration.md)
- [Errors](https://github.com/deckflow/deckrender/blob/main/docs/errors.md)

Source and issues: [github.com/deckflow/deckrender](https://github.com/deckflow/deckrender).
