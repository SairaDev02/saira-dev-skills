# Contributing to `saira-dev-skills`

`saira-dev-skills` is intentionally compact and opinionated: it provides a lean, portable meta-workflow that forges and operates a **bespoke deterministic harness inside each target repository**.

## How Contributions Work (PRs Restricted to Approved Collaborators)

- **Issues are public:** Anyone can report bugs or propose ideas.
- **Pull Requests are restricted to approved collaborators only:** Before writing code, open an **Ask to help or contribute** issue (which pings `@SairaDev02`). Once approved, `@SairaDev02` will invite you as a collaborator so you can open a Pull Request.

## Core Design Principles

1. **Skills-only repository:** Hooks, CI configs, and project-specific checks stay per target repository (guided by `references/`). Only the dev-only validator (`scripts/validate-skills.mjs`) lives outside `skills/`.
2. **Bitter Lesson line budget:** Keep every `SKILL.md` concise (`<= 120` lines target; validator enforces a 20-line floor, warning above 120 lines, and hard failure above 130 lines). Push templates, stack profiles, and branch-specific recipes into `references/`.
3. **Minimal permanent context load:** Only the 4 core always-reachable skills (`saira-grill`, `saira-verify`, `saira-review`, `saira-research`) allow implicit model invocation. All other lifecycle and QoL skills require `disable-model-invocation: true` and matching `policy.allow_implicit_invocation: false` in `agents/openai.yaml`.
4. **Cross-platform & agent-neutral:** Zero POSIX heredocs, zero hardcoded single-agent tool names, zero em dashes in generated documentation prose.

## Validation Before Opening a PR

Run both commands locally and ensure 0 errors and 0 warnings:

```bash
node scripts/validate-skills.mjs --self-test
node scripts/validate-skills.mjs
```

If you add or rename a skill, update `EXPECTED_SKILLS` in `scripts/validate-skills.mjs`, `docs/architecture.md`, and `README.md`, and verify `npx skills add . --list` discovers the full roster cleanly.

## Explicit Non-Goals

- Global host hooks, runtime plugins, or mandatory cloud sandbox providers.
- Paid external documentation-API dependencies.
- Expanding into a sprawling general-purpose prompt catalog.
