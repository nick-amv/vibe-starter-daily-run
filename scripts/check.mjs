#!/usr/bin/env node
/**
 * The gate.
 *
 * This is not a linter and not a test runner. It checks the things a project
 * falls apart without: that you wrote down what you are building, and that you
 * left the project a memory of itself.
 *
 * While the gate is red, nothing deploys and the leaderboard stays off.
 * There is no AI in here — only "does this file exist" and "does this section
 * have text in it". Read the source, that is not cheating.
 *
 *   node scripts/check.mjs             all levels
 *   node scripts/check.mjs --level 1   just the first one
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? null : process.argv[i + 1];
};
const onlyLevel = arg('--level') ? Number(arg('--level')) : null;

const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : null);

/**
 * Drop html comments.
 * The template keeps its instructions inside comments, and those instructions
 * contain the very words we search for ("data", "rules", "interface"). Without this
 * the gate would go green on an untouched file.
 */
const stripComments = (md) => (md == null ? null : md.replace(/<!--[\s\S]*?-->/g, ''));

/** Leftovers from the template. If these survive, the file was not touched. */
const PLACEHOLDER = /(<!--\s*FILL|\.\.\.|TODO:\s*fill|REPLACE THIS)/i;

/** Body of a `## Heading` section, up to the next `## `. */
function section(md, heading) {
  if (!md) return null;
  const re = new RegExp(`^##\\s*${heading}\\s*$`, 'im');
  const m = md.match(re);
  if (!m) return null;
  const rest = md.slice(m.index + m[0].length);
  const end = rest.search(/^##\s/m);
  return (end === -1 ? rest : rest.slice(0, end)).trim();
}

function bullets(text) {
  if (!text) return [];
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^[-*]\s+\S/.test(l))
    .map((l) => l.replace(/^[-*]\s+/, ''))
    .filter((l) => !PLACEHOLDER.test(l));
}

const checks = [];
const check = (level, title, fn, why) => checks.push({ level, title, fn, why });

// ─── Level 1 · Aim. Nothing deploys without it. ──────────────────────────────
check(
  1,
  'README.md exists',
  () => (read('README.md') ? true : 'no such file'),
  'A project with no README is a project only you know about, and only for a month.'
);

check(
  1,
  'README states the idea in one sentence',
  () => {
    const s = section(stripComments(read('README.md')), 'What this is');
    if (!s) return 'no "## What this is" section';
    const line = s.split('\n').find((l) => l.trim() && !PLACEHOLDER.test(l));
    if (!line) return 'section is empty, or the template text is still there';
    if (line.trim().length < 25) return `too short (${line.trim().length} chars, need 25+)`;
    return true;
  },
  'If it does not fit in one sentence, you have not figured out what you are building yet.'
);

check(
  1,
  'README has a Definition of Done: 3-5 checkable items',
  () => {
    const s = section(stripComments(read('README.md')), 'Done when');
    if (!s) return 'no "## Done when" section';
    const items = bullets(s);
    if (items.length < 3) return `${items.length} items, need 3-5`;
    if (items.length > 5) return `${items.length} items — that is not a v1 anymore. Move the rest to "Not in v1"`;
    const vague = items.filter((i) => /\b(nice|pretty|good|cool|fun|polished|smooth)\b/i.test(i));
    if (vague.length) return `not checkable: "${vague[0]}". How would you verify that?`;
    return true;
  },
  'The DoD is written BEFORE the code. Otherwise a project never ends, it just gets boring.'
);

check(
  1,
  'README has a "Not in v1" section',
  () => {
    const s = section(stripComments(read('README.md')), 'Not in v1');
    if (!s) return 'no "## Not in v1" section';
    if (bullets(s).length < 1) return 'section is empty — and there is always something to cut';
    return true;
  },
  'The grown-up skill is cutting, not adding. The list of what you cut matters more than the list of what you built.'
);

