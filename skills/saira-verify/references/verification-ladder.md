# 4-Layer Verification Ladder Reference

Consult this reference from `saira-verify` to map code shapes and risk tiers onto concrete deterministic sensors.

## Layer Overview

| Layer | Name | What It Proves | Default Risk Scope |
| :--- | :--- | :--- | :--- |
| **1** | Example-Based Seam Tests | Known-good scenarios and public API contracts at pre-agreed seams | All tiers (Low, Medium, High) |
| **2** | Invariant & Behavioral Probing | Universal properties and stability across generated inputs and schedules | Medium & High |
| **3** | Diff-Scoped Mutation or Sensitivity Self-Tests | Verifies tests and gate scripts actually catch injected faults | Medium (conditional/CI) & High (required on integration branch/CI) |
| **4** | Selective Formal Verification | Mathematical proof across all modeled states or inputs | High core only (~5% to 15% of repo) |

## Layer 1: Seam Tests, Mocking & GUI/ECS Rules

- **Test through public seams:** Exercise exported functions, handlers, CLI entrypoints, or module APIs rather than private helpers.
- **Minimize mocks:** Prefer real pure collaborators, in-memory fakes, or deterministic clocks/RNGs over mock call-count assertions that mirror implementation steps.
- **GUI, rendering, and ECS apps:** Distinguish headless unit tests (which omit windowing/rendering) from:
  - Schedule-ambiguity / real-schedule lifecycle tests.
  - Scriptable headless E2E harnesses (e.g., player scripts or CLI pipelines).
  - Software-rasterizer visual tests (document explicit pixel/channel tolerances in `docs/agents/harness.md`).
  - Hardware-bound manual checks (real GPU, audio heard, physical input) recorded strictly as **Accepted Unverified Residuals**.

## Layer 2: Code-Shape Mapping ("Invariant & Behavioral Probing")

Choose the Layer 2 technique that matches the code under test:

| Code Shape | Technique | Example Properties / Checks |
| :--- | :--- | :--- |
| Pure transforms, parsers, codecs, pricing | **Standard PBT** | Round-trip (`decode(encode(x)) == x`), idempotence (`f(f(x)) == f(x)`), conservation, monotonicity, differential check against naive oracle |
| Stateful lifecycles, caches, editors, workflows | **State-Machine / Model-Based PBT** | Random command sequences against a simple reference model; assert postconditions and state invariants after every step |
| Ranking, search, scoring, numerical transforms without exact oracle | **Metamorphic Testing** | Input perturbations yield predictable output relations (permutation invariance, scaling bounds, subset monotonicity) |
| Concurrency, retries, timeouts, storage, queues | **Seeded Deterministic Simulation Testing (DST)** | Inject simulated clock, seeded RNG, and fault/packet-drop schedules on a deterministic tick loop; log failing seed for exact replay |

Always capture and pin the exact failing seed (or minimized shrinking witness) as a permanent regression case whenever Layer 2 finds a counterexample.

## Layer 3: Diff-Scoped Mutation vs. Sensitivity Self-Tests

- **Scheduling rule:** Run diff-scoped mutation **once on the merged integration branch or in CI** after Layer 1 and Layer 2 pass. Never run mutation in the tight edit-test inner loop or concurrently across parallel `saira-implement-spec` worktrees.
- **Explicit opt-out alternative:** Repositories that explicitly opt out of mutation testing in `docs/agents/harness.md` (for example, heavy GUI workspaces or repos with bespoke Python/shell gate scripts) may satisfy Layer 3 via **sensor sensitivity `--self-test` / fault-injection suites** that inject deliberate violations and assert the sensors fail as expected.

## Layer 4: Selective Formal Verification & High-Tier Holdouts

- Reserve Layer 4 (`TLA+`, `Dafny`, `Verus`, `Kani`, `Z3`, `Cedar`) strictly for high-stakes logic (~5% to 15% of codebase): authorization policies, money movement, distributed protocols, lock/consensus state machines, or unsafe memory invariants.
- Pair High-risk specs with a **black-box holdout scenario pass** in `saira-close-spec` authored strictly from `saira-spec` without reading the implementation diff, bound to the repository's scriptable black-box seam.
