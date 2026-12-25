# `saira-dev-skills`

[![Release](https://img.shields.io/github/v/release/SairaDev02/saira-dev-skills?include_prereleases)](https://github.com/SairaDev02/saira-dev-skills/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/SairaDev02/saira-dev-skills/validate.yml?branch=main&label=CI)](https://github.com/SairaDev02/saira-dev-skills/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/github/license/SairaDev02/saira-dev-skills)](LICENSE)
[![Issues](https://img.shields.io/github/issues/SairaDev02/saira-dev-skills)](https://github.com/SairaDev02/saira-dev-skills/issues)
[![Skills: 16](https://img.shields.io/badge/skills-16-1a73e8)](#skill-roster-16-skills)
[![Standard: AAIF skills](https://img.shields.io/badge/standard-AAIF%20skills-1e8e3e)](#runtime-compatibility)

> **Release status:** `v0.2.0` (early public preview). The Medium-lane core (`saira-grill`, `saira-research`, `saira-verify`, `saira-implement`, `saira-review`) has been field-tested on a live Rust workspace replay, Pi 1.11.0 install and live skill execution are verified on Windows, and all 16 skills are continuously validated for structure, metadata parity, link integrity, and portability by `scripts/validate-skills.mjs`.

A portable, **intentionally opinionated**, skills-only AAIF meta-workflow for frontier coding agents that **forges, operates, and continuously hardens a bespoke deterministic development harness inside each target repository**.

![saira-dev-skills Main Workflow and Determinism Ratchet](docs/assets/workflow-overview.png)

- Architecture specification: [docs/architecture.md](docs/architecture.md)
- Worked target-repo harness example: [examples/harness-example.md](examples/harness-example.md)
- Releases & downloadable bundles: [GitHub Releases](https://github.com/SairaDev02/saira-dev-skills/releases)
- Skill changelog: [CHANGELOG.md](CHANGELOG.md)

## Quickstart & Installation

### 1. Install the skills

#### Option A: Using `npx skills` (recommended)

Install all 16 skills via `npx skills`:

```bash
npx skills add SairaDev02/saira-dev-skills -g
```

Install a single skill (for example, `saira-verify` only):

```bash
npx skills add SairaDev02/saira-dev-skills -g --skill saira-verify
```

Install from a local clone (use `npx.cmd` in Windows PowerShell if script execution policy blocks `npx.ps1`):

```bash
npx skills add ./path/to/saira-dev-skills -g --symlink
```

Remove installed skills cleanly (`npx skills remove` accepts exact skill names or opens an interactive picker; it does not expand prefix globs like `saira-*`):

```bash
npx skills remove -g
npx skills remove -g --skill saira-verify
```

#### Option B: Native Pi package install (`pi install`)

Pi discovers the repository's root `skills/` directory directly without needing `npx`:

```bash
pi install git:github.com/SairaDev02/saira-dev-skills
# or from a local clone:
pi install ./path/to/saira-dev-skills
```

Remove cleanly with `pi remove git:github.com/SairaDev02/saira-dev-skills` (or `pi remove ./path/to/saira-dev-skills`). For a one-off session without modifying settings, run `pi --skill ./path/to/saira-dev-skills/skills`.

#### Option C: Manual install (without `npx`)

If you do not use Node/`npx` or prefer pinned offline archives:

1. Download `saira-dev-skills-<version>-skills.zip` (or `.tar.gz`, plus `SHA256SUMS.txt` to verify integrity) from [GitHub Releases](https://github.com/SairaDev02/saira-dev-skills/releases), or clone the repository:
   ```bash
   git clone https://github.com/SairaDev02/saira-dev-skills.git
   ```
2. Copy (or symlink/junction) the `saira-*` folders from `skills/` into your agent runtime's skills folder:
   - **Antigravity (global):** `~/.gemini/config/skills/` (`%USERPROFILE%\.gemini\config\skills\` on Windows)
   - **Pi (global):** `~/.pi/agent/skills/` (or shared `~/.agents/skills/`)
   - **Project-local (Antigravity, Claude Code, Codex, Pi):** `.agents/skills/` inside the target repository (in Pi, project-local skills require project trust approval or `pi --approve`)
   - **Global shared (`.agents` standard):** `~/.agents/skills/` (or your runtime's configured global skills directory)
3. Open a fresh agent session. The 4 model-invocable skills (`saira-grill`, `saira-research`, `saira-review`, `saira-verify`) auto-load, and the 12 user-only skills become available via explicit slash commands (`/saira-*` in Antigravity / Claude Code, or `/skill:saira-*` in Pi). To uninstall manually, delete the `saira-*` folders from that directory.

### 2. Day-1 Flow (Bootstrap -> Check -> First Task)

*(In Pi, invoke user-only skills with the `/skill:` prefix, such as `/skill:saira-setup` and `/skill:saira-doctor`.)*

1. **Bootstrap the repo:** Run `/saira-setup` inside your repository to generate or migrate `AGENTS.md`, `docs/agents/harness.md`, `docs/agents/issue-tracker.md`, 4-tier Sensors, and the `<= 30,000`-byte source file-size sensor.
2. **Verify readiness:** Run `/saira-doctor` to confirm host tools, git hooks, Guides, Sensors, and baselines are wired cleanly.
3. **Run your first task:** Pick a lane under **Risk-Scaled Routing** below (for example, `saira-verify` -> `saira-review` on a Small change, or `saira-grill` -> `/saira-spec` -> `/saira-implement` -> `saira-review` on a Medium slice).

### Runtime Compatibility

| Agent Runtime | Status | Notes |
| :--- | :--- | :--- |
| **Antigravity** | Verified | Native `npx skills` auto-detection (`-a antigravity`), live symlink/junction installs tested on Windows |
| **Pi** | Verified | Tested on Pi 1.11.0 (Windows): `npx skills add -a pi`, native `pi install`, `~/.pi/agent/skills/`, `~/.agents/skills/` junctions, `disable-model-invocation` gating, `/skill:saira-*` expansion, and live relative `references/` loading |
| **Claude Code / Codex** | AAIF-compatible | Standard `SKILL.md` + `agents/openai.yaml` + agent-neutral prose (community-tested / best-effort in `v0.2.0`) |

## Transitive Migration from `mattpocock/skills`

Already using `mattpocock/skills`? Adopt `saira-*` incrementally without a flag day:

1. **Stage 0 (Shadow):** Install `saira-*` alongside existing skills and pilot `saira-verify`, `saira-review`, and `saira-research` on Small/Medium tasks.
2. **Stage 1 (Harness Manifest):** Run `/saira-setup` on a target repo. It migrates non-destructively (canonical `AGENTS.md` with a `saira-*` precedence fence, `@AGENTS.md` in `CLAUDE.md`, preserves stricter existing caps and tracker labels, and snapshots legacy oversized source files into a one-way baseline ratchet).
3. **Stage 2 (Grounding + Layer 2/3):** Enable local `CodeGraph` and add PBT/DST plus diff-scoped mutation (or sensitivity `--self-test` opt-out) incrementally.
4. **Stage 3 (Full Ratchet + Cutover):** Opt into `.ael/` where supported, run High-tier holdouts on critical specs, and disable overlapped `mattpocock/skills` globally.

## Risk-Scaled Routing (3 Lanes)

- **Small** (bounded, test-verifiable): `saira-verify` or `/saira-implement` -> `saira-review`
- **Medium** (multi-file, single slice): `saira-grill` -> `/saira-spec` (issue or `.scratch/<slug>/spec.md`) -> `/saira-implement` -> `saira-review`
- **Large** (cross-cutting, multi-slice, High risk): optional `wayfinder` or `saira-grill` -> `/saira-spec` -> `/saira-tickets` -> `/saira-implement-spec` -> `/saira-close-spec`

## Skill Roster (16 Skills)

All skills are namespaced `saira-*` to coexist cleanly alongside `mattpocock/skills`, stay under a `<= 120`-line target per `SKILL.md` (currently 30 to 66 lines each; validator enforces 20 min / 120 warn / 130 hard max), and ship `agents/openai.yaml` metadata for multi-agent discovery. Only 4 skills are model-invocable; the remaining 12 are user-only (`disable-model-invocation: true`) with zero permanent context load. Sorted by intended order of action:

| Phase | Skill | Invocation | Purpose |
| :--- | :--- | :--- | :--- |
| Bootstrap | [`saira-setup`](skills/saira-setup/SKILL.md) | User-only | Bootstrap or migrate `AGENTS.md`, `docs/agents/{harness,issue-tracker}.md`, 4-tier Sensors, 30 KB file-size ratchet, and opt-in AEL/CodeGraph |
| Bootstrap | [`saira-doctor`](skills/saira-doctor/SKILL.md) | User-only | Read-only readiness audit of host tools, git hooks/worktrees, Guides, Sensors, and structural baselines |
| Discover | [`saira-grill`](skills/saira-grill/SKILL.md) | Model-invocable | Dual-mode assumption-first frontier grilling (full explicit mode vs read-only 1-round auto mode) and domain invariants |
| Discover | [`saira-research`](skills/saira-research/SKILL.md) | Model-invocable | Lockfile-pinned primary-source API/doc lookup (ephemeral read-only brief mid-build; broader discovery when invoked explicitly) |
| Discover | [`saira-prototype`](skills/saira-prototype/SKILL.md) | User-only | Quarantined throwaway design prototype (`prototype/<id>-<slug>` branch; Logic / Web UI / Native-CLI shapes) feeding verdicts into `saira-spec` |
| Specify | [`saira-spec`](skills/saira-spec/SKILL.md) | User-only | Risk-scaled semi-formal contracts, `INV-*` IDs, explicit Non-Goals, and Invariant Traceability Matrix |
| Specify | [`saira-tickets`](skills/saira-tickets/SKILL.md) | User-only | Vertical slices sized by human reviewability, blast radius, compile/disk weight, and genuine parallelism |
| Build | [`saira-verify`](skills/saira-verify/SKILL.md) | Model-invocable | 4-layer verification ladder, code-shape probing, commit-boundary oracle protocol, and 5 stack profiles (`ts-js`, `python`, `rust`, `csharp`, `go`) |
| Build | [`saira-implement`](skills/saira-implement/SKILL.md) | User-only | Authoritative single-slice worker with preflight Guides, 2-strike rollback, typed escalation, and 4-field anti-no-op verification ledger |
| Build | [`saira-implement-spec`](skills/saira-implement-spec/SKILL.md) | User-only | Multi-slice orchestrator with worktree resource constraints, High-tier Oracle split, post-merge integration pass, and PR hand-off |
| Ship | [`saira-review`](skills/saira-review/SKILL.md) | Model-invocable | Isolated read-only `Standards` vs `Spec` review with non-local blast-radius tracing, verified `path:line`/repro gate, and 2-pass cap |
| Ship | [`saira-pr`](skills/saira-pr/SKILL.md) | User-only | Windows-safe PR authoring/updating with 4-field verification ledger, `INV-*` coverage, and Accepted Unverified Residuals |
| Ship | [`saira-close-spec`](skills/saira-close-spec/SKILL.md) | User-only | Pinned-SHA audit (ledger, 100% `INV-*` coverage, oracle hash, High black-box holdouts, stale-promise scan), read-only repair routing, and safe closure |
| Operate | [`saira-debug`](skills/saira-debug/SKILL.md) | User-only | Hypothesis/falsification diagnosis loop (actor counting, disproven-assumption log) exiting with a minimal deterministic repro |
| Operate | [`saira-handoff`](skills/saira-handoff/SKILL.md) | User-only | Terse, SHA-pinned work state and disproven-assumptions packet for cross-session or cross-harness transfer |
| Operate | [`saira-retro`](skills/saira-retro/SKILL.md) | User-only | Cross-runtime session retro (determinism ratchet) and canary-backed Bitter Lesson pruning pass |

## Workflow & Skill Infographics

<details>
<summary><strong>Pillar 1: Setup &amp; Readiness (<code>/saira-setup</code> + <code>/saira-doctor</code>)</strong></summary>

![Pillar 1: saira-setup and saira-doctor infographic](docs/assets/infographic-setup-doctor.png)

</details>

<details>
<summary><strong>Pillar 2: Grounding, Oracle Freeze &amp; Execution (<code>saira-research</code> -&gt; <code>saira-verify</code> -&gt; <code>saira-implement</code>)</strong></summary>

![Pillar 2: saira-research, saira-verify, and saira-implement infographic](docs/assets/infographic-verify-implement.png)

</details>

<details>
<summary><strong>Pillar 3: Dual-Lens Review &amp; Holdout Closure (<code>saira-review</code> + <code>saira-close-spec</code>)</strong></summary>

![Pillar 3: saira-review and saira-close-spec infographic](docs/assets/infographic-review-close.png)

</details>

<details>
<summary><strong>Pillar 4: User-Only QoL Suite (<code>/saira-prototype</code>, <code>/saira-debug</code>, <code>/saira-pr</code>, <code>/saira-handoff</code>, <code>/saira-retro</code>)</strong></summary>

![Pillar 4: User-only QoL skills infographic](docs/assets/infographic-qol.png)

</details>

## Core Model

Models remain probabilistic; each repository's harness becomes deterministic. Rather than shipping global host hooks or generic checklists, `saira-dev-skills` establishes each project's own **Guides** and **Sensors** in `docs/agents/harness.md` and operates a 4-layer zero-extra-API-budget grounding and verification stack:

| Failure Mode | Layer / Tool | Role & Missing-Tool Policy |
| :--- | :--- | :--- |
| Outdated or hallucinated third-party APIs | **`saira-research`** (lockfile + local installed source/types first -> manifest-pinned official docs) | External API Guide (`<= 40`-line ephemeral brief mid-build; zero external doc-API budget) |
| Blind grep & broken untouched callers | **CodeGraph** (`.codegraph/`, `codegraph_explore` MCP + CLI `callers`/`impact`, 30+ languages) | Opt-in Topology Guide (graceful fallback to standard search in CI/worktrees) |
| Architectural & ADR drift | **AEL** (`.ael/kcl.mod`, `ael contract <file>`, `ael check`) | Opt-in Architectural Guide + Sensor (**fail-closed** when `.ael/kcl.mod` is committed) |
| Hidden logic bugs & reward hacking | **`saira-verify`** (Seam, PBT/State-Machine/Metamorphic/DST, Diff Mutation or `--self-test`, Formal) | Behavioral Sensor + oracle diff-hash check + High-tier black-box holdouts |

## An Opinionated Suite

`saira-dev-skills` is repo-agnostic (it adapts to any stack or project layout via each repo's `docs/agents/harness.md`), **but its engineering philosophy is deliberately opinionated**. Adopt it if you agree with these trade-offs:

- **Frontier-model-first, thin choreography:** Skills stay lean (30 to 66 lines each) and skip rigid step-by-step micromanagement meant for weaker models, investing instead in contracts and external oracles.
- **Deterministic project harnesses over longer prose:** Each repository owns its own types, linters, structural checks, tests, hooks, and CI; `saira-retro` continuously pushes recurring slips out of Markdown and into deterministic project code.
- **Anti-reward-hacking verification by default:** Medium and High risk changes freeze oracle test commits (`<oracle-sha>`) before implementation, require a 4-field anti-no-op verification ledger (with a skip-delta ban), and add spec-only black-box holdouts on High risk.
- **Bounded source file sizes:** `/saira-setup` defaults to a formatter-first `<= 30,000`-byte source file-size Structural Sensor (adopting any stricter existing repo cap verbatim, or a one-way baseline ratchet for migrating repos).
- **Local-first, zero-extra-API-quota grounding:** Uses lockfile-pinned `saira-research` + opt-in local `CodeGraph` + opt-in local `AEL` instead of recurring external documentation-API quotas.
- **Explicit phase authorization & minimal context load:** Only 4 core skills (`saira-grill`, `saira-verify`, `saira-review`, `saira-research`) are model-invocable; the other 12 require explicit `/saira-*` invocation (`disable-model-invocation: true`) so they spend zero permanent context tokens.

## Self-Validation & Contributing

- **Issues are public**, while **Pull Requests are restricted to approved collaborators**. To propose a fix or new idea, open an **Ask to help or contribute** issue (which pings `@SairaDev02`), or see [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

Run the zero-dependency deterministic validator before committing changes:

```bash
node scripts/validate-skills.mjs --self-test
node scripts/validate-skills.mjs
```

## Acknowledgments & License

Inspired by [mattpocock/skills](https://github.com/mattpocock/skills), clean-room redesigned around frontier models, bespoke project deterministic harnesses, and cross-platform portability.

Licensed under the [MIT License](LICENSE).
