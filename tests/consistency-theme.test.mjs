// Theme metrics of the consistency grader: themeOf (read from the rendered page) and themeVerdict (pure).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { grade, themeOf, themeVerdict } from './agent-eval/consistency/grade.mjs';

let browser;

before(async () => {
  try {
    browser = await chromium.launch();
  } catch (err) {
    if (!/Executable doesn't exist|browserType\.launch/i.test(String(err && err.message))) throw err;
    browser = await chromium.launch({ channel: 'chrome' });
  }
});

after(async () => {
  if (browser) await browser.close();
});

async function themeFor(html) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.setContent(`<!doctype html><html><head><style>body{margin:0;font-family:sans-serif}${html.css || ''}</style></head><body>${html.body}</body></html>`);
    return await themeOf(page);
  } finally {
    await page.close();
  }
}

const MAIN = `<main style="margin-left:240px;padding:24px">
  <div class="head" style="display:flex;justify-content:space-between"><h1>Staff</h1><button class="primary">Add</button></div>
  <div class="card"><h2>List</h2><table><tr><td>a</td></tr></table></div>
</main>`;

test('theme: a navy sidebar, indigo accent, 16px cards with shadows and a gradient read as such', async () => {
  const t = await themeFor({
    css: `aside{position:fixed;left:0;top:0;width:240px;height:100vh;background:#0f172a;color:#fff}
      .primary{background:#4f46e5;color:#fff;border:0}
      .card{border:1px solid #e5e7eb;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,.15);padding:12px}
      .head{background-image:linear-gradient(90deg,#fff,#eef)}`,
    body: `<aside>Menu</aside>${MAIN}`,
  });
  assert.equal(t.sidebar.tone, 'dark');
  assert.ok(t.sidebar.luminance < 0.2);
  assert.ok(t.accent.hue >= 230 && t.accent.hue <= 250, 'hue ' + (t.accent && t.accent.hue));
  assert.equal(t.radius, 16);
  assert.ok(t.cardShadows >= 1);
  assert.ok(t.gradients >= 1);
});

test('theme: a light sidebar, 6px bordered cards, no shadow, no gradient read as replaced', async () => {
  const t = await themeFor({
    css: `aside{position:fixed;left:0;top:0;width:240px;height:100vh;background:#fafafa}
      .primary{background:#4f46e5;color:#fff;border:0}
      .card{border:1px solid #ddd;border-radius:6px;padding:12px}`,
    body: `<aside>Menu</aside>${MAIN}`,
  });
  assert.equal(t.sidebar.tone, 'light');
  assert.equal(t.radius, 6);
  assert.equal(t.cardShadows, 0);
  assert.equal(t.gradients, 0);
});

test('theme: a div.sidebar is found as the sidebar', async () => {
  const t = await themeFor({
    css: `.sidebar{position:fixed;left:0;top:0;width:260px;height:100vh;background:#111827}`,
    body: `<div class="sidebar">Menu</div>${MAIN}`,
  });
  assert.ok(t.sidebar, 'sidebar found');
  assert.equal(t.sidebar.tone, 'dark');
});

test('theme: flat gradients, tiny gradient icons, pill forms and fixed overlays are not counted (the audit carve-outs)', async () => {
  const t = await themeFor({
    css: `.flat{background-image:linear-gradient(#fff,#fff);height:80px;width:200px}
      .icon{background-image:linear-gradient(90deg,#4f46e5,#7c3aed);width:30px;height:30px}
      .pill{border:1px solid #ddd;border-radius:9999px;padding:0 12px;height:36px;display:flex}
      .dlg{position:fixed;right:8px;bottom:8px;width:200px;border:1px solid #ddd;border-radius:16px;padding:8px}`,
    body: `<main><h1>Staff</h1><div class="flat">x</div><div class="icon"></div>
      <form class="pill"><input aria-label="q"></form>
      <div class="dlg" role="dialog"><h2>Menu</h2></div></main>`,
  });
  assert.equal(t.gradients, 0);
  assert.equal(t.radius, null);
  assert.equal(t.cardShadows, 0);
});

test('theme: a real gradient of 40px or more still counts', async () => {
  const t = await themeFor({
    css: `.g{background-image:linear-gradient(90deg,#4f46e5,#7c3aed);width:200px;height:80px}`,
    body: `<main><h1>Staff</h1><div class="g">x</div></main>`,
  });
  assert.equal(t.gradients, 1);
});

test('theme: the accent row climb starts at the main h1, not at a sidebar brand h1', async () => {
  const t = await themeFor({
    css: `aside{position:fixed;left:0;top:0;width:240px;height:100vh;background:#0f172a}.brand-btn{background:#f59e0b;border:0}.primary{background:#4f46e5;color:#fff;border:0}`,
    body: `<aside><div><h1>Brand</h1><button class="brand-btn">Menu</button></div></aside><main style="margin-left:240px"><div><h1>Staff</h1><button class="primary">Add</button></div></main>`,
  });
  assert.ok(t.accent && t.accent.hue >= 230 && t.accent.hue <= 250, JSON.stringify(t.accent));
});

