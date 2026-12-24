---
name: saira-handoff
description: Capture terse, SHA-pinned work state and disproven assumptions for clean cross-session or cross-harness transfer.
disable-model-invocation: true
---

Package the exact state of in-flight work so a fresh session or a different coding harness (Antigravity, Pi, Codex, Claude Code) can resume with zero rediscovery and zero repeated dead ends.

## 1. Capture Verified Git & Tracker State

Run read-only checks to record exact facts (never rely on memory):

- Repository root, current branch, base branch, `HEAD` commit SHA, and `git status --short` (note any uncommitted edits or active worktrees).
- Active issue, spec, ticket, or PR numbers and URLs.
- Frozen `<oracle-sha>` and locked `<oracle-files>` paths if mid-implementation on Medium or High risk.

## 2. Write a Terse Handoff Packet

Save to `.scratch/handoff-<slug>.md` (or print inline if requested) using only concrete, verifiable sections:

1. **Goal & Active Phase:** Target outcome, lane (`Small`/`Medium`/`Large`), risk tier, and exact current step (`saira-grill`, `saira-spec`, `saira-implement`, `saira-review`, etc.).
2. **Pinned Pointers:** Branch, `HEAD` SHA, `<oracle-sha>`, active PR/issue links, and exact file paths (`path:line`) currently in play.
3. **Completed vs. Remaining (`INV-*` Status):** Checklist of done criteria and remaining criteria with mapped `INV-*` IDs.
4. **Latest 4-Field Verification Ledger:** Exact commands run, `passed / failed / skipped` counts, oracle diff-hash status, and any pinned PBT/DST seeds.
5. **Disproven Assumptions & Dead Ends (Critical):** Explicit list of hypotheses, APIs, or patches already tried and ruled out (prevents the next session from burning strikes repeating them).
6. **Exact Next Step:** One concrete first command or skill invocation for the next session.

## 3. Clean Exit

Confirm no stray temporary scratch files or accidental tracked edits were introduced, report the handoff file path (or copyable block), and stop.
