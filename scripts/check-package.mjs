import { execFileSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const errors = [];

for (const [kind, entries] of Object.entries(manifest.pi ?? {})) {
  for (const entry of entries) {
    const resourcePath = path.resolve(root, entry);
    try {
      if (!(await stat(resourcePath)).isDirectory()) errors.push(`${kind}: not a directory: ${entry}`);
    } catch {
      errors.push(`${kind}: missing directory: ${entry}`);
    }
  }
}

const packed = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], {
  cwd: root,
  encoding: 'utf8',
}))[0];
const files = packed.files.map((file) => file.path);
for (const required of ['package.json', 'README.md', 'LICENSE', 'UPSTREAM.json']) {
  if (!files.includes(required)) errors.push(`tarball missing required file: ${required}`);
}
if (!files.some((file) => file.startsWith('skills/'))) errors.push('tarball missing skills');
if (files.some((file) => file.startsWith('tests/'))) errors.push('tarball contains tests');

const report = { errors, files };
process.stdout.write(`${JSON.stringify(report)}\n`);
if (errors.length) process.exitCode = 1;
