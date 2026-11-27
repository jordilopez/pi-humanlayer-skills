import { cp, mkdir, mkdtemp, readdir, readFile, lstat, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { validateUpstreamConfig } from './sync-config.mjs';

const COMMIT_HASH = /^[a-f0-9]{40}$/;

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

export async function applySyncPlan({ plan, config, upstreamRoot, packageRoot, targetCommit }) {
  const validation = validateUpstreamConfig(config);
  if (validation.errors.length) throw new Error(validation.errors.join('; '));
  if (!COMMIT_HASH.test(targetCommit ?? '')) throw new Error('targetCommit must be a 40-character lowercase hexadecimal hash');
  for (const operation of plan.operations) {
    if (!validation.mappings.some(({ destination }) =>
      operation.path.startsWith(`${destination}/`),
    )) {
      throw new Error(`operation is outside managed skill paths: ${operation.path}`);
    }
  }

  const temporaryRoot = await mkdtemp(path.join(packageRoot, '.upstream-sync-'));
  const staged = [];
  const replaced = [];
  const provenancePath = path.join(packageRoot, 'UPSTREAM.json');
  try {
    for (const [index, mapping] of validation.mappings.entries()) {
      const source = path.join(upstreamRoot, ...mapping.source.split('/'));
      const stagedPath = path.join(temporaryRoot, 'staged', String(index));
      await mkdir(path.dirname(stagedPath), { recursive: true });
      await cp(source, stagedPath, { recursive: true, errorOnExist: true, force: false });
      staged.push({
        destination: path.join(packageRoot, ...mapping.destination.split('/')),
        stagedPath,
        backup: path.join(temporaryRoot, 'backups', String(index)),
      });
    }
    const nextConfig = { ...config, commit: targetCommit };
    const stagedProvenance = path.join(temporaryRoot, 'UPSTREAM.json');
    await writeFile(stagedProvenance, `${JSON.stringify(nextConfig, null, 2)}\n`, { flag: 'wx' });

    for (const entry of staged) {
      await mkdir(path.dirname(entry.destination), { recursive: true });
      await mkdir(path.dirname(entry.backup), { recursive: true });
      try {
        await rename(entry.destination, entry.backup);
        entry.hadPrevious = true;
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      await rename(entry.stagedPath, entry.destination);
      replaced.push(entry);
    }
    await rename(stagedProvenance, provenancePath);
  } catch (error) {
    for (const entry of replaced.reverse()) {
      await rm(entry.destination, { recursive: true, force: true });
      if (entry.hadPrevious) await rename(entry.backup, entry.destination);
    }
    throw error;
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
}
