---
name: saira-research
description: Lockfile-pinned primary-source API and documentation lookup. Use when hitting unfamiliar or changed third-party library APIs, compiler/tool flags, or errors mid-build, or when investigating primary sources before writing a spec.
---

Verify external library APIs, flags, and specifications from primary sources pinned to the repository's actual dependency versions, with zero external doc-API quota overhead.

## 1. Detect Operating Mode

- **Mid-build ephemeral mode (invoked during `saira-implement`, `saira-implement-spec`, `saira-verify`, or `saira-review`):**
  - Dispatch a **read-only fresh-context subagent on a lighter model**.
  - Write **zero files** into the repository or worktree (never pollute git diffs).
  - Return a **compact brief (<= 40 lines)** directly to the caller.
  - Restrict scope strictly to factual API signatures, flags, errors, or version behavior. Never revisit settled architecture or swap libraries; if research proves a spec invariant cannot be met with the chosen library, report the contradiction so the caller emits `BLOCKED: Invariant Contradiction`.
- **Explicit discovery mode (user-invoked directly or during `saira-grill` / `saira-spec`):**
  - Permits broader primary-source comparison across approaches or libraries.
  - Save a cited Markdown note under `.scratch/` or the repo's research directory only when explicitly requested.

## 2. Enforce Lockfile-Pinned Source Priority

Always follow this source hierarchy in order:

1. **Pin exact version and features from the repo:** Read the target workspace crate/package manifest AND lockfile (`package.json` + lockfile, `Cargo.toml` + `Cargo.lock`, `pyproject.toml` + lockfile, `go.mod`, `*.csproj` + `packages.lock.json`). When a lockfile contains multiple resolved versions of the same dependency, lock the **exact version linked by the target workspace crate/package** and note **enabled feature flags**.
2. **Inspect local installed primary sources first:** Read local type definitions or source (`node_modules/<pkg>/**/*.d.ts`, `~/.cargo/registry/src/`, `go doc` / `$GOMODCACHE`, `.venv/lib/*/site-packages/`, NuGet cache) for 100% version parity and zero network latency.
3. **Consult version-pinned official primary web sources:** If local sources are absent or insufficient, inspect official first-party documentation, specs, release notes, or first-party repository issues matching that exact version. Skip secondary blog posts and unverified summaries.

## 3. Return a Structured Brief

Every mid-build brief must fit within **40 lines** and contain:

- **Target dependency & version:** `<name> <exact version>` (plus enabled features if applicable).
- **Verified answer:** Exact signatures, flags, defaults, or behavioral caveats needed to unblock the caller.
- **Primary-source citations:** Exact local file paths (with line numbers) or official version-pinned URLs.
- **Uncertainty:** Explicitly state any fact that could not be verified from primary sources so the caller never guesses.
