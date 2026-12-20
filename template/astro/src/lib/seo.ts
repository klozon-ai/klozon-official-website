import docs from '../docs/routes.json';
import eco from './eco-routes.json';
import { products } from './products';
export const routes = [
  '/',
  '/product',
  '/templates/create',
  '/agents',
  '/solutions',
  '/blog',
  '/showcase/klozon',
  '/changelog',
  ...products.map((p) => '/product/' + p.id),
  ...docs,
  ...eco,
];
export function absoluteUrl(path: string, site?: URL) {
  const origin = site?.origin ?? 'https://klozon.com';
  const base = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
    ? 'https://klozon.com'
    : origin;
  return new URL(path, base).href;
}
export function buildSitemapIndexXml(site?: URL) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>' +
    absoluteUrl('/sitemap-0.xml', site) +
    '</loc></sitemap></sitemapindex>'
  );
}
export function buildSitemapUrlsetXml(site?: URL) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
    routes
      .map((p) => {
        const zh = absoluteUrl(p, site),
          en = absoluteUrl('/en' + (p === '/' ? '' : p), site);
        return [zh, en]
          .map(
            (loc) =>
              '<url><loc>' +
              loc +
              '</loc><xhtml:link rel="alternate" hreflang="zh-CN" href="' +
              zh +
              '"/><xhtml:link rel="alternate" hreflang="en" href="' +
              en +
              '"/></url>',
          )
          .join('');
      })
      .join('') +
    '</urlset>'
  );
}
