import { readdir, readFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { validateUpstreamConfig } from './sync-config.mjs';

async function listFiles(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const relative = path.posix.join(prefix, entry.name);
    const fullPath = path.join(directory, entry.name);
    const info = await lstat(fullPath);
    if (info.isSymbolicLink()) throw new Error(`symbolic links are not supported: ${relative}`);
    if (info.isDirectory()) files.push(...await listFiles(fullPath, relative));
    else if (info.isFile()) files.push(relative);
    else throw new Error(`unsupported filesystem entry: ${relative}`);
  }
  return files;
}

export async function createSyncPlan({ config, upstreamRoot, packageRoot }) {
  const validation = validateUpstreamConfig(config);
  if (validation.errors.length) throw new Error(validation.errors.join('; '));
  const operations = [];

  for (const mapping of validation.mappings) {
    const sourceRoot = path.join(upstreamRoot, ...mapping.source.split('/'));
    const destinationRoot = path.join(packageRoot, ...mapping.destination.split('/'));
    const sourceFiles = await listFiles(sourceRoot);
    const destinationFiles = await listFiles(destinationRoot).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    const sourceSet = new Set(sourceFiles);
    const destinationSet = new Set(destinationFiles);

    for (const relative of sourceFiles) {
      const source = path.join(sourceRoot, ...relative.split('/'));
      const destination = path.join(destinationRoot, ...relative.split('/'));
      const publicPath = `${mapping.destination}/${relative}`;
      const content = await readFile(source);
      if (!destinationSet.has(relative)) {
        operations.push({ action: 'add', path: publicPath, source, destination, content });
      } else if (!(await readFile(destination)).equals(content)) {
        operations.push({ action: 'update', path: publicPath, source, destination, content });
      }
    }
    for (const relative of destinationFiles) {
      if (!sourceSet.has(relative)) {
        operations.push({
          action: 'remove',
          path: `${mapping.destination}/${relative}`,
          destination: path.join(destinationRoot, ...relative.split('/')),
        });
      }
    }
  }

  return { operations };
}
