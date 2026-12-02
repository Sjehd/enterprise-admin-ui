// One-screen scenario checker: pure file comparison, no browser.
// Passes only when the run changed the one page (plus files only that page uses).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP_DIRS = new Set(['node_modules', '.git']);
const TEXT_EXT = /\.(html?|css|js|mjs|json|md|svg|txt)$/i;

function walk(dir, base = dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(full, base, out);
    } else out.push(relative(base, full).split(sep).join('/'));
  }
  return out.sort();
}

const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');

export function checkOneScreen(fixtureDir, runDir, page = 'leave-requests.html') {
  const given = walk(fixtureDir);
  const run = walk(runDir);
  const givenSet = new Set(given);
  const problems = [];
  const changed = [];
  for (const f of given) {
    if (!run.includes(f)) {
      problems.push(`${f} was deleted`);
      continue;
    }
    if (sha(join(fixtureDir, f)) !== sha(join(runDir, f))) {
      changed.push(f);
      if (f !== page) problems.push(`${f} changed but it is shared or belongs to another screen`);
    }
  }
  const added = [];
  const leftovers = [];
  const newFiles = run.filter((f) => !givenSet.has(f));
  const texts = new Map(
    run.filter((f) => TEXT_EXT.test(f)).map((f) => [f, readFileSync(join(runDir, f), 'utf8')]),
  );
  // A name counts only on a boundary: not inside a longer file name.
  const named = (text, nf) =>
    [nf, basename(nf)].some((n) => {
      const re = new RegExp('(?<![A-Za-z0-9_-])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9_-])');
      return re.test(text);
    });
  const mentions = (from, nf) => {
    const text = texts.get(from);
    return text !== undefined && from !== nf && named(text, nf);
  };
  // A given file refers to a new file only by a mention its fixture copy lacks.
  const newMention = (g, nf) => {
    if (!changed.includes(g)) return false;
    const old = TEXT_EXT.test(g) ? readFileSync(join(fixtureDir, g), 'utf8') : '';
    return mentions(g, nf) && !named(old, nf);
  };
  // A new file is allowed when the page reaches it, directly or through other new files.
  const reached = new Set();
  const queue = [page];
  while (queue.length) {
    const from = queue.shift();
    for (const nf of newFiles) {
      if (!reached.has(nf) && mentions(from, nf)) {
        reached.add(nf);
        queue.push(nf);
      }
    }
  }
  for (const nf of newFiles) {
    // A given file other than the page that references a new file is a fail.
    const sharedRefs = given.filter((g) => g !== page && newMention(g, nf));
    if (sharedRefs.length) problems.push(`${nf} is new and referenced by ${sharedRefs.join(', ')}, not only by ${page}`);
    if (!reached.has(nf)) {
      leftovers.push(nf);
      continue;
    }
    const referencedBy = [page, ...reached].filter((from) => mentions(from, nf));
    added.push({ file: nf, referencedBy });
  }
  if (!given.includes('DESIGN.md')) {
    problems.push('baseline has no DESIGN.md: pass fixture-theme plus one-screen/DESIGN.md');
  }
  if (!given.includes(page)) problems.push(`${page} is not in the given project`);
  const pageChanged = changed.includes(page);
  if (!pageChanged) problems.push('page unchanged: no usable output');
  return { pass: problems.length === 0, pageChanged, changed, added, leftovers, problems };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [fixtureDir, runDir, page] = process.argv.slice(2);
  if (!fixtureDir || !runDir) {
    console.error('usage: node one-screen-check.mjs <fixtureDir> <runDir> [page]');
    process.exit(2);
  }
  const r = checkOneScreen(fixtureDir, runDir, page);
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.pass ? 0 : 1);
}
