# Conformance fixtures

`scripts/conformance.mjs` renders every document in this directory through every
output format and diffs the result against the matrix in
[`docs/formats.md`](../../docs/formats.md).

Live conformance tests upload fixtures to DeckFlow and may consume credits.
Use synthetic files approved for cloud testing. Keep private documents out of
this directory. For local-only checks use `DECKRENDER_LOCAL_E2E=1 pnpm test:local`.

## What to put here

One file per extension you want covered. The script picks the first file it
finds for each and ignores the rest.

| File           | Covers                                                   |
| -------------- | -------------------------------------------------------- |
| `test.pptx`    | `ppt2image`, `ppt2pdf`, `ppt2video`                      |
| `test.ppt`     | legacy `ppt2image` and `ppt2video`; PDF stays planned    |
| `test.pdf`     | `pdf2image`, and the pdf-to-pdf passthrough              |
| `test.docx`    | the `doc2pdf → pdf2image` chain                          |
| `test.doc`     | asserts that legacy Word remains unsupported             |
| `test.key`     | `keynote2image`, `keynote2pdf`                           |
| `test.html`    | `html2png`, and the `html2pptx → ppt2*` chains           |
| `test.pages`   | asserts that Pages still reports `not_implemented`       |
| `test.numbers` | asserts that Numbers still reports `not_implemented`     |
| `test.xlsx`    | asserts that spreadsheets still report `not_implemented` |

Use single files, not iWork **directory bundles**. Rendering runs in the cloud,
which takes a file to upload, so a directory input is rejected with a
`usage_error` — the conformance harness reads that as a failure rather than the
`not_implemented` it is checking for.

Multi-page documents are more useful than single-page ones: page counts,
`--pages` filtering and frame naming only get exercised when there is more than
one page.

## Running it

```bash
pnpm build
pnpm test:conformance
```

It needs credentials (`deckrender auth login`) and spends backend quota, so it
is not part of `pnpm test`.
