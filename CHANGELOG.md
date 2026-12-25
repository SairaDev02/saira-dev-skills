# Changelog

All notable changes to `saira-dev-skills` will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-25

Verified Pi agent runtime support and automated tag-based release packaging.

### Added
- **Verified Pi agent support (Pi 1.11.0 on Windows):** Live-tested `npx skills add -a pi`, native `pi install git:github.com/SairaDev02/saira-dev-skills` and `pi remove`, `~/.pi/agent/skills/` and `~/.agents/skills/` directory junctions, `disable-model-invocation: true` prompt gating, `/skill:saira-*` command expansion, and relative `references/*.md` loading.
- **Native Pi package install docs:** Documented `pi install`, `pi remove`, ephemeral `pi --skill`, `~/.pi/agent/skills/`, project-local `.agents/skills/` trust approval (`pi --approve`), and `/skill:saira-*` invocation syntax in `README.md` and release notes.
- **Automated GitHub Releases:** Tag-triggered release workflow (`.github/workflows/release.yml`) and `scripts/build-release-notes.mjs` producing deterministic `.zip`/`.tar.gz` skill archives, `SHA256SUMS.txt`, and changelog-backed release notes.

### Changed
- **Documentation & roster presentation:** Sorted the `README.md` skill roster by action phase, added repository badges and manual offline install instructions, and aligned `SKILL.md` line-budget wording with `scripts/validate-skills.mjs` bounds (20 min / 120 warn / 130 hard max).
- **`saira-doctor` portability:** Replaced hardcoded `/saira-setup` reference in `skills/saira-doctor/SKILL.md` with runtime-neutral `saira-setup`.

### Fixed
- **`npx skills remove` instructions:** Replaced the unsupported `npx skills remove -g --skill 'saira-*'` prefix-glob command (which exited `0` without removing skills) with interactive `npx skills remove -g` and exact-name `--skill <name>` usage.

## [0.1.0] - 2026-12-24

Initial public preview release.

### Added
- **16 namespaced `saira-*` skills** (4 model-invocable core skills, 12 user-only lifecycle and QoL skills with zero permanent context load), each paired with `agents/openai.yaml` metadata:
  - Core lifecycle: `saira-setup`, `saira-grill`, `saira-spec`, `saira-tickets`, `saira-verify`, `saira-implement`, `saira-implement-spec`, `saira-review`, `saira-close-spec`, `saira-retro`, `saira-research`.
  - QoL workflow complements: `saira-prototype`, `saira-debug`, `saira-pr`, `saira-handoff`, `saira-doctor`.
- **4-layer zero-extra-API-budget grounding and verification stack:** `saira-research` (lockfile + local source/types first), opt-in `CodeGraph` (`.codegraph/`), opt-in `AEL` (`.ael/kcl.mod`, fail-closed), and `saira-verify` (4-layer verification ladder with 5 stack profiles: TypeScript/JS, Python, Rust, C#/.NET, Go).
- **Anti-reward-hacking & determinism controls:** Commit-boundary oracle freeze (`<oracle-sha>`), 4-field anti-no-op runtime verification ledger with skip-delta ban, Invariant Traceability Matrix (`INV-*`), High-tier black-box holdout pass, 2-strike rollback with max 1 fresh-context retry, non-local blast-radius review, and formatter-first `<= 30,000`-byte source file-size Structural Sensor (with one-way baseline ratchet for migrating repos).
- **Transitive migration support:** Non-destructive `saira-setup` migration from `mattpocock/skills` repositories, `AGENTS.md` precedence fence, legacy `N/A` handling, and 4-stage per-repo adoption ladder.
- **Deterministic repository self-validator:** `scripts/validate-skills.mjs` (zero external dependencies, 11 fault-injection sensitivity self-tests) and cross-OS GitHub Actions CI workflow (`.github/workflows/validate.yml`).
- **Documentation & Visuals:** `docs/architecture.md`, `examples/harness-example.md`, 5 high-DPI architecture and pillar infographics (`docs/assets/*.png`), `CONTRIBUTING.md`, `SECURITY.md`, and `LICENSE` (MIT).
