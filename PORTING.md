# Porting Notes

This package ports the HumanLayer skills from [Claude Code](https://github.com/humanlayer/skills) to Pi.

## Compatibility boundary

The port preserves the upstream `skills/<name>/SKILL.md` files and their relative references. Pi discovers these skill directories through the package's `pi.skills` manifest entry.

The upstream repository also contains standalone Claude Code `agents/` files. Pi does not automatically discover or execute those standalone agents from a package, so they are not registered as Pi agents in this first port. Agent-oriented guidance that is part of a skill's own references remains available under that skill's directory.

Standalone agent behavior requires a future Pi-specific adapter or extension. This package intentionally does not pretend that Claude agent definitions are directly executable in Pi.

## Explicit exclusions

`improve-claude-md` is intentionally excluded from this Pi package. It edits `CLAUDE.md` using Claude Code-specific `<important if>` semantics, which Pi does not interpret as a native instruction mechanism. Do not re-add it during upstream synchronization. A future Pi-native replacement would need a different name and target Pi's `AGENTS.md` or project-instruction conventions.

## Invocation differences

Claude Code slash commands and Pi skill invocation are not assumed to be identical. Use the skill through Pi's normal skill discovery and invocation flow rather than copying Claude Code marketplace commands verbatim.

## Refreshing the port

A GitHub Actions workflow runs weekly on Mondays at 08:23 UTC and supports manual dispatch. It uses `UPSTREAM.json` as the source-of-truth pin and opens a pull request instead of modifying the default branch directly. The workflow has `contents: write` and `pull-requests: write` permissions: the first is used only to push the automation branch, and the second to create the PR. Review and merge are always human-controlled.

The sync process should:

1. Fetch the upstream repository and identify the selected plugin directories.
2. Compare the current pin in `UPSTREAM.json` with the requested upstream commit.
3. Refresh only the selected `plugins/*/skills/*` trees.
4. Preserve Pi package metadata, tests, compatibility notes, and documentation.
5. Update `UPSTREAM.json` with the new commit.
6. Run `npm run validate` and open a PR only when validation succeeds.

The workflow accepts an optional exact upstream commit SHA during manual dispatch; when omitted, it resolves the current `main` commit. A failed sync or validation stops before the PR step and leaves the default branch unchanged. The sync process runs in a fresh workflow checkout, so failed attempts do not alter the maintainer's local tree. Dependabot may update npm dependencies separately; it does not replace this content-sync workflow.

For local verification against an already checked-out upstream commit, run a plan-only preview:

```bash
node scripts/sync-upstream.mjs --upstream-root /path/to/humanlayer-skills --commit <40-character-commit>
```

Append `--apply` only when intentionally refreshing the checked-in skill tree. Always run `npm run validate` afterward.
