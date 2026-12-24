---
name: saira-verify
description: Risk-tiered verification-first engineering (seam tests, PBT, state-machine/metamorphic/DST probing, diff mutation, selective formal checks, and oracle immutability). Use when implementing features, fixing bugs, designing test seams, or hardening verification gates.
---

Encode requirements into external deterministic sensors before writing production code, scaled to task risk and code shape.

## 1. Read Harness and Declare Risk Tier

1. Read `docs/agents/harness.md` (if present) for this repository's 4-tier Sensors, mutation policy, and Known Gaps.
2. For doc-only or workflow-only changes where the repo skips compiler/test jobs, run the applicable doc/lint/workflow sensors and mark code test counts and `oracle-sha` as `N/A (non-code change)`.
3. Otherwise declare the risk tier up front (the user may override):
   - **Low:** Bounded UI/glue/CRUD change with clear local examples.
   - **Medium:** Non-trivial transforms, parsers, pricing, stateful logic, or multi-file contracts.
   - **High:** Auth/policy, money movement, concurrency/protocols, persistence/recovery, or critical invariants (`INV-*`).

## 2. Verify Seam Design Before Writing Tests

Test observable contracts at public seams so refactoring internals preserves green tests:

- Prefer deep modules with small, hard-to-misuse public interfaces over shallow pass-through wrappers.
- For UI visibility, state sync, or ECS/game-loop lifecycles, step the real update or render schedule rather than only spawn/constructor helpers.
- When a domain concept spans parallel tables or maps (IDs, focus targets, action maps, hooks), add a completeness invariant asserting every declared entry resolves across every table.

## 3. Select Verification Layers and Stack Profile

Read [references/verification-ladder.md](references/verification-ladder.md) when choosing Layer 2 probing techniques, Layer 3 mutation/self-test rules, or Layer 4 formal checks.

Read the matching stack profile for concrete commands and cost controls:
- TypeScript / JS: [references/stacks/ts-js.md](references/stacks/ts-js.md)
- Python: [references/stacks/python.md](references/stacks/python.md)
- Rust: [references/stacks/rust.md](references/stacks/rust.md)
- C# / .NET: [references/stacks/csharp.md](references/stacks/csharp.md)
- Go: [references/stacks/go.md](references/stacks/go.md)

## 4. Enforce the Oracle Commit-Boundary Protocol

Prevent reward hacking and assertion weakening by freezing the oracle before implementation:

- **Low:** Single session. Write failing Layer 1 seam tests first, confirm they fail for the expected reason (red), then implement the minimum code to pass (green).
- **Medium:** Author Layer 1 + Layer 2 oracle tests/properties first, confirm red, and commit them (`oracle(<id>): ...`) recording `<oracle-sha>`. Implement production code afterward. Verify `git diff <oracle-sha>..HEAD -- <oracle-files>` shows zero deleted or weakened assertions (only additive tests permitted without explicit user approval).
- **High:** Dispatch an isolated **Oracle subagent** to write and commit locked Layer 1 + Layer 2 tests strictly from `saira-spec` (`oracle(<id>): ...`). Run a fresh **Implementer subagent** against that commit. Verify oracle diff immutability after implementation, run Layer 3 once on the merged integration branch (or CI), run Layer 4 where modeled, and reserve black-box holdout scenarios for `saira-close-spec`.

## 5. Run Sensors Honestly and Report Gaps

- Iterate on **Inner-Loop Sensors**; run all **Hand-Off Sensors** before reporting completion or invoking `saira-review`.
- Record exact command, `passed / failed / skipped` counts (any increase in skipped/ignored tests fails unless authorized), oracle diff-hash status, `HEAD` SHA, and pinned failure seeds for PBT/DST counterexamples.
- Never run mutation testing inside the tight edit loop or concurrently across parallel `saira-implement-spec` worktrees.
- Report any recommended layer missing from the target repository as an explicit **Known Gap** (never silently skip or fabricate checks), and report hardware-bound checks (real GPU, audio, physical input) as **Accepted Unverified Residuals**.