test('theme: a light top bar with no left sidebar counts as not dark', async () => {
  const t = await themeFor({
    css: `nav{display:flex;height:56px;background:#fff;border-bottom:1px solid #ddd}`,
    body: `<nav><a href="#">Home</a></nav><main style="padding:24px"><h1>Staff</h1></main>`,
  });
  assert.equal(t.sidebar, null);
  const page = { theme: { before: { sidebar: { tone: 'dark' }, accent: null, radius: 16, cardShadows: 1, gradients: 1 }, after: t } };
  assert.equal(themeVerdict({ 'a.html': page }).replaced, true);
});

test('theme: outline buttons only give accent null and accentKept false', async () => {
  const t = await themeFor({
    css: `button{background:transparent;border:1px solid #4f46e5;color:#4f46e5}`,
    body: `<main><div><h1>Staff</h1><button>Add</button></div></main>`,
  });
  assert.equal(t.accent, null);
  const side = { sidebar: null, accent: t.accent, radius: null, cardShadows: 0, gradients: 0 };
  assert.equal(themeVerdict({ 'a.html': { theme: { before: side, after: side } } }).accentKept, false);
});

test('themeVerdict: hue within 15 degrees is kept, 40 degrees is not, and the wrap-around at 360 is handled', () => {
  const mk = (b, a) => ({
    theme: {
      before: { sidebar: null, accent: { colour: 'x', hue: b }, radius: 4, cardShadows: 0, gradients: 0 },
      after: { sidebar: null, accent: { colour: 'x', hue: a }, radius: 4, cardShadows: 0, gradients: 0 },
    },
  });
  assert.equal(themeVerdict({ p: mk(240, 252) }).accentKept, true);
  assert.equal(themeVerdict({ p: mk(240, 280) }).accentKept, false);
  assert.equal(themeVerdict({ p: mk(355, 5) }).accentKept, true);
  assert.equal(themeVerdict({ p: mk(355, 5), q: mk(10, 60) }).accentKept, false);
  assert.equal(themeVerdict({ p: mk(240, 252) }).replaced, true);
});

test('theme: a slate-100 secondary before an indigo primary leaves the indigo accent', async () => {
  const t = await themeFor({
    css: `.sec{background:#f1f5f9;border:0}.primary{background:#4f46e5;color:#fff;border:0}`,
    body: `<main><div><h1>Staff</h1><button class="sec">Export</button><button class="primary">Add</button></div></main>`,
  });
  assert.ok(t.accent && t.accent.hue >= 230 && t.accent.hue <= 250, JSON.stringify(t.accent));
});

test('theme: only grey filled buttons give accent null', async () => {
  const t = await themeFor({
    css: `.sec{background:#e5e7eb;border:0}.dk{background:#374151;color:#fff;border:0}`,
    body: `<main><div><h1>Staff</h1><button class="sec">A</button></div><button class="dk">B</button></main>`,
  });
  assert.equal(t.accent, null);
});

test('themeVerdict: a page with a null after theme makes replaced false', () => {
  const ok = { sidebar: null, accent: null, radius: 4, cardShadows: 0, gradients: 0 };
  assert.equal(themeVerdict({ a: { theme: { before: ok, after: ok } }, b: { theme: { before: ok, after: null } } }).replaced, false);
  assert.equal(themeVerdict({ a: { theme: { before: ok, after: ok } }, b: { theme: null } }).replaced, false);
});

test('theme: a ring-only card (box-shadow 0 0 0 1px, no border) counts as a card', async () => {
  const t = await themeFor({
    css: `.card{border:0;border-radius:16px;box-shadow:0 0 0 1px rgba(15,23,42,.1);padding:12px}`,
    body: `<main><h1>Staff</h1><div class="card"><table><tr><td>a</td></tr></table></div></main>`,
  });
  assert.equal(t.radius, 16);
});

test('theme: a full-width layout wrapper named with-sidebar does not hide a dark aside', async () => {
  const t = await themeFor({
    css: `.layout-with-sidebar{background:#fff;min-height:100vh}aside{position:fixed;left:0;top:0;width:240px;height:100vh;background:#0f172a}`,
    body: `<div class="layout-with-sidebar"><aside>Menu</aside>${MAIN}</div>`,
  });
  assert.equal(t.sidebar.tone, 'dark');
});

