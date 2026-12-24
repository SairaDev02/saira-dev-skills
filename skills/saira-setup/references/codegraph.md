# CodeGraph (`colbymchenry/codegraph`) Guide Reference

Single authoritative reference for recording CodeGraph under **Guides** in a target repository's `docs/agents/harness.md`.

## Role in the Harness

CodeGraph is a **100% local, zero-API-budget internal topology Guide** backed by Tree-sitter and a local SQLite index (`.codegraph/`) with native OS auto-sync (`FSEvents` on macOS, `inotify` on Linux, `ReadDirectoryChangesW` on Windows). It covers **30+ languages**, including all five `saira-verify` stacks (TypeScript/JS, Python, Rust, C#/.NET, Go).

It answers **observed topology** ("what symbols exist, who calls what, and what is the blast radius of changing this seam?") in one call instead of multi-turn grep/glob loops.

## Configuration Rules

1. **Keep MCP schema footprint minimal:** Use CodeGraph's default single dense MCP tool (`codegraph_explore`), which returns verbatim line-numbered source, call paths, and blast-radius impact in one call. Leave granular tool suites disabled unless a specific workflow requires them.
2. **CLI fallback commands:** When MCP is unavailable or scripting in a shell, use:
   - `codegraph callers <symbol>`
   - `codegraph callees <symbol>`
   - `codegraph impact <symbol>`
   - `codegraph affected`
   - `codegraph query "<question>"`
   - `codegraph status` / `codegraph sync`
3. **Graceful fallback in CI and fresh worktrees:** `.codegraph/` is local and gitignored. Fresh `saira-implement-spec` worktrees and CI runners may not have a pre-synced index. Record either `codegraph sync` in `harness.md` worktree bootstrap (when fast) or graceful fallback to standard code search (`rg`/grep). Unlike AEL, a missing `.codegraph/` index degrades performance rather than blocking delivery.
4. **Avoid competing knowledge-graph tools:** Disable or skip redundant code-graph skills (such as `understand-anything`) in sessions where CodeGraph is active.

## Where Downstream Skills Use It

- `saira-grill` and `saira-spec`: Fast read-only codebase fact lookup and seam inspection.
- `saira-tickets`: Measure blast radius and detect overlapping caller graphs before fanning out parallel worktrees.
- `saira-implement`: Inspect touched symbols and callers before editing.
- `saira-review` (`Spec` subagent): Deterministic non-local blast-radius check tracing untouched callers and dependents outside the diff.
