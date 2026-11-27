import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('provides one documented offline validation command', async () => {
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.equal(manifest.scripts.validate, 'npm run check && node scripts/validate-skills.mjs && node scripts/check-package.mjs');
  assert.match(readme, /npm run validate/);
});
