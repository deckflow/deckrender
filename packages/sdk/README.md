# @deckrender/sdk

> TypeScript SDK for DeckRender: render PPTX, PDF, DOCX, Keynote, HTML and Markdown into images, PDF or video.

For the command line, install [`deckrender`](https://www.npmjs.com/package/deckrender) instead.

## Install

```bash
npm install @deckrender/sdk
```

Requires Node.js 18 or newer. Rendering on your own machine (`engine: 'local'`) also needs Chrome or Chromium and the optional dependencies this package declares, including `@deckflow/deck2html`, which installs the converter for your platform. If you only use the cloud engine or the browser entry, skip them:

```bash
npm install --omit=optional @deckrender/sdk
```

## Render from Node.js

```ts
import { render } from '@deckrender/sdk';

const result = await render({
  input: 'deck.pptx',
  engine: 'local',
  format: 'image',
  pages: '1-10',
  out: 'frames/',
});

console.log(result.route); // ['local.deck2html', 'local.capture']
console.log(result.outputs); // [{ page: 1, file: 'frames/001.png', ... }]
```

Reuse configuration, or swap in your own render backend:

```ts
import { createRenderer, type RenderEngine } from '@deckrender/sdk';

const renderer = createRenderer({
  apiKey: process.env.DECKFLOW_API_KEY,
  onWarning: (message) => console.warn(message),
});
```

`engine: 'local'` renders on your machine and never falls back to the cloud. A format the local engine cannot handle is an error. `engine: 'cloud'` uses the DeckFlow cloud, which supports more formats. See [Render engines](https://github.com/deckflow/deckrender/blob/main/docs/engines.md).

Without a deck2html license, local PPTX rendering draws objects that need deck2html's Licensed mode, such as native charts, as placeholders.

## Render in the browser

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

- [Supported formats](https://github.com/deckflow/deckrender/blob/main/docs/formats.md)
- [Configuration and credentials](https://github.com/deckflow/deckrender/blob/main/docs/configuration.md)
- [Errors](https://github.com/deckflow/deckrender/blob/main/docs/errors.md)

Source and issues: [github.com/deckflow/deckrender](https://github.com/deckflow/deckrender).
