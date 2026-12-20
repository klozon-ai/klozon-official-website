import type { products } from './products';
import type { icons } from './navigation';
import type { Locale } from './i18n';

export type Feature = (typeof products)[number]['id'];
type Story = {
  shop: 'flowers' | 'bakery' | 'camp';
  icon: keyof typeof icons;
  example: string;
  title: string;
  benefit: string;
  request: string;
  steps: [string, string, string];
  check: string;
};
export function stories(locale: Locale): Record<Feature, Story> {
  const t = (cn: string, en: string) => (locale === 'zh' ? cn : en);
  return {
    engine: {
      example: t('官网接手报告', 'Site readiness report'),
      shop: 'bakery',
      icon: 'terminal',
      title: t('接手旧站，先做一次体检', 'Check a site before taking over'),
      benefit: t(
        '换了负责人，也能知道网站现在能不能用，还有哪些准备没做完。',
        'Find out what works and what still needs attention when a website changes hands.',
      ),
      request: t(
        '我刚接手面包店官网。帮我检查能否在本地预览，把缺少的东西按优先级列出来，先不要改网站。',
        'I just took over our bakery site. Check whether I can preview it locally. List missing items in priority order without changing anything.',
      ),
      steps: [
        t('找到面包店官网，核对当前身份', 'Confirm the bakery site and current identity'),
        t('检查启动条件，发现预览工具未安装', 'Find a missing preview dependency'),
        t('交付检查清单，等待店主确认安装', 'Send the checklist for approval before installation'),
      ],
      check: t(
        '提供项目目录和访问许可。确认报告写的是你的店，能区分已通过、待补充和没有权限检查的项目。',
        'Provide the project folder and access. Check the site name and separate completed, missing and inaccessible items.',
      ),
    },
    architecture: {
      example: t('亲子观星夜计划', 'Stargazing night plan'),
      shop: 'camp',
      icon: 'compass',
      title: t('把一句想法变成行动清单', 'Turn an idea into a plan'),
      benefit: t(
        '先弄清 AI 能做哪些事、哪些需要你决定，再开始准备活动。',
        'See what the assistant can do and what needs your decision before planning a campaign.',
      ),
      request: t(
        '我想在营地举办亲子观星夜。请先查看网站支持哪些操作，把准备工作分成你能做的、缺资料的和需要我授权的三类。',
        'We want a family stargazing night. Check available site actions and separate what you can do, what needs information and what needs approval.',
      ),
      steps: [
        t('拆分目标：活动介绍、报名、提醒', 'Identify the page, sign-up and reminder tasks'),
        t('核对工具：能写草稿，尚未接入短信', 'Drafting is available. SMS is not connected'),
        t('请负责人确认日期和报名方式', 'Ask for the date and sign-up method'),
      ],
      check: t(
        '提供活动目标和可用资料。核对清单是否标明每项工作的负责人，缺少工具时不能声称已完成。',
        'Share the event goal and materials. Check that each task has an owner and unavailable tools are clearly identified.',
      ),
    },
    schema: {
      example: t('海盐卷上架检查', 'Sea salt roll checklist'),
      shop: 'bakery',
      icon: 'schema',
      title: t('上新前查漏补缺', 'Catch missing product details'),
      benefit: t(
        '给每款新品设定必填项，避免把缺少名称、价格或规格的商品放上货架。',
        'Require the right details so incomplete listings are caught before launch.',
      ),
      request: t(
        '面包店要上新海盐卷。请按店里的商品规则检查这份资料，把缺少的价格、规格和过敏原说明列给我。不要猜，也不要改价。',
        'We are adding sea salt rolls. Check the listing against our rules for price, size and allergen details. Flag gaps without guessing or changing prices.',
      ),
      steps: [
        t('读取商品要求：名称、规格、售价', 'Read the required name, size and price fields'),
        t('海盐卷 · 4 个装 · 售价未填写', 'Sea salt rolls · Pack of four · Price missing'),
        t('暂停录入，请店主补充售价', 'Hold the listing until the owner supplies a price'),
      ],
      check: t(
        '先让团队把必要字段设为必填。用一份缺少价格的样本验证，确认错误指向具体字段。资料本身的准确性仍需人工核对。',
        'Ask your team to mark required fields. Test a missing price and check the error identifies it. People still verify the facts.',
      ),
    },
    api: {
      example: t('团体预约申请', 'Group booking request'),
      shop: 'camp',
      icon: 'code',
      title: t('按自己的规则接收预约', 'Handle booking requests your way'),
      benefit: t(
        '把线上申请和工作人员确认分开，避免客户提交表单就误以为已经订好。',
        'Separate a booking request from a confirmed stay so guests know where they stand.',
      ),
      request: t(
        '营地需要一个团体预约入口。请用测试资料演示提交人数和日期、生成待确认记录、由工作人员复核的过程。不要锁定真实营位。',
        'Design a group booking request for our campsite. Use test dates and group sizes to show submission, pending review and staff confirmation. Do not reserve real pitches.',
      ),
      steps: [
        t('示例申请：周六，8 人', 'Sample request: Saturday, eight guests'),
        t('检查日期和人数，生成待确认记录', 'Validate the date and size. Save as pending'),
        t('前台看到申请，等待人工核对营位', 'Reception reviews availability before confirmation'),
      ],
      check: t(
        '需要团队配置预约表单、处理规则和工作人员权限。用测试申请核对失败时不会留下半条记录，真实库存需另外接入。',
        'Your team configures the form, rules and staff access. Test that failed submissions leave no partial entry. Inventory needs a separate integration.',
      ),
    },
    sdk: {
      example: t('春日花束改版', 'Spring collection redesign'),
      shop: 'flowers',
      icon: 'browser',
      title: t('换了页面，花束资料不用重填', 'Reuse content across designs'),
      benefit: t(
        '首页和详情页读取同一份花束资料，改版时减少重复录入。',
        'Use one bouquet record for the homepage and detail page, even after a redesign.',
      ),
      request: t(
        '把已经发布的春日花束接入新首页和详情页。首页展示图片和名称，详情页再显示养护说明。先给我手机和电脑预览。',
        'Use our published spring bouquet on the new homepage and detail page. Show a photo and title on both, with care instructions on the detail page. Preview mobile and desktop.',
      ),
      steps: [
        t('找到已发布的春日花束', 'Locate the published spring bouquet'),
        t('首页展示花束图和名称', 'Show its image and name on the homepage'),
        t('详情页补充换水和修剪说明', 'Include water and trimming tips on the detail page'),
      ],
      check: t(
        '提供已发布的资料和前端项目。接入后对比两个页面，并确认未发布草稿没有出现在公开页面。',
        'Share the published record and frontend project. Compare both pages and confirm drafts stay private.',
      ),
    },
    content: {
      example: t('母亲节首页预览', 'Mother’s Day preview'),
      shop: 'flowers',
      icon: 'pen',
      title: t('先看新版，再决定发布', 'Preview changes before publishing'),
      benefit: t(
        '为节日活动准备新页面，顾客仍然看到当前版本。',
        'Prepare a seasonal update while visitors keep seeing the current page.',
      ),
      request: t(
        '请给花店首页准备母亲节预订文案，保留现有联系方式。列出新旧差异，给我一个预览，截止日期没确认就留作待办。',
        'Draft a Mother’s Day preorder update for our florist homepage. Keep contact details, show the differences and provide a preview. Flag the deadline if unknown.',
      ),
      steps: [
        t('当前首页：当季花束，到店自取', 'Live: Seasonal bouquets for pickup'),
        t('预览新版：母亲节花束接受预订', 'Preview: Mother’s Day bouquet preorders'),
        t('预订截止日期待确认，线上版未变', 'Deadline pending. The live page is unchanged'),
      ],
      check: t(
        '提供原页面和活动资料。对照预览与公开页面，核对日期、价格和联系方式，再交给有权限的人发布。',
        'Provide the page and event brief. Compare preview and live versions. Check dates, prices and contacts before a publisher acts.',
      ),
    },
    mcp: {
      example: t('宠物入住问答', 'Pet policy lookup'),
      shop: 'camp',
      icon: 'plug',
      title: t('让常用的 AI 读懂网站', 'Connect your preferred assistant'),
      benefit: t(
        '在支持接入的 AI 工具里查找官网资料，回答问题时可以追溯来源。',
        'Look up site information in a compatible AI tool and trace answers to their source.',
      ),
      request: t(
        '请用只读权限检查营地官网，帮我找出带宠物入住的规定，附上来源页面。没查到就告诉我，不要替我承诺。',
        'Use read-only access to find our campsite pet policy. Cite the source page. If the answer is missing, tell me without making a promise.',
      ),
      steps: [
        t('连接已授权的只读查询工具', 'Connect the authorized read-only tools'),
        t('检索入住须知和常见问题', 'Search guest policies and FAQs'),
        t('返回相关原文，标出未说明的例外', 'Return source text and flag unanswered exceptions'),
      ],
      check: t(
        '需要支持 MCP 的 AI 工具和独立只读身份。点开来源复核答案，确认助手没有获得写入或发布权限。',
        'Use an MCP-compatible assistant with a separate read-only identity. Verify sources and confirm it cannot write or publish.',
      ),
    },
    workflows: {
      example: t('周一新品巡检', 'Monday product review'),
      shop: 'bakery',
      icon: 'flow',
      title: t('每周一，提醒我检查新品', 'Schedule a weekly product check'),
      benefit: t(
        '把反复做的巡检交给助手，按时收到待确认清单。',
        'Delegate recurring reviews and get a checklist of items that need a decision.',
      ),
      request: t(
        '每周一早上八点检查面包店的新品页，找出缺图和过期活动。先用本周页面试跑一次，给我检查报告，等我批准后再开启每周任务。',
        'Check new bakery listings for missing photos or expired offers at 8 am every Monday. Run a trial first and show me the report. Wait for approval before scheduling.',
      ),
      steps: [
        t('周一 08:00 · 读取新品页', 'Monday 08:00 · Read the latest listings'),
        t('标出缺少照片的核桃面包', 'Flag the walnut loaf with no photo'),
        t('汇总待办，交给店主审核', 'Queue the checklist for owner review'),
      ],
      check: t(
        '先配置检查规则、时区、执行身份和常驻进程。核对下次时间与本次运行记录。邮件或消息提醒需要单独接入。',
        'Configure checks, time zone, runner and worker. Verify the next run and recent history. Email or messaging needs its own connection.',
      ),
    },
    team: {
      example: t('亲子周末筹备', 'Family weekend planning'),
      shop: 'camp',
      icon: 'team',
      title: t('把一场活动分给多个助手', 'Split a campaign across assistants'),
      benefit: t(
        '一位核对资料，一位整理问题，审核后再交给写稿助手。',
        'One assistant checks facts while another collects questions. A writer gets reviewed material.',
      ),
      request: t(
        '请为营地亲子周末安排分工。一位助手核对设施，另一位整理家长常问的问题。两份结果都审核通过后，再写活动介绍。先把人员和任务清单给我。',
        'Plan a family weekend at our camp. Have one assistant check facilities and another gather parent FAQs. Draft the invitation only after both are reviewed. Show me assignments first.',
      ),
      steps: [
        t('资料助手核对洗浴和餐饮设施', 'Researcher checks showers and dining'),
        t('问答助手同时整理家长疑问', 'FAQ assistant gathers questions in parallel'),
        t('独立审核两份结果，再交给撰稿人', 'Review both results before writer handoff'),
      ],
      check: t(
        '需要已注册的独立助手、审核人和接单工具。核对两份成果来源；任一未通过时不要进入写稿环节。',
        'Register separate assistants, a reviewer and task hosts. Check both sources and hold writing if either is rejected.',
      ),
    },
    modules: {
      example: t('花束养护小贴士', 'Bouquet care tips'),
      shop: 'flowers',
      icon: 'blocks',
      title: t('给花店加一个页面检查工具', 'Add a page review tool'),
      benefit: t(
        '按自己的商品特点调整检查规则，保留一份能继续修改的工具源码。',
        'Adapt checks to your products and keep an editable copy of the tool.',
      ),
      request: t(
        '请检查花店是否适合使用页面审核模块。把检查对象调整为花束介绍，找出缺少养护说明的页面，先用样本验证，不要修改商品。',
        'Check whether the page review module fits our florist site. Adapt it to flag bouquets without care instructions. Test on samples without editing products.',
      ),
      steps: [
        t('核对模块需要读取的资料', 'Review what the module needs to read'),
        t('适配花束字段，增加养护说明检查', 'Map bouquet fields and add a care check'),
        t('用有说明和无说明的样本分别测试', 'Test with and without care instructions'),
      ],
      check: t(
        '需要先安装并适配模块，养护说明是自定义规则。核对权限、样本结果和误报，再考虑批量检查。',
        'Install and adapt the module. Care instructions are a custom rule. Check permissions, samples and false positives before wider use.',
      ),
    },
    security: {
      example: t('新店员入职', 'Staff onboarding'),
      shop: 'flowers',
      icon: 'check',
      title: t('让店员写稿，店主把关', 'Let staff draft and owners approve'),
      benefit: t(
        '把准备文案和正式发布分给不同的人，减少误操作。',
        'Give drafting and publishing to different people to prevent accidental releases.',
      ),
      request: t(
        '花店新店员只需要写花束介绍。请核对他的账号能否保存草稿、是否被禁止发布。先给权限报告，不要直接改权限。',
        'Our new florist only needs to write bouquet descriptions. Check whether they can save drafts but cannot publish. Report permissions without changing them.',
      ),
      steps: [
        t('核对店员的站点和岗位', 'Verify the staff member’s site and role'),
        t('检查保存草稿所需的权限', 'Check that saving drafts is allowed'),
        t('发布权限未授予，交店主确认', 'Publishing is not granted. Refer to the owner'),
      ],
      check: t(
        '需由有授权的管理者核对实际身份。用测试草稿验证可以保存、发布被拒绝。不要把管理员凭证发给助手。',
        'An authorized manager checks the identity. Verify a test draft can be saved but publication is denied. Keep admin credentials private.',
      ),
    },
    changes: {
      example: t('商品规格改版', 'Product size update'),
      shop: 'bakery',
      icon: 'branch',
      title: t('改版前先看影响范围', 'See what a redesign affects'),
      benefit: t(
        '在更改商品信息结构前，先查哪些页面和工具也要跟着改。',
        'See which pages and tools depend on the product details you plan to change.',
      ),
      request: t(
        '我们想把面包的规格拆成重量和份数。请列出受影响的页面和检查工具，保留原规格做过渡，准备预览和回退方案。先不要切换。',
        'We want separate weight and serving fields for bread. List affected pages and checks, keep the original size during transition and prepare a preview and rollback plan. Do not switch yet.',
      ),
      steps: [
        t('找到使用原规格的商品卡片', 'Find cards using the original size'),
        t('保留原字段，试加重量和份数', 'Trial weight and servings alongside size'),
        t('比较两个版本，交付回退方案', 'Compare versions and prepare rollback'),
      ],
      check: t(
        '提供改版计划和备份。独立审核前后产物并演练回退。恢复代码不会自动撤销数据变更。',
        'Provide a proposal and backup. Review both versions independently and rehearse rollback. Reverting code does not undo data changes.',
      ),
    },
    recovery: {
      example: t('周报延误排查', 'Late report review'),
      shop: 'camp',
      icon: 'pulse',
      title: t('查清任务为什么卡住', 'Find out why work stopped'),
      benefit: t(
        '分清是等审核、没人接单，还是执行中断，避免重复处理。',
        'Distinguish pending reviews, unclaimed tasks and interrupted runs before repeating work.',
      ),
      request: t(
        '营地周报没有按时交付。请查最后成功的一步、谁在等待谁、有没有已经发出的消息，给我恢复建议。先不要重试或补发。',
        'Our campsite report is late. Find the last successful step, who is waiting and whether any messages were sent. Suggest recovery without retrying or resending.',
      ),
      steps: [
        t('周报收集已完成', 'Report collection finished'),
        t('发现审核任务尚未处理', 'Find the pending review request'),
        t('建议联系审核人，无需重复生成', 'Ask the reviewer rather than recreating the report'),
      ],
      check: t(
        '使用对应的运行和观察身份检查历史。接管前先核实外部回执，确认没有重复发送风险。',
        'Inspect history under the runner and observer identities. Check external receipts before any takeover.',
      ),
    },
    fleet: {
      example: t('假期营业时间', 'Holiday opening hours'),
      shop: 'flowers',
      icon: 'sites',
      title: t('一次巡检，多家门店', 'Check several stores together'),
      benefit: t(
        '统一检查各门店网站，分开显示异常和暂时无法访问的分店。',
        'Review store sites together and distinguish content problems from access issues.',
      ),
      request: t(
        '请逐站核对已授权花店的节日营业时间，按门店分别列出一致、缺失和无法访问的页面。不要相互复制资料。',
        'Check holiday hours across authorized florist sites. List matching, missing and inaccessible pages by store. Do not copy records between sites.',
      ),
      steps: [
        t('东店 · 已核对营业时间', 'East · Hours confirmed'),
        t('西店 · 缺少节日安排', 'West · Holiday hours missing'),
        t('南店 · 未获授权，单独标记', 'South · No access, reported separately'),
      ],
      check: t(
        '每个站点需要独立数据库和授权。提供门店名单与正确时间表，确认未检查的站点没有计入通过。',
        'Each site needs separate data and access. Supply store hours and check that unreviewed stores are not counted as passed.',
      ),
    },
    deployment: {
      example: t('开业网站预检', 'Pre-launch checks'),
      shop: 'bakery',
      icon: 'cloud',
      title: t('开店前，先验收网站', 'Review the site before launch'),
      benefit: t(
        '正式对外开放前，在自己的环境里看一遍网站，提前发现缺失的配置。',
        'Preview the site in your environment and catch missing settings before launch.',
      ),
      request: t(
        '面包店准备开业，请帮我检查网站能否交付。准备本地预览，核对菜单、营业时间、手机布局和联系入口。列出上线还缺什么，不要对外部署。',
        'Check whether our bakery site is ready for launch. Preview the menu, hours, mobile layout and contact links locally. List remaining steps without deploying publicly.',
      ),
      steps: [
        t('检查网站文件和运行条件', 'Check files and runtime requirements'),
        t('预览电脑端和手机端菜单', 'Preview desktop and mobile menus'),
        t('交付预览，正式域名待确认', 'Deliver the preview. Domain still pending'),
      ],
      check: t(
        '需要可信项目、构建环境和部署授权。请用真实设备核对预览。检查通过不代表域名已经切换。',
        'A trusted project, build environment and deployment access are required. Check a real device. Passing a check does not switch the domain.',
      ),
    },
  };
}

export function sections(locale: Locale): { id: string; label: string; items: Feature[] }[] {
  const t = (zh: string, en: string) => (locale === 'zh' ? zh : en);
  return [
    {
      id: 'build',
      label: t('搭好网站', 'Build a site'),
      items: ['engine', 'architecture', 'schema', 'api', 'sdk'],
    },
    {
      id: 'operate',
      label: t('做好日常运营', 'Run daily operations'),
      items: ['content', 'workflows', 'team', 'modules', 'mcp'],
    },
    {
      id: 'review',
      label: t('管好权限与交付', 'Stay in control'),
      items: ['security', 'changes', 'recovery', 'fleet', 'deployment'],
    },
  ];
}
