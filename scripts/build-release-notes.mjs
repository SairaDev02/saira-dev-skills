#!/usr/bin/env node
/**
 * Builds GitHub Release notes from CHANGELOG.md for a given git tag.
 *
 * Usage:
 *   node scripts/build-release-notes.mjs <tag> [output-path]
 *
 * Exits 0 and writes markdown release notes (to output-path or stdout).
 * Zero external dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function extractChangelogSection(changelog, tag) {
  const version = tag.replace(/^v/, '');
  const normalized = changelog.replace(/\r\n/g, '\n');
  const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const headingRe = new RegExp(`^## \\[${escaped}\\][^\\n]*$`, 'm');
  const match = headingRe.exec(normalized);
  if (!match) return null;

  const start = match.index + match[0].length;
  const rest = normalized.slice(start);
  const nextHeading = rest.search(/^## \[/m);
  const body = (nextHeading === -1 ? rest : rest.slice(0, nextHeading)).trim();
  return { heading: match[0].replace(/^## /, '').trim(), body };
}

export function buildReleaseNotes(tag, changelogContent) {
  const section = extractChangelogSection(changelogContent, tag);
  const changelogBlock = section
    ? `### Skill Changelog (${section.heading})\n\n${section.body}`
    : `### Skill Changelog\n\nSee [\`CHANGELOG.md\`](https://github.com/SairaDev02/saira-dev-skills/blob/${tag}/CHANGELOG.md) for the full list of changes.`;

  return [
    `## \`saira-dev-skills\` ${tag}`,
    '',
    'An intentionally opinionated, repo-agnostic, skills-only AAIF meta-workflow for frontier coding agents that forges, operates, and continuously hardens a bespoke deterministic development harness inside each target repository.',
    '',
    changelogBlock,
    '',
    `Full history: [\`CHANGELOG.md\`](https://github.com/SairaDev02/saira-dev-skills/blob/${tag}/CHANGELOG.md)`,
    '',
    '### Installation',
    '',
    '#### Using `npx skills` (recommended)',
    '```bash',
    'npx skills add SairaDev02/saira-dev-skills -g',
    '```',
    '*(Use `npx.cmd` on Windows PowerShell if script execution policy restricts `npx.ps1`.)*',
    '',
    '#### Native Pi package install (`pi install`)',
    '```bash',
    'pi install git:github.com/SairaDev02/saira-dev-skills',
    '```',
    '',
    '#### Manual installation (without `npx`)',
    `1. Download \`saira-dev-skills-${tag}-skills.zip\` or \`saira-dev-skills-${tag}-skills.tar.gz\` below (optional: verify against \`SHA256SUMS.txt\`).`,
    '2. Extract the archive and copy the `saira-*` folders inside `skills/` into your runtime\'s skills directory:',
    '   - **Antigravity (global):** `~/.gemini/config/skills/` (`%USERPROFILE%\\.gemini\\config\\skills\\` on Windows)',
    '   - **Pi (global):** `~/.pi/agent/skills/` (or shared `~/.agents/skills/`)',
    '   - **Project-local (Antigravity, Claude Code, Codex, Pi):** `.agents/skills/` inside the target repository (in Pi, project-local skills require project trust approval or `pi --approve`)',
    '   - **Global shared (`.agents` standard):** `~/.agents/skills/`',
    '3. Open a fresh agent session. The 4 model-invocable skills auto-load; run `/saira-setup` and `/saira-doctor` (`/skill:saira-setup` and `/skill:saira-doctor` in Pi) inside your target repository to get started.',
    '',
  ].join('\n');
}

const [tag, outPath] = process.argv.slice(2);
if (!tag || !/^v[0-9]+\.[0-9]+\.[0-9]+([-.][0-9A-Za-z.]+)?$/.test(tag)) {
  console.error(`Invalid or missing semver tag: "${tag ?? ''}" (expected vX.Y.Z)`);
  process.exit(1);
}

const changelogPath = path.join(ROOT, 'CHANGELOG.md');
const changelog = fs.existsSync(changelogPath) ? fs.readFileSync(changelogPath, 'utf8') : '';
const notes = buildReleaseNotes(tag, changelog);

if (outPath) {
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, notes, 'utf8');
} else {
  process.stdout.write(notes);
}
