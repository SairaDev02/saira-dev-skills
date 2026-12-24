---
name: saira-review
description: Dual-lens read-only code review (Standards vs Spec) with non-local blast-radius tracing, verified citations, and a 2-pass fix cap. Use when reviewing a branch, PR, diff since a fixed point, or after completing an implementation slice.
---

Review changes since a fixed point (`git diff <fixed-point>...HEAD`) along two independent axes without blending their verdicts.

## 1. Preflight Deterministic Prerequisites

1. Read `docs/agents/harness.md` (if absent on a pre-`saira-setup` repo, infer enforced checks from `CONTRIBUTING.md`, `docs/testing.md`, and CI workflows) to know which checks deterministic tooling already enforces (formatter, linter, typechecker, file-size sensor, `ael check`).
2. If `.ael/kcl.mod` exists and the `ael` binary is missing on the host, report `BLOCKED` (fail-closed). If `ael check` has not passed on `HEAD`, run or flag it before semantic review.
3. Note the exact base commit and `HEAD` SHA under review.

## 2. Dispatch Two Isolated Read-Only Subagents in Parallel

Use fresh, **read-only** subagents (lighter model) so neither reviewer inherits implementation rationalizations. Keep each report under 400 words:

### Lens A: `Standards` Reviewer
- Check repository coding standards, module cohesion, error/type hygiene, and maintainability against `AGENTS.md`, `CODING_STANDARDS.md`, and `docs/agents/harness.md`.
- **Skip anything deterministic tooling already enforces** (formatting, lint rules, typechecks, byte counts, `ael check` boundaries).
- **Locked oracle discipline:** On locked `<oracle-sha>` test files, report only assertion defects, flakiness, or missing coverage; skip cosmetic test-style nits that conflict with oracle immutability.
- **Anti-junk-split check:** When a file was split to clear a file-size ceiling (such as 30,000 bytes), verify the split created cohesive modules rather than spillover junk (`*_part2`, `helpers2`, `misc`).
- Log any recurring mechanical violation that lacks an automated linter or structural check under **Harness Gap / Retro Candidates** for `saira-retro`.

### Lens B: `Spec` Reviewer
- Check conformance against the originating spec/ticket, explicit Non-Goals, and mapped `INV-*` invariants (plus oracle immutability if an `<oracle-sha>` exists).
- **Non-local blast-radius check:** Whenever the diff modifies an exported signature, data schema, CLI flag, or shared invariant, trace direct callers and dependents **outside the diff**:
  - Prefer `codegraph_explore` MCP or `codegraph impact` / `codegraph callers` CLI when configured across all supported stacks; fall back to repo-wide code search (`rg`) otherwise.
  - Run `ael contract <file>` on touched governed files when `.ael/kcl.mod` exists.
- Flag any broken untouched caller, missed call site, or unverified invariant gap.

## 3. Evidence Gate (Zero Unverified Findings)

Before reporting findings to the user or implementer, enforce a hard evidence gate:

- Every finding MUST include either a **tool-verified `path:line` citation** read directly from the current revision OR a **concrete failing reproduction**.
- Drop any speculative or uncited finding rather than passing citation drift downstream.

## 4. Present Separate Verdicts and Cap Fix Passes

- Report `## Standards`, `## Spec`, `## Harness Gap / Retro Candidates`, and a 1-line overall summary without merging the two verdicts.
- **2-pass cap:** Limit automated review-fix cycles to **at most 2 passes**. If blocking findings remain after Pass 2, stop looping and escalate them directly to the user with their verified citations.
