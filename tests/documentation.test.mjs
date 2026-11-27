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
});
