# Port Specification: HumanLayer Skills as a Pi Package

## Goal
Port the public skills in `humanlayer/skills` into a distributable Pi package while preserving upstream behavior, provenance, and updateability.

## Upstream scope
The initial port includes these six skills/plugins:

- `rpi`
- `show-me`
- `visual-pr`
- `narrow-react-prop-types`
- `build-iterated-agentic-loop`
- `design-control-loop`

The upstream repository is currently organized as Claude Code plugins under `plugins/`, with plugin manifests, `SKILL.md` files, references, and (for selected plugins) agent definitions.

## Pi package requirements

1. Provide a valid Pi package manifest and package layout following the initialized project conventions.
2. Install each ported skill into Pi's discoverable skill location.
3. Preserve skill names, user-facing descriptions, references, templates, and examples unless Pi compatibility requires a documented adaptation.
4. Translate Claude-specific invocation or filesystem assumptions only where Pi needs a different mechanism.
5. Preserve upstream copyright and licensing notices.
6. Record upstream repository URL, pinned commit/tag, and porting notes.
7. Add validation that all declared skills have required files and that internal references resolve.
8. Add a README explaining installation, available skills, invocation examples, and known differences from Claude Code.
9. Make updates reviewable: upstream content should remain easy to diff against the source repository.
10. Provide a scheduled GitHub Actions synchronization workflow that detects upstream changes, updates the pinned commit and copied skills, runs validation, and opens a pull request rather than pushing directly to the default branch.
11. Keep `UPSTREAM.json` as the authoritative upstream repository, commit, and selected-plugin record used by the sync process.
12. Explicitly exclude Claude-only skills that target `CLAUDE.md` semantics; the initial exclusion is `improve-claude-md`.

## Non-goals

- Reimplementing the skills' behavior from scratch.
- Porting unrelated Claude Code marketplace infrastructure.
- Adding new workflows or changing upstream prompts without a compatibility reason.
- Publishing or deploying the package before local validation and user approval.

## Acceptance criteria

- Package installs successfully in a clean Pi environment.
- Every in-scope skill is discoverable and invocable.
- Static validation passes for manifests, skill files, and references.
- Representative smoke tests confirm the skills load without malformed frontmatter or broken relative paths.
- README and provenance documentation are complete.
- Upstream license is included.
- A future upstream refresh can be performed without losing local Pi-specific changes.
- The scheduled sync workflow creates a reviewable PR when the upstream source changes.
- Sync failures do not modify the default branch and produce actionable workflow diagnostics.

## Open decisions

- Whether to port all six plugins in one package or split them into multiple Pi packages.
- The exact Pi package manifest schema and skill installation layout, to be confirmed from the init-folder output and Pi package documentation.
- How Claude-specific agents map to Pi agents, if they are supported by the package target.
- Whether compatibility shims are needed for commands such as `/rpi`.
- The sync schedule and whether upstream updates should be grouped or opened as one PR per upstream change.
- Whether a future Pi-native replacement for `improve-claude-md` should be developed under a different name.
