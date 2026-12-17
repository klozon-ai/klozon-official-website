# Klozon

> **AI-Native, Schema-Driven Headless CMS & Multi-Framework Website Engine**
> 去后台化、单二进制核心引擎、多 Agent 协同治理与跨框架极速建站底座。

**Klozon**（词源取自法语 *Cloison*，寓意“分舱隔离、秩序编排”）专为企业官网、产品目录、垂直内容站及多站点 SEO / GEO（生成式引擎优化）矩阵打造，同时支持按站点类型按需开启会员门户或在线购物交易能力。它取消了传统繁重的后台编辑器，通过 **AI Agent + 受 RBAC 保护的 `klz` CLI** 完成内容规整与数据治理，配合 **框架无关的 `@klozon-ai/core` 与多框架适配层（Astro / Next.js / Nuxt / SvelteKit）** 实现极速渲染与模板自由定制。

## 核心特性

* **AI Agent 驱动的内容治理与多 Agent 协同（去传统后台）**
* 运营人员只需提供散落文本、PDF 手册或旧站链接，由 AI Agent 规整为结构化数据并调用 `klz` CLI 完成硬校验、变更预览（`--dry-run`）、草稿写入（`draft`）与二次确认发布。
* 采用**角色策略（`rbac_roles`）与 Agent 实例档案（`agents`）分离**的动态权限模型，支持任务级 JIT 临时令牌、单权限点热增减（`grant` / `revoke-perm`）、异常挂起（`suspend`）与安全卸载（`uninstall`）。


* **按站点类型初始化与幂等能力升级（`siteType` & `capabilities`）**
* 支持在建站时选择 **`corporate-showcase`**（纯品牌/B2B 展示官网）、**`commerce-store`**（完整电商/在线交易站）或 **`member-portal`**（会员制内容/经销商门户），后端自动熔断未启用的交易/鉴权端点，前端按开关裁剪 UI。
* 支持后期通过 `klz site enable-capability` 执行**幂等增量合并（Idempotent Merge）**，平滑开启购物或会员模块，仅追加缺失菜单与权限，绝不覆盖已有站点定制数据。


* **Golang + Cobra 单二进制全能引擎 (`klz`)**
* **写入与治理侧**：内置动态 YAML/JSON Schema 校验引擎、局部 Patch 合并、聚合统计（`stats`）、命名 SQL 视图（`views/*.sql`）及版本化数据库迁移（自动导出 `db/schema.snapshot.sql` 结构快照）。
* **查询与服务侧 (`klz serve`)**：内置轻量 HTTP 服务，兼顾写操作安全性与高并发读性能，支持 SQLite（WAL 模式）、PostgreSQL 与 MySQL。


* **借鉴 GraphQL 思想的轻量 `GET` 查询协议**
* 天然适配 CDN 与边缘缓存，支持按需字段裁剪（`fields=@card`）、防 N+1 批量关联加载（`include` 恒定 `1 + M` 次 SQL）、白名单参数化过滤（`filter`）及预注册复杂 SQL 视图（`/api/v1/views/:viewName`）。

* **声明式业务路由（`routes/*.yaml` + `sql/*.sql`）**
* 站点用契约声明业务写接口（退款、审批、库存移动、状态流转等），引擎统一承接鉴权、能力熔断、单事务、审计与 outbox 投递，固定暴露在 `/api/v1/ext/{id}`；新增业务接口**无需重编译 `klz`**。
* 契约非法时 fail fast：`klz serve` 拒绝启动且不注册部分路由；`klz route check` 可作 CI 门禁，`klz route run` 与 HTTP 共用同一执行器、同一 RBAC 与同一审计。
* SQL 两层校验（加载期静态白名单 + `EXPLAIN` 预检）、写方法强制单事务、稳定错误码（`ROUTE_NOT_FOUND` / `INVALID_ROUTE` / `INVALID_QUERY` / `UNAUTHORIZED` / `FORBIDDEN` / `FEATURE_DISABLED` / `ENGINE_TOO_OLD` / `ROUTE_TIMEOUT`）。


