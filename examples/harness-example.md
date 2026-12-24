# Worked Example: `docs/agents/harness.md` (Rust Workspace)

This example illustrates what `/saira-setup` generates inside a real multi-crate Rust repository (`core/` pure domain crate + `cli/` + `app/` GUI crate). Copy and adapt commands to your own repository.

---

```markdown
# Deterministic Harness

Single source of truth for this repository's pre-action Guides, post-action Sensors, worktree constraints, and Known Gaps.

## Guides (Pre-Action Steering)

- **Canonical instructions:** `AGENTS.md` (`CLAUDE.md` contains `@AGENTS.md`).
- **Domain & decisions:**
  - Glossary (shared domain terms only): `GLOSSARY.md`
  - Decisions & boundaries: `.ael/kcl.mod` (active; do not duplicate in `docs/adr/`)
- **CodeGraph (optional local topology Guide):**
  - Status: enabled (`.codegraph/`, gitignored, auto-synced locally)
  - Usage: Prefer `codegraph_explore` MCP (or `codegraph callers` / `codegraph impact` CLI); fall back to `rg` in CI and unindexed worktrees.
- **AEL (architectural contract Guide):**
  - Status: enabled (`.ael/kcl.mod`)
  - Usage: Run `ael contract <file>` before editing governed files.

## Sensors (Post-Action Verification)

### 1. Inner-Loop Sensors (Run While Iterating)
- **Formatter:** `cargo fmt --all -- --check`
- **Structural file-size gate (runs after formatter):**
  - Limit: `30,000` LF-normalized UTF-8 bytes
  - Mode: `baseline-ratchet (.harness/file-size-baseline.json)`
  - Included source globs: `core/src/**/*.rs`, `cli/src/**/*.rs`, `app/src/**/*.rs`
  - Excluded globs: `target/`, `Cargo.lock`, `docs/**/*.md`, `**/tests/**`, `fixtures/**`, `assets/**`
  - Command: `python scripts/check-file-size.py`
- **Lint & typecheck:** `cargo clippy --workspace --all-targets --locked -- -D warnings`
- **Pre-commit generators / ratchets:** `python scripts/docs-index.py check`
- **Quick tests:** `NEXTEST_PROFILE=quick cargo nextest run --workspace --locked`

### 2. Hand-Off Sensors (Run Before Review / PR-Ready / Closure)
- **Full local test suite:** `cargo nextest run --workspace --locked`
- **Layer 2 (PBT & seeded DST):** Included in `cargo nextest run -p my-core --locked` (`proptest` + seeded retry simulator)
- **Schedule / E2E / software-rasterizer gates:** `cargo nextest run -p my-app --test preview_gate --locked` (software rasterizer tolerance: `<= 16 px`, `<= 2` channel levels)
- **AEL compliance check (fail-closed):** `ael check`
- **Layer 3 (Diff-scoped mutation on pure domain crate only, integration branch / CI):**
  - Policy: `diff-mutation` on `my-core` only (never inner-loop, never concurrent across worktrees, never on GUI crate `my-app`)
  - Command: `cargo mutants --in-diff .scratch/pr.diff -p my-core --test-tool=nextest --baseline=skip --timeout 120`
- **Layer 4 (High core only):** `cargo kani -p my-core --harness verify_ledger_conservation`

### 3. CI-Only Sensors
- **Workflows:** `.github/workflows/check.yml`, `.github/workflows/headless-boot.yml`, `.github/workflows/deny.yml`
- **Non-code PR skips:** Doc-only and workflow-only PRs skip Cargo compile/test jobs.

### 4. Manual / Accepted Unverified Residuals
- Interactive windowed playback on physical GPU/audio hardware (report as Accepted Unverified Residual, never `PASS`).

## Worktree Bootstrap and Resource Constraints

- **Bootstrap command:** `none` (verify `.cargo/config.toml` resolution if excluded in `.git/info/exclude`)
- **`parallel_worktrees`:** `true`
- **`max_parallel_worktrees`:** `2`
- **`serialize_cold_builds`:** `true`
- **`never_share_build_dir`:** `true` (never share `CARGO_TARGET_DIR` across worktrees)
- **Worktree `.codegraph/` handling:** Fallback to `rg` when `.codegraph/` is absent in worktrees.
- **Protected retained paths (never delete during cleanup):** `.evidence/`

## Known Gaps (Backlog for `saira-retro`)

- 2 grandfathered files in `.harness/file-size-baseline.json` awaiting expand-contract splits.
- No automated `GLOSSARY.md` term-consistency linter yet.
```
