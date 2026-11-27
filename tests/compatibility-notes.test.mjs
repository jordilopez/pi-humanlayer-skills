import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('documents Claude-specific compatibility boundaries', async () => {
  const notes = await readFile(new URL('../PORTING.md', import.meta.url), 'utf8');
  assert.match(notes, /Claude Code/);
  assert.match(notes, /standalone agents/);
  assert.match(notes, /Pi does not automatically discover/);
  assert.match(notes, /skills\/.*SKILL\.md/);
});
