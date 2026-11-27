# Architecture Decision Records

## ADR-001: Maintain a dedicated Pi package

**Status:** Accepted

**Decision:** Maintain this repository as a Pi package port of HumanLayer's public skills.

**Context:** The upstream repository is authored for Claude Code. Pi needs package metadata, skill discovery configuration, validation, and compatibility documentation that cannot be assumed to exist upstream.

**Consequences:** This repository owns the Pi packaging layer and must keep the copied skill content synchronized with upstream.

## ADR-002: Keep all selected skills in one package

**Status:** Accepted

**Decision:** Ship the selected HumanLayer skills as one Pi package.

**Context:** The skills share one upstream repository, provenance record, license, and synchronization process.

**Consequences:** Users install one package and receive the curated skill set. Individual package-level versioning is not provided for each skill.

## ADR-003: Preserve upstream skill trees in `skills/`

**Status:** Accepted

**Decision:** Keep imported `SKILL.md` files and their supporting references under `skills/`, with minimal changes.

**Context:** Pi discovers directory-based skills and the upstream layout is already reviewable and portable.

**Consequences:** Upstream refreshes can be diffed directly. Pi-specific behavior belongs in package metadata, scripts, tests, and documentation rather than copied skill content.

## ADR-004: Do not register standalone Claude agents as Pi agents

**Status:** Accepted

**Decision:** Preserve agent-oriented references where they are part of a skill, but do not claim standalone Claude Code agents are executable Pi agents.

**Context:** Pi package discovery supports skills, extensions, prompts, and themes; it does not provide an equivalent standalone Claude agent manifest in this package.

**Consequences:** The compatibility boundary is documented in `PORTING.md`. A future Pi-specific adapter can be added without misrepresenting current support.

## ADR-005: Pin upstream content by commit

**Status:** Accepted

**Decision:** Use `UPSTREAM.json` as the source of truth for the upstream repository, selected plugins, and exact commit.

**Context:** The upstream repository is file-oriented rather than a versioned npm dependency.

**Consequences:** Every imported state is reproducible and reviewable. Updating the port requires changing the pin and refreshing the selected skill trees.

## ADR-006: Synchronize through scheduled pull requests

**Status:** Accepted

**Decision:** Use a scheduled/manual GitHub Actions workflow to detect upstream changes, refresh copied skills, run validation, and open a pull request.

**Context:** Dependabot manages package dependencies well, but it does not update copied repository content. Direct automatic pushes would bypass review.

**Consequences:** Upstream updates are automated but remain reviewable. Dependabot may still manage npm dependencies separately.

## ADR-007: Exclude Claude-only instruction skills

**Status:** Accepted

**Decision:** Do not include `improve-claude-md` in the Pi package or upstream sync allowlist.

**Context:** The skill targets `CLAUDE.md` and relies on Claude Code-specific `<important if>` semantics. Pi does not treat those tags as a native instruction mechanism.

**Consequences:** The exclusion is intentional and documented so future syncs do not reintroduce the skill. A future Pi-native equivalent must use a new name and Pi instruction conventions.

## ADR-008: Keep planning files outside the published repository history

**Status:** Accepted

**Decision:** Store transient implementation planning files under ignored `.tasks/`; retain durable requirements and decisions in `SPEC.md` and this document.

**Context:** Plans and checklists become stale, while specifications and architectural decisions remain useful to maintainers and users.

**Consequences:** The public repository stays focused on durable project context. Active task tracking is local and is not included in package publication.
