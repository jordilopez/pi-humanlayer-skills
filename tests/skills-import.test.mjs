import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const skills = [
  'rpi',
  'show-me',
  'visual-pr',
  'improve-claude-md',
  'narrow-react-prop-types',
  'build-iterated-agentic-loop',
  'design-control-loop',
];

test('includes every pinned HumanLayer skill with a skill definition', async () => {
  for (const skill of skills) {
    const skillFile = new URL(`../skills/${skill}/SKILL.md`, import.meta.url);
    await access(skillFile);
    const content = await readFile(skillFile, 'utf8');
    assert.match(content, /^---\nname: /m, `${skill} is missing skill frontmatter`);
  }
});
