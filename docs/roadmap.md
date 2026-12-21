# Roadmap

## Shipped

### v0.1 — cloud client

- Cloud conversion over `@deckflow/decktools-sdk`
- Profiles, JSON envelope, page selection, zip/stdout output
- Shared credentials and guest mode

### v0.2 — stricter cloud boundaries

- Unsupported/planned cloud routes are explicit
- Rejected credentials fall back to guest mode
- Runtime validation for SDK inputs and custom engine output

### v0.3 — Community/local engine and browser SDK

- Independent `local` and `cloud` route tables
- `--engine local|cloud|auto`, config and environment selection
- PPTX→image/PDF through `office2html` and Chromium
- PDF→image through PDF.js in Chromium; PDF→PDF passthrough
- HTML/URL→image through Chromium
- Numeric page-order guarantees and post-write temporary cleanup
- Strict local PPTX/PDF boundary: no credential resolution, upload or silent cloud fallback
- One pinned upstream `@deckflow/office2html` dependency that owns platform-runtime selection; cloud-only installs can omit it (replaced by `@deckflow/deck2html`, see CHANGELOG)
- A separate cloud-only browser entry with File/binary/inline text input and URL/Blob output
- Shared planning and artifact execution; Node/CLI filesystem behavior stays compatible
- Explicit browser guest opt-in, user-token authentication, and DOM-only consumer tests

## Engine boundaries

Run `deckrender formats --engine local` or `deckrender formats --engine cloud` to check the routes available for each engine.

- Explicit `local` is strict and never falls back.
- `auto` is local-first and warns before selecting cloud.
- Track requests for new cloud conversions in [DeckRender Issues](https://github.com/deckflow/deckrender/issues).
- Report local Office conversion issues with the [conversion form](https://github.com/deckflow/deckrender/issues/new?template=deck2html.yml).

See [engines.md](engines.md) for setup and privacy details.

## Next

### Browser SDK follow-ups

- Production-origin CORS validation and live conversion checks remain deployment acceptance work.

### Local distribution and offline fidelity

- Add machine-readable `deck2html` conversion output (`deck2html --version` already exists).
- Add upstream `deck2html --offline` self-contained HTML so the local compatibility CSS/system-font fallback can be retired.
- Add versioned local font/icon assets where licensing permits.
- Render charts locally: deck2html draws them with ECharts from a CDN, which local capture blocks.
- Report deck2html's Free-mode placeholders as render warnings instead of only the route caveat.
- Add a local DOCX route; deck2html already converts DOCX, but DeckRender has no paged capture for flowing documents yet.
- Extend local routes as `deck2html` gains XLSX and Keynote support.

### Throughput

- Batch rendering across many inputs
- `--watch`
- Render cache keyed on input hash, engine and normalized parameters
- Reuse a warm browser across safe local batch jobs

### Cloud upstream asks

| Ask | Unlocks |
| --- | ------- |
| Publish `html.getByURL` | Runtime-DOM cloud URL capture |
| Parameters for `convertor.ppt2video` | FPS, duration and transitions |
| Resolution/format parameters for Keynote image output | Keynote sizing and JPEG |
| Page ranges on conversion tasks | Cloud compute savings from `--pages` |
| Task chaining by upstream task id | Remove derived-route download/upload round trips |
| Native HTML→PDF | Remove cloud HTML reconstruction caveat |
| Pages, Numbers, PDF-video and Keynote-video converters | Fill current cloud planned cells |

## v1.0 — frozen contracts

The CLI JSON envelope, error codes, exit codes, engine-selection semantics and artifact layout become stable under semver.

## Out of scope

Use [DeckProbe](https://github.com/deckflow/deckprobe) to inspect file structure, [DeckOps](https://github.com/deckflow/deckops) to extract content in the cloud and [DeckUse](https://github.com/deckflow/deckuse) to edit Office documents locally.
