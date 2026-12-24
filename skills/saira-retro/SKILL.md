---
name: saira-retro
description: Harden a project's deterministic harness from session friction or run a canary-backed Bitter Lesson pruning pass.
disable-model-invocation: true
---

Operate the determinism ratchet: convert recurring agent slips into permanent project-owned deterministic checks, and prune obsolete prose rules as frontier models improve.

## 1. Choose Mode

Ask or infer from the user's request which mode to run:

- **Mode 1: Session Retro (Determinism Ratchet):** Audit a difficult session, review feedback, or PR replay to harden the target project's harness.
- **Mode 2: Bitter Lesson Pruning Pass (Periodic / Post-Model-Upgrade):** Audit `AGENTS.md`, `CODING_STANDARDS.md`, and skills for rules that frontier models now satisfy natively or that deterministic sensors already enforce.

## 2. Mode 1: Session Retro (Determinism Ratchet)

1. **Discover session evidence cross-runtime:** Inspect the specified transcript or current session (Antigravity `.system_generated/logs/transcript.jsonl`, local coding-agent session logs, or pasted conversation/PR history).
2. **Collect root causes:** Identify where the agent looped, misunderstood a seam, missed a caller, hit a tool/shell quirk, or triggered a `saira-review` Harness Gap candidate.
3. **Classify fixes down the determinism hierarchy (prefer higher rungs; treat prose as last resort):**
   1. Type system constraint or `.ael/` rule (`forbids`, `ael.Invariant`, `ael.Decision` + `rejected_alternatives`).
   2. Deterministic AST linter, structural check (such as file-size or comment ratchet), pre-commit hook, or CI gate (including sensitivity `--self-test` suites for custom gate scripts).
   3. Permanent Layer 1/2/holdout regression test (pinned PBT/DST seed or black-box scenario).
   4. `docs/agents/harness.md` update (Guides, Sensors, Worktree constraints, or Known Gaps).
   5. `AGENTS.md` or skill prose (only when no deterministic check is practical).
4. Present prioritized hardening candidates with exact target files and get user approval before editing. Update `docs/agents/harness.md` Known Gaps for any newly closed or discovered gap.

## 3. Mode 2: Bitter Lesson Pruning Pass

1. **Inventory candidate prose rules:** Scan `AGENTS.md`, `CODING_STANDARDS.md`, and active skills for rules that duplicate deterministic sensors, restate obvious environment config, or exist solely as workarounds for older model limitations.
2. **Evidence gate before deletion:**
   - **Canary replay (when feasible):** Dispatch a fresh read-only subagent on a historical failure prompt/scenario from the repo *without* the candidate rule to verify the current frontier model satisfies the requirement natively.
   - **Watch note (when untestable):** Mark untestable removals for a 1-cycle PR watch note so regressions are caught cleanly.
3. **Never delete silently:** Present each candidate with its canary result or watch-note rationale and wait for explicit user approval before removing any rule.
