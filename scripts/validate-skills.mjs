import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import process from 'node:process';

const markdownReference = /\]\(([^)]+\.md)(?:#[^)]*)?\)/g;
const inlineReference = /`(?:\$\{?SKILLBASE\}?\/)?(references\/[^`]+\.md)`/g;

async function directories(root) {
  const entries = await readdir(root, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
}

export async function validateSkills(rootUrl, options = {}) {
  const root = rootUrl instanceof URL ? fileURLToPath(rootUrl) : rootUrl;
  const skills = [];
  const errors = [];

  for (const name of await directories(root)) {
    const directory = path.join(root, name);
    const skillPath = path.join(directory, 'SKILL.md');
    let content;
    try {
      content = await readFile(skillPath, 'utf8');
    } catch {
      errors.push(`${name}: missing SKILL.md`);
      continue;
    }

    const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!frontmatter) {
      errors.push(`${name}: malformed or missing frontmatter`);
      continue;
    }
    const fields = frontmatter[1];
    const skillName = fields.match(/^name:\s*([^\s#]+)\s*$/m)?.[1];
    const description = fields.match(/^description:\s*(.+)\s*$/m)?.[1];
    if (!skillName || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skillName) || skillName !== name) {
      errors.push(`${name}: frontmatter name must match valid directory slug`);
    }
    if (!description) errors.push(`${name}: frontmatter description is required`);

    const references = [
      ...(content.matchAll(markdownReference)),
      ...(content.matchAll(inlineReference)),
    ].map((match) => match[1]).filter((reference) =>
      !/^(?:https?:|mailto:)/.test(reference) && !/[<>]/.test(reference),
    );
    for (const reference of options.referenceOverrides?.get(name) ?? references) {
      if (reference.startsWith('#')) continue;
      const cleanReference = reference.split('#')[0];
      const target = path.resolve(directory, cleanReference);
      if (!target.startsWith(`${directory}${path.sep}`) && target !== directory) {
        errors.push(`${name}: reference escapes skill directory: ${reference}`);
        continue;
      }
      try {
        if (!(await stat(target)).isFile()) errors.push(`${name}: reference is not a file: ${reference}`);
      } catch {
        errors.push(`${name}: broken reference: ${reference}`);
      }
    }
    skills.push(name);
  }

  return { skills, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validateSkills(new URL('../skills/', import.meta.url));
  for (const error of result.errors) process.stderr.write(`${error}\n`);
  if (result.errors.length) process.exitCode = 1;
  else process.stdout.write(`Validated ${result.skills.length} skills.\n`);
}
