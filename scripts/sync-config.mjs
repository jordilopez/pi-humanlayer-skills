const PLUGIN_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COMMIT_HASH = /^[a-f0-9]{40}$/;

export const PROTECTED_PATHS = Object.freeze([
  'package.json',
  'package-lock.json',
  'README.md',
  'PORTING.md',
  'SPEC.md',
  'docs/',
  'tests/',
  'scripts/',
  '.github/',
  'LICENSE',
]);

export function validateUpstreamConfig(config) {
  const errors = [];
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return { errors: ['config must be an object'], mappings: [], protectedPaths: PROTECTED_PATHS };
  }

  if (config.repository !== 'https://github.com/humanlayer/skills') {
    errors.push('repository must be https://github.com/humanlayer/skills');
  }
  if (typeof config.commit !== 'string' || !COMMIT_HASH.test(config.commit)) {
    errors.push('commit must be a 40-character lowercase hexadecimal hash');
  }
  if (!Array.isArray(config.plugins) || config.plugins.length === 0) {
    errors.push('plugins must be a non-empty array');
  }

  const plugins = Array.isArray(config.plugins) ? config.plugins : [];
  const seen = new Set();
  for (const plugin of plugins) {
    if (typeof plugin !== 'string' || !PLUGIN_NAME.test(plugin)) {
      errors.push(`plugin must be a safe lowercase slug: ${String(plugin)}`);
      continue;
    }
    if (seen.has(plugin)) errors.push(`plugin is duplicated: ${plugin}`);
    seen.add(plugin);
  }

  const mappings = plugins
    .filter((plugin) => typeof plugin === 'string' && PLUGIN_NAME.test(plugin))
    .map((plugin) => ({
      plugin,
      source: `plugins/${plugin}/skills/${plugin}`,
      destination: `skills/${plugin}`,
    }));

  return { errors, mappings, protectedPaths: PROTECTED_PATHS };
}