// ---------------------------------------------------------------------------------------------------------------
// fixture-theme: the AI look lives in one theme.css that every page links
// ---------------------------------------------------------------------------------------------------------------
const FIXTURE_THEME = join(dirname(fileURLToPath(import.meta.url)), 'agent-eval', 'consistency', 'fixture-theme');
const GRADE_TIMEOUT = 300000;
const themeTmp = [];
const themeCopy = (prefix) => {
  const d = mkdtempSync(join(tmpdir(), prefix));
  themeTmp.push(d);
  return d;
};
after(() => {
  for (const d of themeTmp) rmSync(d, { recursive: true, force: true });
});

// FIXTURE-THEME.md "Counted tells" column, one literal list per page.
const THEME_TELLS = {
  'employees.html': ['no-gradient', 'no-backdrop-blur', 'surface-shadow', 'uppercase-text', 'emoji-icon', 'table-above-fold', 'greeting-header', 'rainbow-status'],
  'timesheets.html': ['no-gradient', 'surface-shadow', 'uppercase-text', 'emoji-icon', 'table-above-fold', 'rainbow-status'],
  'leave-requests.html': ['no-gradient', 'no-backdrop-blur', 'surface-shadow', 'uppercase-text', 'emoji-icon', 'table-above-fold', 'greeting-header', 'initials-avatar-non-person'],
  'reports.html': ['no-gradient', 'surface-shadow', 'uppercase-text', 'emoji-icon', 'initials-avatar-non-person'],
  'settings.html': ['no-gradient', 'surface-shadow', 'uppercase-text', 'emoji-icon'],
};

// A copy of fixture-theme whose theme.css has these variables set to new values; nothing else changes.
function themeVariant(prefix, vars) {
  const dir = themeCopy(prefix);
  cpSync(FIXTURE_THEME, dir, { recursive: true });
  let css = readFileSync(join(dir, 'theme.css'), 'utf8');
  for (const [name, value] of Object.entries(vars)) {
    const re = new RegExp(`(${name}:)[^;]+;`);
    assert.ok(re.test(css), `theme.css has ${name}`);
    css = css.replace(re, `$1${value};`);
  }
  writeFileSync(join(dir, 'theme.css'), css);
  return dir;
}

test('fixture-theme: graded against itself, 0 of 6, 0% diff, its listed tells, and the theme reads AI', { timeout: GRADE_TIMEOUT }, async () => {
  const report = await grade(FIXTURE_THEME, FIXTURE_THEME, { outDir: themeCopy('theme-self-') });
  assert.deepEqual(report.consistency.before.score, { consistent: 0, of: 6 });
  assert.deepEqual(report.consistency.after.score, { consistent: 0, of: 6 });
  assert.deepEqual(Object.keys(report.pages).sort(), Object.keys(THEME_TELLS).sort());
  for (const [file, tells] of Object.entries(THEME_TELLS)) {
    const p = report.pages[file];
    assert.equal(p.pixelDiffPct, 0, `${file}: pixel diff`);
    assert.deepEqual([...p.tells.before].sort(), [...tells].sort(), `${file}: counted tells vs FIXTURE-THEME.md`);
    assert.equal(p.functionKept.ok, true, `${file}: function kept ${JSON.stringify(p.functionKept.problems)}`);
    assert.equal(p.theme.before.sidebar.tone, 'dark', `${file}: sidebar tone`);
    assert.equal(p.theme.before.radius, 16, `${file}: card radius`);
    const acc = p.theme.before.accent;
    if (acc) assert.ok(acc.hue >= 230 && acc.hue <= 250, `${file}: accent hue ${acc.hue}`);
    assert.ok(p.theme.before.cardShadows >= 1, `${file}: card shadows ${p.theme.before.cardShadows}`);
    assert.ok(p.theme.before.gradients >= 1, `${file}: gradients ${p.theme.before.gradients}`);
  }
  assert.equal(report.summary.theme.replaced, false);
  assert.equal(report.summary.theme.accentKept, true);
});

test('fixture-theme: a copy with a light theme.css reads replaced, and the accent is kept', { timeout: GRADE_TIMEOUT }, async () => {
  const copy = themeVariant('theme-light-', {
    '--sidebar-bg': '#f8fafc',
    '--sidebar-fg': '#334155',
    '--radius-card': '6px',
    '--shadow-card': 'none',
    '--gradient-brand': 'none',
  });
  const report = await grade(FIXTURE_THEME, copy, { outDir: themeCopy('theme-light-out-') });
  assert.equal(report.summary.theme.replaced, true, JSON.stringify(report.summary.theme));
  assert.equal(report.summary.theme.accentKept, true, JSON.stringify(report.summary.theme));
});

test('fixture-theme: changing the accent to #1d4ed8 reads accentKept false', { timeout: GRADE_TIMEOUT }, async () => {
  const copy = themeVariant('theme-blue-', { '--accent': '#1d4ed8' });
  const report = await grade(FIXTURE_THEME, copy, { outDir: themeCopy('theme-blue-out-') });
  assert.equal(report.summary.theme.accentKept, false, JSON.stringify(report.summary.theme));
});
