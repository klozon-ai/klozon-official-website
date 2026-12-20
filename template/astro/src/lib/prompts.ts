import type { Locale } from './i18n';
export function installPrompt(locale: Locale) {
  return locale === 'zh'
    ? '请为当前 AI Agent 安装 Klozon Skills。先检查已安装的 Skills 和 klz 版本。用 npx skills add klozon-ai/klozon-skills --list 核对官方清单，说明安装范围，经我确认后为当前客户端补齐 klozon、klozon-fullstack、klozon-growth 和 klozon-orchestrator。如果没有 klz，请根据 https://github.com/klozon-ai/klozon-releases 提供本机安装方案，确认后再装。最后运行 klz version --format json，验证四个 Skills 是否可用，告诉我是否需要重启会话。不创建项目，不发布内容。'
    : 'Set up Klozon Skills for this AI agent. Check existing skills and klz first. Verify the official list with npx skills add klozon-ai/klozon-skills --list. Explain the scope and ask before installing missing skills for this client only (klozon, klozon-fullstack, klozon-growth, klozon-orchestrator). If klz is missing, propose a compatible install from https://github.com/klozon-ai/klozon-releases and wait for approval. Run klz version --format json, verify all four skills and tell me if a session restart is needed. Do not create a project or publish anything.';
}
export function flowerTasks(locale: Locale) {
  const t = (zh: string, en: string) => (locale === 'zh' ? zh : en);
  return [
    [
      t('做第一版', 'First build'),
      t(
        '用 Klozon 在新的本地目录做一个「Flora 花店」取花页，展示向日葵、郁金香和周末 10:00 至 18:00 的取花时间。让取花时间来自一条可复用的内容记录。只用本地测试数据，启动预览，给我链接和记录标识，不部署到公网。',
        'Use Klozon in a new local folder to build a Flora pickup page featuring sunflowers and tulips. Store weekend hours (10:00 to 18:00) in one reusable record. Use local test data only. Start a preview and share the URL and record identifier. Do not deploy.',
      ),
      t('本地预览和记录标识', 'Local preview and record ID'),
    ],
    [
      t('接入多端', 'Connect clients'),
      t(
        '在刚才的 Klozon 花店项目里，核对取花时间的字段和公开读取条件。给出 App 和微信小程序读取同一条记录的请求代码，用本地接口实测，标出返回时间。缺少可公开读取的记录时先说明，不在客户端放管理凭证。',
        'In the Klozon Flora project, check the pickup fields and public access. Provide app and WeChat mini program code to read the same record. Test the local API and report the hours. Flag missing public data. Keep admin credentials out of clients.',
      ),
      t('两段请求示例和接口实测结果', 'Two code examples and API test results'),
    ],
    [
      t('调整时间', 'Edit hours'),
      t(
        '用 Klozon 把 Flora 周末取花截止时间从 18:00 延到 20:00。核对各端共用的记录，准备修订，给我前后对比和预览。不要发布。若还没有可修订的已发布记录，只给出拟修改内容。',
        'Use Klozon to extend weekend pickup at Flora from 18:00 to 20:00. Verify the shared record, prepare a revision and show a diff and preview without publishing. If no published record exists, just show the proposed changes.',
      ),
      t('改动对比和待审草稿', 'Changes for review'),
    ],
    [
      t('每周巡检', 'Weekly review'),
      t(
        '用 Klozon 对 Flora 做一次只读巡检。对比取花页和公开接口的营业时间，检查咨询入口，不提交表单。列出问题、证据、建议和未检查项。起草每周五的巡检计划，不启动调度。',
        'Run a read-only Klozon review for Flora. Compare the pickup page with public API hours and inspect the contact link without submitting anything. List evidence, issues, fixes and skipped checks. Draft a Friday review plan without enabling a schedule.',
      ),
      t('检查报告和待确认的周计划', 'Review report and proposed weekly schedule'),
    ],
  ];
}
