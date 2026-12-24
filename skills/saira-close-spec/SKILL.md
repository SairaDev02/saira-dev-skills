---
name: saira-close-spec
description: Verify a pinned spec build (ledger, invariants, oracle hash, High holdouts), route repairs read-only, and close cleanly.
disable-model-invocation: true
---

Independently verify and validate a completed spec build on its pinned commit/PR head before merge, or complete post-merge tracker and branch closure. Never edit production code during closure.

## 1. Pin Revision and Load Contracts

1. Read `docs/agents/harness.md` and `docs/agents/issue-tracker.md`.
2. Pin the exact spec issue, linked tickets, PR number, integration branch, and `HEAD` / PR head SHA. Confirm the local checkout matches the pinned SHA.
3. If `.ael/kcl.mod` exists and the `ael` binary is missing, halt with `BLOCKED` (fail-closed).

## 2. Five-Point Independent Verification Audit

Evaluate every check against the pinned SHA and assign `PASS`, `FAIL`, `BLOCKED`, or `N/A`:

1. **Harness & integration ledger:** Confirm all Hand-Off Sensors, `ael check` (if active, with zero unintended/expired waivers), and Layer 3 diff mutation (or sensitivity `--self-test` opt-out) passed on the pinned SHA with zero unauthorized skip deltas.
2. **Invariant Traceability Matrix (`H2`):** Verify 100% of declared `INV-*` IDs in `saira-spec` map to a passing deterministic sensor or an explicit accepted residual. For pre-migration tickets without `INV-*` IDs, record `N/A (legacy MP spec)` rather than failing or faking `PASS`.
3. **Oracle immutability (`H4`):** On Medium and High builds, verify `git diff <oracle-sha>..HEAD -- <oracle-files>` shows zero deleted or weakened assertions (record `N/A (legacy MP spec)` when no oracle SHA exists on a legacy ticket).
4. **High-tier black-box holdout pass & residuals:** On High-risk specs, dispatch an isolated read-only/verifier subagent that derives end-to-end black-box scenarios strictly from `saira-spec` **without reading the implementation diff**, executing them against the repo's scriptable black-box seam (CLI, API, headless E2E script, software rasterizer). Record hardware-bound checks (real GPU, audio, physical input, target desktop compositors) explicitly as **Accepted Unverified Residuals** rather than `PASS` or false `BLOCKED`.
5. **Stale-promise scan:** Search modified and related source files for stale deferral notes (`#<issue>`, `later slice`, `not built yet`, `when it lands`) made false by the landed work.

## 3. Verdict & Read-Only Repair Routing

- **If any blocking defect (`FAIL`) exists on an unmerged PR:** Keep closure strictly read-only. File a bounded repair ticket under the spec with the exact failing criteria and counterexamples, route the repair back onto the **existing integration branch**, add `Closes #<repair>` to the open PR via `docs/agents/issue-tracker.md`, and stop for re-verification.
- **If `PASS` (pre-merge):** Report the verdict, pinned SHA, verification evidence, and Accepted Unverified Residuals, and stop for user merge approval.

## 4. Post-Merge Closure and Cleanup

After the PR merges:

1. Read back every linked ticket and spec state from the tracker to confirm closure (and close an originating external `wayfinder:map` if all its work is complete).
2. Fast-forward the local base branch (`main`) from origin.
3. Delete merged local branches only after confirming their tip matches the merged PR head or `origin/main` (for squash-merged repos, verify via PR head SHA or `git cherry` and delete with `git branch -D`).
4. Confirm zero orphan worktrees remain while keeping retained evidence directories (such as `.evidence/`) untouched.