* **框架无关核心 SDK (`@klozon-ai/core`) + 多前端框架自由切换**
* 一键执行 `klz schema export --ts` 同步生成核心 TypeScript 类型。
* `@klozon-ai/core` 零框架依赖，开箱支持 **Astro (`@klozon-ai/astro`)**、**Next.js (`@klozon-ai/next`)**、**Nuxt (`@klozon-ai/nuxt`)** 与 **SvelteKit (`@klozon-ai/svelte`)**。
* 内置 `Schema.org` **JSON-LD**、动态 **Sitemap** 与 **`/llms.txt`** 生成器；支持选用官方发布模板（`klozon-templates`）、极简基础脚手架（`klozon-starter`），或通过 `template.manifest.json` 快速接入 AI 生成的自定义专属前端模板。



## 系统架构概览

```text
[ 散落原始素材 / 运营人员 / 多专业 AI Agents ]
                      │
                      ▼ (JIT Scoped Token / 动态 RBAC 门禁 / 审计)
┌─────────────────────────────────────────────────────────┐
│            klz (Golang + Cobra 单二进制引擎)              │
│  ┌───────────────────────┐ ┌─────────────────────────┐  │
│  │  站点/Agent/内容治理   │ │ 声明式查询与业务 HTTP 服务 │  │
│  │ (site/agent/content)  │ │ (klz serve + 能力熔断器)  │  │
│  └───────────┬───────────┘ └────────────▲────────────┘  │
└──────────────┼──────────────────────────┼───────────────┘
               ▼                          │ (防 N+1 / 命名视图 / 缓存)
┌─────────────────────────────────────────────────────────┐
│         双轨统一存储层 (SQLite / PostgreSQL / MySQL)      │
│  • 内容轨: contents + payload   • 业务轨: users / orders  │
│  • 治理轨: rbac_roles + agents + api_tokens + audit_logs│
└─────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌─────────────────────────────────────────────────────────┐
│        @klozon-ai/core (框架无关核心 TypeScript SDK)         │
│  • 泛型字段投影 • 媒体 CDN 解析 • JSON-LD / Sitemap / llms.txt │
└───┬─────────────────┬─────────────────┬─────────────┬───┘
    ▼                 ▼                 ▼             ▼
@klozon-ai/astro    @klozon-ai/next      @klozon-ai/nuxt  @klozon-ai/svelte
    │                 │                 │             │
    └─────────────────┴────────┬────────┴─────────────┘
                               ▼
         [ 发布模板库 (klozon-templates) & 站点模板 (<site>/template) ]

```

## Monorepo 目录结构

