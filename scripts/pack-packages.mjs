#!/usr/bin/env node
/**
 * Pack the published packages from the current build.
 *
 * - `deckrender` is the command line. It carries the whole build (CLI plus the
 *   root and `/browser` entries, so existing `import 'deckrender'` code keeps
 *   working), with the root package.json's dependencies, bin and version.
 *   Its README comes from packages/cli/README.md.
 * - `@deckrender/sdk` is the TypeScript SDK: the root and `/browser` entries
 *   only, without the CLI or its terminal dependencies. Its README comes from
 *   packages/sdk/README.md.
 *
 * Both share the root package.json's version and are packed from the same
 * dist/, so neither depends on the other being published first.
 *
 *   pnpm build && node scripts/pack-packages.mjs [--pack-destination <dir>] [--only <name>]
 *
 * Prints one tarball path per line. Publishing stays a separate, deliberate step.
 */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import { builtinModules } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const CLI_NAME = 'deckrender';
const SDK_NAME = '@deckrender/sdk';
/** Dependencies only the command line imports. */
const CLI_ONLY_DEPENDENCIES = ['chalk', 'commander', 'open', 'ora'];
const LICENSE_FILES = ['LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES'];

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const options = parseArgs(process.argv.slice(2));
const manifest = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
assert.equal(manifest.name, CLI_NAME, 'The root package must be the DeckRender CLI.');
const { VERSION } = await import(path.join(root, 'dist', 'index.js'));
assert.equal(VERSION, manifest.version, 'dist/ is stale: run `pnpm build` first.');

const common = {
  version: manifest.version,
  type: manifest.type,
  engines: manifest.engines,
  license: manifest.license,
  repository: manifest.repository,
  bugs: manifest.bugs,
  publishConfig: { access: 'public', registry: 'https://registry.npmjs.org/' },
};

const packages = {
  [CLI_NAME]: {
    manifest: {
      name: CLI_NAME,
      description: manifest.description,
      homepage: manifest.homepage,
      keywords: manifest.keywords,
      ...common,
      main: manifest.main,
      types: manifest.types,
      exports: manifest.exports,
      bin: manifest.bin,
      files: manifest.files,
      dependencies: manifest.dependencies,
      optionalDependencies: manifest.optionalDependencies,
    },
    files: manifest.files.filter((file) => file !== 'README.md'),
    readme: 'packages/cli/README.md',
  },
  [SDK_NAME]: {
    manifest: {
      name: SDK_NAME,
      description:
        'TypeScript SDK for rendering documents to images, PDF or video. Node.js supports local and cloud engines. Browsers use the cloud.',
      homepage: 'https://github.com/deckflow/deckrender/blob/main/packages/sdk/README.md',
      keywords: [
        'deckrender',
        'deckflow',
        'sdk',
        'typescript',
        'nodejs',
        'browser',
        'document-rendering',
        'pdf',
        'thumbnails',
      ],
      ...common,
      main: manifest.main,
      types: manifest.types,
      exports: manifest.exports,
      files: ['dist/index.js', 'dist/index.d.ts', 'dist/browser', 'README.md', ...LICENSE_FILES],
      dependencies: omit(manifest.dependencies, CLI_ONLY_DEPENDENCIES),
      optionalDependencies: manifest.optionalDependencies,
    },
    files: ['dist/index.js', 'dist/index.d.ts', 'dist/browser', ...LICENSE_FILES],
    readme: 'packages/sdk/README.md',
  },
};

await assertSdkImportsDeclared(packages[SDK_NAME].manifest);

const names = options.only ? [options.only] : Object.keys(packages);
await fs.mkdir(options.destination, { recursive: true });
for (const name of names) {
  const target = packages[name];
  assert(target, `Unknown package ${name}. Choose one of: ${Object.keys(packages).join(', ')}.`);
  console.log(await pack(target));
}

async function pack({ manifest: packageManifest, files, readme }) {
  const staging = await fs.mkdtemp(path.join(os.tmpdir(), 'deckrender-pack-'));
  try {
    for (const entry of files) {
      await fs.cp(path.join(root, entry), path.join(staging, entry), { recursive: true });
    }
    await fs.copyFile(path.join(root, readme), path.join(staging, 'README.md'));
    await fs.writeFile(path.join(staging, 'package.json'), `${JSON.stringify(packageManifest, null, 2)}\n`);

    const { stdout } = await run(
      'npm',
      ['pack', '--json', '--ignore-scripts', '--pack-destination', options.destination],
      { cwd: staging, shell: process.platform === 'win32' }
    );
    const [packed] = JSON.parse(stdout);
    assert.equal(packed.name, packageManifest.name);
    assert.equal(packed.version, packageManifest.version);
    return path.join(options.destination, packed.filename);
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
  }
}

/** Every bare import in the SDK's JavaScript must be a Node builtin or a declared dependency. */
async function assertSdkImportsDeclared(sdkManifest) {
  const declared = new Set([
    ...Object.keys(sdkManifest.dependencies ?? {}),
    ...Object.keys(sdkManifest.optionalDependencies ?? {}),
  ]);
  const builtins = new Set(builtinModules.flatMap((name) => [name, `node:${name}`]));
  const source = await fs.readFile(path.join(root, 'dist', 'index.js'), 'utf8');
  const specifiers = [...source.matchAll(/(?:from|import\()\s*["']([^"'./][^"']*)["']/g)].map(
    ([, specifier]) => specifier
  );
  for (const specifier of new Set(specifiers)) {
    const name = specifier.startsWith('@')
      ? specifier.split('/').slice(0, 2).join('/')
      : specifier.split('/')[0];
    assert(
      builtins.has(specifier) || builtins.has(name) || declared.has(name),
      `dist/index.js imports ${specifier}, which ${SDK_NAME} does not declare.`
    );
  }
}

function omit(record, keys) {
  return Object.fromEntries(Object.entries(record ?? {}).filter(([key]) => !keys.includes(key)));
}

function parseArgs(args) {
  const parsed = { destination: root, only: undefined };
  for (let index = 0; index < args.length; index += 2) {
    const [flag, value] = [args[index], args[index + 1]];
    assert(value, `Missing value for ${flag}.`);
    if (flag === '--pack-destination') parsed.destination = path.resolve(value);
    else if (flag === '--only') parsed.only = value;
    else assert.fail(`Usage: pack-packages.mjs [--pack-destination <dir>] [--only ${CLI_NAME}|${SDK_NAME}]`);
  }
  return parsed;
}
