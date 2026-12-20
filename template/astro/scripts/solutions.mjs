import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
const base = process.env.PORTAL_URL || 'http://127.0.0.1:14322';
const out = process.env.SHOTS || '../../docs/verification/screenshots';
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
try {
  for (const [width, lang, theme] of [
    [1440, '', 'light'],
    [1280, '/en', 'dark'],
    [768, '', 'dark'],
    [390, '', 'light'],
    [360, '/en', 'dark'],
  ]) {
    const context = await b.newContext({
      viewport: { width, height: width < 800 ? 900 : 960 },
      hasTouch: width <= 768,
      permissions: ['clipboard-read', 'clipboard-write'],
      colorScheme: theme,
      reducedMotion: width === 768 ? 'reduce' : 'no-preference',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(4000);
    const url = base + lang + '/solutions';
    await page.goto(url);
    const click = async (locator) => (width <= 768 ? locator.tap() : locator.click());
    const settle = async () =>
      page.locator('.moment:visible').evaluate((el) =>
        el.getAnimations({ subtree: true }).forEach((a) => {
          a.finish();
        }),
      );
    if (width === 1440)
      assert(
        await page
          .locator('.moment:visible')
          .evaluate((el) => el.getAnimations({ subtree: true }).length > 3),
      );
    if (width === 768)
      assert.equal(
        await page
          .locator('.moment:visible')
          .evaluate((el) => el.getAnimations({ subtree: true }).length),
        0,
      );
    const studioHeight = await page.locator('.studio').evaluate((el) => el.offsetHeight);
    for (const id of ['company', 'editorial', 'leads']) {
      await click(page.locator('[aria-controls=demo-' + id + ']'));
      await settle();
      const scene = page.locator('#demo-' + id);
      assert(await scene.isVisible());
      assert.equal(await page.locator('.studio').evaluate((el) => el.offsetHeight), studioHeight);
      assert.equal(await page.locator('.moment:visible').count(), 1);
      assert.equal(await scene.locator('a').getAttribute('href'), '#' + id);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (width === 1440 || width === 390)
        await page.screenshot({ path: out + '/solution-' + id + '-' + width + '.jpg', quality: 90 });
      if (width === 1440 || width === 360) {
        const report = await new AxeBuilder({ page })
          .include('main')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze();
        assert.deepEqual(
          report.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
          [],
        );
      }
    }
    await click(page.locator('#demo-leads a'));
    await page.waitForURL(url + '#leads');
    assert(await page.isVisible('#leads'));
    const choices = page.locator('.choices a');
    assert.equal(await choices.count(), 12);
    for (const pick of await choices.all()) {
      const hash = await pick.getAttribute('href');
      await click(pick);
      await page.waitForURL(url + hash);
      const plan = page.locator('.plans article:visible');
      assert.equal(await plan.count(), 1);
      assert.equal(await plan.getAttribute('id'), hash.slice(1));
      const area = plan.locator('textarea');
      assert((await area.inputValue()).includes('Klozon'));
      assert.equal(await plan.locator('details').getAttribute('open'), null);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    const active = page.locator('#custom');
    const area = active.locator('textarea');
    await area.fill('Local copy · ' + width);
    await click(active.locator('[data-copy]'));
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'Local copy · ' + width);
    await click(active.locator('summary'));
    assert(await active.locator('.technical').isVisible());
    await page.goto(url + '#team');
    await page.waitForFunction(
      () =>
        document.querySelector('#team')?.matches(':target') &&
        document.querySelector('#team').getBoundingClientRect().top < innerHeight,
    );
    await page.reload();
    await page.waitForFunction(
      () =>
        document.querySelector('#team').getBoundingClientRect().top >= 60 &&
        document.querySelector('#team').getBoundingClientRect().top < innerHeight,
    );
    assert(await page.isVisible('#team'));
    assert.deepEqual(errors, []);
    console.log('Solutions passed', width, lang || 'zh', theme);
    await context.close();
  }
} finally {
  await b.close();
}
