import { isFreeRelease, marketTitle } from '../src/lib/market.ts';
import { mergeIndex, prepareIndex, results } from '../src/lib/site-search.ts';
import { test } from 'node:test';
import {operationCount} from './versions.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { highlight } from '../src/lib/highlight.ts';
import { products } from '../src/lib/products.ts';
import { execFileSync } from 'node:child_process';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
test('all product examples refer to current operations and localized guides', () => {
  const ops = JSON.parse(execFileSync('klz', ['help', '--format', 'json'])).data.operations;
  const routes = read('src/docs/routes.json');
  assert.equal(new Set(products.map((x) => x.id)).size, 15);
  for (const p of products) {
    const op = ops.find(
      (o) => p.command.startsWith('klz ' + o.path + ' ') || p.command === 'klz ' + o.path,
    );
    assert(op, p.command);
    for (const k of p.command.matchAll(/--([\w-]+)/g)) assert(Object.hasOwn(op.flags, k[1]), p.command);
    assert(routes.includes('/docs/' + p.doc));
    for (const pair of [p.name, p.description, p.note])
      assert(pair[0] && pair[1] && pair[0] !== pair[1]);
  }
});
test('documentation code escapes HTML and keeps command text', () => {
  assert(!highlight('<svg onload="alert(1)">').includes('<svg'));
  assert.match(highlight('klz version --format json'), /version/);
});
test('translations and command references are complete', () => {
  const pages = read('src/docs/catalog.json').pages;
  const routes = read('src/docs/routes.json');
  for (const p of pages) {
    assert(routes.includes('/docs/' + p.slug));
    for (const pair of [p.title, p.desc, ...p.blocks.flatMap((x) => x.slice(0, 2))])
      assert(pair[0]?.trim() && pair[1]?.trim(), p.slug);
  }
  assert.equal(pages.filter((p) => p.slug.startsWith('cli/')).length, operationCount);
});

test('site search ranks commands, handles separators, matches full text and preserves locale', () => {
  const docs = [
    { slug: 'cli/content-list', title: 'klz content list', desc: '列出内容', body: '--page-size' },
    { slug: 'content', title: '内容治理', desc: '内容修订', body: 'klz content list 隔离预览' },
    { slug: 'cli/content-apply', title: 'klz content apply', desc: '写入', body: 'klz content list' },
  ];
  const index = prepareIndex(
    mergeIndex(
      docs,
      [
        {
          group: 'modules',
          href: '/en/modules/seo-audit',
          title: 'seo-audit',
          desc: '页面检查',
          body: 'seo-audit.audit',
        },
      ],
      '/en',
    ),
  );
  assert.equal(results(index, 'KLZ content LIST')[0].items[0].href, '/en/docs/cli/content-list');
  assert.equal(results(index, 'content list')[0].group, 'cli');
  assert.equal(results(index, 'klz content list --type page')[0].items[0].title, 'klz content list');
  assert.equal(results(index, '--page-size')[0].items[0].title, 'klz content list');
  assert.equal(results(index, '隔离预览')[0].group, 'docs');
  assert.equal(results(index, 'SEO audit')[0].group, 'modules');
  assert.equal(results(index, 'SEO audit', 'cli').length, 0);
  assert.equal(results(index, 'content', 'cli')[0].count, 2);
  assert.deepEqual(results(index, '<svg>'), []);
});

test('marketplace releases have reviewed terms and localized names', () => {
  const { templates } = read('src/lib/eco-data.json');
  for (const item of templates) {
    assert(isFreeRelease(item), 'Review marketplace terms for ' + item.name + ' ' + item.version);
    assert.notEqual(marketTitle(item, 'zh'), marketTitle(item, 'en'));
    assert.equal(isFreeRelease({ ...item, version: 'unreviewed' }), false);
  }
  assert.equal(isFreeRelease({ name: 'unknown', version: '1.0.0' }), false);
});

test('published actions have verified samples or explicit binding instructions', () => {
  const { modules } = read('src/lib/eco-data.json');
  for (const mod of modules) {
    assert(mod.fixtures.length, mod.name);
    for (const a of mod.actions) {
      assert(a.permission && a.inputs.every((s) => !s.includes('undefined')), a.id);
      if (a.kind === 'route' || a.kind === 'view') {
        assert.equal(a.binding.action, mod.name + '.' + a.id);
        assert.match(a.binding.digest, /^sha256:[a-f0-9]{64}$/);
        if (a.subject) assert(a.binding.delegate?.agent && a.binding.delegate.permission !== a.permission);
      } else assert(mod.fixtures.includes(a.fixture), a.id);
    }
  }
});
