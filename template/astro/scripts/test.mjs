import { test } from 'node:test';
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
  assert.equal(pages.filter((p) => p.slug.startsWith('cli/')).length, 150);
});
