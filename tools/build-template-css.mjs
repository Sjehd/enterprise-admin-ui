#!/usr/bin/env node
// Builds skills/enterprise-admin-ui/assets/templates/templates.css: Tailwind CSS v3 with only the classes the page
// templates use, so a template opened without Internet access (an intranet that blocks cdn.tailwindcss.com) keeps its
// styles. --check exits 1 when the file differs from a fresh build; tests/templates.test.mjs runs the same check.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './build-adapters.mjs';

export const TEMPLATES = join(ROOT, 'skills/enterprise-admin-ui/assets/templates');
export const CSS_FILE = join(TEMPLATES, 'templates.css');
const HEADER =
  `/*! Tailwind CSS v${createRequire(import.meta.url)('tailwindcss/package.json').version} | MIT License | https://tailwindcss.com */\n` +
  '/* Styles for the page templates in this folder, built by tools/build-template-css.mjs from the classes they use. */\n';

export const templateFiles = () => readdirSync(TEMPLATES).filter((f) => f.endsWith('.html')).sort().map((f) => join(TEMPLATES, f));

export function buildCss() {
  const cli = createRequire(import.meta.url).resolve('tailwindcss/lib/cli.js');
  const dir = mkdtempSync(join(tmpdir(), 'eaui-tailwind-'));
  try {
    const input = join(dir, 'input.css');
    const output = join(dir, 'output.css');
    writeFileSync(input, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
    // Globs take forward slashes on every platform.
    const content = templateFiles().map((f) => f.replace(/\\/g, '/')).join(',');
    const run = spawnSync(process.execPath, [cli, '-i', input, '-o', output, '--minify', '--content', content], { encoding: 'utf8' });
    if (run.status !== 0) throw new Error(`tailwindcss failed: ${run.stderr || run.error}`);
    return HEADER + readFileSync(output, 'utf8').trim() + '\n';
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const sameText = (a, b) => a.replace(/\r\n/g, '\n') === b.replace(/\r\n/g, '\n');

export function isCurrent() {
  let current = '';
  try {
    current = readFileSync(CSS_FILE, 'utf8');
  } catch {
    return false;
  }
  return sameText(current, buildCss());
}

function isMain() {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isMain()) {
  if (process.argv.includes('--check')) {
    if (!isCurrent()) {
      process.stderr.write('templates.css is out of date. Run: npm run build:templates\n');
      process.exit(1);
    }
    process.stdout.write('templates.css is up to date.\n');
  } else {
    writeFileSync(CSS_FILE, buildCss());
    process.stdout.write(`Wrote ${CSS_FILE}\n`);
  }
}
