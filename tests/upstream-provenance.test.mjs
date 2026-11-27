import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const provenance = JSON.parse(
  await readFile(new URL('../UPSTREAM.json', import.meta.url), 'utf8'),
);

test('pins the HumanLayer skills source', () => {
  assert.equal(provenance.repository, 'https://github.com/humanlayer/skills');
  assert.match(provenance.commit, /^[0-9a-f]{40}$/);
  assert.deepEqual(provenance.plugins, [
    'rpi',
    'show-me',
    'visual-pr',
    'improve-claude-md',
    'narrow-react-prop-types',
    'build-iterated-agentic-loop',
    'design-control-loop',
  ]);
});
