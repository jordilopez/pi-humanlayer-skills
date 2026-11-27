import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const output = execFileSync('node', ['scripts/check-package.mjs'], { encoding: 'utf8' });
const report = JSON.parse(output);

test('validates Pi resource roots and package tarball contents', () => {
  assert.deepEqual(report.errors, []);
  assert.ok(report.files.some((file) => file === 'package.json'));
  assert.ok(report.files.some((file) => file.startsWith('skills/')));
  assert.ok(report.files.includes('LICENSE'));
  assert.ok(!report.files.some((file) => file.startsWith('tests/')));
});
