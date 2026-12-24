# Issue Tracker Template: GitLab (`docs/agents/issue-tracker.md`)

Use this reference to populate `docs/agents/issue-tracker.md` for GitLab repositories. Every command avoids POSIX heredocs so it runs cleanly on Windows PowerShell 5.1 and POSIX shells.

---

```markdown
# Issue Tracker: GitLab

## Pre-Flight Target Guard
Before the first write operation in a session, confirm the target project:
`glab repo view`

## Multi-Line Body Rule (Windows + POSIX Safe)
Write multi-line markdown bodies to a temporary file under `.scratch/` using your file-writing tool, then pass the file via `-F` / `glab api` file input rather than inline quoting or heredocs. Delete temporary payload files after the command succeeds.

## Common Commands
- View issue: `glab issue view <iid> --output json`
- List open issues: `glab issue list --output json`
- Create issue: `glab api -X POST projects/:id/issues -f title="<title>" -f labels="ready-for-agent" -F description=@.scratch/body.md`
- Comment on issue: `glab api -X POST projects/:id/issues/<iid>/notes -F body=@.scratch/comment.md`
- Update issue: `glab api -X PUT projects/:id/issues/<iid> -F description=@.scratch/body.md`
- Create MR: `glab api -X POST projects/:id/merge_requests -f source_branch="<branch>" -f target_branch="main" -f title="<title>" -F description=@.scratch/mr.md`
- Update MR description: `glab api -X PUT projects/:id/merge_requests/<iid> -F description=@.scratch/mr.md`
- Link blocking dependency: `glab api -X POST projects/:id/issues/<iid>/links -f target_project_id="<project-id>" -f target_issue_iid="<blocker-iid>" -f link_type="is_blocked_by"`

## Labels and Linking Conventions
- Ready work: `ready-for-agent` (preserve existing repo triage/wayfinder labels if present).
- Spec-doc MRs: reference `Part of #<spec>` so merging the spec does not close the build issue.
- Implementation and repair MRs: link with `Closes #<spec>` (and `Closes #<repair>` for repair tickets).

## Optional Deferred MCP Note
If repository policy requires per-user OAuth or audit trails, configure the GitLab MCP server behind deferred tool loading and record its tool names here instead of `glab`.
```
