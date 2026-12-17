import type { Locale, PageKey } from "./i18n";
import { getMessages, localizedPath, SUPPORTED_LOCALES } from "./i18n";
import { TEMPLATES } from "./templates";

export const DEFAULT_SITE_URL = "http://localhost:4321";
const SITEMAP_PAGES: readonly PageKey[] = ["home", "templates", "skills", "docs"];

export function resolveSiteUrl(site?: URL): string {
  const raw = site?.toString() || process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path: string, site?: URL): string {
  const base = resolveSiteUrl(site);
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

export interface PageSeoInput {
  title: string;
  description: string;
  siteName: string;
  locale: Locale;
  currentPage: PageKey;
  site?: URL;
  /** Optional path overrides for nested pages (e.g. template detail pages). */
  canonicalPath?: string;
  zhPath?: string;
  enPath?: string;
  ogImage?: string;
}

export function buildPageSeo(input: PageSeoInput) {
  const { title, description, siteName, locale, currentPage, site } = input;
  const t = getMessages(locale);
  const siteUrl = resolveSiteUrl(site);
  const canonicalPath = input.canonicalPath ?? localizedPath(locale, currentPage);
  const zhPath = input.zhPath ?? localizedPath("zh", currentPage);
  const enPath = input.enPath ?? localizedPath("en", currentPage);
  const canonicalUrl = absoluteUrl(canonicalPath, site);
  const zhUrl = absoluteUrl(zhPath, site);
  const enUrl = absoluteUrl(enPath, site);

  const ogLocale = locale === "zh" ? "zh_CN" : "en_US";
  const ogAlternateLocale = locale === "zh" ? "en_US" : "zh_CN";
  const pageType = currentPage === "about" ? "AboutPage" : "WebPage";

  // Structured data graph for Search Engines (SEO) and AI Answer Engines (GEO).
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteName,
        url: siteUrl,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        inLanguage: t.htmlLang,
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": pageType,
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage: t.htmlLang,
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
    ],
  };

  return {
    canonicalUrl,
    zhUrl,
    enUrl,
    ogLocale,
    ogAlternateLocale,
    ogImage: input.ogImage ? absoluteUrl(input.ogImage, site) : undefined,
    jsonLd,
  };
}

export function buildSitemapIndexXml(site?: URL): string {
  const sitemapUrl = absoluteUrl("/sitemap-0.xml", site);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <sitemap><loc>${sitemapUrl}</loc></sitemap>`,
    "</sitemapindex>",
    "",
  ].join("\n");
}

export function buildSitemapUrlsetXml(site?: URL): string {
  // Use pure sitemap XML namespace so browsers render the XML tree rather than XHTML text.
  const pages = SITEMAP_PAGES.flatMap((page) =>
    SUPPORTED_LOCALES.map((locale) => localizedPath(locale, page)),
  );
  const detailPages = TEMPLATES.flatMap((tpl) =>
    SUPPORTED_LOCALES.map((locale) =>
      `${locale === "en" ? "/en" : ""}/templates/${tpl.id}`,
    ),
  );
  const entries = [...pages, ...detailPages].map(
    (path) => `  <url><loc>${absoluteUrl(path, site)}</loc></url>`,
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}
