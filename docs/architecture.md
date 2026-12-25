# `saira-dev-skills` Architecture Specification

> **Status:** Authoritative architecture specification (`v0.1.0`).
> **Target repository:** `SairaDev02/saira-dev-skills`
> **Scope:** Skills-only AAIF repository (`SKILL.md`, `references/`, `agents/openai.yaml`) plus a dev-only repository validator (`scripts/validate-skills.mjs`).

---

## 1. Purpose and Governing Thesis

Frontier coding models are probabilistic engines. Trying to make them reliable through longer, step-by-step prose checklists degrades performance and increases token cost as models improve. At the same time, no two software repositories share the same domain invariants, type systems, architectural boundaries, runtime environments, or failure modes.

**Governing thesis:** `saira-dev-skills` is a portable, skills-only meta-workflow that **forges, operates, and continuously hardens a bespoke deterministic development harness inside each target repository**.

- **The model stays probabilistic; the project harness becomes deterministic.** The LLM explores, proposes, and synthesizes code inside project-owned deterministic walls. Humans retain ownership of product intent, consequential architecture decisions, acceptance criteria, and releases.
- **Project-specific infrastructure stays in the target repository.** Hooks, CI workflows, custom linters, type configs, property/simulation test suites, and optional `.ael/` specs live inside each project. `saira-dev-skills` supplies the disciplined workflow and reference blueprints that build and drive them.
- **Ratchet toward determinism:** Every phase converts informal knowledge into stronger machine-checkable constraints:
  1. **Intent to contracts (`saira-grill` -> `saira-spec`):** Convert ambiguity into typed public seams, schemas, invariant IDs (`INV-*`), non-goals, and (when active) `.ael/` entities and decisions.
  2. **Contracts to behavioral sensors (`saira-verify`):** Encode contracts into deterministic, tamper-checked oracles (seam tests, property-based tests, state-machine tests, metamorphic relations, seeded deterministic simulation tests, diff-scoped mutation gates, and selective formal checks).
  3. **Bounded execution (`saira-implement`, `saira-implement-spec`):** Execute inside pre-action **Guides** (scoped context, `ael contract`, repo harness manifest) and post-action **Sensors** (anti-no-op verification ledger, 2-strike rollback, fail-closed gates).
  4. **Harness hardening and pruning (`saira-review` -> `saira-close-spec` -> `saira-retro`):** Push recurring slips out of prose and into permanent deterministic checks owned by the target project, while pruning obsolete prose rules via canary-backed Bitter Lesson passes.

---

## 2. Target Audience, Portability, and Packaging

- **Primary user and model tier:** Solo-first on frontier models in Antigravity, designed with lean, low-ceremony prompts (thin capability scaffolding, hardened authority and external evidence).
- **Cross-agent portability:** Authored in AAIF-standard, agent-neutral Markdown so Claude Code, Codex, and future collaborators can adopt the suite without rewrites.
  - Zero Claude-Code-only tool references (`Skill tool`, `AskUserQuestion`, hardcoded `~/.claude/projects/` paths).
  - Zero POSIX heredocs (`<<'EOF'`) in generated CLI instructions; default to cross-platform file-based payloads (safe on Windows PowerShell 5.1 and POSIX shells).
  - Every skill ships an `agents/openai.yaml` metadata file alongside `SKILL.md` for Codex and multi-agent discovery.
- **Namespace and coexistence:** All 16 skills are namespaced `saira-*` so they coexist alongside installed `mattpocock/skills` without name collisions (4 model-invocable core skills; 12 user-only lifecycle and QoL skills with zero permanent context load). Light primitives from `domain-modeling` and `codebase-design` are inlined where needed; `wayfinder`, `divide-and-conquer`, and remaining utility skills stay external (with optional, non-breaking `wayfinder:map` closure interop in `saira-close-spec`).
- **Repository layout (`npx skills`-compatible):**

```text
saira-dev-skills/
├── README.md
├── docs/
│   └── architecture.md
├── scripts/
│   └── validate-skills.mjs          # Dev-only validator (outside skills/; not installed into target agents)
└── skills/
    ├── saira-setup/
    │   ├── SKILL.md
    │   ├── agents/openai.yaml
    │   └── references/
    │       ├── ael.md               # Single authoritative home for AEL bootstrap & usage
    │       ├── codegraph.md         # Single authoritative home for CodeGraph guide setup
    │       ├── harness-template.md  # Template for target repo docs/agents/harness.md
    │       ├── issue-tracker-github.md
    │       ├── issue-tracker-gitlab.md
    │       └── issue-tracker-local.md
    ├── saira-grill/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-spec/
    │   ├── SKILL.md
    │   ├── agents/openai.yaml
    │   └── references/
    │       └── spec-templates.md
    ├── saira-tickets/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-verify/
    │   ├── SKILL.md
    │   ├── agents/openai.yaml
    │   └── references/
    │       ├── verification-ladder.md
    │       └── stacks/              # Single authoritative home for stack profiles
    │           ├── ts-js.md
    │           ├── python.md
    │           ├── rust.md
    │           ├── csharp.md
    │           └── go.md
    ├── saira-implement/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-implement-spec/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-review/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-close-spec/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-retro/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-research/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-prototype/
    │   ├── SKILL.md
    │   ├── agents/openai.yaml
    │   └── references/
    │       └── branches.md
    ├── saira-debug/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-pr/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── saira-handoff/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    └── saira-doctor/
        ├── SKILL.md
        └── agents/openai.yaml
```

---

## 3. Target Project Contract (`AGENTS.md` and 2-File `docs/agents/`)

`saira-setup` standardizes every target repository around one canonical instruction file and two concise operational manifests:

