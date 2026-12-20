import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const base = process.env.PORTAL_URL || 'http://127.0.0.1:14322';
const target = process.env.SHOTS || '../../docs/verification/screenshots';
mkdirSync(target, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [],
  issues = [],
  checked = [];
try {
  for (const [width, height, theme, prefix] of [
    [1440, 920, 'light', ''],
    [390, 844, 'dark', '/en'],
    [1280, 850, 'dark', '/en'],
    [768, 960, 'light', ''],
    [360, 800, 'light', ''],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: theme,
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror', (e) => errors.push([page.url(), e.message]));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push([page.url(), e.text()]);
    });
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    page.on('requestfailed', (r) => {
      if (!r.failure()?.errorText.includes('ABORTED')) errors.push([r.url(), r.failure()]);
    });
    for (const route of [
      '/',
      '/product',
      '/product/schema',
      '/solutions',
      '/docs',
      '/docs/cli/content-list',
      '/docs/sdk/core',
      '/templates',
      '/templates/agency-services',
      '/templates/create',
      '/modules',
      '/modules/analytics',
      '/agents',
      '/services',
      '/showcase/klozon',
    ]) {
      const path = prefix + (route === '/' ? '' : route);
      await page.goto(base + path);
      await page.locator('h1').first().waitFor();
      const layout = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.dataset.theme,
      ]);
      if (layout[0] > width + 1 || layout[1] !== theme) errors.push([path, width, layout]);
      checked.push([width, path || '/']);
      if (route === '/') {
        const demo = page.locator('[data-flow]');
        const hours = demo.locator('[data-time]');
        await demo.locator('[data-summary]').first().click();
        for (const [i, value] of ['18:00', '20:00', '20:00', '18:00'].entries()) {
          await demo.locator('[data-next]').click();
          const phase = (i + 1) % 4;
          await page.locator('[data-flow][data-phase="' + phase + '"][data-settled="true"]').waitFor();
          assert.deepEqual(await hours.allTextContents(), Array(3).fill(value));
          assert.equal(
            await demo.locator('[data-source]').textContent(),
            phase === 0 ? '18:00' : '20:00',
          );
          assert.equal(
            await demo
              .locator('.verified')
              .first()
              .evaluate((el) => getComputedStyle(el).opacity),
            phase === 3 ? '1' : '0',
          );
        }
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await demo.locator('[data-summary]').first().press('End');
        await page.locator('[data-flow][data-phase="3"]').waitFor();
        assert.deepEqual(await hours.allTextContents(), Array(3).fill('20:00'));
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.locator('#start-here [data-copy-text]').click();
        assert.match(
          await page.evaluate(() => navigator.clipboard.readText()),
          /klozon-ai\/klozon-skills/,
        );
        for (const n of [1, 2, 3, 0]) {
          await page.locator('[data-task]').nth(n).click();
          const example = page.locator('[data-example]:visible');
          assert.equal(await example.count(), 1);
          await example.locator('[data-copy-text]').click();
          assert.equal(
            await page.evaluate(() => navigator.clipboard.readText()),
            (await example.locator('.prompt-text').innerText()).trim(),
          );
        }
        await page.reload();
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      if (route === '/templates') {
        await page.click('[data-category=saas]');
        assert.equal(await page.locator('[data-template]:visible').count(), 2);
        await page.selectOption('#style-filter', 'klozon-dark');
        assert.equal(await page.locator('[data-template]:visible').count(), 1);
        assert.match(
          await page.locator('[data-template]:visible').getAttribute('href'),
          /style=klozon-dark/,
        );
        await page.fill('#market-query', 'nonsense-empty');
        assert(await page.isVisible('#no-results'));
        await page.click('#reset-market');
        await page.locator('#market-query').blur();
        assert.equal(
          await page.locator('[data-template]:visible').count(),
          await page.locator('[data-template]').count(),
        );
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      if (route === '/templates/agency-services') {
        for (const shot of ['mobile', 'inside', 'home']) {
          await page.locator('[data-shot=' + shot + ']').click();
          const img = page.locator('[data-panel]:visible');
          assert.equal(await img.getAttribute('data-panel'), shot);
          await img.evaluate((el) => el.decode());
        }
        await page.click('[data-copy-text]');
        assert.match(await page.evaluate(() => navigator.clipboard.readText()), /agency-services/);
      }
      if (route === '/templates/create') {
        await page.locator('[data-eco-copy]').first().click();
        assert.match(
          await page.evaluate(() => navigator.clipboard.readText()),
          /klz template scaffold studio/,
        );
      }
      if (route === '/agents') {
        const setup = page.locator('[data-copy-text]');
        assert(await setup.isVisible());
        await setup.click();
        assert.match(await page.evaluate(() => navigator.clipboard.readText()), /klozon-fullstack/);
        const demo = page.locator('[data-showcase]');
        const scenes = demo.locator('[id^=scene-]:visible');
        for (const n of [1, 2, 0]) {
          await demo.locator('button').nth(n).click();
          assert.equal(await scenes.count(), 1);
          assert.equal(await scenes.getAttribute('id'), 'scene-' + n);
          assert(await scenes.evaluate((el) => el.scrollWidth <= el.clientWidth));
          await scenes.evaluate((el) =>
            el.getAnimations({ subtree: true }).forEach((a) => {
              a.finish();
            }),
          );
        }
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      if (route === '/product' || route === '/product/schema') {
        await page.locator('[data-case]').evaluate((el) =>
          el.getAnimations({ subtree: true }).forEach((a) => {
            a.finish();
          }),
        );
      }
      if (route === '/solutions') {
        await page.locator('.moment:visible').evaluate((el) =>
          el.getAnimations({ subtree: true }).forEach((a) => {
            a.finish();
          }),
        );
      }
      if (
        (width === 1440 || width === 390) &&
        ['/', '/product', '/templates', '/docs', '/modules', '/agents', '/solutions'].includes(route)
      )
        await page.screenshot({
          path: target + '/' + (route.slice(1) || 'home') + '-' + width + '.jpg',
          quality: 86,
        });
      if (width === 1440 || width === 390) {
        const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        for (const v of a.violations)
          issues.push([path, width, v.id, v.impact, v.nodes[0].target, v.nodes[0].failureSummary]);
      }
      if (route === '/') {
        const cards = page.locator('#capabilities .tile');
        const destinations = ['team', 'content', 'schema', 'modules', 'security'];
        assert.deepEqual(
          await cards.evaluateAll((items) => items.map((item) => item.pathname)),
          destinations.map((id) => prefix + '/product/' + id),
        );
        for (const card of await cards.all()) {
          await card.scrollIntoViewIfNeeded();
          await card.locator('svg').waitFor();
          await page.waitForFunction(
            (el) => el.getAnimations({ subtree: true }).some((a) => a instanceof CSSAnimation),
            await card.elementHandle(),
          );
        }
        if (width === 1440 || width === 390) {
          await page.emulateMedia({ reducedMotion: 'reduce' });
          assert.equal(
            await cards.evaluateAll(
              (items) => items.flatMap((el) => el.getAnimations({ subtree: true })).length,
            ),
            0,
          );
          await page.locator('#capabilities').screenshot({
            path: target + '/capabilities-' + width + '.jpg',
            quality: 91,
            style: '.top,.skip{visibility:hidden!important}',
          });
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          const first = cards.first();
          await first.evaluate((el) =>
            el.getAnimations({ subtree: true }).forEach((a) => {
              a.finish();
            }),
          );
          await first.focus();
          assert(
            await first.evaluate((el) =>
              el
                .getAnimations({ subtree: true })
                .some((a) => a instanceof CSSAnimation && a.playState === 'running'),
            ),
          );
        }
        await page.locator('details:has(.install) > summary').click();
        await page.locator('.traceSteps button').nth(3).click();
        assert.match(await page.locator('.terminal:visible').innerText(), /Reviewer/);
        await page.locator('.install button').click();
        assert.match(await page.evaluate(() => navigator.clipboard.readText()), /klozon-skills/);
        await page.click('#theme');
        assert.notEqual(await page.locator('html').getAttribute('data-theme'), theme);
        await page.click('#theme');
        if (width < 960) {
          await page.click('#burger');
          assert(await page.isVisible('#primary'));
          await page.keyboard.press('Escape');
        }
        await page.click('#language');
        await page.waitForURL(base + (prefix ? '/' : '/en'));
      }
      if (route === '/agents') {
        await page.locator('a[href="#prompts"]').first().click();
        for (const btn of await page.locator('[data-brief]').all()) {
          await btn.click();
          const editor = page.locator('[data-editor]:visible');
          assert.equal(await editor.count(), 1);
          assert.equal(await editor.getAttribute('id'), await btn.getAttribute('aria-controls'));
          const textarea = editor.locator('textarea');
          assert.match(await textarea.inputValue(), /Klozon/);
          await textarea.fill('Custom brief ' + width);
          await editor.locator('button').click();
          assert.equal(
            await page.evaluate(() => navigator.clipboard.readText()),
            'Custom brief ' + width,
          );
        }
      }
      if (route === '/docs') {
        await page.fill('#search', 'klz content list');
        await page.locator('.manual-results a').first().waitFor();
        if (width === 1440) await page.screenshot({ path: target + '/search.jpg', quality: 85 });
        await page.keyboard.press('Escape');
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
  const result = { checks: checked.length, errors, issues };
  writeFileSync(target + '/results.json', JSON.stringify(result, null, 2) + '\n');
  console.log(result);
}
assert.equal(errors.length + issues.length, 0);
