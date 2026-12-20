import { load } from 'cheerio';
import assert from 'node:assert/strict';
const base = process.env.PORTAL_URL || 'http://127.0.0.1:14322';
async function read(path) {
  const res = await fetch(base + path);
  if (!res.ok) throw new Error(path + ' HTTP ' + res.status);
  return res;
}
const sitemap = await (await read('/sitemap-0.xml')).text();
const pages = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (m) => new URL(m[1]).pathname);
const links = new Map(),
  anchors = new Map(),
  failures = [];
assert(pages.length > 400 && pages.length === new Set(pages).size);
async function pool(items, fn) {
  let index = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (index < items.length) {
        const key = items[index++];
        try {
          await fn(key);
        } catch (e) {
          failures.push([key, String(e)]);
        }
      }
    }),
  );
}
await pool(pages, async (path) => {
  const $ = load(await (await read(path)).text());
  const footer = $('footer nav a');
  const lang = path === '/en' || path.startsWith('/en/') ? '/en/' : '/';
  const targets = new Set();
  footer.each((_, el) => {
    const link = $(el);
    const href = link.attr('href') || '';
    if (
      !href.startsWith(lang) ||
      (lang === '/' && href.startsWith('/en/')) ||
      !pages.includes(href) ||
      !link.text().trim() ||
      targets.has(href)
    ) {
      failures.push([path, 'invalid footer link', href]);
    }
    targets.add(href);
  });
  if (!targets.size) failures.push([path, 'missing footer navigation']);
  const canon = $('link[rel=canonical]').attr('href');
  if (
    !canon ||
    new URL(canon).pathname !== path ||
    !$('title').text() ||
    $('h1').length !== 1 ||
    !$('meta[name=description]').attr('content') ||
    $('link[hreflang]').length < 3
  )
    failures.push([path, 'SEO', canon, $('h1').length]);
  $('script[type="application/ld+json"]').each((_, el) => JSON.parse($(el).text()));
  anchors.set(
    path,
    new Set(
      $('[id]')
        .map((_, el) => $(el).attr('id'))
        .get(),
    ),
  );
  $('a[href],img[src],link[hreflang]').each((_, el) => {
    const url = new URL($(el).attr('href') || $(el).attr('src'), base + path);
    if (!['klozon.com', new URL(base).hostname].includes(url.hostname)) return;
    const key = url.pathname + url.hash;
    if (!links.has(key)) links.set(key, path);
  });
});
for (const extra of [
  '/robots.txt',
  '/sitemap-index.xml',
  '/llms-full.txt',
  '/llms.txt',
  '/klozon-share.png',
  '/search-index.json',
  '/en/search-index.json',
  '/docs/search.json',
  '/en/docs/search.json',
])
  links.set(extra, 'index');
await pool([...links.keys()], async (key) => {
  const [path, anchor] = key.split('#');
  if (!anchors.has(path)) {
    const res = await read(path);
    await res.body?.cancel();
    if (res.headers.get('content-type')?.includes('text/html'))
      failures.push([links.get(key), 'missing sitemap entry', key]);
  }
  if (anchor && !anchors.get(path)?.has(decodeURIComponent(anchor)))
    failures.push([links.get(key), 'missing anchor', key]);
});
console.log(
  JSON.stringify(
    { pages: pages.length, links: links.size, failed: failures.length, examples: failures.slice(0, 12) },
    null,
    2,
  ),
);
assert.equal(failures.length, 0);
