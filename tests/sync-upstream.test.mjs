import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createSyncPlan } from '../scripts/sync-upstream.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'humanlayer-sync-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const upstreamRoot = path.join(root, 'upstream');
  const packageRoot = path.join(root, 'package');
  await mkdir(path.join(upstreamRoot, 'plugins', 'demo', 'skills', 'demo', 'references'), { recursive: true });
  await mkdir(path.join(packageRoot, 'skills', 'demo', 'references'), { recursive: true });
  return { root, upstreamRoot, packageRoot };
}

const config = { repository: 'https://github.com/humanlayer/skills', commit: 'a'.repeat(40), plugins: ['demo'] };

test('reports a no-op when managed skill trees match', async (t) => {
  const { upstreamRoot, packageRoot } = await fixture(t);
  const source = path.join(upstreamRoot, 'plugins/demo/skills/demo/SKILL.md');
  const current = path.join(packageRoot, 'skills/demo/SKILL.md');
  await writeFile(source, 'same');
  await writeFile(current, 'same');
  const plan = await createSyncPlan({ config, upstreamRoot, packageRoot });
  assert.deepEqual(plan.operations, []);
});

test('reports managed additions, updates, and removals without writing', async (t) => {
  const { upstreamRoot, packageRoot } = await fixture(t);
  const source = path.join(upstreamRoot, 'plugins/demo/skills/demo');
  const current = path.join(packageRoot, 'skills/demo');
  await writeFile(path.join(source, 'SKILL.md'), 'updated');
  await writeFile(path.join(source, 'references/new.md'), 'new');
  await writeFile(path.join(current, 'SKILL.md'), 'old');
  await writeFile(path.join(current, 'references/obsolete.md'), 'obsolete');
  await writeFile(path.join(packageRoot, 'README.md'), 'untouched');

  const plan = await createSyncPlan({ config, upstreamRoot, packageRoot });
  assert.deepEqual(plan.operations.map(({ action, path: file }) => [action, file]), [
    ['add', 'skills/demo/references/new.md'],
    ['update', 'skills/demo/SKILL.md'],
    ['remove', 'skills/demo/references/obsolete.md'],
  ]);
  assert.equal(await readFile(path.join(current, 'SKILL.md'), 'utf8'), 'old');
  assert.equal(await readFile(path.join(current, 'references/obsolete.md'), 'utf8'), 'obsolete');
  assert.equal(await readFile(path.join(packageRoot, 'README.md'), 'utf8'), 'untouched');
});
