# Issue Tracker Template: GitHub (`docs/agents/issue-tracker.md`)

Use this reference to populate `docs/agents/issue-tracker.md` for GitHub repositories. Every command works identically in Windows PowerShell 5.1 and POSIX shells (zero heredocs).

---

```markdown
# Issue Tracker: GitHub

## Pre-Flight Target Guard
Before the first write operation in a session, confirm the target repository:
`gh repo view --json nameWithOwner`

## Multi-Line Body Rule (Windows + POSIX Safe)
Write multi-line markdown bodies to a temporary file under `.scratch/` using your file-writing tool, then pass the file path via `--body-file <path>` (or `-F body=@<path>` for `gh api`). Delete temporary payload files after the command succeeds.

## Safe Read Commands (Avoid Retired `projectCards` GraphQL Error)
Never run bare `gh issue view <n>`. Always pass explicit `--json` fields:
- View issue: `gh issue view <n> --json number,title,state,labels,body,url,comments`
- List open issues: `gh issue list --state open --json number,title,labels,url`
- View PR: `gh pr view <n> --json number,title,state,headRefName,headRefOid,baseRefName,body,url,mergeStateStatus`

## Safe Write Commands
- Create issue: `gh issue create --title "<title>" --label "<label>" --body-file .scratch/body.md`
- Comment on issue or PR: `gh issue comment <n> --body-file .scratch/comment.md`
- Edit issue body: `gh issue edit <n> --body-file .scratch/body.md`
- Create PR: `gh pr create --base main --head <branch> --title "<title>" --body-file .scratch/pr.md`
- Edit PR body (avoid `gh pr edit`, which hits retired `projectCards`):
  `gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -F body=@.scratch/pr.md`
- Edit existing comment:
  `gh api -X PATCH repos/<owner>/<repo>/issues/comments/<comment-id> -F body=@.scratch/comment.md`
- Mark PR ready: `gh pr ready <n>`

## Native Sub-Issues and `blocked_by` Links
GitHub's sub-issue and dependency endpoints require the numeric database `.id` (not the issue number or GraphQL `node_id`):
- Lookup numeric ID: `gh api repos/<owner>/<repo>/issues/<n> --jq .id`
- Attach sub-issue: `gh api -X POST repos/<owner>/<repo>/issues/<parent-n>/sub_issues -F sub_issue_id=<child-db-id>`
- Add blocker (`<n>` blocked by `<blocker>`):
  `gh api -X POST repos/<owner>/<repo>/issues/<n>/dependencies/blocked_by -F issue_id=<blocker-db-id>`

## Labels and Linking Conventions
- Ready work: `ready-for-agent` (preserve existing repo triage/wayfinder labels such as `wayfinder:map` if present).
- Spec-doc PRs: link with `Part of #<spec>` so merging the spec doc keeps the build issue open.
- Implementation and repair PRs: link with `Closes #<spec>` (and `Closes #<repair>` for repair tickets).

## Optional Deferred MCP Note
If repository policy requires per-user OAuth or enterprise audit trails for tracker writes, configure the GitHub MCP server behind deferred tool loading and record its tool names here instead of `gh`.
```
