import type { Locale } from "./i18n";

export interface TemplateInfo {
  id: string;
  category: "web" | "content" | "commerce";
  categoryLabel: Record<Locale, string>;
  name: Record<Locale, string>;
  /** One-line summary used on cards, in SEO and at the top of the detail page. */
  desc: Record<Locale, string>;
  tags: string[];
  styles: string[];
  version: string;
  /** Longer marketing description for the detail overview. */
  overview: Record<Locale, string>;
  /** Capability highlights shown as a checklist. */
  features: Record<Locale, string[]>;
  /** Included pages / sections of the template. */
  pages: Record<Locale, string[]>;
  /** Preview screenshots: 1 = desktop home, 2 = inner page, 3 = mobile. */
  previews: string[];
}

export const TEMPLATES: TemplateInfo[] = [
  {
    id: "saas-landing",
    category: "web",
    categoryLabel: { zh: "官网 / SaaS", en: "Web / SaaS" },
    name: { zh: "SaaS 产品落地页", en: "SaaS Landing" },
    desc: {
      zh: "SaaS 与 AI 产品发布模板：特性、定价、更新日志、FAQ、等候名单与 SEO。",
      en: "SaaS & AI product launch template with features, pricing, changelog, FAQ, waitlist and SEO.",
    },
    tags: ["astro", "leadForm", "seo"],
    styles: ["tech-dark", "editorial-light", "minimal-light"],
    version: "1.0.0",
    overview: {
      zh: "面向 SaaS 与 AI 产品的完整发布站点。深色的产品叙事首页配合独立的定价、更新日志与 FAQ 页面，内置等候名单线索收集，并为搜索引擎与 AI 检索做好结构化数据。用一条命令初始化后，把你的产品特性交给 Agent 填充即可。",
      en: "A complete launch site for SaaS and AI products. A dark, product-led home pairs with dedicated pricing, changelog and FAQ pages, built-in waitlist lead intake, and structured data for both search engines and AI retrieval. Initialize with one command, then hand your feature copy to your agent.",
    },
    features: {
      zh: ["特性与优势展示", "多档定价方案", "更新日志时间线", "FAQ 与等候名单", "面向 AI 的 SEO / GEO"],
      en: ["Feature & benefit sections", "Tiered pricing plans", "Changelog timeline", "FAQ & waitlist capture", "AI-ready SEO / GEO"],
    },
    pages: {
      zh: ["首页 / 产品发布", "定价", "更新日志", "FAQ", "等候名单表单"],
      en: ["Home / launch", "Pricing", "Changelog", "FAQ", "Waitlist form"],
    },
    previews: ["saas-landing-1.svg", "saas-landing-2.svg", "saas-landing-3.svg"],
  },
  {
    id: "corporate-standard",
    category: "web",
    categoryLabel: { zh: "官网 / SaaS", en: "Web / SaaS" },
    name: { zh: "企业标准官网", en: "Corporate Standard" },
    desc: {
      zh: "能力驱动的询盘转化、动态内容页、分页与 SEO 的企业官网模板。",
      en: "Corporate site with capability-driven inquiry conversion, dynamic pages, pagination and SEO.",
    },
    tags: ["astro", "leadForm", "seo"],
    styles: ["editorial-light", "minimal-light", "corporate-blue"],
    version: "1.1.0",
    overview: {
      zh: "为需要建立信任与获取询盘的企业设计。以能力模块驱动转化路径，配套动态生成的内容页、分页列表与完整 SEO 结构。Schema 与视图均可由 Agent 直接扩展，适合从单页展示成长为企业内容站。",
      en: "Built for companies that need trust and inquiries. Capability modules drive the conversion path, backed by dynamically generated content pages, paginated listings and full SEO structure. Schemas and views are agent-extensible, ideal for growing from a single page into a full corporate site.",
    },
    features: {
      zh: ["能力驱动的转化路径", "动态内容页与分页", "询盘表单收集", "企业品牌视觉", "完整 SEO 底座"],
      en: ["Capability-driven conversion", "Dynamic pages & pagination", "Inquiry form capture", "Corporate branding", "Full SEO foundation"],
    },
    pages: {
      zh: ["首页", "能力 / 服务", "案例/内容列表", "内容详情", "联系我们"],
      en: ["Home", "Capabilities / services", "Cases / content list", "Content detail", "Contact"],
    },
    previews: ["corporate-standard-1.svg", "corporate-standard-2.svg", "corporate-standard-3.svg"],
  },
  {
    id: "agency-services",
    category: "web",
    categoryLabel: { zh: "官网 / SaaS", en: "Web / SaaS" },
    name: { zh: "咨询与代理商服务", en: "Agency & Advisory" },
    desc: {
      zh: "B2B 咨询、代理与法律服务模板：服务、案例、团队、证言与线索收集。",
      en: "B2B consulting, agency and legal services with services, cases, team, testimonials and lead intake.",
    },
    tags: ["astro", "leadForm", "seo"],
    styles: ["editorial-light", "corporate-blue", "minimal-light"],
    version: "1.0.0",
    overview: {
      zh: "为 B2B 咨询、创意代理与专业服务机构打造。服务、案例研究、团队名录与客户证言各自成页，配合线索收集表单，把「看到能力」到「发起合作」的路径打通。编辑式排版让专业内容更有说服力。",
      en: "Made for B2B consulting, creative agencies and professional services. Services, case studies, team directory and testimonials each get their own space, connected by lead intake forms that turn credibility into conversation. Editorial layout gives professional content more weight.",
    },
    features: {
      zh: ["服务与案例展示", "团队名录", "客户证言", "线索收集表单", "编辑式排版"],
      en: ["Services & case studies", "Team directory", "Client testimonials", "Lead intake forms", "Editorial layout"],
    },
    pages: {
      zh: ["首页", "服务", "案例研究", "团队", "联系我们"],
      en: ["Home", "Services", "Case studies", "Team", "Contact"],
    },
    previews: ["agency-services-1.svg", "agency-services-2.svg", "agency-services-3.svg"],
  },
  {
    id: "docs-blog",
    category: "content",
    categoryLabel: { zh: "内容站", en: "Content" },
    name: { zh: "文档与博客", en: "Docs & Blog" },
    desc: {
      zh: "文档、知识库与博客模板：结构化文档树、文章、作者、标签与 AI 友好的 SEO。",
      en: "Documentation, knowledge base and blog with doc trees, articles, authors, tags and AI-ready SEO.",
    },
    tags: ["astro", "docs", "seo"],
    styles: ["editorial-light", "minimal-light", "corporate-blue"],
    version: "1.0.0",
    overview: {
      zh: "把文档、知识库与博客统一在一个结构里。层级化文档树、文章详情、作者与标签体系一应俱全，并原生输出 llms.txt 与结构化数据，让内容同时被人和 AI Agent 高效检索。",
      en: "Unify docs, knowledge base and blog in one structure. Hierarchical doc trees, article pages, authors and tags come standard, with native llms.txt and structured data so your content is retrievable by both people and AI agents.",
    },
    features: {
      zh: ["结构化文档树", "文章与作者体系", "标签与搜索", "llms.txt 支持", "AI 友好的 SEO"],
      en: ["Structured doc tree", "Articles & authors", "Tags & search", "llms.txt support", "AI-friendly SEO"],
    },
    pages: {
      zh: ["文档首页", "文档导航树", "文章详情", "作者页", "博客列表"],
      en: ["Docs home", "Doc navigation tree", "Article detail", "Author page", "Blog listing"],
    },
    previews: ["docs-blog-1.svg", "docs-blog-2.svg", "docs-blog-3.svg"],
  },
  {
    id: "topic-showcase",
    category: "content",
    categoryLabel: { zh: "内容站", en: "Content" },
    name: { zh: "专题展示", en: "Topic Showcase" },
    desc: {
      zh: "专题与特性展示模板：全屏 Banner、粘性章节导航、编辑故事、视觉亮点与 FAQ。",
      en: "Topic & feature showcase with full-bleed hero, sticky chapter nav, editorial stories and highlights.",
    },
    tags: ["astro", "editorial", "seo"],
    styles: ["editorial-light", "tech-dark", "minimal-light"],
    version: "1.0.0",
    overview: {
      zh: "为单一主题或产品特性打造沉浸式叙事。全屏视觉 Banner、粘性章节导航、编辑式故事流与视觉亮点模块层层推进，把一次访问变成一段有节奏的阅读体验，并提供 FAQ 与线索收集收尾。",
      en: "An immersive narrative for a single topic or feature. Full-bleed hero, sticky chapter navigation, editorial story flow and visual highlights build momentum, turning a visit into a paced reading experience, closed by FAQ and lead capture.",
    },
    features: {
      zh: ["全屏视觉 Banner", "粘性章节导航", "编辑式故事流", "视觉亮点模块", "FAQ 与线索收集"],
      en: ["Full-bleed hero banner", "Sticky chapter navigation", "Editorial story flow", "Visual highlight modules", "FAQ & lead capture"],
    },
    pages: {
      zh: ["专题首页", "章节叙事", "视觉亮点", "FAQ", "线索表单"],
      en: ["Topic home", "Chapter narrative", "Visual highlights", "FAQ", "Lead form"],
    },
    previews: ["topic-showcase-1.svg", "topic-showcase-2.svg", "topic-showcase-3.svg"],
  },
  {
    id: "ecommerce-store",
    category: "commerce",
    categoryLabel: { zh: "电商 / 会员", en: "Commerce" },
    name: { zh: "电商商店", en: "E-Commerce Store" },
    desc: {
      zh: "完整电商店面：商品目录、分类、购物车、订单收集、FAQ 与 SEO。",
      en: "Storefront with product catalog, categories, cart, order intake, FAQ and SEO.",
    },
    tags: ["astro", "commerce", "seo"],
    styles: ["editorial-light", "minimal-light", "corporate-blue", "tech-dark"],
    version: "1.0.0",
    overview: {
      zh: "开箱即用的电商店面。商品目录、分类与精选集、购物车、订单收集、FAQ 完整齐备，并预置商品 Schema 与视图查询，让 Agent 能直接批量上架商品、管理库存与处理订单线索。",
      en: "A storefront ready out of the box. Product catalog, categories and collections, cart, order intake and FAQ are all included, with product schemas and views pre-wired so agents can bulk-add products, manage inventory and handle order leads.",
    },
    features: {
      zh: ["商品目录与分类", "精选集", "购物车", "订单收集", "商品结构化数据"],
      en: ["Product catalog & categories", "Collections", "Shopping cart", "Order intake", "Product structured data"],
    },
    pages: {
      zh: ["商店首页", "商品列表", "商品详情", "购物车", "FAQ / 订单"],
      en: ["Store home", "Product listing", "Product detail", "Cart", "FAQ / orders"],
    },
    previews: ["ecommerce-store-1.svg", "ecommerce-store-2.svg", "ecommerce-store-3.svg"],
  },
  {
    id: "knowledge-commerce",
    category: "commerce",
    categoryLabel: { zh: "电商 / 会员", en: "Commerce" },
    name: { zh: "知识付费", en: "Knowledge Commerce" },
    desc: {
      zh: "付费课程模板：课程目录、章节大纲、会员等级、讲师、试读文章与证言。",
      en: "Paid courses with catalog, syllabus, membership tiers, instructors, previews and testimonials.",
    },
    tags: ["astro", "commerce", "auth"],
    styles: ["editorial-light", "minimal-light", "corporate-blue", "tech-dark"],
    version: "1.0.0",
    overview: {
      zh: "为知识变现设计的一体化站点。课程目录、章节大纲、会员等级、讲师介绍、免费试读与学员证言齐备，把内容展示与付费转化放在同一条路径上，适合课程、训练营与订阅制知识产品。",
      en: "An all-in-one site for monetizing knowledge. Course catalog, chapter syllabus, membership tiers, instructor profiles, free previews and student testimonials put content discovery and paid conversion on one path — ideal for courses, cohorts and subscription knowledge products.",
    },
    features: {
      zh: ["课程目录与大纲", "会员等级", "讲师介绍", "免费试读", "学员证言"],
      en: ["Course catalog & syllabus", "Membership tiers", "Instructor profiles", "Free previews", "Student testimonials"],
    },
    pages: {
      zh: ["知识首页", "课程列表", "课程详情", "会员方案", "讲师 / 试读"],
      en: ["Knowledge home", "Course listing", "Course detail", "Membership plans", "Instructor / preview"],
    },
    previews: ["knowledge-commerce-1.svg", "knowledge-commerce-2.svg", "knowledge-commerce-3.svg"],
  },
];

export function getTemplate(id: string): TemplateInfo | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function installCommand(id: string): string {
  return `klz template init my-site --template curated:${id} --all`;
}

/** Other templates to recommend on a detail page (same category first). */
export function recommendations(id: string, limit = 3): TemplateInfo[] {
  const current = getTemplate(id);
  if (!current) return TEMPLATES.slice(0, limit);
  const sameCategory = TEMPLATES.filter((t) => t.id !== id && t.category === current.category);
  const others = TEMPLATES.filter((t) => t.id !== id && t.category !== current.category);
  return [...sameCategory, ...others].slice(0, limit);
}