```text
klozon/
├── engine/                         # Go 后端引擎（单二进制 klz 的全部源码）
│   ├── go.mod
│   ├── cmd/klz/                    # Cobra 命令行入口 (version, upgrade, db, schema, content, media, stats, view, route, routes, template, token, agent, agents, role, site, events, ai, serve, mcp, dev, build, check, preview, starter, config)
│   ├── internal/
│   │   ├── auth/                   # 动态角色与 Agent 有效权限计算、Scoped Token 鉴权、Cobra 统一拦截器与操作审计
│   │   ├── cache/                  # 参数归一化 Cache Key 与写入自动失效
│   │   ├── commerce/               # 强状态业务轨（会员鉴权、购物车、订单、支付与 Webhook）
│   │   ├── config/                 # 工程运行参数统一配置（内嵌 config.yaml + KLZ_CONFIG + KLZ_* env）
│   │   ├── defaults/               # 内嵌最小核心契约 (embed.FS)：schemas/presets/views，仅供 headless 初始化
│   │   ├── embedding/              # 向量嵌入客户端与混合检索支持
│   │   ├── events/                 # events_outbox 事务事件分发器与 Webhook 投递
│   │   ├── mcp/                    # MCP stdio 协议服务端与工具分发
│   │   ├── media/                  # 媒体资产存储抽象（local / S3）与安全校验
│   │   ├── naming/                 # 声明式标识符通用校验（capability / framework / route id），不含领域白名单
│   │   ├── output/                 # 统一 CLI JSON / Text 输出信封
│   │   ├── preset/                 # 站点类型种子配方解析器与幂等增量合并器
│   │   ├── query/                  # 声明式查询解析器、防 N+1 批量加载、统计聚合与 SQL 视图执行器
│   │   ├── routes/                 # 声明式业务路由：契约校验、SQL 守卫 + EXPLAIN 预检、参数绑定、事务执行器、RouteMap 导出
│   │   ├── schema/                 # 动态 Schema 注册表、权限原子反射、校验器与 TS 类型导出器
│   │   ├── selfupdate/             # CLI 自更新、SHA-256 校验与镜像回退
│   │   ├── sqlutil/                # 方言 SQL 与命名占位符复用工具
│   │   ├── starter/                # 远程模板/Starter 解析、版本/摘要锁定、样式 Token 渲染与安全解包
│   │   ├── store/                  # 双轨数据库适配层、嵌入式 Migration、本地迁移引擎表守卫与 schema.snapshot.sql 导出器
│   │   ├── testkit/                # 测试用：定位 sibling klozon-templates / klozon-starter 仓库获取真实发布包 fixture
│   │   └── workspace/              # 站点工作区规划、生成、AGENTS.md 模板输出与模板安全升级
│   └── db/
│       └── schema.snapshot.sql     # 每次 `klz db migrate` 自动导出的最新物理结构快照（只读）
├── openspec/                       # 变更契约（proposal / design / tasks / specs delta）与已归档变更
├── docs/                           # 站点工作区、Skill 蓝图、MCP、路线图等补充文档
├── agents.yaml                     # 多 Agent 编排与权限声明式配置（`klz agents sync --file agents.yaml`）
├── deploy/  scripts/  Makefile
├── bin/                            # 本地构建产物（`make build` 输出的 klz，已被 .gitignore 忽略）
├── AGENTS.md                       # AI Coding Agent 与自动化多角色运维 Agent 工程守则
└── README.md                       # 项目说明文档

# 站点工作区（klz template init 生成，每站独立）
<root>/sites/<site>/
├── klozon.yaml                      # 仅保存站点相对路径与模板锁定信息
├── AGENTS.md                        # 自动生成的站点级 AI Agent 操作指南
├── .env / .env.example / .gitignore # 本地 SQLite 初始化时 `--all`（默认开启）自动写入管理员令牌到 `.env`
├── db/schema.snapshot.sql           # 站点数据库物理结构快照
├── schemas/  presets/  views/       # 内容契约、站点配方、命名 SQL 视图
├── routes/  sql/                    # 声明式业务路由契约与步骤 SQL（可选，缺失即无业务路由）
├── content/  media/  data/  backups/  .logs/
└── template/                        # 锁定的前端模板
```

