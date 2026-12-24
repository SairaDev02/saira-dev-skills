---
name: saira-spec
description: Synthesize settled requirements into a risk-scaled semi-formal contract and invariant traceability matrix.
disable-model-invocation: true
---

Turn settled design decisions into a machine-checkable specification that downstream verification, implementation, and closure can audit unambiguously.

## 1. Check Lane Fit and Context

1. Read `docs/agents/harness.md` and `docs/agents/issue-tracker.md` (if present).
2. **Overkill guard:** If the work is a bounded Small-lane fix with a clear local test, warn the user and suggest going directly to `saira-verify` or `saira-implement` instead of writing a spec.
3. Inspect affected public seams and dependents before drafting (preferring `codegraph_explore` / `codegraph` CLI when configured, falling back to standard search).
4. When `.ael/kcl.mod` is active, read governing `.ael/` entities, invariants, and decisions so the spec references exact entity IDs.

## 2. Choose Contract Weight by Risk Tier

Read [references/spec-templates.md](references/spec-templates.md) and select the matching template:

- **Medium Risk / Medium Lane:** Problem, Solution, typed public seams/interfaces, preconditions and postconditions, explicit Non-Goals, Verification Decisions, and compact `INV-*` invariant list.
- **High Risk / Large Lane:** Adds executable or semi-formal schema/state-machine blocks (Zod, JSON Schema, OpenAPI, or tagged-union transition tables), formalizable property statements, traceable invariant IDs (`INV-01`, `INV-02`, ...), `.ael/` entity or `ael.change` waiver declarations (when `.ael/` is active), and explicit **Accepted Unverified Residuals** for hardware-bound behaviors.

## 3. Initiate the Invariant Traceability Matrix

For every Medium or High spec, include an **Invariant Traceability Matrix** mapping each `INV-*` ID to its planned deterministic sensor type (Layer 1 seam test, Layer 2 PBT/state-machine/metamorphic/DST, Layer 3 mutation/self-test, Layer 4 formal check, or `.ael/` boundary). `saira-tickets`, `saira-verify`, and `saira-close-spec` audit this matrix end-to-end.

## 4. Publish According to Lane Weight

- **Medium Lane (lightweight):** Write the spec directly to a concise tracker issue (using file-based payloads from `docs/agents/issue-tracker.md`) or to `.scratch/<slug>/spec.md` without spec-doc PR ceremony.
- **Large / High-Risk Lane:** Publish as a versioned tracker issue labeled `ready-for-agent` (or a spec-doc PR linked with `Part of #<spec>`, never `Closes #<spec>`, so merging documentation leaves the build issue open).
- Run `gh repo view --json nameWithOwner` (or tracker equivalent) before the first write in a session.

Done when the spec contract, explicit Non-Goals, and Invariant Traceability Matrix are published and confirmed by the user. Stop before creating tickets or code.
