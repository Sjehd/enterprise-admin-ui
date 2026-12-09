// The page templates in assets/templates/: templates.css is what tools/build-template-css.mjs builds from them, and
// each template keeps its styles and passes the audit with every request outside the file system blocked, as on an
// intranet that cannot reach cdn.tailwindcss.com.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { isCurrent, templateFiles } from '../tools/build-template-css.mjs';
import { AUDIT } from './fixture-pages.mjs';

let browser;

before(async () => {
  try {
    browser = await chromium.launch();
  } catch {
    browser = await chromium.launch({ channel: 'chrome' });
  }
});

after(async () => {
  if (browser) await browser.close();
});

test('templates.css is built from the templates (run npm run build:templates after changing their classes)', () => {
  assert.ok(isCurrent(), 'templates.css is out of date: run npm run build:templates');
});

const TYPES = { 'list.html': 'list', 'detail.html': 'detail', 'form.html': 'form' };

for (const file of templateFiles()) {
  const name = basename(file);
  test(`template ${name}: styled and free of ✗ errors without Internet access`, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const blocked = [];
    try {
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('file:')) return route.continue();
        blocked.push(url);
        return route.abort('internetdisconnected');
      });
      await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
      assert.ok(blocked.some((url) => url.includes('cdn.tailwindcss.com')), 'the CDN request was made and blocked');
      // body carries text-sm and text-slate-900: Tailwind's values, not the browser's 16px black.
      const body = await page.evaluate(() => {
        const s = getComputedStyle(document.body);
        return { fontSize: s.fontSize, color: s.color };
      });
      assert.deepEqual(body, { fontSize: '14px', color: 'rgb(15, 23, 42)' }, 'templates.css styles the page');
      await page.addScriptTag({ path: AUDIT });
      const result = await page.evaluate((type) => enterpriseAdminAudit({ pageType: type }), TYPES[name] || null);
      const errors = result.violations.filter((v) => v.severity === 'error').map((v) => v.rule);
      assert.deepEqual(errors, [], result.summary);
    } finally {
      await page.close();
    }
  });
}
