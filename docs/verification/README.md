# 官网本地验收 · 2026-12-20

本机 macOS arm64，Node 24.15.0，pnpm 12.16.1，KLZ 1.0.0 d93688e。保留原官网提交 a26bef9 和 Astro SSR 工作区。未推送、上线、发包、发送消息或触发真实交易。

> 后续更新见[本地常驻运行验收](local-handoff.md)。下文记录改版完成时的基线，后续调度和令牌状态以新报告为准。

## 数据和工程

- 迁移前使用 SQLite 一致性备份并保存工作区归档。私有目录 backups/v1-aw5mWC，文件权限 0600，SHA256SUMS 复验通过。恢复副本和开发库均完成迁移至 0018。重复迁移无变更。仅限授权者恢复。停写后先在新目录还原匹配的归档和 site.db，确保不复用旧 WAL，再检查记录、身份和版本。
- 官网原有 3 条已发布内容。home 和 site-config 经单条修订、试算、开发库确认发布，前一版留在修订历史。about 保留原记录，历史链接指向官网案例。没有改动生产数据。首次克隆脚本在空目录验证，第二次运行拒绝覆盖。
- pnpm install --frozen-lockfile、Biome、3 项单元测试、Astro 类型检查、生产构建、doc drift、klz doctor 与 deploy 诊断、change plan 通过。发布检查包含两种 Schema、两项模板依赖、两个模块及夹具、两条工作流。官网无业务写路由，release 将该项标记跳过。独立 route check 返回空列表，示例工作区验证实际声明式路由和命名视图。
- 正式 CLI 经 discovery 核对 150 个操作和 37 项 MCP 映射。四个安装 Skills 检查 507 个示例，零问题。阶段清单中 P0–P2、P4 为按时间线归类，见[能力矩阵](../audit/matrix.md)。
- 文档共 16 分区、每种语言 202 篇正文和一个入口，含 12 个实验、19 条 HTTP 注册展开结果和 6 个 SDK 包。提供 Markdown、llms.txt、llms-full.txt 和分语言检索索引。已验证参数和双语结构。没有逐项实写 150 个操作，也没有在所有系统上手工运行全部示例。
- 从官方 npm registry 安装六个 SDK 和 Starter 1.0.0，核对 dist/index.js 与 dist/index.d.ts 一致，SDK 仓库 44 个测试及类型检查通过，六个文档示例编译通过。未启动 Next、Nuxt 和 SvelteKit 的完整生产应用。Starter 三项测试通过，Base 和 Blank 各自在独立目录执行 site attach 和发布检查。
- 8 个正式模板按摘要构建，保留 24 张真实预览。9 个模块共 21 个夹具、11 个动作，写草稿动作只做试算。独立交易与回执服务 Go 测试通过。receipt-smoke.py 使用回环服务和独立授权，验证服务就绪、幂等重放、冲突拒绝，不接真实支付。

## 运行与交付

- [运行演练](operations.md)覆盖修订与回退、MCP、权限拒绝、并行任务、心跳、审核和运行快照。最后一次 ops-smoke.py 在临时站点完成了 daily 与 editorial、连续轮询和当前凭证 doctor --intent handoff，再暂停调度并验证隔离恢复。
- 官网开发库已创建六个受限身份，24 小时凭证在受忽略的 backups/private-ops，未提交。web-runner 预检两条工作流 ready。实际运行 page-review.audit 和 seo-audit.audit 各抽取两条页面记录，返回零发现。样本不代表整个域名的 SEO 表现。
- 官网开发库未启用正式调度，也没有保持常驻 Worker。该身份的 handoff 如实报告 SCHEDULE_INACTIVE、WORKER_UNVERIFIED 和 FIRST_DELIVERY_PENDING。尚未接入真实搜索、访问、转化和财务数据。
- 正式版 d93688e 在官网副本 change check 失败。[缺陷记录](../audit/issues.md)描述复现与处理。引擎本地 e52eee4 的 go test ./...、构建、preflight、phase1、phase2、fleet、impact 集成脚本通过。用该构建在官网恢复副本完成双构建、独立审批、应用、冻结交付导出、独立回退审批、回退及先前产物复验。正式安装未被替换。
- 未对生产部署、Windows/Linux 实机、远程 PostgreSQL/MySQL、S3、真实客户数据或商业模型做端到端验收。多身份测试使用受控输入。外部站点可用性不属于内部链接报告。

## 页面与性能

最终 pnpm run check:release 退出 0。检查 490 个双语页面、3,370 个去重链接目标，含锚点、Markdown、图片、搜索索引、SEO 和 JSON-LD，零失败。Chrome 五种视口 360、390、768、1280、1440，共 70 次页面检查。覆盖深浅主题、双语切换、搜索、复制、交互演示与移动导航。控制台、网络和水平溢出零异常。桌面及移动代表路径执行 axe WCAG 2 A/AA 与 2.1 AA 自动规则，零命中。另测三个非法路径 404，API 中断后首页 503 且文档仍可访问。

首页 Lighthouse 13.9.1 本机移动模拟的性能、可访问性、最佳实践和 SEO 均为 100。LCP 0.9 秒，CLS 0，TBT 0 毫秒。[原始摘要](lighthouse.json)仅代表本次本机实验。尚无线上 Core Web Vitals 数据，自动规则不能替代完整人工无障碍审查。

[首页](screenshots/home-1440.jpg) · [英文移动端](screenshots/home-390.jpg) · [产品](screenshots/product-1440.jpg) · [解决方案](screenshots/solutions-1440.jpg) · [文档](screenshots/docs-1440.jpg) · [搜索](screenshots/search.jpg) · [模板](screenshots/templates-1440.jpg) · [模块](screenshots/modules-1440.jpg) · [Agent](screenshots/agents-1440.jpg) · [浏览器结果](screenshots/results.json)
