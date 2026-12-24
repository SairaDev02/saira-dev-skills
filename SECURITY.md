# Security Policy

Agent skills execute with the permissions of the host coding agent (file reads/writes, shell execution, and issue tracker access). Security issues in skill prompts, reference templates, or validator scripts are taken seriously.

## Scope

Please report any issue where a skill or template in this repository:
- Encourages unsafe shell execution (such as unverified piped installers, destructive git commands, or command injection via shell quoting/heredocs).
- Bypasses user confirmation on destructive, security-sensitive, or publishing actions.
- Leaks credentials, `.env` values, or private local files into git diffs, PR bodies, or tracker comments.
- Weakens fail-closed compliance checks or oracle immutability guarantees.

## Reporting a Vulnerability

Do not open a public GitHub issue for security-sensitive reports. Use GitHub's **Private Vulnerability Reporting** (Security tab -> Report a vulnerability) on `SairaDev02/saira-dev-skills`, including:
- The affected file path and skill name.
- Steps or prompt scenario reproducing the unsafe behavior.
- The agent runtime and OS used.
