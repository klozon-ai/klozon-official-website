import type { Locale } from './i18n';
export function guides(locale: Locale) {
  const t = (zh: string, en: string) => (locale === 'zh' ? zh : en);
  const scenarios = [
    [
      'company',
      t('企业官网', 'Company website'),
      'corporate-standard',
      ['page-review'],
      'fullstack',
      'tutorials/company',
      t(
        '用产品分类组织目录，从详情页引导读者发起询盘。让 Agent 检查产品摘要，提交修订交由发布者复核。',
        'Group products into categories and guide readers from detail pages to inquiries. Have an agent check summaries and submit revisions for publisher review.',
      ),
      t(
        '配置表单契约、隐私告知与处理身份。使用测试询盘确认待处理记录仅授权人员可见。',
        'Configure intake, privacy notices and the handling identity. Send a test inquiry and verify only authorized staff can see pending records.',
      ),
    ],
    [
      'saas',
      t('SaaS 产品网站', 'SaaS marketing site'),
      'saas-landing',
      ['seo-audit'],
      'growth',
      'content',
      t(
        '用功能、价格和版本记录解释套餐。每次发布前检查标题和摘要，让运营审核页面修订。',
        'Explain plans through features, pricing and release notes. Audit metadata and review revisions before each launch.',
      ),
      t(
        '对齐 page 的 SEO 字段。试用注册和计费由产品服务处理，逐个验证套餐按钮的目标地址。',
        'Map page SEO fields. Use your product service for trials and billing, then verify each plan link.',
      ),
    ],
    [
      'docs',
      t('开发者文档', 'Developer documentation'),
      'docs-blog',
      [],
      'fullstack',
      'tutorials/website',
      t(
        '将技术参考与代码一起提交。让 Agent 从正式命令目录生成参数表，用站点内容模型维护发布说明。',
        'Commit technical references with source. Generate flag tables from the released CLI catalog and manage release announcements as site content.',
      ),
      t(
        '补充版本化路径、搜索索引和示例检查。让新环境按文档完成一次构建，核对双语锚点。',
        'Add versioned routes, search indexing and example tests. Build in a clean environment using the guide and verify localized anchors.',
      ),
    ],
    [
      'knowledge',
      t('内容与知识站', 'Knowledge publishing'),
      'docs-blog',
      ['page-review'],
      'growth',
      'tutorials/publication',
      t(
        '为文章定义主题与发布状态，按主题组织长文和短讯。将页面检查动作适配到文章模型。',
        'Define topics and publication states for articles. Group essays and updates by topic. Adapt the page review action to the article model.',
      ),
      t(
        '更新读取字段和类型权限。用一篇草稿和一篇公开文章验证列表、检索和关联查询的可见性。',
        'Adapt read fields and type permissions. Compare a draft and a published article across lists, search and related queries.',
      ),
    ],
    [
      'commerce',
      t('电商独立站', 'Independent storefront'),
      'ecommerce-store',
      ['revenue'],
      'fullstack',
      'tutorials/service',
      t(
        '用模板陈列商品，内容走 core，购物和订单走 storefront 与独立 klz-shop。按币种复核已结算流水。',
        'Use core for the catalog. Route shopping and orders through storefront and the separate klz-shop service. Reconcile settled transactions per currency.',
      ),
      t(
        '需要独立部署、凭证、支付配置与结算数据源。在隔离环境验证库存、回调幂等和退款，不进行真实扣款。',
        'Requires service deployment, credentials, payment setup and a settlement feed. Verify inventory, callback idempotency and refunds without live charges.',
      ),
    ],
    [
      'fleet',
      t('多品牌运营', 'Multi-brand operations'),
      '',
      [],
      'orchestrator',
      'security/fleet',
      t(
        '每个品牌使用独立工作区、数据库和身份。把相同的巡检目标分发至各站点，按站点汇总结果。',
        'Give each brand an isolated workspace, database and identity. Distribute a common review goal and aggregate per-site outcomes.',
      ),
      t(
        '配置 fleet 清单与每站凭证。先预检一个分组，确认单站失败不会被当成全组成功。',
        'Configure fleet inventory and per-site credentials. Preflight one group and confirm a failed site remains visible in group results.',
      ),
    ],
    [
      'editorial',
      t('AI 内容运营', 'AI editorial operations'),
      '',
      ['page-review'],
      'growth',
      'tutorials/agent',
      t(
        '抽查已发布页面的摘要。新内容用草稿，已有页面用修订，审阅隔离预览后再交给发布者。',
        'Sample published page summaries. Use drafts for new material and revisions for existing pages. Review isolated previews before publisher handoff.',
      ),
      t(
        '配置外部 Agent 宿主与独立发布身份。核验草稿不出现在公开 API，演练恢复旧版本。',
        'Configure an external agent host and separate publisher. Verify drafts stay out of public APIs and rehearse restoring an older revision.',
      ),
    ],
    [
      'discovery',
      t('SEO 与 AI 检索', 'SEO and AI discovery'),
      '',
      ['seo-audit'],
      'growth',
      'tutorials/adapt',
      t(
        '从元数据缺失报告生成修订清单。站点构建时输出规范链接、双语站点地图与 Markdown 索引。',
        'Turn missing metadata into a revision list. Generate canonical links, bilingual sitemaps and a Markdown index at build time.',
      ),
      t(
        '需要站点级渲染和抓取检查。抽检返回的 HTML 与索引链接。没有搜索数据时不推断排名变化。',
        'Implement rendering and crawl checks in the site. Inspect HTML responses and index links. Measure ranking changes only with real search data.',
      ),
    ],
    [
      'leads',
      t('线索复核与跟进', 'Lead review and follow-up'),
      'agency-services',
      ['lead-triage', 'crm', 'outreach'],
      'growth',
      'modules',
      t(
        '将授权表单转成匿名意向信号，按优先级人工复核。根据同意状态、退订和冷却期生成候选队列。',
        'Convert authorized submissions to anonymous intent signals, prioritize human review and filter candidates by consent, opt-outs and cooldown.',
      ),
      t(
        'CRM 写回与发送需独立审批及连接器。用虚构数据确认退订者被排除，重复请求不会重复发送。',
        'CRM writes and delivery need separate approval and connectors. Test suppression and deduplication with synthetic data.',
      ),
    ],
    [
      'conversion',
      t('转化分析与优化', 'Conversion analysis'),
      '',
      ['analytics', 'funnel-review', 'cmo'],
      'growth',
      'workflows/metrics',
      t(
        '按渠道汇总匿名会话，再为同一批用户比较阶段流失。用相同币种和周期的活动成本制定实验建议。',
        'Summarize anonymized sessions by channel. Compare drop-off within one cohort and propose experiments using campaign costs for one currency and period.',
      ),
      t(
        '需自有采集与成本来源。检查去重、分母和预算上限。建议需人工审核，模块不购买流量。',
        'Supply instrumentation and cost data. Check duplicates, denominators and budget caps. Review proposals manually. Modules do not buy traffic.',
      ),
    ],
    [
      'team',
      t('多 Agent 运营团队', 'Multi-agent operations'),
      '',
      [],
      'orchestrator',
      'tutorials/team',
      t(
        '用 team 工作流拆分资料核对和数据检查，由独立审核人验收后移交给汇总者。',
        'Use the team workflow to split source checks and data review. An independent reviewer accepts results before the writer receives them.',
      ),
      t(
        '配置独立身份、宿主、预算与输出契约。核对派发、心跳和验收历史，模拟一次租约到期。',
        'Configure separate identities, hosts, budgets and output contracts. Inspect dispatch, heartbeat and acceptance history. Rehearse lease expiry.',
      ),
    ],
    [
      'clients',
      t('App 与小程序接入', 'Apps and mini programs'),
      '',
      [],
      'fullstack',
      'api',
      t(
        '通过 HTTP API 共享内容，客户端分别实现界面。从无前端工作区起步。用 Schema 定义内容，命名视图提供聚合，声明式路由在事务中修改站点自有表。',
        'Share content over HTTP while keeping separate interfaces. Define content with schemas, aggregate with named views and use declarative routes to update site-owned tables in a transaction.',
      ),
      t(
        '提供站点迁移、路由权限和测试数据。验证越权拒绝、失败回滚与审计。原生依赖或私有服务表交给独立服务。',
        'Provide site migrations, route grants and test fixtures. Verify denial, rollback and audit records. Delegate native dependencies and private service tables to standalone services.',
      ),
    ],
    [
      'custom',
      t('自定义行业应用', 'Custom applications'),
      '',
      [],
      'fullstack',
      'tutorials/route',
      t(
        '从无前端工作区起步。用 Schema 定义内容，命名视图提供聚合，声明式路由在事务中修改站点自有表。',
        'Start headless. Define content with schemas, aggregate with named views and use declarative routes to update site-owned tables in a transaction.',
      ),
      t(
        '提供站点迁移、路由权限和测试数据。验证越权拒绝、失败回滚与审计。原生依赖或私有服务表交给独立服务。',
        'Provide site migrations, route grants and test fixtures. Verify denial, rollback and audit records. Delegate native dependencies and private service tables to standalone services.',
      ),
    ],
  ] as const;
  return scenarios;
}