> **关联独立仓库**：
> * **前端 SDK**：[`klozon-ai/klozon-sdk`](https://github.com/klozon-ai/klozon-sdk.git)（`@klozon-ai/core`、`@klozon-ai/astro`、`@klozon-ai/next`、`@klozon-ai/nuxt`、`@klozon-ai/svelte`）
> * **发布模板目录**：[`klozon-ai/klozon-templates`](https://github.com/klozon-ai/klozon-templates.git)（按 `web/`、`app/`、`miniprogram/` 分类及 `templates.json`）
> * **极简基础脚手架**：[`klozon-ai/klozon-starter`](https://github.com/klozon-ai/klozon-starter.git)（`@klozon-ai/starter`，供 `klz starter init` / `klz starter setup` 使用）
> * **统一入口 Skill**：[`klozon-ai/klozon-skills`](https://github.com/klozon-ai/klozon-skills.git)

## 快速开始 (Quick Start)

### 1. 安装 `klz` CLI

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.sh | sh

# Windows (PowerShell)
irm https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.ps1 | iex
```

安装脚本自动探测操作系统与架构、校验 SHA-256，支持 `--version` 指定版本与 `--dir` 指定目录；完整选项与环境变量说明见 [klozon-releases](https://github.com/klozon-ai/klozon-releases#readme)。

已安装的用户后续升级无需重跑脚本，直接使用内置自更新（同样带 checksum 校验与镜像回退）：

```bash
klz upgrade                 # 升级到最新版
klz upgrade --check         # 仅检查是否有新版本
klz upgrade --stop-running  # 替换二进制前自动停止其他运行中的 klz 进程
```

**从源码构建（开发环境）**

* **Go** `1.22+`
* **Node.js** `20+` & **pnpm** `9+`（仅前端模板开发、构建或导出 TS 类型时需要；`--template none` 纯 Headless 工作区无需 Node.js）

### 2. 初始化可迁移的完整站点工作区

```bash
# 编译 Go 单二进制 CLI（已安装 klz 时无需此步骤）
make build

# 接受完整默认组合：Astro + Corporate + Corporate Standard + Editorial Light + SQLite
# 默认 --install=true（自动安装依赖）、--all=true（本地 SQLite 自动生成管理员 Token 并写入 .env）
# 首次无缓存会从官方 templates.json 下载版本化模板；模板更新无需重发 CLI
./bin/klz template init --yes --root-dir ./klozon-root

# 自动化调用：标准输出仅为统一 JSON 信封（跳过依赖安装可加 --install=false）
./bin/klz template init acme-cn --non-interactive --root-dir ./klozon-root --format json

# 无 Node.js 的纯 Headless 工作区；跳过前端、类型导出与依赖安装
./bin/klz template init acme-api --template none --root-dir ./klozon-root --git=false --format json

# 查看已发布模板目录（支持 --type all|web|app|miniprogram）；Other 支持 npm 包名[@版本/范围] 或 HTTPS tarball
./bin/klz template list
./bin/klz template init acme-community --template community-starter@^1.2.0 --root-dir ./klozon-root --git=false

# 使用极简 AI 基础脚手架 @klozon-ai/starter，独立初始化模板开发目录
./bin/klz starter init my-template --out ./my-template

# 精确版本缓存可离线复用；KLZ_STARTER_CACHE 可指定缓存位置
./bin/klz template init acme-offline --template community-starter@1.2.3 --starter-version 1.2.3 --integrity sha256-... --offline --root-dir ./klozon-root

# 本地模板开发；和远程包执行同样的安全与契约校验
./bin/klz template init acme-dev --starter-dir ../klozon-templates/web/corporate-standard --root-dir ./klozon-root

# 进入工作区查看站点概览，或启动本站 API 与前端（支持 --dir 指向其他工作区/模板目录）
cd ./klozon-root/sites/acme-cn
klz site describe --format json
klz dev
```

每站拥有独立 `data/<site>.db`、Schema、Preset、View、媒体、备份与 `.logs`。
`klozon.yaml` 仅保存相对路径，可整体移动工作区。已有非空目录始终拒绝初始化；
`--force` 不会覆盖站点数据。旧 `--dir` 仅用于弃用的契约复制兼容。
平台默认根目录见 `docs/site-workspaces.md`，可用 `--root-dir` 或 `KLZ_ROOT_DIR` 覆盖。
默认初始化直接读取 `klozon-templates` 的精选清单 `templates.json` 并下载 Corporate Standard 模板归档，不随 CLI 附带前端副本；也可用 `--template curated:<id>` 显式选择精选项，Other 使用 npm/HTTPS，或用 `klz starter init` 使用极简基础脚手架 `@klozon-ai/starter`。Headless 始终只使用内嵌最小契约，不访问网络。
远程 tarball 必须通过大小、超时、SHA-256、路径/链接、manifest、Schema、engine/SDK 与 capabilities 校验。
模板声明不会自动开启后端能力或授权；实际必需能力会随初始化结果输出。
`--registry` 可覆盖 npm registry，凭证仅由标准 npm 环境提供，不写入 `klozon.yaml`。

升级已有前端时，在工作区内执行：

```bash
# 校验现有 Schema/capabilities 和本地修改，再原子替换 template/ 与模板锁（curated 来源可省略 --to）
klz site upgrade-template --to 1.1.0
# 明确接受覆盖本地前端修改时（不影响数据库、媒体、秘密或站点配置）
klz site upgrade-template --to 1.1.0 --force-template
# 直接 HTTPS 来源还需显式指定新 tarball 与摘要
klz site upgrade-template --to 1.1.0 --starter-source https://example.com/starter-1.1.0.tgz --integrity sha256-...
```

### 3. 管理员引导（按需：非本地 SQLite 或 `--all=false` 时）

> 使用默认 `klz template init` 初始化本地 SQLite 工作区时（`--all=true`），引擎已自动签发初始管理员 Token 并写入站点 `.env`，无需重复执行本步。若连接独立/远程数据库或初始化时传了 `--all=false`，按下方流程手动引导：

```bash
# 编译 Go 单二进制 CLI
make build   # 等价于 cd engine && go build -o ../bin/klz ./cmd/klz

# 初始化本地 SQLite 数据库表结构（自动导出最新 db/schema.snapshot.sql）
# 可通过 --db <path> 或 KLZ_DB 环境变量指定数据库路径，默认为 ./klozon.db
./bin/klz db migrate

# 登记并消费一次性管理员引导密钥（保存 token init 输出的 Token）
umask 077
openssl rand -hex 32 > ./bootstrap.secret
chmod 600 ./bootstrap.secret
./bin/klz token bootstrap-secret --secret-file ./bootstrap.secret --format json
./bin/klz token init --secret-file ./bootstrap.secret --format json
export KLZ_TOKEN="klz_live_xxxxxxxx"

# （可选）从既有 SQL DDL 导入并生成 schemas/*.yaml（支持 MySQL/PostgreSQL/SQLite，复杂关联/聚合会提示使用 klz view run）
./bin/klz schema import --sql ./dump.sql --out ./schemas --strip-prefix fm_ --dry-run --format json

# 将 schemas/*.yaml 同步导出为框架无关核心包 @klozon-ai/core 的 TypeScript 类型（需在 klozon-ai/klozon-sdk 仓库工作区内执行）
./bin/klz schema export --ts --out packages/core/src/generated/types.ts

```

### 4. 按站点类型升级站点能力

```bash
# 场景 A：初始化纯品牌展示官网（关闭购物车与会员注册，仅注册录入与客服 Agent）
./bin/klz site init \
  --site acme-cn \
  --preset corporate-showcase \
  --brand "埃克米智能装备" \
  --with-default-agents \
  --format json

# 场景 B：后续业务扩展需开启在线购物时，执行幂等增量升级（只增补缺失菜单与权限，不覆盖定制数据）
./bin/klz site enable-capability --site acme-cn --feature auth,commerce --format json

```

### 5. 通过 CLI 录入、校验、媒体管理与发布内容

```bash
# 检查目标模板所需的数据模型是否齐备（传 --dir 可免认证直接校验模板源目录）
klz template check --manifest ./template/template.manifest.json --format json
klz template check --dir ./template --format json

# 校验草稿 JSON 并写入/发布（或使用 content apply 跨类型批量 upsert）
./bin/klz content validate --type product --file ./examples/product-demo.json --format json
./bin/klz content create --type product --file ./examples/product-demo.json --format json
./bin/klz content set-status --type product --slug demo-product --to published --format json
./bin/klz content apply --dir ./content --dry-run --format json
./bin/klz content list --type product --fields slug,title,status --format json

# 上传/批量上传/列出媒体资产（支持 local 与 s3 存储后端）
./bin/klz media upload --site acme-cn --file ./hero.png --webp --format json
./bin/klz media list --site acme-cn --format json
```

### 6. 全链路校验、启动服务与构建预览

```bash
# 一键全链路验收：schema-export -> template-check -> route-check -> typecheck -> build
klz check --format json

# 终端 1：启动声明式 HTTP 查询与业务服务 (默认监听 :8080)
# 生产环境增加 --strict（或设置 KLZ_STRICT=true）以启用严格的契约目录与本地迁移安全锁定
./bin/klz serve --strict --port 8080

# 终端 2 / 工作区内联合启动 API 与前端开发服务器（支持 --dir 与基于 template.yaml 的项目）
klz dev

# 生产构建与本地预览（支持 SSR 与纯静态目录，可通过 --dir 指定工作区、模板或 dist 目录）
klz build
klz preview
klz template preview ./my-template --no-api

# 其他常用辅助命令：样式 Token 预览/写入 & 引擎运行配置查看/导出
klz template style preview --dir ./template --style editorial-light
klz config show
```

### 7. 声明式业务路由（可选）

站点用 `routes/*.yaml` + `sql/*.sql` 声明业务写接口，引擎统一承接鉴权、能力熔断、单事务、审计与 outbox 投递，**无需重编译 `klz`**。

```bash
# 1) 路由需要的表由站点本地迁移创建（序号须大于内嵌最大序号，例如 1001_）
./bin/klz db migrate --migrations-dir ./migrations --format json

# 2) 写好 routes/refunds.yaml 与 sql/refunds_insert.sql 后，先过门禁
./bin/klz route list --format json
./bin/klz route check --format json     # 静态校验 + EXPLAIN 预检；非法时非零退出，可作 CI 门禁

# 3) 与 HTTP 同源执行（同一执行器 / RBAC / 审计），验证数据、audit_logs 与 events_outbox
./bin/klz route run createRefund --body '{"orderNo":"SO-1001","amount":120.5}' --format json

# 4) 导出 RouteMap 类型增强（需在 klozon-ai/klozon-sdk 工作区内执行）
./bin/klz routes export --ts --module @klozon-ai/core --out packages/core/src/generated/routes.ts

# 5) HTTP 调用：路径固定 /api/v1/ext/{id}，契约不声明 path，也没有路径参数
curl -X POST http://127.0.0.1:8080/api/v1/ext/createRefund \
  -H "Authorization: Bearer $KLZ_TOKEN" -H 'Content-Type: application/json' \
  -d '{"orderNo":"SO-1001","amount":120.5}'
```

路由目录默认为 `<site>/routes`（步骤 SQL 相对其上一级解析，故 `sql/` 与 `routes/` 同级），可用 `--routes-dir` 或 `KLZ_ROUTES_DIR` 覆盖；目录不存在表示站点没有声明式业务路由。任一路由非法时 `klz serve` **拒绝启动**且不注册部分路由。完整契约字段、SQL 两层校验与稳定错误码见 [AGENTS.md](AGENTS.md) 6.3 与 7.1。

## 跨框架 TypeScript SDK 调用示例

核心客户端 `@klozon-ai/core` 在 **Astro、Next.js、Nuxt、SvelteKit** 中拥有完全一致的调用体验：

```ts
import { createKlozonClient } from '@klozon-ai/core';
import type { ContentMap } from '@klozon-ai/core/generated';

const klz = createKlozonClient<ContentMap>({
  baseUrl: process.env.KLOZON_API_URL!,
  mediaBaseUrl: process.env.KLOZON_MEDIA_URL,
  timeoutMs: 2500,
});

// 强类型字段投影 + 防 N+1 关联加载 + 局部容错降级
const { data: products, meta } = await klz.list('product', {
  fields: ['id', 'slug', 'title', 'summary', 'price', 'coverImage'],
  include: { category: ['slug', 'title'] },
  filter: { featured: true },
  page: 1,
  pageSize: 12,
  fallback: [],
});

// 声明式业务路由：固定命中 /api/v1/ext/{id}；写请求不参与去重、不缓存
// 非 public 路由需要 Bearer Token，按调用传入 headers，不要放宽路由声明的权限点
const refund = await klz.route('createRefund', {
  method: 'POST',
  body: { orderNo: 'SO-1001', amount: 120.5 },
  headers: { Authorization: `Bearer ${process.env.KLZ_TOKEN}` },
});

```

在 Astro 页面中配合 `@klozon-ai/core` 输出 SEO 与 GEO 标记：

```astro
---
import { buildProductJsonLd } from '@klozon-ai/core';

const jsonLd = buildProductJsonLd(product, { siteUrl: 'https://klozon.com' });
const serialized = JSON.stringify(jsonLd);
---
<head>
  <title>{product.title}</title>
  {product.summary && <meta name="description" content={product.summary} />}
  {serialized && <script type="application/ld+json" set:html={serialized} />}
</head>

```

## 相关文档

* **AGENTS.md**：AI Coding Agent 与自动化多角色运维 Agent 的执行规范、动态 RBAC 治理、幂等增量合并、声明式业务路由契约与开发验收准则。
* **docs/site-workspaces.md**：站点工作区布局、本地迁移与权限分档、平台级权限点、声明式业务路由目录。
* **docs/starter-publishing.md**：模板（`klozon-templates`）与基础脚手架（`klozon-starter`）发布与清单校验说明。
* **统一入口 Skill**：[`klozon-ai/klozon-skills`](https://github.com/klozon-ai/klozon-skills.git) 的 `SKILL.md` 与 `references/*.md`（业务路由见 `references/declarative-routes.md`）。
* **发布流程（维护者）**：单一入口 `scripts/release.sh`，两种模式——`make release:patch|minor|major` 计算下一个语义化版本、打 tag 并构建发布五平台产物（裸二进制 + tar.gz/zip + `checksums.txt`）到 [klozon-releases](https://github.com/klozon-ai/klozon-releases)；`make release:rebuild`（等价 `scripts/release.sh --tag`）对既有 tag 重新构建上传资产。安装脚本 `install.sh` / `install.ps1` 在 klozon-releases 仓库根目录独立维护。
* **官网与文档**：[https://klozon.com](https://klozon.com)

## License

MIT License

---
