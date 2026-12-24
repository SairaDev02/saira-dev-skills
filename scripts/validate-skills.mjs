#!/usr/bin/env node
/**
 * Deterministic repository validator for saira-dev-skills (H5).
 * Enforces docs/architecture.md section 8.1 invariants with zero external dependencies.
 *
 * Usage:
 *   node scripts/validate-skills.mjs             # Full 16-skill validation
 *   node scripts/validate-skills.mjs --partial   # Validate present skills only (Phase 1)
 *   node scripts/validate-skills.mjs --self-test # Fault-injection sensitivity tests
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

export const EXPECTED_SKILLS = {
  'saira-setup': { userOnly: true },
  'saira-grill': { userOnly: false },
  'saira-spec': { userOnly: true },
  'saira-tickets': { userOnly: true },
  'saira-verify': { userOnly: false },
  'saira-implement': { userOnly: true },
  'saira-implement-spec': { userOnly: true },
  'saira-review': { userOnly: false },
  'saira-close-spec': { userOnly: true },
  'saira-retro': { userOnly: true },
  'saira-research': { userOnly: false },
  'saira-prototype': { userOnly: true },
  'saira-debug': { userOnly: true },
  'saira-pr': { userOnly: true },
  'saira-handoff': { userOnly: true },
  'saira-doctor': { userOnly: true },
};

const EXPECTED_NAMES = new Set(Object.keys(EXPECTED_SKILLS));
const MIN_SKILL_LINES = 20;
const WARN_SKILL_LINES = 120;
const MAX_SKILL_LINES = 130;

// Allowed non-skill saira-* identifiers (repo name, wildcard placeholder).
const ALLOWED_SAIRA_TOKENS = new Set(['saira-dev-skills', 'saira-skills']);

const HEREDOC_RE = /<<-?\s*['"]?[A-Za-z_][A-Za-z0-9_]*['"]?/;
const CLAUDE_TOOL_PATTERNS = [
  { name: 'Skill tool', re: /\bSkill tool\b/ },
  { name: 'AskUserQuestion', re: /\bAskUserQuestion\b/ },
  { name: '~/.claude/', re: /~\/\.claude\// },
];

function stripCodeFenceLines(lines, skipRegex = false) {
  let inFence = false;
  return lines.map((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      return '';
    }
    if (inFence && skipRegex) return '';
    return line;
  });
}

function parseFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { ok: false, error: 'missing opening YAML frontmatter delimiter (---)' };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { ok: false, error: 'missing closing YAML frontmatter delimiter (---)' };
  }
  const block = normalized.slice(4, endIdx);
  const fields = {};
  for (const rawLine of block.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) {
      return { ok: false, error: `malformed frontmatter line: ${line}` };
    }
    const [, key, rawVal] = match;
    const val = rawVal.trim().replace(/^['"]|['"]$/g, '');
    fields[key] = val;
  }
  return { ok: true, fields, body: normalized.slice(endIdx + 5) };
}

function parseOpenAiYaml(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  const displayName = normalized.match(/^\s+display_name:\s*"([^"]+)"\s*$/m)?.[1] ?? null;
  const shortDescription = normalized.match(/^\s+short_description:\s*"([^"]+)"\s*$/m)?.[1] ?? null;
  const hasDisallowImplicit = /^\s+allow_implicit_invocation:\s*false\s*$/m.test(normalized);
  const hasAllowImplicit = /^\s+allow_implicit_invocation:\s*true\s*$/m.test(normalized);
  const hasInterface = /^interface:\s*$/m.test(normalized);
  return {
    hasInterface,
    displayName,
    shortDescription,
    hasDisallowImplicit,
    hasAllowImplicit,
  };
}

function walkMarkdownFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results;
}

function extractRelativeLinks(content) {
  const links = [];
  const lines = stripCodeFenceLines(content.replace(/\r\n/g, '\n').split('\n'), true);
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  lines.forEach((line, idx) => {
    let m;
    while ((m = re.exec(line)) !== null) {
      const target = m[1].trim().split(/\s+/)[0];
      if (
        !target ||
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('mailto:') ||
        target.startsWith('#') ||
        target.includes('<') ||
        target.includes('>') ||
        target.includes('*')
      ) {
        continue;
      }
      const cleanPath = target.split('#')[0];
      if (cleanPath) {
        links.push({ target: cleanPath, line: idx + 1 });
      }
    }
  });
  return links;
}

function checkHygiene(filePath, relPath, content, errors) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (line.includes('\u2014')) {
      errors.push(`${relPath}:${lineNum}: contains forbidden em dash (U+2014)`);
    }
    if (HEREDOC_RE.test(line)) {
      errors.push(`${relPath}:${lineNum}: contains POSIX heredoc pattern`);
    }
    for (const pat of CLAUDE_TOOL_PATTERNS) {
      if (pat.re.test(line)) {
        errors.push(`${relPath}:${lineNum}: contains Claude-Code-only reference "${pat.name}"`);
      }
    }
  });
}

function checkSairaCrossRefs(relPath, content, errors) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const re = /\b(saira-[a-z][a-z0-9-]*)\b/g;
  lines.forEach((line, idx) => {
    let m;
    while ((m = re.exec(line)) !== null) {
      const token = m[1];
      if (EXPECTED_NAMES.has(token) || ALLOWED_SAIRA_TOKENS.has(token)) continue;
      errors.push(`${relPath}:${idx + 1}: unknown saira-* skill reference "${token}"`);
    }
  });
}

export function validateRepo(rootDir, { partial = false } = {}) {
  const errors = [];
  const warnings = [];
  const skillsDir = path.join(rootDir, 'skills');

  if (!fs.existsSync(skillsDir)) {
    errors.push('skills/ directory does not exist');
    return { errors, warnings, checkedSkills: 0 };
  }

  const entries = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

  const presentSet = new Set(entries);

  for (const name of entries) {
    if (!EXPECTED_NAMES.has(name)) {
      errors.push(`skills/${name}: unexpected skill directory not in 16-skill roster`);
    }
  }

  const missingSkills = [...EXPECTED_NAMES].filter((n) => !presentSet.has(n)).sort();
  if (missingSkills.length > 0) {
    if (partial) {
      warnings.push(`partial mode: ${missingSkills.length} remaining skills not yet authored (${missingSkills.join(', ')})`);
    } else {
      errors.push(`roster incomplete: missing ${missingSkills.length} expected skills (${missingSkills.join(', ')})`);
    }
  }

  let checkedSkills = 0;

  for (const name of entries) {
    if (!EXPECTED_NAMES.has(name)) continue;
    checkedSkills += 1;

    const spec = EXPECTED_SKILLS[name];
    const skillDir = path.join(skillsDir, name);
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    const openaiPath = path.join(skillDir, 'agents', 'openai.yaml');

    if (!fs.existsSync(skillMdPath)) {
      errors.push(`skills/${name}/SKILL.md: file missing`);
    } else {
      const content = fs.readFileSync(skillMdPath, 'utf8');
      const rel = `skills/${name}/SKILL.md`;
      const lineCount = content.replace(/\r\n/g, '\n').split('\n').length;

      if (lineCount < MIN_SKILL_LINES) {
        errors.push(`${rel}: too short (${lineCount} lines; minimum ${MIN_SKILL_LINES})`);
      } else if (lineCount > MAX_SKILL_LINES) {
        errors.push(`${rel}: exceeds hard Bitter Lesson limit (${lineCount} lines; max ${MAX_SKILL_LINES})`);
      } else if (lineCount > WARN_SKILL_LINES) {
        warnings.push(`${rel}: above 120-line target (${lineCount} lines)`);
      }

      const fm = parseFrontmatter(content);
      if (!fm.ok) {
        errors.push(`${rel}: ${fm.error}`);
      } else {
        if (fm.fields.name !== name) {
          errors.push(`${rel}: frontmatter name "${fm.fields.name ?? ''}" does not match directory "${name}"`);
        }
        if (!fm.fields.description || fm.fields.description.length < 10) {
          errors.push(`${rel}: frontmatter description missing or too short`);
        }
        const disabled = fm.fields['disable-model-invocation'] === 'true';
        if (spec.userOnly && !disabled) {
          errors.push(`${rel}: user-only skill must set "disable-model-invocation: true"`);
        }
        if (!spec.userOnly && 'disable-model-invocation' in fm.fields) {
          errors.push(`${rel}: model-invocable skill must omit "disable-model-invocation"`);
        }
      }
    }

    if (!fs.existsSync(openaiPath)) {
      errors.push(`skills/${name}/agents/openai.yaml: file missing`);
    } else {
      const yamlContent = fs.readFileSync(openaiPath, 'utf8');
      const rel = `skills/${name}/agents/openai.yaml`;
      const parsed = parseOpenAiYaml(yamlContent);
      if (!parsed.hasInterface) {
        errors.push(`${rel}: missing top-level "interface:" block`);
      }
      if (!parsed.displayName) {
        errors.push(`${rel}: missing quoted interface.display_name`);
      }
      if (!parsed.shortDescription) {
        errors.push(`${rel}: missing quoted interface.short_description`);
      }
      if (spec.userOnly && !parsed.hasDisallowImplicit) {
        errors.push(`${rel}: user-only skill must set "allow_implicit_invocation: false"`);
      }
      if (!spec.userOnly && (parsed.hasDisallowImplicit || parsed.hasAllowImplicit)) {
        errors.push(`${rel}: model-invocable skill should omit policy.allow_implicit_invocation`);
      }
      if (yamlContent.includes('\u2014')) {
        errors.push(`${rel}: contains forbidden em dash (U+2014)`);
      }
    }

    const mdFiles = walkMarkdownFiles(skillDir);
    for (const mdPath of mdFiles) {
      const content = fs.readFileSync(mdPath, 'utf8');
      const rel = path.relative(rootDir, mdPath).replace(/\\/g, '/');
      checkHygiene(mdPath, rel, content, errors);
      checkSairaCrossRefs(rel, content, errors);

      for (const link of extractRelativeLinks(content)) {
        const resolved = path.resolve(path.dirname(mdPath), link.target);
        if (!fs.existsSync(resolved)) {
          errors.push(`${rel}:${link.line}: broken relative link "${link.target}"`);
        }
      }
    }
  }

  const archPath = path.join(rootDir, 'docs', 'architecture.md');
  if (fs.existsSync(archPath)) {
    const content = fs.readFileSync(archPath, 'utf8');
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    lines.forEach((line, idx) => {
      if (line.includes('\u2014')) {
        errors.push(`docs/architecture.md:${idx + 1}: contains forbidden em dash (U+2014)`);
      }
    });
  }

  return { errors, warnings, checkedSkills };
}

function createValidFixtureSkill(rootDir, name, userOnly, extraBody = '') {
  const dir = path.join(rootDir, 'skills', name);
  fs.mkdirSync(path.join(dir, 'agents'), { recursive: true });
  const fmLines = [
    '---',
    `name: ${name}`,
    `description: Valid test description for ${name}.`,
    ...(userOnly ? ['disable-model-invocation: true'] : []),
    '---',
  ];
  const bodyLines = Array.from({ length: 22 }, (_, i) => `Line ${i + 1}: clear positive rule for ${name}.`);
  fs.writeFileSync(path.join(dir, 'SKILL.md'), [...fmLines, '', ...bodyLines, extraBody].join('\n') + '\n', 'utf8');

  const yamlLines = [
    'interface:',
    `  display_name: "${name}"`,
    `  short_description: "Short description for ${name}"`,
    ...(userOnly ? ['policy:', '  allow_implicit_invocation: false'] : []),
  ];
  fs.writeFileSync(path.join(dir, 'agents', 'openai.yaml'), yamlLines.join('\n') + '\n', 'utf8');
}

function runSelfTest() {
  const cases = [];

  function runCase(label, mutateFn, expectErrorSubstr) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'saira-validate-test-'));
    try {
      for (const [name, spec] of Object.entries(EXPECTED_SKILLS)) {
        createValidFixtureSkill(tmp, name, spec.userOnly);
      }
      mutateFn(tmp);
      const res = validateRepo(tmp);
      if (expectErrorSubstr === null) {
        if (res.errors.length !== 0) {
          throw new Error(`expected 0 errors, got: ${res.errors.join(' | ')}`);
        }
      } else {
        const hit = res.errors.some((e) => e.includes(expectErrorSubstr));
        if (!hit) {
          throw new Error(`expected error matching "${expectErrorSubstr}", got: ${res.errors.join(' | ') || '(none)'}`);
        }
      }
      cases.push({ label, pass: true });
    } catch (err) {
      cases.push({ label, pass: false, detail: err.message });
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }

  runCase('valid 16-skill fixture passes cleanly', () => {}, null);
  runCase(
    'catches missing skill from roster',
    (tmp) => fs.rmSync(path.join(tmp, 'skills', 'saira-retro'), { recursive: true, force: true }),
    'roster incomplete'
  );
  runCase(
    'catches unexpected extra skill directory',
    (tmp) => fs.mkdirSync(path.join(tmp, 'skills', 'saira-extra'), { recursive: true }),
    'unexpected skill directory'
  );
  runCase(
    'catches missing disable-model-invocation on user-only skill',
    (tmp) => createValidFixtureSkill(tmp, 'saira-setup', false),
    'must set "disable-model-invocation: true"'
  );
  runCase(
    'catches openai.yaml invocation mismatch',
    (tmp) => {
      fs.writeFileSync(
        path.join(tmp, 'skills', 'saira-setup', 'agents', 'openai.yaml'),
        'interface:\n  display_name: "Setup"\n  short_description: "Setup repo"\n',
        'utf8'
      );
    },
    'allow_implicit_invocation: false'
  );
  runCase(
    'catches broken relative link',
    (tmp) => createValidFixtureSkill(tmp, 'saira-verify', false, 'See [missing](references/missing.md).'),
    'broken relative link'
  );
  runCase(
    'catches unknown saira-* cross-reference typo',
    (tmp) => createValidFixtureSkill(tmp, 'saira-verify', false, 'Use saira-tdd here.'),
    'unknown saira-* skill reference "saira-tdd"'
  );
  runCase(
    'catches POSIX heredoc',
    (tmp) => createValidFixtureSkill(tmp, 'saira-setup', true, "gh issue create --body <<'EOF'\nhi\nEOF"),
    'POSIX heredoc'
  );
  runCase(
    'catches Claude-Code-only tool name',
    (tmp) => createValidFixtureSkill(tmp, 'saira-grill', false, 'Call AskUserQuestion now.'),
    'Claude-Code-only reference "AskUserQuestion"'
  );
  runCase(
    'catches forbidden em dash',
    (tmp) => createValidFixtureSkill(tmp, 'saira-verify', false, 'Bad punctuation \u2014 here.'),
    'forbidden em dash'
  );
  runCase(
    'catches Bitter Lesson line budget overflow (>130 lines)',
    (tmp) => {
      const bloat = Array.from({ length: 120 }, (_, i) => `Extra rule ${i}.`).join('\n');
      createValidFixtureSkill(tmp, 'saira-verify', false, bloat);
    },
    'exceeds hard Bitter Lesson limit'
  );

  const failed = cases.filter((c) => !c.pass);
  for (const c of cases) {
    const icon = c.pass ? 'PASS' : 'FAIL';
    console.log(`[${icon}] ${c.label}${c.detail ? ` -> ${c.detail}` : ''}`);
  }
  console.log(`\nSelf-test summary: ${cases.length - failed.length}/${cases.length} passed.`);
  process.exit(failed.length === 0 ? 0 : 1);
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) {
  runSelfTest();
} else {
  const partial = args.includes('--partial');
  const { errors, warnings, checkedSkills } = validateRepo(DEFAULT_ROOT, { partial });
  for (const w of warnings) console.warn(`WARN: ${w}`);
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.log(`\nChecked ${checkedSkills} skill(s): ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(errors.length === 0 ? 0 : 1);
}
