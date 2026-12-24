---
name: saira-implement
description: Execute a single ticket or spec slice inside the repo's deterministic harness with verification ledger and rollback discipline.
disable-model-invocation: true
---

Implement one bounded ticket or spec slice on the current branch or worktree. This skill is the single authoritative slice-execution contract (also followed by workers dispatched by `saira-implement-spec`).

## 1. Preflight Guides

1. Read `docs/agents/harness.md` (if absent on a pre-`saira-setup` repo, infer Sensors from `CONTRIBUTING.md`, `docs/testing.md`, and CI workflows) and fetch the target ticket/spec via `docs/agents/issue-tracker.md` (if referenced).
2. **AEL fail-closed gate:** If `.ael/kcl.mod` exists, confirm the `ael` binary is runnable (halt with `BLOCKED` if missing) and run `ael contract <file>` before editing any governed file.
3. **Topology & API grounding:**
   - Prefer `codegraph_explore` MCP or `codegraph` CLI when configured to inspect touched symbols and callers (fall back cleanly to standard search in unindexed worktrees).
   - When hitting unfamiliar or changed third-party library APIs, invoke `saira-research` in **mid-build ephemeral mode** (read-only subagent, zero repo writes, <= 40-line brief) rather than guessing.

## 2. Verify-First Execution

1. Invoke `saira-verify` to set the risk tier (`Low`, `Medium`, `High`), choose verification layers, and enforce the commit-boundary oracle protocol (`oracle(<id>): ...` commit SHA on Medium; pre-committed oracle SHA from isolated Oracle subagent on High).
2. Implement the smallest coherent change that satisfies the contract and mapped `INV-*` invariants.
3. Run repo-declared **Inner-Loop Sensors** while iterating, and run any pre-commit generators or authorized baseline ratchets declared in `docs/agents/harness.md` (such as doc index generators).
4. Keep edits strictly inside the slice's scope and preserve existing behavior outside it.

## 3. 2-Strike Rollback and Typed Escalation

- **2-strike rule (anti-context-poisoning):** If 2 consecutive fix attempts fail the same sensor or share one disproven assumption, stop patching in place. Revert the failing attempt and emit a typed `BLOCKED` report stating the disproven assumption, failing command, and counterexample.
- **Typed invariant escalation:** If implementation exposes a genuine contradiction with a declared `INV-*` invariant or spec contract, halt immediately and emit a typed `BLOCKED: Invariant Contradiction` decision brief/ticket instead of working around the spec.

## 4. Anti-No-Op Runtime Verification Ledger

Run all applicable **Hand-Off Sensors** from `docs/agents/harness.md` (including formatter, structural file-size sensor, lint/typecheck, full local tests, Layer 2 probes, and `ael check` if active). Record a 4-field ledger before invoking `saira-review`:

1. **Exact command run** (for doc/workflow-only changes where the repo skips compiler/test jobs, log the applicable doc/lint/workflow sensors and mark code test counts and `oracle-sha` as `N/A (non-code change)`).
2. **`passed / failed / skipped` counts** (any increase in skipped/ignored tests relative to baseline fails the slice unless explicitly authorized).
3. **Oracle diff-hash status:** Result of `git diff <oracle-sha>..HEAD -- <oracle-files>` confirming zero deleted or weakened assertions on Medium/High (or `N/A (legacy MP spec)` on pre-migration tickets lacking an oracle commit).
4. **`HEAD` SHA at execution time** plus pinned failure seeds for any PBT/DST regressions.

## 5. Review and Hand-Off

Once the verification ledger is green, invoke `saira-review` against the base revision. Resolve verified findings (within the 2-pass cap), re-run affected Hand-Off Sensors, and report the final ledger, commit SHA, and any Accepted Unverified Residuals. If a review-fix commit touches only documentation or comments (verified via `git diff` showing zero executable code changes), run applicable doc, format, lint, and quick sensors on `HEAD` and explicitly cite the prior code-identical commit SHA's full Hand-Off Sensor run in the ledger.
