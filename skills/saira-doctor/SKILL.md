---
name: saira-doctor
description: Run a read-only readiness audit of the host environment and every Guide and Sensor declared in docs/agents/harness.md.
disable-model-invocation: true
---

Verify that the current host, clone, and repository harness are healthy before starting work. Stay strictly **read-only** (never modify repository files, git config, or installed packages during the audit).

## 1. Load Declared Harness

1. Check for canonical `AGENTS.md` (and `CLAUDE.md` `@AGENTS.md` pointer if present), `docs/agents/harness.md`, and `docs/agents/issue-tracker.md`.
2. If `docs/agents/harness.md` is absent, note `MISSING` and inspect `CONTRIBUTING.md`, `.githooks/`, `.github/workflows/`, and language manifests to audit whatever checks the repo declares.

## 2. Audit Five Readiness Areas

Run lightweight, non-destructive checks and classify each item as `READY`, `MISSING`, `DRIFT`, or `N/A`:

1. **Git & Hook Hygiene:**
   - Check `git config core.hooksPath` when `.githooks/` exists (flag `DRIFT` if hooks exist on disk but are not wired).
   - Check `git worktree list` for orphaned worktrees and inspect `.git/info/exclude` for local-only toolchain files declared in `harness.md`.
   - Confirm clean base branch reachability and line-ending config (`.gitattributes` vs `core.autocrlf`).
2. **Guides Availability:**
   - **CodeGraph:** Check if `codegraph` CLI / `.codegraph/` is present and synced (`codegraph status`), or note graceful fallback.
   - **AEL:** If `.ael/kcl.mod` exists, verify `ael` binary is on `PATH` and `ael check` runs (flag `MISSING` as fail-closed blocker if absent).
   - **Tracker CLI:** Verify `gh` or `glab` auth and target repo (`gh repo view --json nameWithOwner`).
3. **Sensors & Tooling Parity:**
   - Verify required formatter, linter, typechecker, test runner (e.g., `cargo-nextest`, `pytest`, `vitest`), Layer 2/3 tools, and lockfile freshness (`--locked` / `--frozen-lockfile`) are installed on the host.
4. **Structural Baseline Integrity:**
   - If a file-size baseline ratchet (such as `.harness/file-size-baseline.json` or repo exception file) or comment baseline exists, verify it parses cleanly and flag any files that have already shrunk below the cap and can be tightened/removed.
5. **Precedence Fence & Skill Hygiene:**
   - Verify `AGENTS.md` declares the `saira-*` precedence fence when overlapping unprefixed `mattpocock/skills` are installed locally.

## 3. Report Actionable Summary

Output a compact status table (`Area | Check | Status | Action`), list any fail-closed blockers first, and suggest exact commands or `/saira-setup` fixes without executing mutations.
