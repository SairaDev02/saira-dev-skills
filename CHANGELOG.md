# Changelog

All notable changes to `saira-dev-skills` will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
