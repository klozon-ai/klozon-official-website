import type { Locale } from './i18n';

export const icons = {
  terminal: 'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM7 9l3 3-3 3m6 0h4',
  schema: 'M3 4h18v16H3zM3 9h18M9 9v11M3 14h18',
  page: 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
  team: 'M4 20v-2a5 5 0 0 1 10 0v2M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 4a3 3 0 0 1 0 6m1 4a5 5 0 0 1 4 5',
  flow: 'M3 3h6v6H3zM15 15h6v6h-6zM6 9v6q0 3 3 3h6M9 6h6q3 0 3 3v6',
  layers: 'M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  check: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5',
  branch:
    'M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6 8v8M18 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 0c0 5-8 2-10 6',
  pulse: 'M2 12h5l3-9 4 18 3-9h5',
  building: 'M2 21h20M5 21V3h10v18m0-13h4v13M9 7h2m-2 4h2m-2 4h2',
  browser: 'M3 4h18v16H3zM3 9h18M6 6.5h.2m3 0h.2M8 13h8m-8 3h4',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  library: 'M4 4v16M9 4v16m4-15 5-1 3 15-5 1z',
  shop: 'M4 11v10h16V11M5 3h14l3 6a3 3 0 0 1-5 2 4 4 0 0 1-5 0 4 4 0 0 1-5 0 3 3 0 0 1-5-2zM9 21v-6h6v6',
  sites: 'M3 3h13v12H3zM8 18v3h13V9h-2M3 7h13',
  pen: 'M15 5l4 4M3 21l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L4 16z',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
  inbox: 'M3 14l4-10h10l4 10v6H3zM3 14h6l1 3h4l1-3h6',
  chart: 'M4 3v17h17M9 16v-4m5 4V6m5 10V9',
  blocks: 'M3 3h7v7H3zM3 14h7v7H3zM14 14h7v7h-7zM14 6.5h7M17.5 3v7',
  code: 'M7 7l-5 5 5 5M17 7l5 5-5 5M14 3l-4 18',
  plug: 'M9 3v5m6-5v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16 8l-2 6-6 2 2-6z',
  cloud: 'M8 18H6a4 4 0 0 1 0-8 6 6 0 0 1 12-1 5 5 0 0 1 0 9h-2M12 21V11m-4 4 4-4 4 4',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
};

