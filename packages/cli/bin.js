#!/usr/bin/env node
// The `deckrender` command. The CLI itself ships in @deckflow/deckrender, whose
// exports do not expose its CLI file, so it is located through package.json.
// The dependency is pinned to an exact version, so this always runs the release
// this package was tested with.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const manifestPath = require.resolve('@deckflow/deckrender/package.json');
const { bin } = require(manifestPath);
const entry = typeof bin === 'string' ? bin : bin?.deckrender;

if (!entry) {
  console.error('deckrender: @deckflow/deckrender does not declare a "deckrender" bin. Reinstall deckrender.');
  process.exit(1);
}

await import(pathToFileURL(join(dirname(manifestPath), entry)).href);
