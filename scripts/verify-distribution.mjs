#!/usr/bin/env node
// Verify the actual release archives in independent npm projects. No live conversion calls.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';

const directory = path.resolve(process.argv[2]);
const root = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const skill = 'deckrender-preview-pages';
const instructions = read('skills/' + skill + '/SKILL.md');
assert.ok(instructions.startsWith('---\nname: ' + skill + '\ndescription: '));
assert.match(instructions, /description: >-\n  \S[\s\S]+?\n---\n/);
assert.ok(read('skills/README.md').includes('(' + skill + '/SKILL.md)'));
const projectGuide = read('README.md');
const cliGuide = read('packages/cli/README.md');
const sdkGuide = read('packages/sdk/README.md');
assert.equal(new Set([projectGuide, cliGuide, sdkGuide]).size, 3, 'Each audience needs its own README.');
for (const file of ['README.md', 'packages/cli/README.md', 'packages/sdk/README.md']) {
  assert.ok(read(file).includes('/skills/' + skill + '/SKILL.md'), 'Missing skill link in ' + file);
  if (file !== 'README.md') assert.ok(projectGuide.includes('(' + file + ')'), 'Missing link to ' + file);
}

const pdf = await PDFDocument.create();
pdf.addPage([640, 400]).drawText('Preview', { x: 40, y: 300 });
const fixture = await pdf.save();

for (const name of ['@deckrender/sdk', 'deckrender']) {
  const cli = name === 'deckrender';
  const file = (cli ? 'deckrender-' : 'deckrender-sdk-') + root.version + '.tgz';
  const archive = path.join(directory, file);
  const cwd = mkdtempSync(path.join(tmpdir(), 'deckrender-consumer-'));
  const run = (command, args, input) =>
    execFileSync(command, args, {
      cwd,
      input,
      encoding: 'utf8',
      timeout: 180_000,
      env: { ...process.env, DECKRENDER_CONFIG_DIR: cwd, DECKFLOW_CONFIG_DIR: cwd },
    });
  try {
    writeFileSync(path.join(cwd, 'package.json'), '{"private":true}');
    writeFileSync(path.join(cwd, 'report.pdf'), fixture);
    run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--include=optional', archive]);
    const pkg = path.join(cwd, 'node_modules', name);
    const manifest = JSON.parse(readFileSync(path.join(pkg, 'package.json')));
    assert.equal(manifest.name, name);
    assert.equal(manifest.version, root.version);
    assert.equal(manifest.repository.url, root.repository.url);
    assert.equal(manifest.bin?.deckrender, cli ? 'dist/cli.js' : undefined);
    assert.equal(readFileSync(path.join(pkg, 'README.md'), 'utf8'), cli ? cliGuide : sdkGuide);
    const smoke = `
      import assert from 'node:assert/strict';
      import { render, VERSION } from 'NAME';
      import { createRenderer } from 'NAME/browser';
      assert.equal(VERSION, 'VERSION_NUMBER');
      assert.equal(typeof render, 'function');
      assert.equal(typeof createRenderer, 'function');
    `
      .replaceAll('NAME', name)
      .replace('VERSION_NUMBER', root.version);
    run(process.execPath, ['--input-type=module', '-e', smoke]);

    if (cli) {
      const bin = path.join(cwd, 'node_modules/.bin/deckrender');
      assert.equal(run(bin, ['--version']).trim(), root.version);
      const formats = JSON.parse(run(bin, ['formats', '--engine', 'local', '--json']));
      assert.equal(formats.engine, 'local');
      for (const format of ['pdf', 'pptx']) assert.ok(formats.matrix[format].image.supported);
      const html = '<!doctype html><title>Preview</title><h1>DeckRender</h1>';
      const args = [
        '-',
        '--from',
        'html',
        '--engine',
        'local',
        '--format',
        'image',
        '-o',
        'preview.png',
        '--json',
      ];
      const result = JSON.parse(run(bin, args, html));
      assert.equal(result.ok, true);
      assert.equal(result.engine, 'local');
      assert.deepEqual(result.route, ['local.capture']);
      checkPng(result, 'preview.png');
      const task =
        'deckrender report.pdf --engine local --format image --image-format png --page 1 --width 640 -o thumb.png --json';
      for (const source of [instructions, projectGuide, cliGuide]) assert.ok(source.includes(task));
      const preview = JSON.parse(run(bin, task.split(' ').slice(1)));
      assert.equal(preview.ok, true);
      assert.equal(preview.engine, 'local');
      checkPng(preview, 'thumb.png');
    } else {
      const example = `
        import { render } from '@deckrender/sdk';
        const result = await render({ input: 'report.pdf', engine: 'local', format: 'image', pages: '1', width: 640, out: 'thumb.png' });
        console.log(JSON.stringify(result));
      `;
      const result = JSON.parse(run(process.execPath, ['--input-type=module', '-e', example]));
      assert.equal(result.engine, 'local');
      checkPng(result, 'thumb.png');
    }
    console.log(file + ' passed isolated install, imports and local preview.');
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }

  function checkPng(result, expected) {
    assert.equal(result.outputs.length, 1);
    const [output] = result.outputs;
    assert.equal(output.page, 1);
    assert.equal(output.file, expected);
    const bytes = readFileSync(path.join(cwd, expected));
    assert.equal(bytes.length, output.bytes);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  }
}
