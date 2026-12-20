import type { Locale } from './i18n';
import type { guides } from './solution-guides';

type Scenario = ReturnType<typeof guides>[number][0];
type Brief = { goal: string; materials: string; result: string; request: string };

export function briefs(locale: Locale): Record<Scenario, Brief> {
  const t = (zh: string, en: string) => (locale === 'zh' ? zh : en);
  const plan = (goal: string, materials: string, result: string, request: string) => ({
    goal,
    materials,
    result,
    request,
  });
  return {
    company: plan(
      t('搭建企业官网', 'Launch a company site'),
      t('品牌介绍、服务清单和几张照片', 'A short introduction, services and a few photos'),
      t(
        '一版能预览的首页，客户可以从这里了解服务、找到咨询入口。',
        'A homepage preview that explains your services and shows visitors how to get in touch.',
      ),
      t(
        '我经营一家【业务类型】，想吸引【目标客户】。请根据我提供的资料做一版官网首页，讲清楚我们能帮客户做什么、有哪些服务、怎样咨询。把最重要的服务放在首屏，手机上也要方便查看。',
        'I run a 【business type】 serving 【audience】. Use my materials to draft a homepage explaining how we help, our services and how to contact us. Put the main service up front and make it easy to browse on a phone.',
      ),
    ),
    saas: plan(
      t('介绍我的软件', 'Explain my software'),
      t('功能清单、套餐和试用地址', 'Features, plans and a trial link'),
      t(
        '一页能看懂差异的套餐介绍，以及可以逐个核对的试用入口。',
        'A product page that helps people compare plans and find the right trial link.',
      ),
      t(
        '请根据【产品名称】的功能说明和价格表，为【客户群体】写一页产品介绍。先用一个具体的使用场景解释它能解决的问题，再比较不同套餐，列出适合谁、费用及试用入口。不要自行编写折扣或客户评价。',
        'Use the feature list and pricing for 【product】 to draft a page for 【audience】. Start with a concrete use case, compare plans by audience and cost, then link to the trial. Do not invent discounts or testimonials.',
      ),
    ),
    docs: plan(
      t('做一套使用指南', 'Write a help center'),
      t('产品说明和客户常问的问题', 'Product notes and frequent questions'),
      t(
        '从第一次使用到遇到问题的操作指南，附上需要补充的资料。',
        'Step-by-step instructions, troubleshooting tips and a list of gaps.',
      ),
      t(
        '请把【产品】的说明整理成适合第一次使用的人阅读的帮助中心。优先写最常被问到的三个任务。每一步都说明点哪里、会看到什么、没成功怎么办。没有依据的步骤先向我提问。',
        'Turn the notes for 【product】 into a help center for first-time users. Start with the three most common tasks. Explain what to click, what to expect and how to recover. Ask about any step the notes do not cover.',
      ),
    ),
    knowledge: plan(
      t('整理文章和问答', 'Organize a knowledge base'),
      t('可公开的文章、问答和主题清单', 'Public articles, questions and topics'),
      t(
        '按读者问题分类的知识库目录，一篇示例文章和相关推荐。',
        'A topic index, a sample article and related reading.',
      ),
      t(
        '把我提供的【领域】文章和问答，按读者想解决的问题重新分类。合并重复主题，为每类写一句介绍，再选一篇整理成可预览的文章并推荐相关阅读。未公开材料请单独列出。',
        'Organize my 【topic】 articles and FAQs around readers’ questions. Merge overlapping topics, introduce each category and prepare a sample article with related reading. Keep private material separate.',
      ),
    ),
    commerce: plan(
      t('开一家线上商店', 'Set up a storefront'),
      t('商品照片、规格、价格和配送说明', 'Product photos, variants, prices and shipping terms'),
      t(
        '商品列表和详情页预览，另列收款、库存和配送需要接入的服务。',
        'Catalog and item previews, plus a checklist for payments, inventory and delivery.',
      ),
      t(
        '我想在网上卖【商品】。请根据我的商品资料设计分类、列表和一个详情页，写清规格、价格和配送方式。列出从选购到结账还缺少哪些条件，只演示购物流程，不要下单或扣款。',
        'I want to sell 【products】 online. Prepare collections, a catalog and a sample detail page using my photos, variants, prices and delivery terms. List what is missing for checkout. Do not place an order or charge anyone.',
      ),
    ),
    fleet: plan(
      t('管理多个品牌站', 'Manage several brands'),
      t('已授权的站点名单及各品牌规范', 'Authorized sites and brand guidelines'),
      t(
        '按品牌分开的检查报告，清楚标出已检查和无法访问的站点。',
        'Separate reviews for each brand, including inaccessible sites.',
      ),
      t(
        '我负责【品牌名单】的网站。请逐站核对首页的品牌名、联系方式和最新活动，按站点列出需要修改的内容和理由。只检查已授权站点，不要跨品牌复制资料。',
        'I look after 【brands】. Check each authorized homepage for branding, contact details and current campaigns. Report proposed corrections and reasons by site. Never copy data across brands.',
      ),
    ),
    editorial: plan(
      t('更新网站内容', 'Update my website'),
      t('活动信息、目标读者和原页面', 'Event details, readers and the current page'),
      t(
        '可对比的新旧文案，确认前线上内容保持原样。',
        'A before-and-after draft that keeps the live page unchanged.',
      ),
      t(
        '我们准备举办【活动名称】，目标读者是【人群】。请参考官网语气，写一版首页活动介绍和一篇活动详情，说明适合谁、何时参加、需要准备什么。标出未确认的信息，附上新旧内容对比。',
        'We are hosting 【event】 for 【audience】. Match our website’s tone and draft a homepage announcement and an event page. Explain who it suits, when to attend and what to bring. Flag unknowns and show a comparison.',
      ),
    ),
    discovery: plan(
      t('让客户更容易搜到我', 'Improve search visibility'),
      t('网站地址和客户常用的搜索词', 'Your website and phrases customers search for'),
      t(
        '一份按优先级排列的页面改进清单，附标题和摘要建议。',
        'An ordered list of pages to improve with suggested titles and summaries.',
      ),
      t(
        '我的客户经常搜索【关键词】。请检查官网哪些页面能回答他们的问题，标出标题不清楚、摘要重复或缺少答案的地方。选出最值得先改的三页并写出修改示例。没有真实搜索数据时不要预测排名。',
        'Customers search for 【phrases】. Check which pages answer those questions. Flag unclear titles, repeated descriptions and missing information. Draft edits for up to three priority pages. Do not predict rankings without evidence.',
      ),
    ),
    leads: plan(
      t('跟进客户咨询', 'Review inquiries'),
      t('已获授权、隐去个人信息的咨询记录', 'Authorized inquiries with personal details removed'),
      t(
        '按意向排序的跟进清单和回复草稿，发送前由你确认。',
        'A prioritized follow-up list with replies you can review before sending.',
      ),
      t(
        '请整理【时间范围】内获准处理的匿名客户咨询，按客户需求和紧急程度排序。对每条列出已知需求、需要补问的内容并拟一条简短回复。排除未同意联系或已退订的人，不要发送消息或修改客户档案。',
        'Review authorized, anonymized inquiries from 【period】 by need and urgency. Summarize the request, list open questions and draft a brief reply. Exclude anyone without consent or who opted out. Do not send messages or change records.',
      ),
    ),
    conversion: plan(
      t('找出客户在哪一步离开', 'Find where visitors leave'),
      t('同一时段、同一批访客的匿名数据', 'Anonymous counts for the same group and period'),
      t(
        '一张从访问到咨询的流失表，以及一个可以验证的改进建议。',
        'A breakdown of drop-off from visit to inquiry, with one testable change.',
      ),
      t(
        '请用我提供的【时间范围】匿名数据，比较访问首页、查看详情、提交咨询的人数，先确认统计的是同一批人。找出流失最多的一步，给出一个改进实验和评估方法。缺少数据时直接指出，不要估算。',
        'Use my anonymized counts for 【period】 to compare visits, detail views and inquiries. Check that the groups match. Identify the largest drop, suggest one experiment and define how to measure it. Report missing data instead of estimating.',
      ),
    ),
    team: plan(
      t('安排每周运营分工', 'Plan weekly operations'),
      t('运营目标、参与人员和审核人', 'Goals, team members and a reviewer'),
      t(
        '一周的任务分工、交付时间和验收标准，执行前先确认权限。',
        'A weekly plan with owners, deadlines, review criteria and access checks.',
      ),
      t(
        '我们这周的目标是【业务目标】。请把网站巡检、内容起草和结果复核分给有权限的不同 AI 助手，写清每项任务的负责人、时间、交付物和验收标准。缺少执行人或权限时单独标记，先给我计划，不要开启定时任务。',
        'Our goal this week is 【goal】. Propose separate authorized AI assistants for site checks, writing and review. Specify owners, deadlines, deliverables and acceptance criteria. Flag missing roles or access. Do not start a schedule.',
      ),
    ),
    clients: plan(
      t('接入 App 和小程序', 'Connect apps and mini programs'),
      t('产品类型、公开字段与现有客户端', 'Product, public fields and existing clients'),
      t(
        '一份共享数据模型、两个端的示例请求和权限清单。',
        'One shared data model, sample calls for both clients and an access checklist.',
      ),
      t(
        '我要让【产品】的 App 和微信小程序读取同一份公开数据。请核对已有契约，说明需要哪些字段和权限，给出两个客户端的请求示例及预期结果。只用示例数据，管理凭证留在服务端。',
        'My 【product】 app and WeChat mini program should read the same public data. Check existing contracts and propose fields, permissions, sample requests and responses for both clients. Use sample data only. Keep privileged credentials on the server.',
      ),
    ),
    custom: plan(
      t('定制业务流程', 'Design a custom process'),
      t('现有表单、办理步骤和审核规则', 'A sample form, process steps and review rules'),
      t(
        '一份流程草图和示例表单，提前看清哪些步骤需要人工确认。',
        'A proposed process and example form with explicit human checkpoints.',
      ),
      t(
        '我想把【业务流程】搬到网站上。请根据现有办理步骤，帮我画出从客户提交信息到工作人员确认的流程，列出必要的表单项、负责人和异常处理办法。先用示例资料演示，不要操作真实客户数据。',
        'I want to move 【process】 online. Map the steps from a customer submitting information to staff approval. List essential form fields, owners and exceptions. Demonstrate with examples only and leave customer records untouched.',
      ),
    ),
  };
}