1. **Canonical `AGENTS.md`:** Never prefer `CLAUDE.md` over `AGENTS.md`. If a repository uses Claude Code, leave a thin `CLAUDE.md` pointer (`@AGENTS.md`). Add a short `## Workflow Routing` block pointing to the 3 risk-scaled lanes, `docs/agents/`, and an explicit **precedence fence** (*use `saira-*` skills exclusively in this repository; ignore overlapping unprefixed `mattpocock/skills` such as `tdd`, `code-review`, `grilling`, `research`, `prototype`, `diagnosing-bugs`, and `pr`*) so both suites can coexist safely during transition.
2. **`docs/agents/harness.md` (Project Deterministic Harness Manifest):** Single source of truth for that repository's deterministic controls, read by all downstream `saira-*` skills (on mature repos that already maintain a multi-file `docs/agents/` directory and generated `INDEX.md`, `harness.md` acts as the top-level entry index referencing those existing docs rather than flattening them):
   - **Guides (Pre-action steering):** Domain vocabulary (`GLOSSARY.md` if present), architectural decisions (`docs/adr/` or `.ael/`), module boundaries, optional AEL commands (`ael contract <file>`), and optional CodeGraph navigation (`codegraph_explore` MCP or `codegraph callers` / `impact` CLI when `.codegraph/` is present).
   - **Sensors (Post-action verification, split into 4 speed/host tiers):**
     1. *Inner-Loop Sensors:* Fast formatter, lint/typecheck, structural checks (default `<= 30,000` LF-normalized UTF-8 bytes per tracked production source file via explicit repo-scoped inclusion/exclusion rules covering docs, tests, DSL/data assets, generated files, and machine baselines; always running *after* the formatter; adopts any stricter existing repo cap verbatim; hard ceiling on new repos, one-way baseline ratchet allowlist on migrating repos), pre-commit generators/ratchets (such as doc index generators or comment baselines), and quick test profile (e.g., `NEXTEST_PROFILE=quick`).
     2. *Hand-Off Sensors:* Full local test suite, PBT/state-machine/metamorphic/DST suites, schedule/lifecycle checks, software-rasterizer/E2E script tests, `ael check`, and diff-scoped mutation (or sensor sensitivity `--self-test` / fault-injection suites where mutation testing is explicitly opted out).
     3. *CI-Only Sensors:* Long-running visual walks, headless boot checks, dependency/license audits, and path-filtered CI skips (e.g., skipping compiler jobs on doc/workflow-only PRs).
     4. *Manual / Accepted Unverified Residuals:* Hardware-bound checks that headless runners cannot prove (real GPU rendering, audio heard, physical input, target desktop compositors), explicitly recorded as unverified residuals rather than `PASS` or false `BLOCKED`.
   - **Worktree Bootstrap and Resource Constraints:** Setup command for fresh git worktrees, `max_parallel_worktrees`, `serialize_cold_builds` (critical for heavy compiled/GUI workspaces), `never_share_build_dir` (never share `CARGO_TARGET_DIR` across worktrees), local-only toolchain files in `.git/info/exclude` (e.g., `.cargo/config.toml` or `sccache` env/port constraints), optional `.codegraph/` sync behavior (or graceful fallback), protected retained evidence directories (e.g., `.evidence/`, never deleted during cleanup), and `parallel_worktrees: false` when tests share unisolated host ports/DBs.
   - **Known Gaps:** Checks still relying on human or LLM judgment (plus any grandfathered oversized files), serving as the backlog for `saira-retro` to convert into deterministic checks.
3. **`docs/agents/issue-tracker.md` (Tracker Protocol):** Exact commands and label conventions for reading/writing specs, tickets, and PRs. Defaults to local CLIs (`gh`, `glab`, or local `.scratch/`) using cross-platform file-based payloads (`--body-file` or written temp files; zero POSIX heredocs), baking in battle-tested GitHub CLI safeguards (`gh repo view --json nameWithOwner` pre-flight, explicit `--json <fields>` on `gh issue view` to avoid retired `projectCards` GraphQL errors, `gh api -X PATCH ... -F body=@<file>` instead of `gh pr edit`, and numeric database `.id` for native sub-issues/`blocked_by`), with an optional note for deferred-loading MCP tracker servers where enterprise OAuth or audit trails require them.

---

## 4. Risk-Scaled Routing (3 Lanes)

To prevent multi-phase specification overhead on bounded tasks, `saira-setup` writes this routing table into `AGENTS.md` and phase skills check for overkill at entry:

| Lane | Task Profile | Default Flow | Spec Artifact Weight |
| :--- | :--- | :--- | :--- |
| **Small** | Bounded bug fix, small local change, clear observable test | Direct to `saira-verify` or `saira-implement` | None (or existing ticket) |
| **Medium** | Multi-file feature or non-trivial design choices, single developer slice | `saira-grill` -> `saira-spec` -> `saira-implement` | Concise tracker issue or `.scratch/<slug>/spec.md` (no spec-doc PR ceremony) |
| **Large** | Cross-cutting, multi-slice, parallelizable, or high-risk change | Optional external `wayfinder` or `saira-grill` -> `saira-spec` -> `saira-tickets` -> `saira-implement-spec` -> `saira-close-spec` | Versioned spec issue/PR (`Part of #<spec>`) + blocking-graph tickets |

---

## 5. Skill Roster and Detailed Contracts (16 Skills)

### 5.1 Roster, Invocation Boundaries, and Size Budget

Every `SKILL.md` stays concise under a **`<= 120`-line target** (principles, inputs/outputs, invariants, escalation gates, and progressive-disclosure pointers; validator enforces 20 min / 120 warn / 130 hard max). Concrete templates and stack recipes live in `references/`.

| Skill | Invocation Policy | Primary Responsibility |
| :--- | :--- | :--- |
| **`saira-setup`** | User-only (`disable-model-invocation: true`) | Bootstrap `AGENTS.md`, `docs/agents/{harness,issue-tracker}.md`, stack sensor defaults, and optional `.ael/` wiring |
| **`saira-grill`** | **Model-invocable** (dual-mode guardrails) | Assumption-first frontier grilling, repo fact lookup, explicit domain invariants, guarded doc/`.ael/` updates |
| **`saira-spec`** | User-only (`disable-model-invocation: true`) | Risk-scaled semi-formal contracts, `INV-*` IDs, traceability table, explicit non-goals |
| **`saira-tickets`** | User-only (`disable-model-invocation: true`) | Vertical-slice tickets (or expand-contract wide refactors) sized by reviewability, blast radius, and parallelism |
| **`saira-verify`** | **Model-invocable** | 4-layer verification ladder, risk-tiered oracle decoupling, commit-boundary oracle hand-off, 5 stack profiles |
| **`saira-implement`** | User-only (`disable-model-invocation: true`) | Authoritative single-slice execution worker: preflight, `ael contract`, `saira-verify`, 2-strike rollback, typed escalation, anti-no-op ledger |
| **`saira-implement-spec`** | User-only (`disable-model-invocation: true`) | Multi-slice orchestrator: base fetch, integration branch, worktree fan-out to `saira-implement`, post-merge integration pass, PR hand-off |
| **`saira-review`** | **Model-invocable** | Isolated read-only `Standards` vs `Spec` review, non-local blast-radius check, evidence gate, 2-pass cap |
| **`saira-close-spec`** | User-only (`disable-model-invocation: true`) | Pinned-revision verification, 100% invariant coverage check, oracle diff-hash check, High-tier holdout pass, read-only repair routing, safe cleanup |
| **`saira-retro`** | User-only (`disable-model-invocation: true`) | Cross-runtime session retro (determinism ratchet) + canary-backed Bitter Lesson pruning pass |
| **`saira-research`** | **Model-invocable** (dual-mode guardrails) | Version-pinned primary-source API/doc lookup (ephemeral read-only brief mid-build; broader investigation when explicitly invoked) |
| **`saira-prototype`** | User-only (`disable-model-invocation: true`) | Quarantined throwaway design prototype (`prototype/<id>-<slug>` branch, 3 shapes: Logic / Web UI / Native-CLI) feeding verdicts into `saira-spec` |
| **`saira-debug`** | User-only (`disable-model-invocation: true`) | Hypothesis/falsification diagnosis loop (actor counting, disproven-assumption log) exiting with a minimal deterministic repro |
| **`saira-pr`** | User-only (`disable-model-invocation: true`) | Windows-safe PR authoring/updating with 4-field verification ledger, `INV-*` coverage, and Accepted Unverified Residuals |
| **`saira-handoff`** | User-only (`disable-model-invocation: true`) | Terse, SHA-pinned work state and disproven-assumptions packet for cross-session or cross-harness transfer |
| **`saira-doctor`** | User-only (`disable-model-invocation: true`) | Read-only readiness audit of host tools, git hooks/worktrees, Guides, Sensors, and structural baselines |

