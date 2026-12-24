# Project Deterministic Harness Template (`docs/agents/harness.md`)

Use this template when creating `docs/agents/harness.md` in a target repository. Replace placeholders with exact, verified repo commands and delete any section that does not apply. On repos with an existing multi-file `docs/agents/` directory, keep those files authoritative and link to them from the matching headings below.

---

```markdown
# Deterministic Harness

Single source of truth for this repository's pre-action Guides, post-action Sensors, worktree constraints, and Known Gaps.

## Guides (Pre-Action Steering)

- **Canonical instructions:** `AGENTS.md` (`CLAUDE.md` points to `@AGENTS.md` if present).
- **Domain & decisions:**
  - Glossary (shared domain terms only): `<GLOSSARY.md or none>`
  - Decisions & boundaries: `<.ael/kcl.mod or docs/adr/ or none>`
- **CodeGraph (optional local topology Guide):**
  - Status: `<enabled | not configured>`
  - Usage: Prefer `codegraph_explore` MCP (or `codegraph callers` / `codegraph impact` CLI) when `.codegraph/` is available; fall back to standard code search in CI and unindexed worktrees.
- **AEL (optional architectural contract Guide):**
  - Status: `<enabled (.ael/kcl.mod) | not configured>`
  - Usage: Run `ael contract <file>` before editing governed files.

## Sensors (Post-Action Verification)

### 1. Inner-Loop Sensors (Run While Iterating)
- **Formatter:** `<e.g., cargo fmt --check | npx biome format --check | ruff format --check>`
- **Structural file-size gate (runs after formatter):**
  - Limit: `<30,000 LF-normalized UTF-8 bytes (or stricter existing repo limit)>`
  - Mode: `<hard-ceiling | baseline-ratchet (.harness/file-size-baseline.json or existing exception file)>`
  - Included source globs: `<e.g., src/**/*.ts, crates/*/src/**/*.rs>`
  - Excluded globs: `<lockfiles, generated/, dist/, target/, docs/**/*.md, tests/fixtures/**, snapshots, binaries, machine baselines>`
  - Command: `<exact command>`
- **Lint & typecheck:** `<e.g., cargo clippy --workspace --locked -- -D warnings | tsc --noEmit>`
- **Pre-commit generators / ratchets:** `<e.g., doc-index generator | comment-baseline check | none>`
- **Quick tests:** `<e.g., NEXTEST_PROFILE=quick cargo nextest run --workspace --locked | npx vitest run>`

### 2. Hand-Off Sensors (Run Before Review / PR-Ready / Closure)
- **Full local test suite:** `<exact command>`
- **Layer 2 (PBT / State-Machine / Metamorphic / Seeded DST):** `<exact command or Known Gap>`
- **Schedule / E2E / software-rasterizer gates (if applicable):** `<exact command and tolerance rules, or none>`
- **AEL compliance check (fail-closed if `.ael/kcl.mod` exists):** `<ael check | n/a>`
- **Layer 3 (Diff-scoped mutation OR sensitivity `--self-test` opt-out):**
  - Policy: `<diff-mutation (integration branch/CI only) | sensitivity-self-test (mutation opted out)>`
  - Command: `<exact command or Known Gap>`
- **Layer 4 (Selective formal verification, High-risk core only):** `<exact command or n/a>`

### 3. CI-Only Sensors
- **Workflows:** `<list slow visual walks, headless boot checks, license/deny audits>`
- **Non-code PR skips:** `<e.g., doc-only and workflow-only PRs skip compiler/test jobs>`

### 4. Manual / Accepted Unverified Residuals
- `<Items headless runners cannot prove (e.g., real GPU rendering, audio heard, physical input, target desktop compositors). Report as Accepted Unverified Residuals, never PASS.>`

## Worktree Bootstrap and Resource Constraints

- **Bootstrap command:** `<e.g., pnpm install --frozen-lockfile | none>`
- **`parallel_worktrees`:** `<true | false (set false if tests share unisolated ports, DBs, or lockfiles)>`
- **`max_parallel_worktrees`:** `<e.g., 1-2 for heavy compiled/GUI workspaces, 3-4 for lightweight repos>`
- **`serialize_cold_builds`:** `<true | false>`
- **`never_share_build_dir`:** `<true (never share CARGO_TARGET_DIR across worktrees) | false>`
- **Local-only excluded toolchain files (`.git/info/exclude`):** `<e.g., .cargo/config.toml, sccache port/affinity notes, or none>`
- **Worktree `.codegraph/` handling:** `<codegraph sync | fallback to standard search>`
- **Protected retained paths (never delete during cleanup):** `<e.g., .evidence/ | none>`

## Known Gaps (Backlog for `saira-retro`)

- `<Unautomated checks, missing verification layers, or grandfathered oversized files>`
```
