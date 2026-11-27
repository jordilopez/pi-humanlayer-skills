import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const packageJson = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8'),
);

test('declares the Pi package resources', () => {
  assert.ok(packageJson.keywords?.includes('pi-package'));
  assert.deepEqual(packageJson.pi, { skills: ['./skills'] });
});

test('does not bundle Pi host packages or expose a CLI', () => {
  assert.equal(packageJson.dependencies?.['@earendil-works/pi-coding-agent'], undefined);
  assert.equal(packageJson.bin, undefined);
});
