import catalog from "./eco-data.json";
const guides: Record<string, [string, string]> = {
  "agency-services": ["咨询与专业服务团队可用服务页解释交付范围，通过案例和团队履历建立信任。先替换案例与成员资料，再检查咨询入口。","Explain the scope of an advisory practice with service pages, case studies and team profiles. Replace examples and biographies before testing the inquiry form."],
  "corporate-standard": ["适合产品目录型企业。按分类整理产品，发布新闻，再用一条测试询盘检查从详情页到表单的路径。","Organize a manufacturer’s catalog by category, publish company news and test the inquiry path from a product detail page."],
  "docs-blog": ["把长期维护的文档与按时间发布的博客分开。先创建一篇入门文档，再从首篇发布说明链接过去。","Keep evergreen guides separate from dated articles. Write a getting started page and link to it from your first release post."],
  "ecommerce-store": ["用集合、商品和购物车组织购物路径。上线收款前需独立接入交易服务，核验库存与回调配置。","Organize collections, product details and a cart. Configure an independent commerce service and verify stock and callbacks before taking payments."],
  "knowledge-commerce": ["课程目录、文章和会员介绍适合教育团队试读场景。付费访问需另外接入身份、权益校验与交易服务。","Offer course previews, articles and membership information. Paid access requires identity, entitlement checks and a commerce service."],
  "saas-landing": ["产品团队可从特性页、定价表和更新日志起步。核对套餐权益和试用入口，订阅计费另行集成。","Present product features, pricing and updates. Verify plan entitlements and the trial destination. Subscription billing needs a separate integration."],
  "saas-landing-01": ["为开发工具准备的深色优先落地页。替换首页示例与价格，测试中英文切换及线索收集。","Launch a developer tool with a dark-first landing page. Replace the sample content and pricing, then test language switching and lead intake."],
  "topic-showcase": ["用专题故事和亮点页组织活动或主题展览。先选定封面主图，再按叙事顺序编排故事。","Build a campaign or exhibition around stories and highlights. Choose a cover image and sequence the stories to guide visitors."],
  "ai-support":["按需启用客服会话、反馈、留资和人工转接。对话正文留存需要单独授权。","Enable sessions, feedback, lead capture and handoff as needed. Message retention requires separate authorization."],
  commerce:["管理购物车、库存、订单、支付与退款记录。由服务端校验会员身份和支付回调。","Manage carts, inventory, orders, payments and refunds. Verify members and payment callbacks on the server."],
  identity:["管理会员注册、登录、绑定与会话撤销。认证渠道和身份校验由可信代理接入。","Manage registration, login, identity links and session revocation through a trusted authentication proxy."],
  receipt:["登记已验签的回执摘要。相同业务请求重试时复用幂等键，按回执编号查询。","Record verified receipt digests. Reuse the idempotency key on retries and look up receipts by ID."],
  analytics:["汇总匿名会话的访客、渠道和转化率。上游负责采集与匿名化，重复会话 ID 会被拒绝。","Summarize visitors, channels and conversion from anonymized sessions. Supply your own anonymized events with unique session IDs."],
  cmo:["比较同币种、同周期活动，按预算上限提出渠道实验建议。不会下单或修改广告平台。","Compare campaigns in one currency and period. The result proposes capped experiments without placing orders or changing ads."],
  crm:["收集授权线索，管理商机阶段、责任人和跟进队列。使用本地 CRM 前核对迁移、授权与数据归属。","Capture consented leads and manage opportunity stages, owners and follow-ups. Review migrations, access and data ownership before enabling local CRM."],
  "funnel-review":["按同一时间窗、同一批用户的阶段人数计算转化与流失。阶段人数只能递减或持平，结果无法解释原因。","Measure conversion and loss for a single cohort and time window. Stage counts cannot rise. The figures do not establish cause."],
  "lead-triage":["按已授权的匿名意向信号排列人工复核优先级。后续联系仍需独立核对授权。","Prioritize manual reviews using authorized anonymous intent signals. Verify consent separately before making contact."],
  outreach:["按同意状态、退订、分群与冷却期筛选外联候选。发送还需独立审批、渠道配置和接收端去重。","Filter a proposed audience by consent, suppression, segment and cooldown. Delivery requires approval, a configured channel and recipient deduplication."],
  "page-review":["抽查最多 100 个已发布页面的标题长度和空摘要。确认后的写动作仅创建未发布草稿。","Check title length and missing summaries in up to 100 published pages. The confirmed write action creates an unpublished draft."],
  revenue:["按币种分别汇总已结算的实收、退款和费用。以最小货币单位输入，净额不能当作利润。","Group settled captures, refunds and fees by currency. Supply minor currency units. Net receipts differ from profit."],
  "seo-audit":["在最多 100 个已发布页面中查找缺失、超长或重复的元数据。先核对 page 模型中的 SEO 字段。","Check up to 100 published pages for missing, long or duplicate metadata. Verify the SEO fields on your page schema first."]
};
export const {templates,modules,templatesRef,modulesRef}=catalog;
export function labels(locale:'zh'|'en'){
  const t=(zh:string,en:string)=>locale==='zh'?zh:en;
  return {t,detail:(name:string)=>guides[name][locale==='zh'?0:1],prefix:t('','/en')};
}
