#!/usr/bin/env node
// Read-only preflight. Output only validated archive filenames, SDK first.
// A failed registry query is never evidence that a version can be published.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const [directory, tag] = process.argv.slice(2);
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
assert.equal(tag, 'v' + version, 'The release tag must match package.json.');

const pending = [];
for (const [name, prefix] of [
  ['@deckrender/sdk', 'deckrender-sdk'],
  ['deckrender', 'deckrender'],
]) {
  const filename = prefix + '-' + version + '.tgz';
  const archive = path.resolve(directory, filename);
  const manifest = JSON.parse(execFileSync('tar', ['-xOf', archive, 'package/package.json']));
  assert.equal(manifest.name, name);
  assert.equal(manifest.version, version);
  assert.equal(manifest.repository.url, 'git+https://github.com/deckflow/deckrender.git');
  assert.equal(manifest.publishConfig.registry, 'https://registry.npmjs.org/');

  const response = await fetch('https://registry.npmjs.org/' + name.replace('/', '%2F'), {
    signal: AbortSignal.timeout(30_000),
  });
  assert.ok(response.ok, 'Cannot read ' + name + ' from npm (HTTP ' + response.status + ').');
  const metadata = await response.json();
  assert.equal(metadata.name, name);
  assert.ok(metadata.versions && typeof metadata.versions === 'object' && !Array.isArray(metadata.versions));
  assert.ok(Object.keys(metadata.versions).length, 'Expected existing public versions of ' + name);
  if (Object.hasOwn(metadata.versions, version)) {
    console.error(name + '@' + version + ' is already published. Skipping.');
  } else {
    pending.push(filename);
  }
}
for (const filename of pending) console.log(filename);
