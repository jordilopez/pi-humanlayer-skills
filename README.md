# pi-humanlayer-skills

A Pi package port of the public skills from [HumanLayer](https://github.com/humanlayer/skills).

## Installation

From this repository:

```bash
pi install .
```

From a published npm package:

```bash
pi install npm:pi-humanlayer-skills
```

## Included skills

- `rpi`
- `show-me`
- `visual-pr`
- `improve-claude-md`
- `narrow-react-prop-types`
- `build-iterated-agentic-loop`
- `design-control-loop`

After installation, invoke a skill through Pi's normal skill discovery and invocation flow. For example, invoke `rpi` with `/skill:rpi` (or select another listed skill by name). The skill directories are exposed through the package's `pi.skills` manifest entry.

## Compatibility

The source skills were authored for Claude Code and are preserved with their references and templates. Pi does not automatically execute standalone Claude Code agent definitions, so those agents are documented as a compatibility boundary rather than registered as Pi agents. See [`PORTING.md`](./PORTING.md) for details and refresh instructions.

The imported source commit and plugin scope are recorded in [`UPSTREAM.json`](./UPSTREAM.json), and the upstream MIT license is included in [`LICENSE`](./LICENSE).

## Development

```bash
npm install
npm test
npm run typecheck
npm run lint
npm run validate
```

The package intentionally keeps upstream-shaped skill content separate from Pi-specific metadata so future upstream refreshes remain reviewable.

## Upstream synchronization

The port is synchronized with `humanlayer/skills` by a scheduled GitHub Actions workflow. The workflow reads [`UPSTREAM.json`](./UPSTREAM.json), refreshes the selected skill trees at a pinned upstream commit, runs `npm run validate`, and opens a pull request for review. It never pushes upstream content directly to the default branch.

Synchronization can also be started manually from GitHub Actions. Failed syncs leave the package unchanged and report the validation failure in the workflow logs. Dependabot remains useful for npm dependencies, but upstream skill content is updated by this dedicated sync workflow.
