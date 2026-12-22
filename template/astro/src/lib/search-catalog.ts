import type { Locale } from './i18n';
import type { Entry } from './site-search';
import { stories } from './product-stories';
import { products } from './products';
import { marketTitle } from './market';
import { labels, templates, modules } from './eco';
import { briefs } from './solution-prompts';
import { panels } from './navigation';

// Documentation and CLI records already live in each locale's docs/search.json.
export function catalog(locale: Locale): Entry[] {
  const { prefix, t, detail } = labels(locale);
  const i = locale === 'zh' ? 0 : 1;
  const entries: Entry[] = [];
  const add = (group: Entry['group'], path: string, title: string, desc: string, body = '') => {
    entries.push({ group, href: path === '/' ? prefix || '/' : prefix + path, title, desc, body });
  };
  add(
    'product',
    '/',
    'Klozon',
    t('面向 AI Agent 的产品开发与运营引擎，支持网站、App、小程序和 Klozon Skills 安装', 'Install Klozon Skills to build and run websites, apps and mini programs with AI agents'),
    '花店 Flower shop Flora Studio',
  );
  add(
    'docs',
    '/docs',
    t('开发者文档', 'Documentation'),
    t('安装、开发与部署指南', 'Installation, development and deployment'),
  );
  add(
    'product',
    '/product',
    t('产品能力', 'Product overview'),
    t('探索 Klozon 的架构与运行能力', 'Explore the engine and its architecture'),
  );
  add(
    'product',
    '/agents',
    t('AI Agent 与 Skills', 'AI agents & Skills'),
    t('从咖啡店的一周学会委派任务，编辑并复制需求', 'Plan a café workshop and personalize a task brief'),
    'MCP klozon-fullstack klozon-growth klozon-orchestrator',
  );
  add(
    'product',
    '/services',
    t('独立服务', 'Services'),
    t('接入交易、回执模块与独立服务', 'Commerce, receipts and independent services'),
    'commerce receipt',
  );
  add(
    'product',
    '/changelog',
    t('更新日志', 'Changelog'),
    t('查看版本变化与迁移说明', 'Releases and migration notes'),
  );
  add(
    'docs',
    '/blog',
    t('工程实践', 'Engineering blog'),
    t('站点开发和运营经验', 'Website development and operations'),
  );
  add(
    'solutions',
    '/showcase/klozon',
    t('Klozon 官网实践', 'Inside Klozon'),
    t('本站的架构与真实验收', 'How the official site works'),
  );
  add(
    'solutions',
    '/solutions',
    t('解决方案', 'Solutions'),
    t('按业务目标选择组件', 'Find components for your goals'),
  );
  add(
    'templates',
    '/templates',
    t('模板市场', 'Template marketplace'),
    t('预览和筛选 Astro 模板', 'Preview and filter Astro templates'),
  );
  add(
    'modules',
    '/modules',
    t('可编辑模块', 'Editable modules'),
    t('安装、适配和测试站点模块', 'Install and adapt site-owned modules'),
  );
  add('templates','/templates/create',t('开发模板','Build a template'),t('创建、验证和分发自定义模板','Scaffold, validate and distribute a template'),'klz template scaffold check template.yaml');
  const nav = panels(locale);
  const productLabels = new Map(
    nav.product.columns.flatMap((column) =>
      column.items.map((item) => [item.href, item.label] as const),
    ),
  );
  const cases = stories(locale);
  for (const p of products)
    add(
      'product',
      '/product/' + p.id,
      productLabels.get('/product/' + p.id) ?? p.name[i],
      cases[p.id].benefit,
      [
        cases[p.id].title,
        cases[p.id].example,
        cases[p.id].request,
        ...p.name,
        p.flow,
        p.note[i],
        p.permission,
        p.command,
      ].join(' '),
    );
  for (const item of templates)
    add(
      'templates',
      '/templates/' + item.name,
      marketTitle(item,locale),
      detail(item.name),
      [
        item.name,
        item.title, item.description,
        ...item.industries,
        ...item.styles,
        ...Object.keys(item.frameworks),
      ].join(' '),
    );
  for (const item of modules)
    add(
      'modules',
      '/modules/' + item.name,
      item.name,
      detail(item.name),
      item.actions.map((a) => item.name + '.' + a.id + ' ' + a.permission).join(' '),
    );
  const goals = briefs(locale);
  for (const column of nav.solutions.columns)
    for (const item of column.items) {
      const plan = goals[item.href.split('#')[1] as keyof typeof goals];
      add(
        'solutions',
        item.href,
        plan.goal,
        plan.result,
        [column.heading, item.label, item.detail, plan.materials].join(' '),
      );
    }
  return entries;
}
