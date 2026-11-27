# Implementation Plan: Upstream Synchronization

## Overview
Add a deterministic, reviewable synchronization process that refreshes the selected HumanLayer skill trees from the pinned upstream repository and opens pull requests through GitHub Actions.

## Architecture decisions
- `UPSTREAM.json` remains the source of truth for repository, commit, and selected plugins.
- The sync script updates only selected `plugins/*/skills/*` trees plus `UPSTREAM.json`; Pi metadata, tests, docs, and configuration are protected.
- Synchronization is PR-based: scheduled and manual workflows may create a branch and pull request, but never push directly to the default branch.
- The script supports dry-run mode and uses a temporary checkout so failed refreshes do not partially modify the working tree.
- GitHub Actions owns orchestration and authentication; the sync logic remains locally testable without GitHub credentials.

## Task list

### Phase 1: Deterministic sync core

- [x] Task 1: Define the sync manifest and protected paths.
  - **Description:** Add a tested module that reads `UPSTREAM.json`, validates the selected plugin list, and exposes allowed source/destination mappings and protected paths.
  - **Acceptance criteria:** Invalid repository/commit/plugin data fails clearly; only declared plugin skill trees are eligible; protected package files cannot be overwritten.
  - **Verification:** Focused Node tests, `npm test`, `npm run typecheck`, `npm run lint`.
  - **Dependencies:** None.
  - **Files likely touched:** `scripts/sync-config.mjs`, `tests/sync-config.test.mjs`.
  - **Estimated scope:** Small.

- [x] Task 2: Implement sync planning and dry-run behavior.
  - **Description:** Build a local sync planner that compares a temporary upstream checkout with the current port and reports create/update/delete operations without applying them in dry-run mode.
  - **Acceptance criteria:** No-op upstream produces no changes; changed skill content is identified; changes outside allowed paths are rejected; dry-run performs no writes.
  - **Verification:** Fixture-based focused tests, full test suite, typecheck, lint.
  - **Dependencies:** Task 1.
  - **Files likely touched:** `scripts/sync-upstream.mjs`, `tests/sync-upstream.test.mjs`, `test-fixtures/`.
  - **Estimated scope:** Medium.

### Checkpoint: Sync core

- [ ] Tests pass and dry-run is proven to be side-effect free.
- [ ] A local fixture can represent an upstream update without network access.

### Phase 2: Apply and package integration

- [x] Task 3: Implement safe sync application and provenance updates.
  - **Description:** Apply an approved sync plan, refresh selected skill trees, and update `UPSTREAM.json` only after the copy succeeds.
  - **Acceptance criteria:** Pi-specific files remain unchanged; partial failures do not update the pin; repeated syncs are idempotent; provenance records the applied commit.
  - **Verification:** Fixture integration tests, `npm run validate`, package tarball check.
  - **Dependencies:** Task 2.
  - **Files likely touched:** `scripts/sync-upstream.mjs`, `tests/sync-upstream.test.mjs`, `UPSTREAM.json` fixture handling.
  - **Estimated scope:** Medium.

- [ ] Task 4: Add scheduled and manual GitHub Actions synchronization.
  - **Description:** Add a workflow that runs the sync process on a schedule and on manual dispatch, validates the result, and opens a PR with least-privilege permissions.
  - **Acceptance criteria:** Workflow uses pull requests rather than direct default-branch pushes; failures stop before PR creation; permissions and schedule are documented; manual dispatch supports a commit/ref input.
  - **Verification:** YAML/static contract tests, actionlint if available, local script dry-run, `npm run validate`.
  - **Dependencies:** Task 3.
  - **Files likely touched:** `.github/workflows/sync-upstream.yml`, `tests/sync-workflow.test.mjs`, `README.md`, `PORTING.md`.
  - **Estimated scope:** Medium.

### Checkpoint: Automated synchronization

- [ ] Sync workflow is reviewable, least-privilege, and PR-only.
- [ ] Local validation passes without GitHub credentials.

### Phase 3: Delivery documentation

- [ ] Task 5: Document sync operations and release policy.
  - **Description:** Document schedule, manual dispatch, dry-run behavior, failure handling, PR review expectations, and the distinction from Dependabot.
  - **Acceptance criteria:** Maintainers can run or troubleshoot syncs from the docs; no documentation promises direct automatic updates.
  - **Verification:** Documentation contract test and full validation.
  - **Dependencies:** Task 4.
  - **Files likely touched:** `README.md`, `PORTING.md`, `docs/DECISIONS.md`, `tests/documentation.test.mjs`.
  - **Estimated scope:** Small.

### Checkpoint: Complete

- [ ] All synchronization acceptance criteria in `SPEC.md` are satisfied.
- [ ] `npm run validate` passes.
- [ ] No uncommitted implementation changes remain.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Upstream layout changes | High | Validate plugin paths and fail before applying any changes. |
| Sync overwrites Pi-specific files | High | Enforce an allowlist and test protected paths. |
| Workflow creates noisy PRs | Medium | No-op detection, pinned commits, and one PR per upstream change. |
| GitHub token permissions are excessive | High | Use least-privilege contents/pull-requests permissions and document them. |
| Network-dependent tests become flaky | Medium | Use local fixtures for core tests; reserve network access for the workflow. |

## Open questions

- Which default branch should the workflow target if the repository is created with `main` rather than `master`?
- Should scheduled syncs track upstream `main`, or only a manually supplied upstream ref?
- Should the workflow use `peter-evans/create-pull-request` or the GitHub CLI?
