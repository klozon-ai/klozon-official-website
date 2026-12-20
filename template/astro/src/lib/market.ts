import type { Locale } from './i18n';
import type { templates } from './eco';
type Item = (typeof templates)[number];
// Availability is reviewed per release. New versions do not inherit distribution terms.
const listings: Record<string, { zh: string; version: string; access: 'free' | 'preview' }> = {
  'agency-services': { zh: '咨询与专业服务', version: '1.0.6', access: 'free' },
  'corporate-standard': { zh: '企业产品目录', version: '1.1.5', access: 'free' },
  'docs-blog': { zh: '文档与博客', version: '1.0.6', access: 'free' },
  'ecommerce-store': { zh: '品牌商城', version: '1.0.7', access: 'free' },
  'knowledge-commerce': { zh: '知识课程', version: '1.0.6', access: 'free' },
  'saas-landing': { zh: 'SaaS 产品介绍', version: '1.0.6', access: 'free' },
  'saas-landing-01': { zh: '开发者工具', version: '1.0.6', access: 'free' },
  'topic-showcase': { zh: '专题与展览', version: '1.0.6', access: 'free' },
};
export function marketTitle(item: Item, locale: Locale) {
  return locale === 'zh' ? (listings[item.name]?.zh ?? item.title) : item.title;
}
export function isFreeRelease(item: Pick<Item, 'name' | 'version'>) {
  const listing = listings[item.name];
  return listing?.version === item.version && listing.access === 'free';
}
export function accessLabel(item: Item, locale: Locale) {
  if (isFreeRelease(item)) return locale === 'zh' ? '免费' : 'Free';
  return locale === 'zh' ? '仅预览' : 'Preview only';
}
export const categories = [
  { id: 'business', zh: '企业与服务', en: 'Business', industries: ['agency', 'corporate'] },
  { id: 'content', zh: '内容与教育', en: 'Publishing', industries: ['docs', 'knowledge', 'topic'] },
  { id: 'store', zh: '电商', en: 'Commerce', industries: ['ecommerce'] },
  { id: 'saas', zh: '软件产品', en: 'Software', industries: ['saas'] },
];
export const styleNames: Record<string, [string, string]> = {
  'editorial-light': ['浅色杂志', 'Light editorial'],
  'minimal-light': ['浅色简约', 'Light minimal'],
  'corporate-blue': ['商务蓝', 'Corporate blue'],
  'tech-dark': ['深色科技', 'Dark tech'],
  'klozon-dark': ['Klozon 深色', 'Klozon dark'],
};
export function templatePrompt(name: string, locale: Locale) {
  return locale === 'zh'
    ? `请用 Klozon 的 ${name} 模板在新的本地目录创建演示项目。先检查 klz、模板来源和兼容性，确认目标目录未被占用。使用示例数据，启动本地预览并给我链接，列出可修改的页面和上线前需替换的资料。不要覆盖已有项目或部署上线。`
    : `Create a local demo with the Klozon ${name} template. Check klz, template provenance and compatibility first. Use a new directory and sample data. Start a local preview, share its URL and list editable pages and content to replace. Do not overwrite existing projects or deploy.`;
}
