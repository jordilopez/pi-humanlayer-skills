# Porting Notes

This package ports the HumanLayer skills from [Claude Code](https://github.com/humanlayer/skills) to Pi.

## Compatibility boundary

The port preserves the upstream `skills/<name>/SKILL.md` files and their relative references. Pi discovers these skill directories through the package's `pi.skills` manifest entry.

The upstream repository also contains standalone Claude Code `agents/` files. Pi does not automatically discover or execute those standalone agents from a package, so they are not registered as Pi agents in this first port. Agent-oriented guidance that is part of a skill's own references remains available under that skill's directory.

Standalone agent behavior requires a future Pi-specific adapter or extension. This package intentionally does not pretend that Claude agent definitions are directly executable in Pi.

## Invocation differences

Claude Code slash commands and Pi skill invocation are not assumed to be identical. Use the skill through Pi's normal skill discovery and invocation flow rather than copying Claude Code marketplace commands verbatim.

## Refreshing the port

A scheduled GitHub Actions workflow keeps the copied skill trees synchronized with the upstream repository. It uses `UPSTREAM.json` as the source-of-truth pin and opens a pull request instead of modifying the default branch directly.

The sync process should:

1. Fetch the upstream repository and identify the selected plugin directories.
2. Compare the current pin in `UPSTREAM.json` with the requested upstream commit.
3. Refresh only the selected `plugins/*/skills/*` trees.
4. Preserve Pi package metadata, tests, compatibility notes, and documentation.
5. Update `UPSTREAM.json` with the new commit.
6. Run `npm run validate` and open a PR only when validation succeeds.

The workflow should support both a scheduled run and manual dispatch. A failed sync or validation must leave the default branch unchanged. Dependabot may update npm dependencies separately; it does not replace this content-sync workflow.