export function panels(locale: Locale) {
  const t = (zh: string, en: string) => (locale === 'zh' ? zh : en);
  const item = (icon: keyof typeof icons, href: string, label: string, detail: string) => ({
    icon,
    href,
    label,
    detail,
  });
  const scenario = (icon: keyof typeof icons, id: string, label: string, detail: string) =>
    item(icon, '/solutions#' + id, label, detail);
  return {
    product: {
      overview: t('全部产品能力', 'All product capabilities'),
      more: '/showcase/klozon',
      moreLabel: t('官网如何运行', 'Inside the Klozon website'),
      columns: [
        {
          heading: t('开发产品', 'Build'),
          items: [
            item(
              'terminal',
              '/product/engine',
              t('网站体检', 'Site checkup'),
              t('接手旧站，找出缺少的准备', 'Find gaps before taking over'),
            ),
            item(
              'schema',
              '/product/schema',
              t('上新前查漏补缺', 'Listing checks'),
              t('检查必填的价格和规格', 'Check required product details'),
            ),
            item(
              'code',
              '/product/api',
              t('定制业务流程', 'Custom processes'),
              t('从提交预约到工作人员确认', 'From request to confirmation'),
            ),
          ],
        },
        {
          heading: t('持续运营', 'Operate'),
          items: [
            item(
              'page',
              '/product/content',
              t('内容管理', 'Content management'),
              t('隔离预览草稿和历史修订', 'Preview revisions in isolation'),
            ),
            item(
              'team',
              '/product/team',
              t('多 Agent 协作', 'Multi-agent teams'),
              t('并行分工，独立验收结果', 'Delegate and review work'),
            ),
            item(
              'flow',
              '/product/workflows',
              t('工作流编排', 'Workflows'),
              t('配置定时触发、分支与重试', 'Schedule work and retries'),
            ),
          ],
        },
        {
          heading: t('安全交付', 'Govern'),
          items: [
            item(
              'check',
              '/product/security',
              t('权限与安全', 'Access control'),
              t('按身份和站点限制操作范围', 'Limit actions by identity and site'),
            ),
            item(
              'branch',
              '/product/changes',
              t('变更审批与回退', 'Change review'),
              t('预检影响，审批或回退变更', 'Check impact and roll back'),
            ),
            item(
              'pulse',
              '/product/recovery',
              t('运行监测与恢复', 'Observability & recovery'),
              t('定位积压和中断的任务', 'Investigate stalled tasks'),
            ),
          ],
        },
      ],
    },
    solutions: {
      overview: t('全部解决方案', 'All solutions'),
      more: '/templates',
      moreLabel: t('浏览模板市场', 'Template marketplace'),
      columns: [
        {
          heading: t('产品与客户端', 'Products & clients'),
          items: [
            scenario(
              'plug',
              'clients',
              t('App 与小程序', 'Apps & mini programs'),
              t('接入同一套产品数据与 API', 'Share product data and APIs'),
            ),
            scenario(
              'building',
              'company',
              t('企业官网', 'Company website'),
              t('展示产品、服务与客户案例', 'Showcase your services'),
            ),
            scenario(
              'browser',
              'saas',
              t('SaaS 产品站', 'SaaS marketing'),
              t('组织特性、定价与试用入口', 'Present plans and trial options'),
            ),
            scenario(
              'book',
              'docs',
              t('开发者文档站', 'Developer portal'),
              t('维护指南、参考与版本记录', 'Maintain guides and references'),
            ),
            scenario(
              'library',
              'knowledge',
              t('内容与知识站', 'Knowledge base'),
              t('构建可检索的文章与问答库', 'Index articles and FAQs'),
            ),
          ],
        },
        {
          heading: t('内容与增长', 'Growth'),
          items: [
            scenario(
              'pen',
              'editorial',
              t('AI 内容运营', 'AI editorial'),
              t('从选题、起草到独立复核', 'Plan, draft and review content'),
            ),
            scenario(
              'search',
              'discovery',
              t('SEO 与 AI 检索', 'SEO & AI discovery'),
              t('检查页面元数据和可发现性', 'Check search visibility'),
            ),
            scenario(
              'inbox',
              'leads',
              t('线索管理', 'Lead management'),
              t('筛选线索，安排授权跟进', 'Plan lead follow-ups'),
            ),
            scenario(
              'chart',
              'conversion',
              t('转化分析', 'Conversion analysis'),
              t('识别漏斗中用户流失的环节', 'Find where visitors drop off'),
            ),
          ],
        },
        {
          heading: t('业务与团队', 'Business & teams'),
          items: [
            scenario(
              'shop',
              'commerce',
              t('电商独立站', 'Storefront'),
              t('对接独立交易服务', 'Connect a commerce service'),
            ),
            scenario(
              'sites',
              'fleet',
              t('多品牌运营', 'Multi-brand operations'),
              t('分组管理相互隔离的站点', 'Manage groups of isolated sites'),
            ),
            scenario(
              'team',
              'team',
              t('多 Agent 运营团队', 'Agent operations'),
              t('分配岗位、交接任务与复盘', 'Review team handoffs'),
            ),
            scenario(
              'blocks',
              'custom',
              t('自定义行业应用', 'Custom applications'),
              t('按业务组合数据、模块与服务', 'Combine modules and services'),
            ),
          ],
        },
      ],
    },
    docs: {
      overview: t('文档中心', 'Documentation home'),
      more: '/changelog',
      moreLabel: t('更新日志', 'Changelog'),
      columns: [
        {
          heading: t('开始使用', 'Get started'),
          items: [
            item(
              'compass',
              '/docs/getting-started',
              t('快速开始', 'Quickstart'),
              t('安装 CLI，创建第一个网站', 'Install the CLI and start a site'),
            ),
            item(
              'plug',
              '/docs/tutorials/attach',
              t('接入已有网站', 'Connect an existing site'),
              t('为现有前端添加站点工作区', 'Attach your frontend'),
            ),
            item(
              'book',
              '/docs/tutorials',
              t('实战教程', 'Tutorials'),
              t('跟随案例完成从开发到交付', 'Try a guided project'),
            ),
          ],
        },
        {
          heading: t('接口参考', 'Reference'),
          items: [
            item(
              'terminal',
              '/docs/cli',
              t('CLI 命令参考', 'CLI reference'),
              t('查询参数、权限与示例', 'Look up flags, grants and examples'),
            ),
            item(
              'code',
              '/docs/api',
              t('HTTP API', 'HTTP API'),
              t('查看请求、响应和错误处理', 'Inspect requests and errors'),
            ),
            item(
              'layers',
              '/docs/sdk',
              t('多框架 SDK', 'Framework SDKs'),
              t('接入 TypeScript 和框架适配器', 'Use TypeScript adapters'),
            ),
          ],
        },
        {
          heading: t('扩展与部署', 'Extend & deploy'),
          items: [
            item(
              'layers',
              '/templates/create',
              t('开发模板', 'Build a template'),
              t('创建、校验和分发模板', 'Create, validate and distribute'),
            ),
            item(
              'flow',
              '/docs/agents',
              t('Agent 与 MCP', 'Agents & MCP'),
              t('配置宿主、工具与独立身份', 'Configure hosts, tools and identities'),
            ),
            item(
              'box',
              '/docs/tutorials/module',
              t('模块开发', 'Module development'),
              t('开发并验证第一个站点模块', 'Build and test a module'),
            ),
            item(
              'cloud',
              '/docs/deployment',
              t('部署与自托管', 'Self-hosting'),
              t('准备运行环境、备份和恢复', 'Plan deployment and recovery'),
            ),
          ],
        },
      ],
    },
  };
}