---

### 5.2 Per-Skill Architectural Specifications

#### 1. `saira-setup`
- Inspects repository state (`git remote`, `AGENTS.md`, `CLAUDE.md`, `GLOSSARY.md`, `docs/adr/`, `docs/agents/`, `.ael/kcl.mod`, `.codegraph/`, build/test/linter/CI configs, language manifests).
- **Non-destructive MP migration & stricter-harness adoption:** When existing `mattpocock/skills` or bespoke harness artifacts are detected (`CLAUDE.md` with `## Agent skills`, multi-file `docs/agents/` + generated `INDEX.md`, stricter file-size caps/exception files, comment-baseline ratchets, `issue-tracker.md` with heredocs), proposes an explicit migration plan without deleting or weakening existing controls: moves shared rules to canonical `AGENTS.md` leaving `@AGENTS.md` in `CLAUDE.md`, adopts any stricter existing cap/exception file verbatim (never weakening e.g. 20 KB to 30 KB or creating a duplicate baseline file), acts as an index over multi-file `docs/agents/` setups rather than flattening them, preserves existing tracker repo and labels (`ready-for-agent`, `wayfinder:*`) while upgrading shell commands to Windows-safe file payloads and GitHub CLI workarounds, and leaves `triage-labels.md` intact unless confirmed for consolidation.
- Reads the matching stack profile(s) from `skills/saira-verify/references/stacks/*.md` to populate the 4-tier Sensor commands in `docs/agents/harness.md`, including explicit repo-scoped file-size inclusion/exclusion rules (distinguishing production source from docs, tests, DSL/data assets, generated files, and machine baselines) and the default `<= 30,000`-byte Structural Sensor (hard ceiling on greenfield repos, or snapshotting pre-existing oversized files into `.harness/file-size-baseline.json` when no exception file already exists).
- If `.ael/kcl.mod` exists (or the user opts in on a supported stack), reads `skills/saira-setup/references/ael.md` to record AEL Guide/Sensor commands in `docs/agents/harness.md` without installing AEL's overlapping bundled workflow skills.
- If `.codegraph/` or the `codegraph` CLI / `codegraph_explore` MCP tool is available (or the user opts in), reads `skills/saira-setup/references/codegraph.md` to record CodeGraph under **Guides** in `docs/agents/harness.md` with graceful fallback for CI and unindexed worktrees.
- Writes `docs/agents/issue-tracker.md` using Windows-safe and POSIX-safe file-based CLI commands (never heredocs).
- Appends or updates the `## Workflow Routing` section (including the `saira-*` precedence fence) in canonical `AGENTS.md`.

#### 2. `saira-grill`
- Replaces `grill-with-docs` + `grilling` + inlined light `domain-modeling`.
- **Two operating modes:**
  - **Explicit user invocation:** Runs full assumption-first frontier-tree grilling. Dispatches a fresh read-only subagent to look up codebase facts before asking the user (preferring `codegraph_explore` / `codegraph` CLI when configured to cut exploration tokens); surfaces contradictions and edge cases with recommended options; records explicit domain invariants; updates `GLOSSARY.md` / `docs/adr/` (or `.ael/` when active) only after user confirmation and only when shared terminology or non-obvious decisions warrant persistence. Guards `GLOSSARY.md` against drifting into implementation notes.
  - **Automatic model invocation (ambiguous request):** Strictly **read-only** (no edits to `GLOSSARY.md`, `docs/adr/`, or `.ael/`) and capped at **1 focused clarifying round** covering only decisions that materially affect the outcome. Escalates to a full multi-round grill or doc update only if the user explicitly requests it.

#### 3. `saira-spec`
- Synthesizes settled requirements into a **risk-scaled semi-formal contract** (using `codegraph_explore` when available to inspect existing seams and dependents cleanly):
  - **Medium:** Problem, Solution, typed public seams/interfaces, preconditions and postconditions, explicit Non-Goals, Testing/Verification Decisions, and compact `INV-*` list.
  - **High:** Adds schema or state-machine blocks (e.g., Zod/JSON Schema/OpenAPI/tagged-union transition tables), formalizable property statements, traceable invariant IDs (`INV-01`, `INV-02`, ...), and `.ael/` entity/waiver declarations when `.ael/kcl.mod` is present.
- Initiates the **Invariant Traceability Matrix** (`INV-*` -> target sensor type) carried through `saira-tickets`, `saira-verify`, and `saira-close-spec`.
- Respects lane weight (`S5`): Medium specs go to a concise tracker issue or `.scratch/<slug>/spec.md`; Large/High-risk specs may use a spec-doc PR linked with `Part of #<spec>` (never `Closes #<spec>`).

#### 4. `saira-tickets`
- Breaks Large specs into vertical tracer-bullet slices (or expand-contract batches for wide refactors) with explicit blocking edges.
- Sizes tickets by **human reviewability, blast radius, compile/disk weight, and genuine team/worktree parallelism** rather than a fixed token-window ceiling (using `codegraph impact` / `codegraph callers` when available to measure blast radius and detect overlapping caller graphs before parallelizing, and respecting `max_parallel_worktrees` / `serialize_cold_builds` from `harness.md`).
- Tags each ticket with its risk tier (`Low`, `Medium`, `High`), mapped `INV-*` IDs, and whether it touches shared unisolated resources or security/path-guarded files.

