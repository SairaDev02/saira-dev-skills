---
name: saira-tickets
description: Slice a Large specification into vertical tickets sized by reviewability, blast radius, and parallelism.
disable-model-invocation: true
---

Break an accepted Large specification into executable vertical slices with explicit blocking edges and risk metadata.

## 1. Check Lane Fit and Load Constraints

1. Read `docs/agents/harness.md` and `docs/agents/issue-tracker.md`.
2. **Overkill guard:** If the spec fits comfortably in one reviewable PR (Small or Medium lane), advise running `saira-implement` directly instead of creating tickets.
3. Read worktree constraints from `docs/agents/harness.md`: `parallel_worktrees`, `max_parallel_worktrees`, `serialize_cold_builds`, and any shared unisolated host resources (ports, local DBs, lockfiles).

## 2. Design Vertical Slices

Slice end-to-end tracer bullets (or expand-contract phases for wide refactors) rather than horizontal technical layers. Size each ticket by four concrete criteria (never by an arbitrary token-window ceiling):

1. **Human reviewability:** One coherent, understandable PR or merge commit.
2. **Blast radius:** Prefer `codegraph impact` / `codegraph callers` (when configured) to measure true caller footprint and avoid two parallel tickets colliding on the same call graph.
3. **Compile and disk weight:** On heavy compiled or GUI workspaces (with `serialize_cold_builds: true`), favor fewer, cleaner vertical slices over many tiny tickets that multiply cold builds.
4. **Genuine parallelism:** Separate independent slices only when they can execute cleanly without overlapping files or unisolated shared state.

Check whether any planned edit touches security/path-guarded files (such as credential modules) and verify read/edit access before slicing work around them.

## 3. Attach Required Ticket Metadata

Every ticket body must include:

- **Parent spec link** and **blocking edges** (`blocked_by`).
- **Risk tier:** `Low`, `Medium`, or `High` (sets `saira-verify` oracle protocol).
- **Mapped `INV-*` IDs:** Exact subset of invariants from `saira-spec` this slice proves (every spec `INV-*` must appear on at least one ticket).
- **Shared-resource flag:** Whether the slice touches shared ports/DBs or requires sequential execution.
- **Observable acceptance criteria:** Checkable outcomes tied to public seams and Sensors from `docs/agents/harness.md`.

## 4. Publish and Link Dependencies

- Present the proposed slice graph (titles, risk tiers, `INV-*` coverage, and blocking edges) for user approval before creating tracker issues.
- Create tickets using `docs/agents/issue-tracker.md` (file-based payloads, pre-flight `gh repo view --json nameWithOwner`, numeric DB `.id` for GitHub native sub-issues and `blocked_by`, or local `.scratch/<slug>/issues/`).
- Verify 100% of spec `INV-*` IDs are covered across the created tickets before stopping.
