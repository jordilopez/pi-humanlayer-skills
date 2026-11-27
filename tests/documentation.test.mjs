import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('documents installation, invocation, provenance, and refresh', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  const porting = await readFile(new URL('../PORTING.md', import.meta.url), 'utf8');
  assert.match(readme, /pi install \./);
  assert.match(readme, /`\/skill:rpi`/);
  assert.match(readme, /UPSTREAM\.json/);
  assert.match(porting, /Refreshing the port/);
  assert.match(porting, /UPSTREAM\.json/);
  assert.match(readme, /weekly/);
  assert.match(readme, /manually from \*\*Actions/);
  assert.match(readme, /pull request/i);
  assert.match(porting, /contents: write/);
  assert.match(porting, /pull-requests: write/);
  assert.match(porting, /improve-claude-md/);
  assert.match(porting, /excluded|exclude/i);
});