#### 5. `saira-verify`
- Replaces `tdd` and inlines light seam-design guidance from `codebase-design` (prefer deep modules with clear public seams; test observable contracts, not implementation details).
- Declares the task's risk tier up front (overridable by the user), selects sensors from the 4-layer ladder (Section 6), and reads the matching stack profile in `references/stacks/`.
- **Missing-tool discipline:** Runs only deterministic tools configured in the target repository; any recommended layer not yet configured is reported explicitly as a **Known Gap** (never silently skipped or faked).

#### 6. `saira-implement` (Authoritative Single-Slice Worker)
- Executes a single ticket or spec on the current branch/worktree.
- **Preflight:** Reads `docs/agents/harness.md` (if absent on a pre-`saira-setup` repo, infers Sensors from `CONTRIBUTING.md`, `docs/testing.md`, and CI workflows); if `.ael/kcl.mod` exists, verifies the `ael` binary is available (fail-closed if missing) and runs `ael contract <file>` before editing governed files; when CodeGraph (`codegraph_explore` MCP or `codegraph` CLI) is available, uses it to inspect touched symbols and callers before editing (falling back cleanly to standard search in unindexed worktrees); when hitting unfamiliar or changed third-party library APIs, invokes `saira-research` in ephemeral read-only mode rather than guessing from stale weights.
- **Verification execution:** Applies `saira-verify` according to risk tier, enforcing the commit-boundary oracle protocol (Section 6.2) and honoring repo-declared pre-commit generators/ratchets (such as doc index generators or authorized comment-baseline updates) declared in `docs/agents/harness.md`.
- **2-Strike Rollback and Typed Escalation:**
  - If 2 consecutive fix attempts fail the same check (or share one disproven assumption), stop patching in place, revert the failing attempt, and emit a typed `BLOCKED` escalation stating the disproven assumption and counterexample.
  - If an implementation hits a real contradiction with a declared invariant or spec contract, halt immediately and emit a typed `BLOCKED: Invariant Contradiction` decision ticket instead of working around the spec.
- **Anti-No-Op Runtime Verification Ledger (`H1`):** Before reporting completion or running `saira-review`, records every executed sensor with 4 mandatory fields (for doc-only or workflow-only changes where the repo skips compiler/test jobs, logs the applicable doc/lint/workflow sensors and marks code test counts / `oracle-sha` as `N/A (non-code change)`):
  1. Exact command executed (iterating on Inner-Loop Sensors and running Hand-Off Sensors before completion).
  2. `passed / failed / skipped` counts (any increase in skipped/ignored tests relative to baseline fails the slice unless explicitly authorized).
  3. Oracle diff-hash status (`git diff <oracle-sha>..HEAD -- <oracle-files>` confirming zero weakened or deleted assertions on Medium/High; or explicit `N/A (legacy MP spec)` if executing a pre-migration ticket without an oracle commit).
  4. `HEAD` commit SHA at execution time (plus pinned failure seeds for any PBT/DST reproduction).
- Invokes `saira-review` once the ledger is green. When a review-fix commit touches only documentation or comments (zero executable code diff), runs doc/format/lint/quick sensors on `HEAD` and cites the prior code-identical SHA's full Hand-Off Sensor run in the ledger.

#### 7. `saira-implement-spec` (Multi-Slice Orchestrator)
- Strictly orchestrates multi-ticket specs without duplicating `saira-implement`'s execution protocol (`S1`).
- **Absorbs spec build hand-off protocol as single authoritative source:**
  - Fetch the target base branch (e.g., `origin/main`) before creating an integration branch or PR.
  - Reuse the spec's existing integration branch for repair tickets; create a new integration branch only for a first build.
  - Link implementation PRs with `Closes #<spec>` (and `Closes #<repair>` for repair tickets); keep spec-doc PRs as `Part of #<spec>`.
  - Merge all `saira-review` fixes into the integration branch before marking the PR ready.
  - Comment on the spec with the integration branch name and final commit SHA, then **stop** (`saira-close-spec` owns closure).
- **Parallel worktree orchestration (`H3`, `H4`):**
  - Checks `docs/agents/harness.md` for worktree bootstrap, `parallel_worktrees`, `max_parallel_worktrees`, `serialize_cold_builds`, `never_share_build_dir`, and local-only `.git/info/exclude` toolchain files. Falls back to sequential slices if shared host resources are unisolated, and serializes cold builds when declared.
  - On **High-risk** tickets, runs an isolated **Oracle subagent** first to commit locked tests/PBT/DST (`oracle(<id>): ...`), records the SHA, and passes that SHA to a fresh **Implementer subagent** running `saira-implement`.
  - On a worker's **2-strike rollback**, allows **at most 1 fresh-context retry** (handing a new subagent only the spec, failing output, and disproven assumption, never the polluted trajectory). If the fresh retry also hits 2 strikes, halts the slice and emits a typed `BLOCKED` escalation.
  - **Post-merge integration verification:** After merging completed worktree slices onto the integration branch, runs a full integration-branch verification pass (all Hand-Off Sensors + single diff-scoped mutation gate where configured + `ael check` if active) before `saira-review` and PR-ready.
  - **Worktree and scratch cleanup:** Removes created worktrees and scratch branches only after confirming every produced commit is reachable from the integration/remote branch or `main`. Deletes only disposable scratch paths explicitly; never deletes retained evidence directories declared in `harness.md` (such as `.evidence/`).

#### 8. `saira-review`
- Spawns two isolated **read-only** subagents in parallel against `git diff <fixed-point>...HEAD` and keeps their verdicts separate:
  1. **`Standards` subagent:** Checks repo coding standards and structural health, skipping anything deterministic tooling (linters, formatters, typecheckers, file-size sensors, `ael check`) already enforces (inferring Sensors from `CONTRIBUTING.md` / CI workflows if `harness.md` is absent). Restricts findings on locked `<oracle-sha>` test files to assertion defects, flakiness, or missing coverage (skipping cosmetic nits that conflict with oracle immutability), watches specifically for low-cohesion junk splits (such as `*_part2` or `misc` spillover files) created to clear the 30,000-byte cap, and logs recurring mechanical violations that lack a linter rule as **Harness Gap / Retro Candidates**.
  2. **`Spec` subagent:** Checks conformance to the spec/ticket contract and `INV-*` invariants, AND performs a **non-local blast-radius check** whenever a diff changes an exported signature, schema, or invariant (preferring `codegraph_explore` / `codegraph impact` / `codegraph callers` when available across all 5 stacks, falling back to code search, and running `ael contract` when `.ael/` exists).
- **Evidence gate:** Every LLM finding must include either a tool-verified `path:line` citation read directly from the current revision or a concrete failing repro. Unverified claims are dropped.
- **2-pass cap:** Caps automated review-fix cycles at 2 passes. If blocking findings remain after pass 2, escalates to the user rather than looping.

