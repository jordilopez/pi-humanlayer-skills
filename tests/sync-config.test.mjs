import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateUpstreamConfig } from '../scripts/sync-config.mjs';

const config = JSON.parse(await readFile(new URL('../UPSTREAM.json', import.meta.url), 'utf8'));

test('maps only selected upstream skills to package skill directories', () => {
  const result = validateUpstreamConfig(config);
  assert.deepEqual(result.errors, []);
  assert.equal(result.mappings.length, config.plugins.length);
  assert.deepEqual(result.mappings[0], {
    plugin: 'rpi',
    source: 'plugins/rpi/skills/rpi',
    destination: 'skills/rpi',
  });
  assert.ok(result.protectedPaths.includes('package.json'));
});

test('rejects unsafe plugin names, malformed pins, and non-upstream repositories', () => {
  const result = validateUpstreamConfig({
    ...config,
    repository: 'https://example.com/attacker/repo',
    commit: 'latest',
    plugins: ['../package.json'],
  });
  assert.ok(result.errors.some((error) => error.includes('repository')));
  assert.ok(result.errors.some((error) => error.includes('commit')));
  assert.ok(result.errors.some((error) => error.includes('plugin')));
});
