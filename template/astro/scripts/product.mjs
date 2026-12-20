import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { products } from '../src/lib/products.ts';
import { stories, sections } from '../src/lib/product-stories.ts';
import { mkdirSync } from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome' });
const base = process.env.PORTAL_URL || 'http://127.0.0.1:14322';
const out = process.env.SHOTS || '../../docs/verification/screenshots';
mkdirSync(out, { recursive: true });
try {
  for (const [width, lang, theme] of [
    [1440, 'zh', 'light'],
    [390, 'zh', 'light'],
    [1280, 'en', 'dark'],
    [360, 'en', 'dark'],
  ]) {
    const prefix = lang === 'zh' ? '' : '/en';
    const url = base + prefix + '/product';
    const cases = stories(lang);
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
      colorScheme: theme,
      reducedMotion: width === 360 ? 'reduce' : 'no-preference',
    });
    const page = await context.newPage();
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    const active = page.locator('[data-scene]:visible');
    for (const btn of await page.locator('[data-shop]').all()) {
      await btn.click();
      assert.equal(await active.getAttribute('id'), await btn.getAttribute('aria-controls'));
      assert.equal(
        await active.locator('a').getAttribute('href'),
        prefix + '/product/' + (await active.getAttribute('id')).slice(8),
      );
    }
    assert.deepEqual(
      sections(lang)
        .flatMap((s) => s.items)
        .sort(),
      products.map((p) => p.id).sort(),
    );
    for (const p of products) {
      await page.goto(url + '/' + p.id);
      assert.equal(await page.locator('main h1').count(), 1);
      assert.equal(await active.locator('[data-step]').count(), 3);
      assert.equal(await page.locator('#technical').getAttribute('open'), null);
      assert((await page.inputValue('#task')).includes(cases[p.id].request));
      await active.locator('[data-play]').click();
      const animations = await active.evaluate((el) => el.getAnimations({ subtree: true }).length);
      assert(width === 360 ? animations === 0 : animations > 3, p.id);
      await active.evaluate((el) =>
        el.getAnimations({ subtree: true }).forEach((a) => {
          a.finish();
        }),
      );
      if (lang === 'zh' && ['workflows', 'content', 'team'].includes(p.id)) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: out + '/case-' + p.id + '-' + width + '.jpg', quality: 90 });
      }
      await page.click('a[href="#brief"]');
      await page.fill('#task', 'Personal brief ' + p.id);
      await page.click('#copy-task');
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'Personal brief ' + p.id);
      await page.click('#technical summary');
      assert.equal(await page.locator('#technical code').textContent(), p.command);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.id);
    }
    assert.deepEqual(errors, []);
    console.log('15 product demos, clipboard and technical reference passed', lang, width);
    await context.close();
  }
} finally {
  await browser.close();
}