#### 9. `saira-close-spec`
- Verifies and validates the pinned revision (`HEAD` / PR head SHA) against the spec, producing a structured `PASS` / `FAIL` / `BLOCKED` verdict:
  1. **Harness & ledger verification:** Confirms full integration sensors, `ael check` (if active, fail-closed), and diff-scoped mutation gates passed on the pinned SHA.
  2. **Invariant Traceability Matrix check (`H2`):** Verifies 100% of declared `INV-*` IDs map to a passing deterministic sensor or an explicit accepted residual (if closing a pre-migration ticket lacking `INV-*` IDs, records `N/A (legacy MP spec)` rather than failing or faking `PASS`).
  3. **Oracle immutability check (`H4`):** Verifies `git diff <oracle-sha>..HEAD -- <oracle-files>` contains zero weakened or deleted assertions on Medium/High builds (records `N/A (legacy MP spec)` when no oracle SHA exists on a legacy ticket).
  4. **High-tier black-box holdout scenario pass & Accepted Unverified Residuals:** On High-risk specs, runs an isolated verifier subagent that derives end-to-end black-box scenarios strictly from `saira-spec` **without reading the implementation diff**, targeting the repo's scriptable black-box seam (CLI, headless E2E scripts, software rasterizer). Hardware-bound behaviors that headless environments cannot verify (real GPU rendering, audio heard, physical input, target desktop compositors) are recorded explicitly as **Accepted Unverified Residuals** rather than `PASS` or false `BLOCKED`.
  5. **Stale-promise scan:** Searches modified/related source files for stale deferral notes (`#<issue>`, `later slice`, `not built yet`, `when it lands`) rendered false by the landed build.
- **Read-only repair routing on blocking defects:** Never mutates production code during closure. Files a bounded repair ticket under the spec with failing criteria and counterexamples, routes the repair back onto the existing integration branch, adds `Closes #<repair>` to the open PR, and stops for re-verification.
- **Post-merge closure:** Reads back all linked tracker item states to confirm closure, fast-forwards the local base branch, deletes merged local branches safely (confirming tip matches merged PR head or `origin/main`, using `git cherry` + `git branch -D` for squash-merged branches), verifies no orphan worktrees remain while preserving retained `.evidence/` directories, and optionally closes an originating external `wayfinder:map` if present.

#### 10. `saira-retro`
- **Mode 1: Session Retro (Determinism Ratchet):**
  - Discovers transcripts cross-runtime (Antigravity `.system_generated/logs/transcript.jsonl`, Claude Code session logs, or pasted/current session context).
  - Classifies friction into a strict hierarchy favoring **project-owned deterministic controls over prose**: (1) compiler/type constraint or `.ael/` `forbids`/`rejected_alternatives`, (2) AST linter / pre-commit / CI gate (including sensitivity `--self-test` suites for custom gate scripts), (3) PBT/DST/holdout regression test, (4) `docs/agents/harness.md` update, (5) `AGENTS.md` / skill prose (last resort).
  - Updates `docs/agents/harness.md` Known Gaps when a check is hardened or newly identified.
- **Mode 2: Bitter Lesson Pruning Pass (Periodic / Post-Model-Upgrade):**
  - Audits `AGENTS.md`, `CODING_STANDARDS.md`, and skill instructions for legacy rules that frontier models now satisfy natively or that are superseded by deterministic sensors.
  - **Evidence gate:** When feasible, tests candidate removals via a fresh-context **canary replay** (replaying a historical failure prompt/scenario without the rule to confirm the model still passes). Flags untestable removals in a 1-cycle PR watch note. Always requires explicit user approval before deleting any rule.

#### 11. `saira-research`
- Replaces external `research` for version-pinned primary-source lookups without external paid-quota doc APIs (such as Context7) and without polluting git diffs during implementation.
- **Source priority (lockfile-pinned first):**
  1. Read the target repo's dependency manifest and lockfile (`package.json`, `Cargo.toml`/`Cargo.lock`, `pyproject.toml`, `go.mod`, `*.csproj`) to lock the **exact version linked by the target workspace crate/package** (handling multi-version lockfiles where two versions of the same dependency coexist) and inspect **enabled feature flags**.
  2. Inspect local installed primary sources first (`node_modules/*.d.ts`, Cargo registry source, `go doc`, `.venv` package source) for 100% version parity and zero network latency.
  3. Fall back to official primary web docs, specs, or first-party changelogs/issues pinned to that version. Never rely on secondary blog posts.
- **Two operating modes:**
  - **Mid-build ephemeral mode (auto-invoked during `saira-implement`, `saira-implement-spec`, `saira-verify`, or `saira-review`):** Dispatches a **read-only fresh-context subagent on a lighter model**, writes **zero files to the repository**, and returns a **compact brief (<= 40 lines)** with verified version, exact API signatures/behavior, and primary-source paths or URLs. Strictly bounded to factual API, flag, error, or version lookups; never used to reopen settled architecture or swap libraries (if research reveals an impossible requirement, the caller halts and emits `BLOCKED: Invariant Contradiction`).
  - **Explicit discovery mode (user-invoked directly or during `saira-grill` / `saira-spec`):** Permits broader primary-source investigation across options or trade-offs, optionally saving a cited Markdown note under `.scratch/` or the repo's research directory only when requested.

#### 12. `saira-prototype` (User-Only QoL Skill)
- Replaces Matt Pocock's web-oriented `prototype` with a harness-safe throwaway prototyping mode that costs zero permanent context load (`disable-model-invocation: true`).
- **Branch quarantine & harness suspension:** Always executes on a dedicated `prototype/<id>-<slug>` branch inside a clearly marked prototype path (never `main` or a `spec/*` integration branch) so repo path-guard invariants block throwaway code from landing on `main`; suspends `saira-verify`, `saira-review`, and non-compilation Sensors while on that branch.
- **Three prototype shapes (`references/branches.md`):** Logic/State Model (single self-contained HTML or minimal script with free-play + guided walkthroughs), Web UI (2 to 4 radically distinct variations on one throwaway route with instant switcher), and Native/CLI/Engine Spike (single-command runnable target such as `cargo run --example` or a quarantined `prototype/` target).
- **Verdict hand-off:** Commits the throwaway spike on `prototype/<id>-<slug>`, records the question, verdict, constraints learned, and branch pointer on the issue/`saira-grill`/`saira-spec`, and switches back so production code enters `main` strictly through `saira-verify`.

#### 13. `saira-debug` (User-Only QoL Skill)
- Hypothesis-driven diagnosis loop for bugs, flaky tests, race conditions, and performance regressions before entering `saira-implement`.
- Captures baseline failing command/benchmark and `HEAD` SHA, maps state-mutating actors/owners when state is disputed, uses CodeGraph / `ael contract` / ephemeral `saira-research`, logs every disproven assumption, enforces a 2-strike stop on shared assumptions, and exits with a minimal deterministic repro or pinned PBT/DST seed.

