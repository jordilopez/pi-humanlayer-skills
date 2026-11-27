# Implementation Plan: HumanLayer Skills Pi Package

## Overview
Complete the Pi package port of the pinned HumanLayer skills, with validation, clean-package checks, and refresh documentation.

## Architecture decisions
- Keep all seven upstream skills in one Pi package because they share provenance and are already exposed through one `pi.skills` root.
- Preserve upstream skill trees under `skills/`; keep Pi metadata and validation in the repository root/tests.
- Do not register standalone Claude Code agents as Pi agents unless Pi provides an explicit supported package mechanism.
- Use small Node test contracts for package metadata, skill files, references, and package contents.

## Task list

### Phase 1: Validation foundations

- [x] Task 1: Validate skill frontmatter and internal references.
  - Acceptance: every declared skill has valid frontmatter; relative Markdown references resolve; failures identify the skill/path.
  - Verification: focused Node test, full `npm test`, `npm run typecheck`, `npm run lint`.
  - Dependencies: none.
  - Files: `tests/skill-validation.test.mjs`.

- [x] Task 2: Add package validation and clean-install smoke checks.
  - Acceptance: package manifest paths exist; `npm pack --dry-run` contains required package resources and excludes tests/fixtures.
  - Verification: focused package test, `npm pack --dry-run`, full checks.
  - Dependencies: Task 1.
  - Files: `tests/package-validation.test.mjs`, `package.json` if scripts are needed.

### Checkpoint: Validation foundation

- [x] All static validation and package checks pass.

### Phase 2: User-facing completeness

- [x] Task 3: Complete invocation and refresh documentation.
  - Acceptance: README and PORTING document installation, all skills, invocation expectations, compatibility boundaries, pinned source, and refresh procedure.
  - Verification: documentation contract test and full checks.
  - Dependencies: Task 2.
  - Files: `README.md`, `PORTING.md`, `tests/documentation.test.mjs`.

- [x] Task 4: Add a repeatable validation command.
  - Acceptance: one documented command runs tests, typecheck, lint, and package validation without network-dependent behavior.
  - Verification: run the command from a clean working tree.
  - Dependencies: Task 2, Task 3.
  - Files: `package.json`, possibly `scripts/validate.mjs`, README.

### Checkpoint: Package readiness

- [x] All acceptance criteria in `SPEC.md` are satisfied or explicitly documented as unsupported.
- [x] Package tarball contents are correct.
- [x] No unresolved references remain.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Upstream references point outside a skill tree | Medium | Resolve only local relative references and report external URLs separately. |
| Package tarball includes tests or planning artifacts | Medium | Use an explicit `files` allowlist and assert `npm pack --dry-run` output. |
| Claude-specific invocation semantics differ in Pi | Medium | Keep compatibility notes explicit and avoid false command shims. |

## Execution order

Tasks are sequential because each validation layer depends on the previous package contract. Each task must follow RED → GREEN → regression → typecheck/lint → commit.
