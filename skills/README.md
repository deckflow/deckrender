# DeckRender skills

| Task                                                          | Input                                       | Result                                                       |
| ------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------ |
| [deckrender-preview-pages](deckrender-preview-pages/SKILL.md) | A local PDF or PPTX file and page selection | Local PNG previews with verified page numbers and file paths |

## Install

Review the [skill instructions](deckrender-preview-pages/SKILL.md) before enabling them. With the [Skills CLI](https://github.com/vercel-labs/skills), list the available tasks and add the one you need.

```sh
npx skills add deckflow/deckrender --list
npx skills add deckflow/deckrender --skill deckrender-preview-pages
```

For other hosts, copy the `deckrender-preview-pages` directory to the host's skills directory. The skill requires terminal access, Node.js 18+, Chrome or Chromium and the [DeckRender CLI](https://www.npmjs.com/package/deckrender). Install the CLI with `npm install -g deckrender`, keeping optional dependencies enabled. Package installation uses the network.

## Try it

> Create a 640 px preview of page 1 of report.pdf in a new file. Keep the document local and tell me where the PNG was written.

The skill always selects `--engine local`. The CLI defaults to cloud rendering, and `auto` can upload documents. If local rendering is unavailable, stop and report the limitation. See the [engine guide](https://github.com/deckflow/deckrender/blob/main/docs/engines.md) and [quick start](https://github.com/deckflow/deckrender/blob/main/docs/quickstart.md).
