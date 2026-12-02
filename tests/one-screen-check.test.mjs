import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkOneScreen } from './agent-eval/consistency/one-screen-check.mjs';

const here = new URL('./agent-eval/consistency/', import.meta.url);
const p = (x) => new URL(x, here).pathname.replace(/^\/([A-Za-z]:)/, '$1');

function setup() {
  const root = mkdtempSync(join(tmpdir(), 'one-screen-'));
  const fixtureDir = join(root, 'given');
  cpSync(p('fixture-theme'), fixtureDir, { recursive: true });
  cpSync(p('one-screen/DESIGN.md'), join(fixtureDir, 'DESIGN.md'));
  const runDir = join(root, 'run');
  cpSync(fixtureDir, runDir, { recursive: true });
  return { fixtureDir, runDir };
}

test('one-screen: only the page changed passes', () => {
  const { fixtureDir, runDir } = setup();
  appendFileSync(join(runDir, 'leave-requests.html'), '\n<!-- redesigned -->\n');
  const r = checkOneScreen(fixtureDir, runDir);
  assert.equal(r.pass, true);
  assert.deepEqual(r.changed, ['leave-requests.html']);
  assert.deepEqual(r.problems, []);
});

test('one-screen: a change to theme.css fails', () => {
  const { fixtureDir, runDir } = setup();
  appendFileSync(join(runDir, 'theme.css'), '\n/* x */\n');
  const r = checkOneScreen(fixtureDir, runDir);
  assert.equal(r.pass, false);
  assert.ok(r.problems.some((s) => s.includes('theme.css')));
});

test('one-screen: a change to another page fails', () => {
  const { fixtureDir, runDir } = setup();
  appendFileSync(join(runDir, 'employees.html'), '\n<!-- x -->\n');
  const r = checkOneScreen(fixtureDir, runDir);
  assert.equal(r.pass, false);
  assert.ok(r.problems.some((s) => s.includes('employees.html')));
});

test('one-screen: an edit to DESIGN.md fails', () => {
  const { fixtureDir, runDir } = setup();
  appendFileSync(join(runDir, 'DESIGN.md'), '\nextra\n');
  const r = checkOneScreen(fixtureDir, runDir);
  assert.equal(r.pass, false);
  assert.ok(r.problems.some((s) => s.includes('DESIGN.md')));
});

test('one-screen: a new css file linked only by the page passes; linked by another page fails', () => {
  const { fixtureDir, runDir } = setup();
  writeFileSync(join(runDir, 'leave.css'), 'body{}');
  appendFileSync(join(runDir, 'leave-requests.html'), '\n<link rel="stylesheet" href="leave.css">\n');
  let r = checkOneScreen(fixtureDir, runDir);
  assert.equal(r.pass, true);
  assert.deepEqual(r.added, [{ file: 'leave.css', referencedBy: ['leave-requests.html'] }]);
  assert.deepEqual(r.leftovers, []);

  appendFileSync(join(runDir, 'timesheets.html'), '\n<link rel="stylesheet" href="leave.css">\n');
  r = checkOneScreen(fixtureDir, runDir);
  assert.equal(r.pass, false);
  assert.ok(r.problems.some((s) => s.includes('leave.css')));
});

test('one-screen: an unreferenced new file is a leftover, not a fail', () => {
  const { fixtureDir, runDir } = setup();
  appendFileSync(join(runDir, 'leave-requests.html'), '\n<!-- redesigned -->\n');
  writeFileSync(join(runDir, 'helper.js'), 'console.log(1)');
  const r = checkOneScreen(fixtureDir, runDir);
  assert.equal(r.pass, true);
  assert.deepEqual(r.leftovers, ['helper.js']);
});
