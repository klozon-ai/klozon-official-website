# Klozon · 官方网站

Klozon 是面向 AI Agent 的产品开发与运营引擎。网站、App 和小程序通过 API 共用后端，Skills 指导外部 Agent 执行开发和运营任务。本站使用 KLZ v1.2.1、Operation Contract 3、Astro SSR 和Core / Astro SDK 1.2.0。引擎提供数据与治理能力。可编辑模块承载业务逻辑。涉及身份、支付回调时由受信服务接入。问答、工作流和外部执行宿主按站点授权。

## 本地运行

从本仓库根目录操作。使用正式版 klz、Node.js 24、pnpm 12 和 Python 3。已有工作区不要再次 attach 或执行初始化。

```sh
klz version --format json
pnpm --dir template/astro install --frozen-lockfile
# 仅限全新克隆且没有 .env、数据库的本地开发目录
# python3 scripts/local-init.py
klz doctor --format json
klz dev
```

默认 API 为 http://127.0.0.1:8080 ，前端为 http://127.0.0.1:4321 。已占用时使用 klz dev 的独立端口参数。中文在 /，英文在 /en。官网从公开接口读取 site_config 和 page/home。首页内容不可用时返回 503，文档独立提供服务。全新克隆的初始化脚本只生成本地数据库、私有凭证和两条官网内容，不恢复历史数据。

## 模板市场

/templates 和 /en/templates 使用已校验的 Web 模板目录。/templates/create 和 /en/templates/create 提供开发者指南。模板发布后更新目录、默认预览和 src/lib/market.ts 中的版本及展示状态。未核对的版本仅供预览。页面控制不构成访问授权。付费交付需要服务端校验购买权益与受保护的分发渠道，不应在公共目录中存放受限归档。

## 维护入口

- [能力矩阵](docs/audit/matrix.md) 与 [机器清单](docs/audit/matrix.json)
- [操作手册](docs/operations/README.md) 与 [身份及审批边界](AGENTS.md)
- [设计规范](template/DESIGN.md) 与 [验收记录](docs/verification/README.md)
- [产品问题及限制](docs/audit/issues.md) 与 [维护清单](docs/TASKS.md)

运营内容以站点记录为准。scripts/editorial 下的 JSON 用于新站种子和受控修订输入，已有站点请先读取实际基线。不要用旧种子批量覆盖工作区。技术文档修改 template/astro/scripts/docs-guides.mjs，命令译名和示例在同目录 docs-commands.txt、docs-examples.txt。生成目录和类型不得手改。CLI、SDK、模板和模块快照保存在仓库中，网站运行无需读取相邻仓库。

## 刷新和验证

开发者刷新事实与运行集成测试时，将 klozon、klozon-sdk、klozon-starter、klozon-templates、klozon-modules、klozon-skills 检出到官网同级目录，先在 SDK 仓库执行 pnpm build。确认 CLI 提交、模板和模块摘要，审阅更新后的差异。浏览器测试使用本机 Chrome。

```sh
cd template/astro
pnpm run check:drift
pnpm run ops:draft
# 仅在已核对上游版本并更新译文后刷新快照
# pnpm run docs:generate
pnpm run check:release
cd ../..
python3 scripts/ops-smoke.py
python3 scripts/receipt-smoke.py
```

check:release 包含静态检查、双语/漂移检查、可执行样例、KLZ 发布构建、内部链接、浏览器及断网测试。截图写入 docs/verification/screenshots。独立运行 check:links 时设置 PORTAL_URL 为目标本地服务地址。模板截图需 Python Playwright、Chrome 和 cwebp，在 template/astro 运行 python3 scripts/eco-shot.py。安装源缺少 SDK 1.2.0 时核对官方 registry，不要降级到旧 SDK。

使用 template/astro/scripts/versions.mjs 固定 CLI、SDK、独立聊天组件及操作数。刷新时核对引擎的签名或附注标签、提交及双语发行说明。模块测试仅在临时站点应用迁移并预检绑定。若页面模型变更影响活动调度，应先复核在途任务，不要跳过门禁。

```sh
# 独立内容副本验证审批、应用和回退。不复制运行队列或原站身份。
python3 scripts/delivery.py --content-only
# 另测真实运行态副本时不带该选项，活动调度或在途任务会阻止切换。
```

## 部署

保留 klozon.yaml 的 test 和 prod PM2 配置。正式站点的规范域名为 https://klozon.com，开发地址不会进入 sitemap。部署前核对站点、外部 API、媒体域名和反向代理，执行 klz doctor --intent deploy 以及授权的部署预检。凭证由目标环境提供。不要把本地数据库、备份、环境文件、私有运行证据或令牌放入公开包。
