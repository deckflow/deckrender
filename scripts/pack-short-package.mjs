#!/usr/bin/env node
/**
 * Pack the unscoped `deckrender` package from the current build.
 *
 * `deckrender` is the same release as @deckflow/deckrender under the short name:
 * the same dist/, dependencies, exports, bin and version. Only the package name,
 * the README's install and import lines, and publish-time fields differ, so the
 * short package never depends on a scoped release being published first.
 *
 *   pnpm build && node scripts/pack-short-package.mjs [--pack-destination <dir>]
 *
 * Prints the tarball path. Publishing stays a separate, deliberate step.
 */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const SHORT_NAME = 'deckrender';
const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const destinationFlag = args.indexOf('--pack-destination');
assert(
  args.length === 0 || (args.length === 2 && destinationFlag === 0),
  'Usage: pack-short-package.mjs [--pack-destination <dir>]'
);
const destination = path.resolve(destinationFlag === 0 ? args[1] : root);

const manifest = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
const { VERSION } = await import(path.join(root, 'dist', 'index.js'));
assert.equal(VERSION, manifest.version, 'dist/ is stale: run `pnpm build` first.');

const staging = await fs.mkdtemp(path.join(os.tmpdir(), 'deckrender-short-'));
try {
  for (const entry of manifest.files) {
    await fs.cp(path.join(root, entry), path.join(staging, entry), { recursive: true });
  }

  const shortManifest = {
    ...manifest,
    name: SHORT_NAME,
    publishConfig: { access: 'public', registry: 'https://registry.npmjs.org/' },
  };
  // Build-time fields: the staged package is already built and has no sources.
  delete shortManifest.scripts;
  delete shortManifest.devDependencies;
  delete shortManifest.packageManager;
  await fs.writeFile(path.join(staging, 'package.json'), `${JSON.stringify(shortManifest, null, 2)}\n`);

  const readmePath = path.join(staging, 'README.md');
  const readme = await fs.readFile(readmePath, 'utf8');
  await fs.writeFile(readmePath, readme.replaceAll(manifest.name, SHORT_NAME));

  await fs.mkdir(destination, { recursive: true });
  const { stdout } = await run(
    'npm',
    ['pack', '--json', '--ignore-scripts', '--pack-destination', destination],
    { cwd: staging, shell: process.platform === 'win32' }
  );
  const [packed] = JSON.parse(stdout);
  assert.equal(packed.name, SHORT_NAME);
  assert.equal(packed.version, manifest.version);
  console.log(path.join(destination, packed.filename));
} finally {
  await fs.rm(staging, { recursive: true, force: true });
}
