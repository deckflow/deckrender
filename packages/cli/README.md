# deckrender

> Render PPTX, PDF, DOCX, Keynote, HTML and Markdown into images, PDF or video.

```bash
npx deckrender deck.pptx            # every slide to PNG, in ./deck/
npx deckrender deck.pptx -o deck.pdf
npx deckrender report.pdf --pages 1-5 --width 2560 -o pages/
```

## Install

```bash
npm install -g deckrender
```

Requires Node.js 18 or newer.

If you installed the CLI earlier as `@deckflow/deckrender`, remove that global install first, because both provide the `deckrender` command:

```bash
npm uninstall -g @deckflow/deckrender
npm install -g deckrender
```

## Engines

DeckRender has a Community engine that renders on your machine and the DeckFlow cloud engine with a wider format matrix. An explicit `--engine local` never falls back to the cloud.

```bash
deckrender formats --engine local
deckrender config set engine local
```

Local rendering needs Chrome or Chromium. Cloud-only installs can skip the local dependencies with `npm install -g --omit=optional deckrender`. See [Render engines](https://github.com/deckflow/deckrender/blob/main/docs/engines.md).

## Programmatic use

The TypeScript API lives in [`@deckflow/deckrender`](https://www.npmjs.com/package/@deckflow/deckrender):

```bash
npm install @deckflow/deckrender
```

```ts
import { render } from '@deckflow/deckrender';

await render({ input: 'deck.pptx', format: 'image', pages: '1-10', out: 'frames/' });
```

This package re-exports the same API (`deckrender` and `deckrender/browser`) so existing imports keep working.

## Versions

This package pins an exact, tested release of `@deckflow/deckrender`. `deckrender --version` reports that release's version.

| deckrender | @deckflow/deckrender |
| ---------- | -------------------- |
| 0.2.0      | 0.5.0                |

Documentation, source and issues: [github.com/deckflow/deckrender](https://github.com/deckflow/deckrender).
