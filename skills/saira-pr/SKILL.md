---
name: saira-pr
description: Author or update a pull request with Windows-safe tracker commands, verification ledger, and invariant coverage.
disable-model-invocation: true
---

Create or update a clean, decision-useful pull request for Small, Medium, or standalone branches using the repository's verified tracker and harness conventions.

## 1. Preflight Branch, Diff, and Tracker Target

1. Read `docs/agents/issue-tracker.md` and `docs/agents/harness.md` (if absent, inspect `.github/workflows/` for PR title or body checks such as Conventional Commits).
2. Confirm the branch is not `main` and is pushed (or ask before pushing if unpushed), and inspect `git log <base>..HEAD --oneline` and `git diff --stat <base>...HEAD`.
3. Run the tracker pre-flight target guard (such as `gh repo view --json nameWithOwner`) before writing.
4. Check linking semantics:
   - **Implementation or repair PR:** Link with `Closes #<issue>` (and `Closes #<repair>` for repair tickets).
   - **Spec-doc-only PR:** Link with `Part of #<spec>` so merging docs leaves the build issue open.

## 2. Draft an Evidence-Backed PR Body

Write the PR body to a temporary file under `.scratch/pr-body.md` (never inline shell quoting or POSIX heredocs) with concise sections:

- **Summary:** Observable end state and why this change exists (2 to 4 bullets).
- **Changes & Blast Radius:** Key modified public seams or modules (plus any `.ael/` updates or waivers if active).
- **4-Field Verification Ledger:** Exact commands executed, `passed / failed / skipped` counts (with skip-delta check), oracle diff-hash status (`git diff <oracle-sha>..HEAD`, or `N/A`), and verified `HEAD` SHA (plus pinned PBT/DST seeds if any).
- **Invariant Coverage (Medium / High):** Compact `INV-*` -> sensor status table when a spec exists.
- **Accepted Unverified Residuals & Known Gaps:** Explicitly list hardware-bound checks (real GPU, audio, target OS) or missing repo sensors; never claim an unperformed check passed.

## 3. Create or Update Using Cross-Platform Commands

- **New PR:** Pass `--body-file .scratch/pr-body.md` (e.g., `gh pr create --base <base> --head <branch> --title "<title>" --body-file .scratch/pr-body.md`). Follow repository title conventions (e.g., Conventional Commits if enforced in CI).
- **Update existing PR body on GitHub:** Use `gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -F body=@.scratch/pr-body.md` (avoid `gh pr edit`, which hits retired `projectCards` GraphQL errors).
- Delete `.scratch/pr-body.md` after the command succeeds and return the PR URL and pinned `HEAD` SHA.
