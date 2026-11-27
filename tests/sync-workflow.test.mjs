import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('upstream sync workflow is scheduled, manually runnable, and PR-only', async () => {
  const workflow = await readFile(new URL('../.github/workflows/sync-upstream.yml', import.meta.url), 'utf8');
  assert.match(workflow, /schedule:/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /contents: write/);
  assert.match(workflow, /pull-requests: write/);
  assert.match(workflow, /npm run validate/);
  assert.match(workflow, /gh pr create/);
  assert.doesNotMatch(workflow, /git push origin (?:main|master)/);
});
