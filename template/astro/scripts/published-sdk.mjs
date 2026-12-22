// Optional verification against an installation from the release registry.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {sdk,chat} from './versions.mjs';
import assert from 'node:assert/strict';
const root = process.env.PUBLISHED_SDK;
assert(root, 'Set PUBLISHED_SDK to a directory containing node_modules/@klozon-ai');
for (const name of ['core', 'astro', 'next', 'nuxt', 'svelte', 'storefront', 'ai-chat']) {
  const pkg = resolve(root, 'node_modules/@klozon-ai', name);
  const installed = JSON.parse(readFileSync(pkg + '/package.json', 'utf8'));
  assert.equal(installed.version, name === 'ai-chat' ? chat : sdk);
  const local = resolve(process.env.KLOZON_REPOS || '../../..', 'klozon-sdk/packages', name);
  for (const file of ['index.d.ts', 'index.js']) {
    assert(
      readFileSync(pkg + '/dist/' + file).equals(readFileSync(local + '/dist/' + file)),
      name + ' ' + file + ' differs from its release',
    );
  }
  console.log(name, installed.version, 'matches');
}
