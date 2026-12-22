import {operationCount} from './versions.mjs';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mergeIndex, categories } from '../src/lib/site-search.ts';

const base = process.env.PORTAL_URL || 'http://127.0.0.1:14322';
const out = process.env.SHOTS || '../../docs/verification/screenshots';
mkdirSync(out, { recursive: true });
const xml = await (await fetch(base + '/sitemap-0.xml')).text();
const pages = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => new URL(m[1]).pathname);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const prefix of ['', '/en']) {
    const [docs, sections] = await Promise.all(
      ['/docs/search.json', '/search-index.json'].map(async (path) =>
        (await fetch(base + prefix + path)).json(),
      ),
    );
    const entries = mergeIndex(docs, sections, prefix);
    const expected = pages.filter((p) => /^\/en(\/|$)/.test(p) === !!prefix);
    const destinations = entries.map((e) => e.href);
    assert.equal(new Set(destinations).size, entries.length);
    assert.deepEqual(new Set(destinations.map((h) => h.split('#')[0])), new Set(expected));
    assert.equal(entries.filter((e) => e.group === 'cli').length, operationCount);
    for (const group of categories) assert(entries.some((e) => e.group === group));
    console.log(
      prefix || 'zh',
      expected.length,
      'indexed pages,',
      entries.length - expected.length,
      'additional section links',
    );
  }
  for (const [width, prefix, theme] of [
    [1440, '', 'light'],
    [1152, '/en', 'dark'],
    [768, '', 'dark'],
    [390, '/en', 'dark'],
    [360, '', 'light'],
  ]) {
    const touch = width < 900;
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      hasTouch: touch,
      colorScheme: theme,
    });
    const p = await context.newPage();
    p.setDefaultTimeout(5000);
    const errors = [];
    const requests = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (/\/(?:search-index|docs\/search)\.json/.test(r.url())) requests.push(r.url());
    });
    await p.goto(base + prefix + '/docs');
    assert.equal(requests.length, 0);
    const field = p.locator('#site-query');
    const selected = p.locator('#site-matches [aria-selected=true]');
    const modal = p.locator('#site-search');
    const open = async () => {
      if (touch) await p.tap('.find');
      else await p.click('.find');
      await field.waitFor();
    };
    const filter = async (id) => {
      const button = modal.locator('[data-filter=' + id + ']');
      if (touch) await button.tap();
      else await button.click();
    };
    await open();
    await selected.waitFor();
    assert(await field.evaluate((el) => document.activeElement === el));
    assert.equal(await selected.getAttribute('href'), prefix + '/docs/getting-started');
    await field.fill('seo');
    assert.equal(await selected.getAttribute('href'), prefix + '/modules/seo-audit');
    assert((await modal.locator('[role=group] .section-name').count()) >= 2);
    await field.press('ArrowDown');
    const second = await selected.getAttribute('href');
    assert.notEqual(second, prefix + '/modules/seo-audit');
    await field.press('ArrowUp');
    assert.equal(await selected.getAttribute('href'), prefix + '/modules/seo-audit');
    await field.press('ArrowUp');
    assert.equal(
      await selected.getAttribute('href'),
      await p.locator('.hit').last().getAttribute('href'),
    );
    await field.press('ArrowDown');
    await field.fill('klz content list');
    assert.equal(await selected.getAttribute('href'), prefix + '/docs/cli/content-list');
    await field.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
    assert(await modal.isVisible());
    await field.fill(prefix ? 'workflow' : '工作流');
    assert.equal(await selected.getAttribute('href'), prefix + '/product/workflows');
    for (const [key, href] of [
      ['templates', '/templates/saas-landing'],
      ['modules', '/modules/analytics'],
      ['product', '/product/engine'],
      ['docs', '/docs/getting-started'],
      ['cli', '/docs/cli/doctor'],
    ]) {
      await filter(key);
      await field.fill(href.split('/').pop());
      assert.equal(await selected.getAttribute('href'), prefix + href);
    }
    await filter('all');
    await field.fill('<script>missing-results');
    assert(await modal.locator('.empty').isVisible());
    assert.equal(await selected.count(), 0);
    await field.press('Enter');
    assert(await modal.isVisible());
    await modal.locator('.clear').click();
    assert.equal(await field.inputValue(), '');
    await field.fill(width === 1440 ? '工作流' : 'klz content');
    assert(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth));
    if (width === 1440 || width === 390) {
      await p.screenshot({ path: out + '/global-search-' + width + '.jpg', quality: 91 });
      const axe = await new AxeBuilder({ page: p })
        .include('#site-search')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      assert.deepEqual(
        axe.violations.map((v) => [v.id, v.nodes[0].failureSummary]),
        [],
      );
    }
    await modal.locator('.dismiss').click();
    await modal.waitFor({ state: 'hidden' });
    await p.fill('#search', 'doctor');
    await p.keyboard.press('Meta+k');
    await field.waitFor();
    await field.press('Escape');
    assert.equal(await p.inputValue('#search'), 'doctor');
    await p.waitForFunction(() => document.activeElement.id === 'search');
    await p.keyboard.press('Control+k');
    await field.fill('klz content list');
    assert.equal(requests.filter((url) => url.endsWith('/search-index.json')).length, 1);
    if (touch) await selected.tap();
    else await field.press('Enter');
    await p.waitForURL(base + prefix + '/docs/cli/content-list');
    await open();
    await field.fill('seo-audit');
    await selected.waitFor();
    await field.press('Enter');
    await p.waitForURL(base + prefix + '/modules/seo-audit');
    assert.deepEqual(errors, []);
    console.log('Global search passed', width, prefix || 'zh', theme);
    await context.close();
  }
} finally {
  await browser.close();
}