#### 14. `saira-pr` (User-Only QoL Skill)
- Harness-aware PR authoring and updating for Small, Medium, and standalone branches.
- Enforces `docs/agents/issue-tracker.md` (Windows-safe `--body-file`, `gh api -X PATCH` instead of `gh pr edit`, `gh repo view --json nameWithOwner`, Conventional Commit titles, `Closes #<issue>` vs `Part of #<spec>`), and embeds the 4-field verification ledger, `INV-*` coverage table, and Accepted Unverified Residuals.

#### 15. `saira-handoff` (User-Only QoL Skill)
- Produces a terse `.scratch/handoff-<slug>.md` packet for clean transfer across fresh sessions or different harnesses (Antigravity, Pi, Codex, Claude Code).
- Pins branch, `HEAD` SHA, `<oracle-sha>`, `INV-*` progress, latest 4-field verification ledger, disproven assumptions (preventing 2-strike amnesia), and the exact next command.

#### 16. `saira-doctor` (User-Only QoL Skill)
- Strictly read-only readiness audit across 5 areas: git/hook/worktree hygiene (`core.hooksPath`, orphan worktrees, `.git/info/exclude`), Guides availability (`CodeGraph`, fail-closed `AEL`, tracker CLI auth), Sensors and lockfile parity, structural baseline integrity (tightenable file-size/comment baselines), and `AGENTS.md` precedence fence hygiene.

---

## 6. Verification Ladder and Stack Profiles (`saira-verify`)

### 6.1 The 4-Layer Verification Ladder

| Layer | Name | What It Proves | Code-Shape Mapping |
| :--- | :--- | :--- | :--- |
| **1** | **Example-Based Seam Tests** | Known-good scenarios and public API contracts at pre-agreed seams | All code (baseline for UI, glue, CRUD; for GUI/ECS apps, explicitly distinguish headless unit tests from schedule-ambiguity checks, scriptable E2E harnesses, and software-rasterizer visual tolerance gates) |
| **2** | **Invariant and Behavioral Probing** | Universal properties and behavioral stability across generated inputs and schedules | Pure transforms -> standard **PBT**; stateful lifecycles -> **state-machine PBT**; oracle-less transforms -> **metamorphic relations**; concurrency/retries/storage -> **seeded Deterministic Simulation Testing (DST)** with replayable seeds |
| **3** | **Diff-Scoped Mutation or Sensitivity Self-Tests** | Verifies the test suite and gate scripts actually catch injected faults (tests the sensors) | Medium (optional/CI on compiled stacks) and High (required on merged integration branch or CI; never concurrent across worktrees). Repos that explicitly opt out of mutation testing in `harness.md` may satisfy Layer 3 via **sensor sensitivity `--self-test` / fault-injection suites** |
| **4** | **Selective Formal Verification** | Mathematical proof across all modeled states/inputs (bounded or unbounded) | High-risk core only (~5% to 15% of codebase: auth/policy, money movement, concurrency, core protocols) |

### 6.2 Risk-Tier Matrix and Oracle Commit-Boundary Protocol (`H4`)

| Risk Tier | Oracle Authoring & Boundary | Required Verification Layers | Holdout Scenario Pass |
| :--- | :--- | :--- | :--- |
| **Low** | Same session, tests first, no freeze commit | Layer 1 (seam tests) + build/lint sensors | No |
| **Medium** | Commit oracle tests/properties first (`oracle(<id>): ...`), record SHA, then implement; verify zero assertion weakening via `git diff` | Layer 1 + Layer 2 (matched to code shape) + Layer 3 when configured (optional/CI on compiled stacks) | No |
| **High** | Separate isolated **Oracle subagent** commits locked tests/PBT/DST first -> fresh **Implementer subagent** codes against that SHA -> parent verifies oracle diff immutability | Layer 1 + Layer 2 + Layer 3 (required once on integration branch or CI) + Layer 4 where modeled | **Yes** (`saira-close-spec` black-box scenarios from `saira-spec` without reading impl diff) |

### 6.3 Stack Profiles (`skills/saira-verify/references/stacks/*.md`)

| Stack | Seam / Unit | Layer 2 (PBT / State / DST) | Layer 3 (Diff Mutation) | Layer 4 / Static Sensors |
| :--- | :--- | :--- | :--- | :--- |
| **TypeScript / JS** (`ts-js.md`) | Vitest / Jest | `fast-check` (including model-based `fc.commands` and seeded schedulers) | Incremental `Stryker` (diff-scoped) | `tsc --noEmit`, Biome / ESLint, Zod/JSON Schema, optional `Z3`/`Cedar` |
| **Python** (`python.md`) | `pytest` | `Hypothesis` (including `RuleBasedStateMachine` and deterministic seeds) | `mutmut` (diff-scoped) | `ruff`, `mypy`/`pyright`, optional `Z3` |
| **Rust** (`rust.md`) | `cargo nextest --locked` (quick vs full) | `proptest` (including state-machine strategies) + seeded DST crates/harnesses | `cargo-mutants` on pure-logic crates only (strictly gated; or `--self-test` opt-out; see cost rules below) | `rustc`, `clippy --locked`, optional `Kani` / `Verus` / `TLA+` |
| **C# / .NET** (`csharp.md`) | xUnit / NUnit | `FsCheck` (including state-machine specs) | `Stryker.NET` (`--since` diff-scoped, integration branch / CI only) | Roslyn analyzers, nullable reference types, `dotnet format` |
| **Go** (`go.md`) | `go test -race` | `rapid` (state-machine & property testing) + deterministic clock/fault interfaces | `gremlins` (diff-scoped, integration branch / CI only) | `golangci-lint`, `go vet`, optional `TLA+` |

**Compiled-stack mutation scheduling & Rust (`cargo-mutants`) cost rules:**
- Mutation testing **never** runs in the inner edit-test loop and **never** runs concurrently inside parallel `saira-implement-spec` worktrees (to avoid multiplying build trees, link times, and Windows AV/I/O contention). It runs **once on the merged integration branch or in CI** after unit and PBT checks pass.
- **Rust rules (`rust.md`):**
  - Default all Cargo commands (`cargo nextest`, `cargo clippy`, `cargo tree`) to `--locked` so stale `Cargo.lock` fails loudly instead of mutating silently.
  - Never target heavy GUI/framework crates with `cargo-mutants`; scope mutation strictly to pure domain/logic crates, or allow explicit opt-out in `harness.md` via sensitivity `--self-test` / fault-injection suites.
  - *Low:* `cargo nextest --locked` (quick -> full) + `clippy --locked` only.
  - *Medium:* `rustc` + `clippy --locked` + seam tests + `proptest` locally; `cargo-mutants --in-diff` is optional or CI-only on pure domain/logic crates.
  - *High:* Required `cargo-mutants --in-diff <diff_file> -p <crate>` (unless opted out for sensitivity `--self-test` in `harness.md`) once on the integration branch or CI with `--test-tool=nextest`, `[profile.mutants]` (`debug = "none"`), `CARGO_INCREMENTAL=1`, `--baseline=skip --timeout <N>`, capped `PROPTEST_CASES` during mutation runs, and `.cargo/mutants.toml` exclusions for logging/formatting noise.

