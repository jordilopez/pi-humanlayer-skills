import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSkills } from '../scripts/validate-skills.mjs';

test('validates all skill frontmatter and relative Markdown references', async () => {
  const result = await validateSkills(new URL('../skills/', import.meta.url));
  assert.deepEqual(result.errors, []);
  assert.equal(result.skills.length, 7);
});

test('reports broken relative Markdown references', async () => {
  const result = await validateSkills(new URL('../skills/', import.meta.url), {
    referenceOverrides: new Map([['rpi', ['references/missing.md']]]),
  });
  assert.ok(result.errors.some((error) => error.includes('rpi') && error.includes('missing.md')));
});