check(
  1,
  'The repo has some history (5+ commits)',
  () => {
    // CI may clone shallow; then this is skipped and the workflow reports it
    const n = Number(process.env.SCHOOL_COMMIT_COUNT || 0);
    if (!n) return 'skip';
    return n >= 5 ? true : `${n} commits, need 5+`;
  },
  'A commit is a save point. People who do not commit are afraid to ask the AI for anything bold.'
);

// ─── Level 2 · Project memory. No leaderboard without it. ────────────────────
const MEMORY_FILES = [
  ['ARCHITECTURE.md', 'the map: what lives where and what each part is responsible for'],
  ['RULES.md', 'rules of this project for the AI: what not to do'],
  ['DECISIONS.md', 'what you decided and WHY'],
  ['TODO.md', 'what you are doing right now'],
];

for (const [file, what] of MEMORY_FILES) {
  check(
    2,
    `${file} is filled in`,
    () => {
      const raw = read(file);
      if (!raw) return 'no such file';
      const body = stripComments(raw).replace(/^#.*$/gm, '').trim();
      if (body.length < 80) return `nearly empty (${body.length} chars, need 80+)`;
      if (PLACEHOLDER.test(body)) return 'template text is still inside — replace it with yours';
      return true;
    },
    what
  );
}

check(
  2,
  'ARCHITECTURE.md describes all three layers',
  () => {
    const md = stripComments(read('ARCHITECTURE.md'));
    if (!md) return 'no such file';
    // the headings always exist in the template — check for text under them
    const empty = ['Data', 'Rules', 'Interface'].filter((h) => {
      const body = section(md, h);
      return !body || body.replace(/[-*\s.]/g, '').length < 20;
    });
    return empty.length ? `layers with no description: ${empty.join(', ')}` : true;
  },
  'Data -> rules -> interface. A file that does not fit in your head does not fit in the context window either.'
);

// ─── Level 3 · Tests. No updates ship without them. ──────────────────────────
check(
  3,
  'At least 2 tests of your own',
  () => {
    const n = Number(process.env.SCHOOL_TEST_COUNT || 0);
    if (!n) return 'skip';
    return n >= 2 ? true : `${n} tests, need 2+ (5 by graduation)`;
  },
  'Tests are a leash for the AI: the next "add a feature" will not silently break what already worked.'
);

// ─── run ─────────────────────────────────────────────────────────────────────
const RESET = '\x1b[0m', RED = '\x1b[31m', GREEN = '\x1b[32m', DIM = '\x1b[2m', YEL = '\x1b[33m';
const LEVEL_NAME = {
  1: 'Aim — required to deploy',
  2: 'Project memory — required for the leaderboard',
  3: 'Tests — required to ship updates',
};

let failed = 0, skipped = 0, lastLevel = null;

for (const c of checks) {
  if (onlyLevel && c.level !== onlyLevel) continue;
  if (c.level !== lastLevel) {
    console.log(`\n${DIM}level ${c.level} · ${LEVEL_NAME[c.level]}${RESET}`);
    lastLevel = c.level;
  }
  let res;
  try {
    res = c.fn();
  } catch (e) {
    res = `the check itself crashed: ${e.message}`;
  }
  if (res === 'skip') {
    skipped++;
    console.log(`  ${DIM}--  ${c.title} ${YEL}(skipped in this environment)${RESET}`);
  } else if (res === true) {
    console.log(`  ${GREEN}OK${RESET} ${c.title}`);
  } else {
    failed++;
    console.log(`  ${RED}NO${RESET} ${c.title}`);
    console.log(`      ${RED}-> ${res}${RESET}`);
    console.log(`      ${DIM}${c.why}${RESET}`);
  }
}

console.log();
if (failed === 0) {
  console.log(`${GREEN}Gate is green.${RESET} Ship it.${skipped ? ` ${DIM}(${skipped} checks skipped)${RESET}` : ''}`);
  process.exit(0);
}
console.log(`${RED}Gate is red: ${failed} ${failed === 1 ? 'check' : 'checks'} did not pass.${RESET}`);
console.log(`${DIM}This is not nitpicking. Every item is something everyone trips over, us included.${RESET}`);
process.exit(1);
