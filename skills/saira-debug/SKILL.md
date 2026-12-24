---
name: saira-debug
description: Run a hypothesis-driven diagnosis loop to isolate root cause and produce a minimal deterministic reproduction.
disable-model-invocation: true
---

Isolate the root cause of a bug, flaky test, or performance regression through falsifiable probes before writing a fix. Do not patch speculatively.

## 1. Lock the Symptom and Baseline

1. Read `docs/agents/harness.md` (if absent, infer build/test commands from `CONTRIBUTING.md`, `docs/testing.md`, and CI workflows).
2. Capture the exact failing command, error output, git `HEAD` SHA, and environment details (OS, toolchain, feature flags, PBT/DST seed if applicable).
3. For performance regressions, measure the baseline workload first on a reproducible benchmark or timer; never optimize from intuition.

## 2. Map Actors and Gather Facts

- Prefer `codegraph_explore` MCP or `codegraph callers` / `impact` CLI when configured to trace state flows and callers without grep loops; fall back to standard code search otherwise.
- When `.ael/kcl.mod` exists, run `ael contract <file>` on suspect files to surface governing invariants and rejected alternatives.
- When external crate/library behavior is suspect, invoke `saira-research` in ephemeral read-only mode (lockfile-pinned, zero repo writes).
- **Ownership & actor count:** Whenever state is disputed (UI visibility, race conditions, cache/sync bugs), identify and count every actor/system capable of mutating that state before forming a fix hypothesis.

## 3. Falsification Loop (Anti-Guessing Discipline)

Iterate one discriminating hypothesis at a time:

1. **State one falsifiable hypothesis** predicting an observable outcome.
2. **Run one minimal read-only probe** (log, assertion, isolated test, profiler, or `git bisect`) that distinguishes this hypothesis from alternatives.
3. **Log every disproven assumption explicitly** (so downstream `saira-implement` or `saira-handoff` never repeats dead ends).
4. **2-strike stop:** If two probes sharing one assumption fail to explain the symptom, stop, state the shared assumption explicitly, and reconsider ownership or system boundaries before probing further.

## 4. Exit with a Minimal Deterministic Repro

Stop diagnosis once root cause is proven by evidence:

- Summarize: **proven root cause** (`path:line` citations), **disproven assumptions**, **actor/ownership map** (if state was disputed), and **minimal failing repro command or pinned PBT/DST seed**.
- Hand off the repro to `saira-verify` / `saira-implement` for the fix (do not mix exploratory debugging with unverified production edits).
