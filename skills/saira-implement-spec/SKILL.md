---
name: saira-implement-spec
description: Orchestrate a multi-ticket spec on an integration branch with worktree verification and PR hand-off.
disable-model-invocation: true
---

Orchestrate a multi-ticket specification from ready tickets to a verified, review-clean PR on one integration branch. Delegate per-slice execution rules to `saira-implement` rather than duplicating them.

## 1. Branch & Spec Hand-Off Setup

1. Read `docs/agents/harness.md` and `docs/agents/issue-tracker.md`.
2. Fetch the target base branch (such as `origin/main`) before branching so concurrent merges are absorbed first.
3. **Integration branch rule:** Reuse the spec's existing integration branch when one exists (such as for repair tickets). Create a new integration branch (`spec/<id>-<slug>`) only for a first build.
4. Load the spec's blocking graph and identify ready slices (`blocked_by` satisfied).

## 2. Worktree & Parallelism Constraints

Respect every resource constraint declared in `docs/agents/harness.md`:

- If `parallel_worktrees: false` or two ready tickets share unisolated host state (ports, DBs, lockfiles), run those slices sequentially on the integration branch.
- Cap concurrent worktrees at `max_parallel_worktrees`, honor `serialize_cold_builds: true` (avoid concurrent cold builds on heavy workspaces), obey `never_share_build_dir` (never share `CARGO_TARGET_DIR` across worktrees), and verify local-only `.git/info/exclude` toolchain files during worktree bootstrap.
- Run worktree `.codegraph/` sync if configured, or let workers fall back cleanly to standard code search.

## 3. Execute Slices (High-Risk Oracle Split & Fresh Retry)

For each ready slice (in an isolated git worktree or sequential branch):

- **Low / Medium slice:** Dispatch a write-capable subagent following `saira-implement`.
- **High-risk slice:** First dispatch an isolated **Oracle subagent** to write and commit locked Layer 1 + Layer 2 tests strictly from `saira-spec` (`oracle(<id>): ...`). Record `<oracle-sha>`, then dispatch a fresh **Implementer subagent** following `saira-implement` against that commit. Afterward, verify `git diff <oracle-sha>..HEAD -- <oracle-files>` has zero weakened assertions.
- **2-strike recovery:** When a worker hits 2-strike rollback, allow **at most 1 fresh-context retry** (hand a fresh subagent only the spec, failing sensor output, and disproven assumption, never the polluted trajectory). If the fresh retry fails or any worker emits `BLOCKED: Invariant Contradiction`, halt that slice and report the typed blocker.

## 4. Merge, Full Integration Pass, and Review

1. Merge completed slice branches into the integration branch in dependency order.
2. Run a **full post-merge integration pass** on the integration branch: all Hand-Off Sensors from `docs/agents/harness.md`, `ael check` (fail-closed if `.ael/kcl.mod` exists), and **one** diff-scoped Layer 3 mutation gate (or sensitivity `--self-test` opt-out) if required by risk tier. Never run mutation testing inside parallel worktrees.
3. Run `saira-review` against `<base>...HEAD` and merge all review fixes onto the integration branch before marking the PR ready.

## 5. PR Hand-Off, Cleanup, and Stop

1. Open or update the integration PR via `docs/agents/issue-tracker.md` linked with `Closes #<spec>` (and `Closes #<repair>` for any repair tickets; reserve `Part of #<spec>` for spec-doc PRs).
2. Remove created worktrees and scratch branches only after confirming every produced commit is reachable from the integration branch, remote branch, or `main`. Delete only explicit disposable paths under `.scratch/`; never delete retained evidence directories declared in `harness.md` (such as `.evidence/`).
3. Comment on the spec issue with the integration branch name, final commit SHA, verification ledger, and any Accepted Unverified Residuals, then **stop**. Closure belongs to `saira-close-spec`.
