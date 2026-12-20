import { readFileSync, readdirSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
const removed =
  /\bklz\s+(?:(?:template|starter)\s+init|starter\s+setup|schema\s+impact|runs\s+status|check\s+--profile\s+operation|deploy\s+bundle[^\n]*--with-env|new[^\n]*(?:--template\s+none|--starter-dir|--accent-color))\b/;
function scan(path) {
  if (statSync(path).isDirectory()) {
    for (const f of readdirSync(path)) scan(path + '/' + f);
    return;
  }
  if (!/\.(?:astro|md|ts|json|txt)$/.test(path)) return;
  const s = readFileSync(path, 'utf8');
  if (path.endsWith('catalog.json')) {
    for (const p of JSON.parse(s).pages)
      if (p.slug !== 'getting-started/upgrade')
        for (const b of p.blocks) assert(!removed.test(b.join('\n')), p.slug);
  } else assert(!removed.test(s), path);
}
scan('src');
console.log('Removed CLI entry points absent from the public site outside migration guidance.');