---

## 7. Opt-In Deterministic Context Layers: `saira-research`, CodeGraph, AEL, and `saira-verify`

Four orthogonal zero-extra-API-budget layers cover distinct failure modes of probabilistic coding agents:

| Failure Mode | Layer / Tool | What It Models / Provides | Stack Coverage | Missing-Tool Policy |
| :--- | :--- | :--- | :--- | :--- |
| **Outdated or hallucinated third-party APIs** | **`saira-research`** (read-only subagent: local installed package source/types first -> manifest-pinned official docs) | Exact installed-version signatures, flags, and primary-source citations in a <= 40-line ephemeral brief | All 5 stacks (zero external doc-API budget) | Falls back from local package source to official web docs or explicit uncertainty report |
| **Observed Topology & Blast Radius** | **CodeGraph** (`.codegraph/`, SQLite + Tree-sitter + auto-sync; `codegraph_explore` MCP + CLI `callers`/`impact`/`affected`) | What actually exists, verbatim line-numbered source, call paths, and transitive impact in 1 call | **30+ languages** (all 5 stacks: TS/JS, Python, Rust, C#/.NET, Go) | **Graceful fallback** to standard code search (local/gitignored acceleration Guide) |
| **Declared Intent & Boundaries** | **AEL** (`.ael/kcl.mod`, KCL + Tree-sitter; `ael contract <file>`, `ael check`) | Components, `owns`/`forbids`, `ael.Invariant`, `ael.Decision` + `rejected_alternatives` | Production: TS/JS, Rust, C; Experimental: Python, Go; None: C#/.NET | **Fail-closed (`BLOCKED`)** when `.ael/kcl.mod` is committed (compliance Sensor) |
| **Behavioral Correctness** | **`saira-verify`** (Seam, PBT/State/Metamorphic/DST, Diff Mutation, Formal) | Runtime behavioral proofs, oracle immutability, and High-tier holdouts | All 5 stacks | Explicit **Known Gap** / fail on configured sensors |

### 7.1 AEL (`ael.sh`) Rules

1. **Opt-in progressive disclosure (zero overhead on non-AEL repos):** Core `SKILL.md` files stay Markdown-default. `skills/saira-setup/references/ael.md` is the single authoritative AEL reference; when a repo contains `.ael/kcl.mod`, `saira-setup` writes the project's AEL Guide/Sensor commands into `docs/agents/harness.md`, which downstream skills read automatically.
2. **Schema and CLI layer only (no duplicate skills):** `saira-setup` configures AEL purely as the typed schema and offline CLI oracle (`.ael/`, `ael contract`, `ael check`, `ael doc`, `ael scan`) and explicitly avoids installing AEL's overlapping bundled workflow skills alongside `saira-*`.
3. **Single source of truth when `.ael/` is active:** `.ael/` owns architectural boundaries (`owns`/`forbids`), invariants (`ael.Invariant`), and decisions (`ael.Decision` + `rejected_alternatives`). `GLOSSARY.md` (if used) holds shared domain vocabulary only; prose `docs/adr/` is not duplicated.
4. **Stack readiness, comment-gate compatibility, and fail-closed enforcement:** Recommended for production-supported AEL stacks (**TypeScript/JS**, **Rust**, **C**); opt-in experimental for **Python** and **Go**; omitted on **C#/.NET** (Markdown baseline applies). Note two real-world caveats in `references/ael.md`: (a) repos enforcing comment-baseline or no-new-comments ratchets must explicitly exempt `// @ael-label` markers before enabling inline AEL anchors, and (b) Tree-sitter AEL does not verify transitive `Cargo.toml` feature graphs, so dedicated manifest/crate-boundary checks remain mandatory alongside AEL. If `.ael/kcl.mod` exists in a repository but the `ael` binary is missing on the host, `saira-implement`, `saira-implement-spec`, `saira-review`, and `saira-close-spec` report a `BLOCKED` verification gap rather than silently passing.

### 7.2 CodeGraph (`colbymchenry/codegraph`) Rules

1. **Opt-in Guide via `docs/agents/harness.md`:** `skills/saira-setup/references/codegraph.md` is the single authoritative reference. When `.codegraph/` exists or `codegraph_explore` MCP / `codegraph` CLI is available, `saira-grill`, `saira-spec`, `saira-tickets`, `saira-implement`, and `saira-review` prefer it first for exploration, blast-radius sizing, and non-local caller tracing.
2. **Low MCP schema footprint:** Keep CodeGraph's default single dense MCP tool (`codegraph_explore`) rather than enabling eager granular tool suites unless needed, preserving context-window hygiene.
3. **Graceful fallback in CI and fresh worktrees:** Because `.codegraph/` is local and gitignored (auto-synced via native OS watchers such as `ReadDirectoryChangesW` on Windows), fresh `saira-implement-spec` worktrees and CI runners may lack a pre-synced index. Workers either run `codegraph sync` when configured in `harness.md` worktree bootstrap or fall back cleanly to standard code search without blocking.
4. **No competing code-graph tools:** Avoid running redundant knowledge-graph skills (such as `understand-anything`) alongside CodeGraph in the same session.

---

## 8. Self-Verification (`H5`), Non-Goals, and CI

### 8.1 Deterministic Validator (`scripts/validate-skills.mjs`)

To dogfood deterministic verification on `saira-dev-skills` itself while keeping `skills/` 100% pure Markdown, `scripts/validate-skills.mjs` (Node.js ESM, zero external dependencies) enforces these checks before any commit or release:

1. **Roster completeness:** Exactly the 16 expected `skills/saira-*/SKILL.md` directories exist.
2. **YAML frontmatter validity:** Valid frontmatter with `name` matching directory name, non-empty `description`, and exact `disable-model-invocation: true` compliance (present on the 12 user-only skills, absent on `saira-grill`, `saira-verify`, `saira-review`, and `saira-research`).
3. **Cross-agent metadata parity:** Every skill directory contains a valid `agents/openai.yaml` matching the skill's `name` and purpose.
4. **Reference integrity:** Every relative file link and `saira-*` cross-reference inside `SKILL.md` and `references/` resolves to an existing path or valid skill name.
5. **Cross-platform & agent-neutral hygiene:** Zero POSIX heredoc patterns (`<<EOF`, `<<'EOF'`, `<<"EOF"`), zero Claude-Code-only tool references (`Skill tool`, `AskUserQuestion`, `~/.claude/`), and zero em dashes in generated documentation prose.
6. **Bitter Lesson line budget:** Every `SKILL.md` stays within the `<= 120`-line target (validator enforces a 20-line floor, warning above 120 lines, and hard failure above 130 lines to prevent prompt bloat).

### 8.2 Explicit Non-Goals (v1)

- No runtime host hooks, CI YAML installs, or Antigravity/Claude plugin packaging inside `saira-dev-skills` (hooks and CI remain per target project, guided by `references/`).
- No replacement of remaining external utilities (`wayfinder`, `divide-and-conquer`, `make-states-explicit`, `delete-comment`, `language-standards`).
- No mandatory cloud sandbox or container runtime (remains an opt-in override per target repository in `docs/agents/harness.md`).

### 8.3 Continuous Integration (`.github/workflows/validate.yml`)

Every push to `main` and pull request runs cross-OS CI (`ubuntu-latest` and `windows-latest`) with read-only permissions and SHA-pinned GitHub Actions:

1. `node scripts/validate-skills.mjs --self-test` (fault-injection sensitivity verification).
2. `node scripts/validate-skills.mjs` (full 16-skill roster, parity, link, hygiene, and line-budget gate).
3. `npx --yes skills add . --list --no-telemetry` (live `npx skills` discovery smoke check confirming all 16 skills are discoverable).

---

## 9. Transitive Migration and Pilot Evaluation (MP -> `saira-dev-skills`)

To pilot `saira-dev-skills` safely on existing `mattpocock/skills` repositories without breaking active work or forcing a big-bang cutover:

### 9.1 Coexistence and Clean Cutover Boundary
- **Model-invocable precedence fence:** While both suites remain installed in `.agents/skills/`, migrated repositories declare `saira-*` precedence in `AGENTS.md` so agents do not randomly trigger competing unprefixed skills (`tdd`, `code-review`, `grilling`, `research`, `prototype`, `diagnosing-bugs`, `pr`). Unmigrated repositories keep their existing setup untouched.
- **In-flight spec boundary:** Prefer finishing in-flight MP specs on MP skills and cutting over at the next new spec. When `saira-implement` or `saira-close-spec` runs on a legacy MP ticket, missing `INV-*` IDs or `oracle-sha` fields are reported as `N/A (legacy MP spec)` rather than crashing or faking `PASS`.
- **Single-commit rollback:** Because `saira-*` is namespaced, keeps `GLOSSARY.md` / `docs/adr/` / `ready-for-agent` intact, and leaves a thin `@AGENTS.md` pointer in `CLAUDE.md`, reverting any pilot repo to MP is a single `git revert` of the `saira-setup` commit.
- **Global cutover:** Once validated across pilot repos, move overlapped `mattpocock/skills` (`tdd`, `code-review`, `grilling`, `grill-with-docs`, `research`, `prototype`, `diagnosing-bugs`, `pr`, `handoff`, `to-spec`, `to-tickets`, `implement`, `implement-spec`, `retro`, `setup-matt-pocock-skills`) to `.agents/skills-disabled/` or uninstall them, retaining non-overlapping utilities (`wayfinder`, `divide-and-conquer`, `make-states-explicit`, etc.).

### 9.2 Four-Stage Per-Repo Adoption Ladder
Tracked incrementally in `docs/agents/harness.md` **Known Gaps**:
1. **Stage 0 (Zero-Commit Shadow):** Keep repo files unchanged; manually invoke `saira-verify`, `saira-review`, and `saira-research` on Small/Medium tasks.
2. **Stage 1 (Harness Manifest):** Run `saira-setup` migration (`AGENTS.md` precedence fence + 2-file `docs/agents/`), wiring existing tests/linters and the 30,000-byte baseline ratchet (`.harness/file-size-baseline.json` for pre-existing oversized source files), and recording missing layers and grandfathered files as Known Gaps.
3. **Stage 2 (Grounding + Layer 2/3):** Enable local `CodeGraph` (`.codegraph/` gitignored, zero repo commits) and add PBT/DST plus diff-scoped mutation to one pure-logic module/crate.
4. **Stage 3 (Full Ratchet + Optional AEL):** Opt into `.ael/` on TS/JS or Rust repos where architectural drift hurts, run High-tier holdouts on critical specs, and complete global cutover.

### 9.3 Transitive A/B Replay Rubric
Before migrating all repositories, replay **2 to 3 real past tasks** from an existing MP repo (1 Small bugfix, 1 Medium feature, 1 Large/tricky change) on throwaway branches starting from their pre-PR commits and score `saira-*` against the merged MP baseline on:
1. **Defects caught:** Edge cases, invariant violations, or untouched caller regressions caught by Layer 2 probing, oracle diff checks, or `saira-review` blast-radius tracing.
2. **Token and turn cost:** Exploration overhead and total turns (3-lane bypass + CodeGraph + `saira-research` vs MP).
3. **Retry discipline:** Context-poisoning recovery (2-strike rollback vs unstructured patching loops).
4. **Skill friction:** Bureaucratic or redundant lines fed directly into `saira-retro` against `saira-dev-skills` itself.
5. **Harness growth:** Concrete reusable deterministic checks left behind in the target repository.

---

## 10. Key Portability and Design Fixes Over Upstream `mattpocock/skills`

`saira-dev-skills` addresses concrete operational and portability gaps observed in upstream Markdown skill suites:

1. **Canonical `AGENTS.md` and cross-platform CLI payloads:** Never prefers `CLAUDE.md` over `AGENTS.md` and replaces POSIX heredoc tracker commands (`gh`/`glab`) with cross-platform file-based payloads (`--body-file` / `-F body=@<file>`) that work identically on Windows PowerShell 5.1 and POSIX shells.
2. **Agent-neutral instructions:** Removes single-runtime tool assumptions (`Skill tool`, `AskUserQuestion`, hardcoded `~/.claude/` log paths) while shipping `agents/openai.yaml` parity for multi-agent discovery.
3. **Hardened verification and anti-reward-hacking:** Evolves example-only TDD into a 4-layer ladder with commit-boundary oracle immutability, 4-field anti-no-op ledgers, non-local blast-radius review, 2-strike rollback, and High-tier black-box holdouts.
4. **Local-first zero-quota grounding:** Pairs lockfile-pinned `saira-research` with opt-in `CodeGraph` and `AEL` without recurring external documentation-API quotas.
