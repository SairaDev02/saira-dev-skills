---
name: saira-setup
description: Bootstrap or migrate a repository's deterministic harness, AGENTS.md routing, and tracker configuration.
disable-model-invocation: true
---

Configure the target repository's bespoke deterministic harness so every `saira-*` skill reads one authoritative local source of truth.

## 1. Inspect Repository State

Before editing any file, inspect the repository and record verified facts (using a read-only subagent on large repos):

- Git remote, default branch, `.gitattributes`, `.githooks/`, `.github/workflows/`, and `.git/info/exclude`.
- Existing agent files: `AGENTS.md`, `CLAUDE.md`, `GLOSSARY.md`, `docs/adr/`, and any files under `docs/agents/`.
- Language manifests, lockfiles, formatters, linters, test runners, PBT/DST tools, and pre-existing file-size or comment-baseline gates.
- Optional grounding tools: `.ael/kcl.mod`, `.codegraph/`, and whether `ael` or `codegraph` binaries are installed locally.

Done when every existing gate, stack, and tracker convention is listed with exact file paths.

## 2. Plan Migration or Greenfield Bootstrap

Present a concise plan and get user confirmation before modifying files.

- **Pre-existing stricter harness:** Adopt stricter existing controls verbatim. Keep an existing tighter cap (such as 20,000 bytes) and its exception file as-is rather than weakening it or adding a duplicate baseline file.
- **Multi-file `docs/agents/`:** When a repo already maintains several `docs/agents/` guides (especially with a generated `INDEX.md`), make `docs/agents/harness.md` the top-level entry index referencing them rather than flattening them.
- **MP migration (`mattpocock/skills`):** Move shared rules into canonical `AGENTS.md`, leave `@AGENTS.md` in `CLAUDE.md`, absorb `docs/agents/domain.md` pointers into `docs/agents/harness.md`, preserve existing tracker labels (`ready-for-agent`, `wayfinder:*`), upgrade shell commands to file-based payloads, and keep `triage-labels.md` intact unless the user asks to fold it into `issue-tracker.md`.

## 3. Write `docs/agents/harness.md`

Read [references/harness-template.md](references/harness-template.md) and populate each section from verified repo state and the matching stack profile(s) in `saira-verify`:

- **Guides:** Domain pointers (`GLOSSARY.md`, `docs/adr/`, or `.ael/`), module boundaries, and optional `CodeGraph` / `AEL` commands.
- **Sensors (4 tiers):** Populate **Inner-Loop**, **Hand-Off**, **CI-Only**, and **Manual / Accepted Unverified Residuals**.
- **Source file-size sensor:** Order the byte-size check after the formatter using LF-normalized UTF-8 bytes and explicit repo-scoped inclusion/exclusion rules (separating production source from docs, tests, DSL/data assets, generated files, and machine baselines). Default to a hard `<= 30,000`-byte ceiling on greenfield repos; on migrating repos without an existing exception file, snapshot pre-existing oversized source files into `.harness/file-size-baseline.json` as a one-way no-growth/shrink-only ratchet.
- **Worktree constraints:** Declare bootstrap command, `parallel_worktrees`, `max_parallel_worktrees`, `serialize_cold_builds`, `never_share_build_dir`, local-only `.git/info/exclude` toolchain notes, and protected retained evidence paths (such as `.evidence/`).
- **Known Gaps:** Record unautomated verification layers and grandfathered oversized files as the backlog for `saira-retro`.

Conditional references (read only when the branch applies):

- If `.ael/kcl.mod` exists or the user opts into AEL on a supported stack, read [references/ael.md](references/ael.md).
- If `.codegraph/` exists, `codegraph` is installed, or the user opts into CodeGraph, read [references/codegraph.md](references/codegraph.md).

## 4. Write `docs/agents/issue-tracker.md`

Match the repository's remote or chosen tracker and read only the matching template:

- GitHub: [references/issue-tracker-github.md](references/issue-tracker-github.md)
- GitLab: [references/issue-tracker-gitlab.md](references/issue-tracker-gitlab.md)
- Local-only / no remote tracker: [references/issue-tracker-local.md](references/issue-tracker-local.md)

Ensure every multi-line CLI payload uses file-based input (`--body-file` or `-F body=@<file>`), compatible with Windows PowerShell 5.1 and POSIX shells.

## 5. Update Canonical `AGENTS.md`

Create or update `AGENTS.md` at the repository root (if `CLAUDE.md` exists, keep it as `@AGENTS.md`). Add or refresh a concise `## Workflow Routing` block containing:

1. **Precedence fence:** Use `saira-*` skills exclusively in this repository; ignore overlapping unprefixed `mattpocock/skills` (`tdd`, `code-review`, `grilling`, `research`, `prototype`, `diagnosing-bugs`, `pr`).
2. **Risk-scaled lanes:**
   - **Small** (bounded, test-verifiable): `saira-verify` or `saira-implement` -> `saira-review`.
   - **Medium** (multi-file, single slice): `saira-grill` -> `saira-spec` (issue or `.scratch/<slug>/spec.md`) -> `saira-implement` -> `saira-review`.
   - **Large** (cross-cutting, multi-slice, High risk): optional `wayfinder` or `saira-grill` -> `saira-spec` -> `saira-tickets` -> `saira-implement-spec` -> `saira-close-spec`.
3. **Pointers:** `docs/agents/harness.md` (Guides, Sensors, Worktrees, Known Gaps) and `docs/agents/issue-tracker.md`.

## 6. Verify Setup

Run every fast Inner-Loop Sensor declared in `docs/agents/harness.md` (and any doc index generator if the repo uses one). Report exact files created/updated, verified commands run, and any missing tools logged under Known Gaps.
