import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
const base = process.env.PORTAL_URL || 'http://127.0.0.1:14322';
const out = process.env.SHOTS || '../../docs/verification/screenshots';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const [width, prefix, theme] of [
    [1440, '', 'light'],
    [970, '/en', 'dark'],
    [768, '/en', 'light'],
    [390, '', 'light'],
    [360, '/en', 'dark'],
  ]) {
    const touch = width <= 960;
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      colorScheme: theme,
      hasTouch: touch,
    });
    const p = await context.newPage();
    p.setDefaultTimeout(4000);
    await p.goto(base + prefix + '/solutions');
    assert(
      await p.locator('#language, .tools .git').evaluateAll((links) =>
        links.every((link) => {
          if (!link.offsetWidth) return true;
          const range = document.createRange();
          range.selectNodeContents(link);
          return (
            new Set(Array.from(range.getClientRects()).map((rect) => Math.round(rect.top))).size <= 1
          );
        }),
      ),
      'Header tools should fit on one line',
    );
    const nav = p.locator('#primary');
    const trigger = (id) => nav.locator('[data-group="' + id + '"] summary');
    const active = nav.locator('details[open]');
    if (touch) await p.tap('#burger');
    for (const [id, count] of [
      ['product', 9],
      ['solutions', 13],
      ['docs', 10],
    ]) {
      if (touch) await trigger(id).tap();
      else await trigger(id).hover();
      await nav.locator('[data-group="' + id + '"][open] .panel').waitFor();
      assert.equal(await active.count(), 1);
      const links = active.locator('.entry');
      assert.equal(await links.count(), count);
      assert(
        await links.evaluateAll(
          (items, lang) =>
            items.every(
              (item) =>
                item.pathname.startsWith(lang + '/') &&
                item.querySelector('svg') &&
                item.querySelector('small')?.textContent?.trim(),
            ),
          prefix,
        ),
      );
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('#primary').scrollWidth <= innerWidth,
        ),
      );
      if (!touch) await links.last().hover();
      await p.waitForTimeout(220);
      assert.equal(await active.count(), 1);
      if (
        (width === 1440 && id === 'product') ||
        (width === 970 && id === 'solutions') ||
        (width === 390 && id === 'docs')
      ) {
        await p.screenshot({ path: out + '/navigation-' + id + '-' + width + '.jpg', quality: 90 });
        const axe = await new AxeBuilder({ page: p })
          .include('#primary')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze();
        assert.deepEqual(
          axe.violations.map((v) => [v.id, v.nodes[0].target]),
          [],
        );
      }
    }
    if (touch) {
      await active.locator('a[href$="/docs/deployment"]').tap();
      await p.waitForURL(base + prefix + '/docs/deployment');
      await p.tap('#burger');
      await trigger('solutions').tap();
      await active.locator('a[href$="#team"]').tap();
    } else {
      await p.mouse.move(1, 700);
      await active.waitFor({ state: 'hidden' });
      await trigger('product').focus();
      await p.keyboard.press('ArrowDown');
      assert.equal(await p.evaluate(() => document.activeElement.pathname), prefix + '/product/engine');
      await p.keyboard.press('Escape');
      assert(await trigger('product').evaluate((el) => el === document.activeElement));
      await p.keyboard.press('Enter');
      await active.waitFor();
      await p.mouse.click(1, 700);
      await active.waitFor({ state: 'hidden' });
      await trigger('solutions').hover();
      await active.locator('a[href$="#team"]').click();
    }
    await p.waitForURL(base + prefix + '/solutions#team');
    await p.waitForFunction(() => {
      const y = document.querySelector('#team')?.getBoundingClientRect().top;
      return y >= 60 && y < innerHeight;
    });
    assert.equal(await active.count(), 0);
    if (touch) assert.equal(await p.locator('#burger').getAttribute('aria-expanded'), 'false');
    console.log('Navigation passed:', width, prefix || 'zh', theme);
    await context.close();
  }
} finally {
  await browser.close();
}
