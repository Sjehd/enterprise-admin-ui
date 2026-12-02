// Theme metrics of the consistency grader: themeOf (read from the rendered page) and themeVerdict (pure).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { themeOf, themeVerdict } from './agent-eval/consistency/grade.mjs';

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
