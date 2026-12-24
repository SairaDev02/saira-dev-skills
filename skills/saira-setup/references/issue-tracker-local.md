# Issue Tracker Template: Local Scratch (`docs/agents/issue-tracker.md`)

Use this reference when a repository has no remote issue tracker or tracks Medium/Large work locally.

---

```markdown
# Issue Tracker: Local (`.scratch/`)

## Directory Layout
Store ephemeral planning and ticket files under `.scratch/<slug>/` (gitignored or excluded in `.git/info/exclude`):

- Spec: `.scratch/<slug>/spec.md`
- Tickets: `.scratch/<slug>/issues/<NN>-<ticket-slug>.md`
- Blocking decisions / repair briefs: `.scratch/<slug>/decisions/<NN>-<slug>.md`

## Ticket Frontmatter
Each local ticket carries concise metadata at the top:

```yaml
---
id: 01
status: open # open | blocked | in-progress | done
risk: medium # low | medium | high
blocked_by: []
invariants: [INV-01]
---
```

## Hygiene Rules
- Delete only explicit disposable paths under `.scratch/` during cleanup.
- Keep retained verification artifacts (such as `.evidence/`) outside `.scratch/` and untouched by cleanup.
```
