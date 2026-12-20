// A host-side dry review. Keep drafts out of public Astro routes.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const { pages } = read('src/docs/catalog.json');
const { templates, modules } = read('src/lib/eco-data.json');
const prior = read('src/lib/release.json');
const cli = (cmd) =>
  JSON.parse(execFileSync('klz', [cmd, '--format', 'json'], { encoding: 'utf8' })).data;
const current = cli('version');
const known = new Set(pages.filter((p) => p.slug.startsWith('cli/')).map((p) => p.title[1]));
const actual = new Set(cli('help').operations.map((o) => 'klz ' + o.path));
const added = [...actual].filter((k) => !known.has(k));
const retired = [...known].filter((k) => !actual.has(k));
const docs = pages.find((p) => p.slug === 'tutorials/website');
const draft = [
  '# DRAFT · 内部复核 / Internal review',
  '## 版本检查 / Release check',
  prior.version + ' (' + prior.commit + ') → ' + current.version + ' (' + current.commit + ')',
  '新增命令 / Added: ' + (added.join(', ') || '—'),
  '移除命令 / Removed: ' + (retired.join(', ') || '—'),
  '模板快照 / Templates: ' + templates.length,
  '模块快照 / Modules: ' + modules.length,
  '流量与搜索表现未接入。Traffic and search data are not connected.',
  '## 教程草稿 / Tutorial draft',
  ...[0, 1].flatMap((i) => [
    docs.title[i],
    docs.desc[i],
    ...docs.blocks.flatMap(([h, p, c]) => ['### ' + h[i], p[i], ...(c ? ['```\n' + c + '\n```'] : [])]),
  ]),
  '## 验收 / Review',
  '核对来源和构建输出，再交独立审核。Verify the source and build before independent review.',
].join('\n\n');
const id = createHash('sha256').update(draft).digest('hex').slice(0, 16);
const dir = '../../.logs/editorial';
mkdirSync(dir, { recursive: true, mode: 0o700 });
writeFileSync(dir + '/' + id + '.md', draft, { mode: 0o600 });
console.log('Private editorial review ' + id);
