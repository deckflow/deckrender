# DeckRender

> Render PPTX, PDF, DOCX, Keynote, HTML and Markdown into images, PDF or video.

The default engine is cloud. It may upload files and consume credits. For local previews follow the [quick start](https://docs.deckflow.com/deckrender/quick-start) or [preview skill](../skills/deckrender-preview-pages/SKILL.md).

```bash
deckrender formats --engine local
deckrender deck.pptx --engine local --page 1 -o thumb.png --json
deckrender deck.pptx --engine local -o deck.pdf
```

DeckRender is a pure render engine: document in, pixels out. It does not parse content, extract text, or edit files — those belong to other DeckFlow tools.

Choose the Community/local engine for private on-machine rendering or the managed cloud engine for the wider matrix. See [Engines](engines.md) and [Formats](formats.md), holes included.

## Documentation

|                                               |                                                                 |
| --------------------------------------------- | --------------------------------------------------------------- |
| [Quick start](quickstart.md)                  | Install and first render                                        |
| [CLI reference](cli.md)                       | Every command and flag                                          |
| [Formats](formats.md)                         | What converts to what, and which flags each route accepts       |
| [Engines](engines.md)                         | Local/cloud selection, setup and privacy boundaries             |
| [Browser SDK](browser.md)                     | Cloud-only browser API, input, preview, authentication and CORS |
| [前端接入指南](frontend-integration.zh-CN.md) | Browser SDK 中文对接、格式矩阵、预览下载和验收清单              |
| [Profiles](profiles.md)                       | Named flag presets                                              |
| [Configuration](configuration.md)             | Credentials, shared auth, render defaults                       |
| [Errors](errors.md)                           | Error codes and exit codes                                      |
| [Roadmap](roadmap.md)                         | What is coming, and what is blocked upstream                    |
