import type { APIRoute } from "astro";
import { localizedPath } from "../lib/i18n";
import { loadSiteData, pickLocalized } from "../lib/klozon";
import { absoluteUrl } from "../lib/seo";

export const GET: APIRoute = async ({ site }) => {
  const data = await loadSiteData();
  const enDesc = pickLocalized(data.siteConfig.description, "en");
  const zhDesc = pickLocalized(data.siteConfig.description, "zh");
  const enFeatures = data.homePage.content.en.features;
  const zhFeatures = data.homePage.content.zh.features;

  const body = [
    `# ${data.siteConfig.siteName}`,
    "",
    `> ${enDesc}`,
    `> ${zhDesc}`,
    "",
    "## Pages",
    `- [Home (ZH)](${absoluteUrl(localizedPath("zh", "home"), site)}): ${data.homePage.content.zh.headline}`,
    `- [Templates (ZH)](${absoluteUrl(localizedPath("zh", "templates"), site)}): 模板市场`,
    `- [Agent Skills (ZH)](${absoluteUrl(localizedPath("zh", "skills"), site)}): Skills 的组成、安装与使用`,
    `- [Docs (ZH)](${absoluteUrl(localizedPath("zh", "docs"), site)}): 使用文档`,
    `- [Home (EN)](${absoluteUrl(localizedPath("en", "home"), site)}): ${data.homePage.content.en.headline}`,
    `- [Templates (EN)](${absoluteUrl(localizedPath("en", "templates"), site)}): Template marketplace`,
    `- [Agent Skills (EN)](${absoluteUrl(localizedPath("en", "skills"), site)}): Composition, install and usage of the four role Skills`,
    `- [Docs (EN)](${absoluteUrl(localizedPath("en", "docs"), site)}): Documentation`,
    "",
    "## Core Capabilities (EN)",
    ...enFeatures.map((item) => `- **${item.title}**: ${item.description}`),
    "",
    "## 核心能力 (ZH)",
    ...zhFeatures.map((item) => `- **${item.title}**: ${item.description}`),
    "",
    "## How to use",
    "- Install CLI: curl -fsSL https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.sh | sh",
    "- Copy Skills: npx skills add klozon-ai/klozon-skills --all",
    "- Connect MCP: klz mcp serve over stdio with a scoped KLZ_TOKEN",
    "",
    "## Optional",
    `- [Sitemap](${absoluteUrl("/sitemap-index.xml", site)}): XML sitemap index for crawlers`,
    `- [Robots](${absoluteUrl("/robots.txt", site)}): Crawler access policy`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
