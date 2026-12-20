import { createAstroKlozonClient } from '@klozon-ai/astro';
import type { Locale } from './i18n';
const client = () =>
  createAstroKlozonClient({
    baseUrl: process.env.KLOZON_BASE_URL || 'http://127.0.0.1:8080',
    site: process.env.KLOZON_SITE || 'klozon-website-project',
    timeoutMs: 2500,
  });
interface Copy {
  lead: string;
  headline: string;
  intro: string;
  product: string;
  solutions: string;
}
export async function homepage(lang: Locale) {
  const { data } = await client().get('page', 'home');
  const copy = data?.content?.[lang] as Copy | undefined;
  if (!copy?.headline || !copy.intro) throw new Error('Missing published page/home translation');
  return {
    copy,
    title: lang === 'zh' ? data?.seoTitle : `Klozon | ${copy.lead} ${copy.headline}`,
    description: lang === 'zh' ? data?.seoDescription : copy.intro,
  };
}
export const links = {
  product: ['产品', 'Product'],
  solutions: ['解决方案', 'Solutions'],
  agents: ['AI Agent', 'AI Agents'],
  templates: ['模板市场', 'Marketplace'],
  modules: ['模块', 'Modules'],
  docs: ['文档', 'Docs'],
};
export async function menu(lang: Locale, staticPage: boolean) {
  let navigation: Record<string, unknown> | undefined;
  if (!staticPage)
    try {
      navigation = (await client().singleton('site_config')).data?.navigation;
    } catch {
      console.warn('site_config unavailable, using built-in routes');
    }
  return Object.entries(links).map(([id, labels]) => {
    const label = (navigation?.[id] as Partial<Record<Locale, string>>)?.[lang];
    return [id, typeof label === 'string' && label.trim() ? label : labels[Number(lang === 'en')]];
  });
}
