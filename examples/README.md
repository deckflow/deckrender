# Examples

Cloud is the default and may upload documents and consume credits. These examples select the local engine. URLs and HTML assets may still make network requests. See [engine setup](../docs/engines.md).

## Shell

Thumbnail the first page of a PDF:

```bash
deckrender report.pdf --engine local --page 1 --width 640 -o thumb.png
```

Web-ready frames from a deck:

```bash
deckrender deck.pptx --engine local --profile presentation -o frames/
```

Ship a page range as one archive:

```bash
deckrender deck.pptx --engine local --pages 1-10 --image-format png -o preview.zip
```

Screenshot a live page:

```bash
deckrender https://example.com --engine local -o shot.png
```

Render HTML produced by another process:

```bash
my-generator | deckrender - --engine local --from html -o slide.png
```

## Scripting

Capture the output path:

```bash
FIRST=$(deckrender deck.pptx --engine local --json | jq -r '.outputs[0].file')
```

Inspect the route used by a local render.

```bash
deckrender deck.pptx --engine local --format image --json | jq -r '.route | join(" -> ")'
# local.deck2html -> local.capture
```

Branch on the failure kind:

```bash
if ! deckrender "$INPUT" --engine local -o out.pdf --json 2> err.json; then
  case "$(jq -r '.error.code' err.json)" in
    unsupported_format) echo "cannot render $INPUT to pdf" ;;
    *)                  jq -r '.error.message' err.json ;;
  esac
fi
```

List supported cloud routes without submitting a file.

```bash
deckrender formats --engine cloud --json | jq -r '.matrix.docx | to_entries[] | select(.value.supported) | .key'
# image
# pdf
```

## Library

```ts
import { render } from '@deckrender/sdk';

const result = await render({
  input: 'deck.pptx',
  engine: 'local',
  format: 'image',
  pages: '1-10',
  imageFormat: 'png',
  out: 'frames/',
});

console.log(result.route);   // ['local.deck2html', 'local.capture']
console.log(result.pages);   // total pages, before --pages filtering
```

Reuse configuration across renders and surface warnings:

```ts
import { createRenderer } from '@deckrender/sdk';

const renderer = createRenderer({
  onWarning: (message) => console.warn(message),
});

for (const file of files) {
  await renderer.render({ input: file, engine: 'local', format: 'pdf' });
}
```

Handle failures by code:

```ts
import { render, isDeckRenderError } from '@deckrender/sdk';

try {
  await render({ input: 'report.pdf', engine: 'local', format: 'video' });
} catch (error) {
  if (isDeckRenderError(error) && error.code === 'unsupported_format') {
    console.error(error.message, error.hint);
  } else {
    throw error;
  }
}
```

Ask what is possible without rendering:

```ts
import { supportedTargets, findRoute } from '@deckrender/sdk';

supportedTargets('docx');          // ['image', 'pdf']
findRoute('docx', 'image')?.kind;  // 'derived'
```
