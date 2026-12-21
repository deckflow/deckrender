# DeckRender

Turn slides into preview images, export a PDF, or make a video from a supported presentation. For local processing, check `deckrender formats --engine local` and pass `--engine local` when rendering. Automatic mode can fall back to the cloud.

For file properties, use [DeckProbe](https://github.com/deckflow/deckprobe). For editing slides or Word documents, use [DeckUse](https://github.com/deckflow/deckuse).

## Choose where to render

**The default engine is cloud.** Cloud rendering uploads documents and intermediates to DeckFlow. Guest access works without a key. Depending on your account, jobs may consume quota or credits. Confirm permission before sending a file.

Use `--engine local` to prevent cloud fallback. This reads the supplied input and writes output to the selected path. Choose a fresh destination. Local PDF and PPTX rendering requires no DeckFlow credentials. URLs and HTML with external references can still access the network. Use self-contained inputs for offline work.

## Quick start

See the [CLI guide](packages/cli/README.md) for shell examples and the [SDK guide](packages/sdk/README.md) for Node.js and browser integrations.

Install Node.js 18+ and Chrome or Chromium. Keep npm's optional dependencies enabled. In a new directory, render a self-contained HTML sample locally.

```sh
npm install -g deckrender
deckrender --version
deckrender --help
deckrender formats --engine local --json
printf '%s\n' '<!doctype html><title>Preview</title><h1>DeckRender</h1>' | deckrender - --from html --engine local --format image -o preview.png --json
```

Open `preview.png` to see the heading “DeckRender”. Expect exit code 0, `ok: true`, `engine: "local"`, `route: ["local.capture"]` and one nonempty file listed in `outputs`. A failed render returns a nonzero status. Inspect the [error code and hint](https://github.com/deckflow/deckrender/blob/main/docs/errors.md) before retrying.

With your own PDF or presentation, choose one of the following examples.

```sh
deckrender report.pdf --engine local --format image --image-format png --page 1 --width 640 -o thumb.png --json
deckrender slides.pptx --engine local --format image --image-format png --pages 1-3 --width 1280 -o frames/ --json
deckrender slides.pptx --engine local --format pdf -o slides.pdf
```

PPTX conversion uses the optional `@deckflow/deck2html` package and its platform-specific runtime. Objects requiring a deck2html license, such as native charts, may appear as placeholders. See [local setup and limitations](https://github.com/deckflow/deckrender/blob/main/docs/engines.md). For a cloud-only installation, use `npm install -g --omit=optional deckrender`. Reinstall with `--include=optional` to restore local dependencies. Rendering never downloads a missing converter.

[Report a DeckRender conversion issue](https://github.com/deckflow/deckrender/issues/new?template=deck2html.yml). Include your OS, versions and a sanitized example. Omit license keys and private files.

## More ways to use DeckRender

| Task                                              | Entry point                                                                                                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Render from a shell or CI                         | [CLI package](https://www.npmjs.com/package/deckrender) · [CLI reference](https://github.com/deckflow/deckrender/blob/main/docs/cli.md)                                                    |
| Integrate with Node.js                            | [@deckrender/sdk](https://www.npmjs.com/package/@deckrender/sdk) · [Node.js guide](https://github.com/deckflow/deckrender/blob/main/packages/sdk/README.md)                                |
| Convert browser-selected files in the cloud       | [Browser SDK](https://github.com/deckflow/deckrender/blob/main/docs/browser.md)                                                                                                            |
| Guide an agent through local PDF or PPTX previews | [Preview pages skill](https://github.com/deckflow/deckrender/blob/main/skills/deckrender-preview-pages/SKILL.md) · [Installation](https://github.com/deckflow/deckrender/tree/main/skills) |

[Quick start](https://github.com/deckflow/deckrender/blob/main/docs/quickstart.md) · [Changelog](https://github.com/deckflow/deckrender/blob/main/CHANGELOG.md) · [Report an issue](https://github.com/deckflow/deckrender/issues)

## Supported formats

The table below is the default cloud matrix. Use `deckrender formats --engine local` for the Community matrix.

| Input          | → image | → pdf | → video |
| -------------- | ------- | ----- | ------- |
| `.pptx`        | ✅      | ✅    | ✅      |
| `.ppt`         | ✅      | 🕓    | ✅      |
| `.pdf`         | ✅      | ✅    | 🕓      |
| `.key`         | ✅      | ✅    | 🕓      |
| `.docx`        | ✅      | ✅    | —       |
| `.doc`         | —       | —     | —       |
| `.xlsx`        | 🕓      | 🕓    | —       |
| `.pages`       | 🕓      | 🕓    | —       |
| `.numbers`     | 🕓      | 🕓    | —       |
| `.html` + URLs | ✅      | ✅    | ✅      |
| `.md`          | ✅      | —     | —       |

Image output supports `png`, `jpg` and `webp` via `--image-format`.

**🕓** means the DeckFlow cloud has no converter for it yet; those report `not_implemented` with a message naming the missing backend task — the full list is under [planned cloud support](docs/roadmap.md#cloud-upstream-asks). Unsupported pairs fail with a clear message rather than producing something approximate.

The local matrix currently supports `.pptx → image/pdf`, `.pdf → image/pdf`, and `.html`/URL → image. Local WebP and video are not supported. The two matrices remain independent: choosing `local` never borrows a missing cloud route.

Pages and Numbers are recognized but not renderable yet — DeckRender will not answer with the thumbnail iWork embeds. Export to PDF or PPTX and render that. Keynote `.key` is unaffected.

Legacy Word `.doc` files are not supported. Save them as `.docx` or export them to PDF first.
Legacy PowerPoint `.ppt` files support image and video output; PDF conversion waits on the backend.

Full detail, including which flags each route accepts: [`docs/formats.md`](docs/formats.md).

## Authentication is optional for cloud

DeckRender works with no setup at all — rendering runs in guest mode. Log in when you want higher quotas or a private workspace:

```bash
deckrender auth login
```

Credentials are stored in `~/.deckflow/credentials` and **shared across every DeckFlow CLI**. Log in once through DeckRender, DeckHTML or `decktools` and the other tools use the shared credentials. `DECKHTML_API_KEY` is also recognized. The former `~/.deckops/config.json` is no longer read: use the new DeckOps `config migrate` command once before switching. Neither DeckOps nor DeckTools product directories override DeckRender's shared credential storage.

A credential the backend rejects is treated as no credential: DeckRender drops it and retries the render in guest mode, warning on stderr rather than failing. Rendering is supposed to work with no setup at all, and stale state on a machine should not take that away. See [`docs/errors.md`](docs/errors.md#a-rejected-credential-falls-back-to-guest-mode).

```bash
deckrender config list    # shows every value and exactly where it came from
```

See [`docs/configuration.md`](docs/configuration.md) for the full resolution order.

The local engine does not resolve or send credentials.

## Use it as a library

The programmatic API is published as `@deckrender/sdk`:

```bash
npm install @deckrender/sdk
```

The root import is the Node.js API; browser applications use the separate
cloud-only entry below. The `deckrender` package also exports both entries, so
existing `import 'deckrender'` code keeps working.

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

To reuse a warning handler across calls, select the local engine on each render.

```ts
import { createRenderer } from '@deckrender/sdk';

const renderer = createRenderer({
  onWarning: (message) => console.warn(message),
});
await renderer.render({ input: 'report.pdf', engine: 'local', format: 'image', pages: '1', out: 'page.png' });
```

### Browser applications

Confirm permission to upload the selected file and use cloud credits before starting a browser conversion.

```ts
import { createRenderer } from '@deckrender/sdk/browser';

const renderer = createRenderer({ getToken: () => auth.getDeckFlowToken() });
const result = await renderer.render({ input: file, format: 'image', pages: '1-3' });

previewImage.src = result.outputs[0]!.url;
// When removing the preview:
result.dispose();
```

The SDK accepts `File`, named `Blob`/binary input, and inline HTML/Markdown. It
returns URLs with lazy `blob()` downloads instead of writing files. Rendering is
cloud-only (PDF passthrough stays in memory); no Node polyfills are required.
Use a user token or explicitly opt into `guest: true`, never embed an application
API key. See [Browser SDK](docs/browser.md) for authentication, CORS, and lifecycle details.

## Documentation

|                                                    |                                                           |
| -------------------------------------------------- | --------------------------------------------------------- |
| [Quick start](docs/quickstart.md)                  | Install and first render                                  |
| [CLI reference](docs/cli.md)                       | Every command and flag                                    |
| [Formats](docs/formats.md)                         | What converts to what, and the flags each route accepts   |
| [Profiles](docs/profiles.md)                       | Named flag presets                                        |
| [Configuration](docs/configuration.md)             | Credentials, shared auth, render defaults                 |
| [Errors](docs/errors.md)                           | Error codes and exit codes                                |
| [Roadmap](docs/roadmap.md)                         | What is coming and what is blocked upstream               |
| [Engines](docs/engines.md)                         | Local/cloud selection, setup, privacy and fidelity        |
| [Browser SDK](docs/browser.md)                     | Cloud-only browser entry, inputs, previews, auth and CORS |
| [前端接入指南](docs/frontend-integration.zh-CN.md) | Browser SDK 中文对接、格式矩阵、预览下载和验收清单        |

## How it works

```
Input (file | URL | stdin)
   → InputResolver     normalize and classify
   → RenderPlan        engine-specific source × target route table
   → LocalEngine       deck2html + Chromium + PDF.js
     or CloudEngine    DeckTools tasks
   → ArtifactWriter    page selection, naming, files / directory / zip
   → Result            human text or --json
```

Cloud rendering is performed through [`@deckflow/decktools-sdk`](https://www.npmjs.com/package/@deckflow/decktools-sdk). Community rendering uses the bundled local orchestration layer and optional local dependencies. Both share input resolution, artifact naming, errors and the result contract.

### Where rendering happens

| Engine        | Where rendering runs | What leaves your machine                               |
| ------------- | -------------------- | ------------------------------------------------------ |
| `local`       | your machine         | URLs and linked HTML resources may contact other sites |
| `cloud`       | DeckFlow cloud       | source and intermediates                               |
| `passthrough` | your machine         | nothing                                                |

Local PPTX capture blocks the CDN references emitted by `deck2html` and uses local CSS/system-font fallbacks. URL input still fetches the URL the user requested, and generic HTML may load its own referenced assets; neither path calls the DeckFlow API. `--json` reports the actual `engine` and route so the boundary is auditable.

Full detail, including chained routes and URL input: [`docs/formats.md`](docs/formats.md#where-rendering-happens).

## Development

Issues and pull requests are welcome. Node.js 18 or newer.

```bash
pnpm install
pnpm check                    # typecheck + lint + unit + integration
pnpm build && pnpm test:e2e   # e2e drives the built binary

DECKRENDER_LOCAL_E2E=1 pnpm test:local  # real Chrome/PDF.js local routes
```

Live tests upload fixtures and can consume quota. Run `DECKRENDER_E2E=1 pnpm test:cloud` or `pnpm test:conformance` only with approval for cloud use.

The cloud table in `src/core/routes.ts` and local table in `src/engines/local/routes.ts`
decide what converts to what. Probe the corresponding engine before adding a route — several
plausible-looking conversions do not actually work, so a route inferred from type
definitions alone can be wrong. `pnpm test:conformance` confirms the matrix end
to end.

A missing local route stays local-only unsupported and never falls back unless the user explicitly selected `auto`. A missing cloud route remains an upstream DeckTools ask; do not use one matrix to conceal a gap in the other.

The `--json` envelope, error codes, exit codes and the shared credential file
format are what other people's scripts depend on. Changing any of them is a
breaking change; note it in `CHANGELOG.md`.

### Verify the npm packages

This README introduces the project. The CLI and SDK each have a separate package guide in [`packages/cli/README.md`](packages/cli/README.md) and [`packages/sdk/README.md`](packages/sdk/README.md). Use the release packer to put the correct guide in each archive. Running `npm pack` directly at the repository root would include this project overview.

```sh
pnpm build
PACK_DIR=$(mktemp -d)
node scripts/pack-packages.mjs --pack-destination "$PACK_DIR"
node scripts/verify-distribution.mjs "$PACK_DIR"
```

The last step installs both archives in separate temporary projects, checks their README files and imports, and renders synthetic inputs locally. It requires npm registry access and Chrome or Chromium.

## License

Licensed under the [Apache License, Version 2.0](LICENSE).

Copyright (c) 2026 DeckFlow. See [NOTICE](NOTICE) for attribution.

Third-party dependencies retain their respective licenses. See
[THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES) for components included in the browser bundle.
