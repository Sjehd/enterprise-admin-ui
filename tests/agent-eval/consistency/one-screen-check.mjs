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
  const texts = run
    .filter((f) => TEXT_EXT.test(f))
    .map((f) => ({ f, text: readFileSync(join(runDir, f), 'utf8') }));
  for (const nf of newFiles) {
    const name = basename(nf);
    const referencedBy = texts
      .filter(({ f, text }) => f !== nf && (text.includes(nf) || text.includes(name)))
      .map(({ f }) => f);
    if (referencedBy.length === 0) {
      leftovers.push(nf);
      continue;
    }
    added.push({ file: nf, referencedBy });
    const others = referencedBy.filter((f) => f !== page);
    if (others.length) problems.push(`${nf} is new and referenced by ${others.join(', ')}, not only by ${page}`);
  }
  if (!given.includes(page)) problems.push(`${page} is not in the given project`);
  return { pass: problems.length === 0, changed, added, leftovers, problems };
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
