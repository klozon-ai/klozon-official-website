export const sections=['快速开始|Getting started','架构|Architecture','命令行|CLI','模型与数据|Schema & data','内容治理|Content','HTTP 接口|HTTP API','开发工具包|SDK','模板|Templates','模块与服务|Modules & services','智能体|Agents & MCP','持续运营|Workflows','变更交付|Changes','安全治理|Security','部署运维|Deployment','实战|Tutorials','参考|Reference'].map(s=>s.split('|'))
export const guides=[]
let group
const chapter=(i,slug,z,e,zh,en)=>{group=i;guides.push([slug,i,[z,e],[zh,en],[]])}
const add=(z,e,zh,en,code)=>guides.at(-1)[4].push([[z,e],[zh,en],code])
const sub=(slug,...args)=>chapter(group,slug,...args)
chapter(0,'getting-started','启动第一个项目','Start your first project','网站、App 和小程序可以共用 Klozon 后端。先安装 klz，再选择带前端的项目或纯 API 模式。','Websites, apps and mini programs can share a Klozon backend. Install klz, then choose a frontend or an API-only workspace.')
add('macOS 与 Linux','macOS & Linux','准备 Git、pnpm 和 Node.js 20.19+。下载并审阅安装脚本，确认目标平台与版本后运行。纯 API 项目无需前端工具链。','Install Git, pnpm and Node.js 20.19+. Inspect the downloaded installer and target before running. Headless projects need no frontend toolchain.',`curl -fsSLo install.sh https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.sh
cat install.sh
KLZ_VERSION=v1.2.1 sh install.sh
klz version --format json`)
add('Windows 安装','Windows setup','在 PowerShell 中核对脚本并运行。重新打开终端，确认 PATH 解析到预期位置。','Review the script in PowerShell. Open a new terminal after installation and verify PATH.',`Invoke-WebRequest https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.ps1 -OutFile install.ps1
Get-Content install.ps1
$env:KLZ_VERSION="v1.2.1"
.\\install.ps1
Get-Command klz
klz version --format json`)
add('接入 AI Agent','Connect an AI agent','在支持 Skills 的客户端核对官方清单后安装。Skills 提供操作指南，klz 执行命令并检查权限。安装 Skills 不会授予项目权限。','Check the official list before installing in a compatible client. Skills guide the agent. The klz engine runs operations and enforces access. Installing skills grants no project permissions.',`npx skills add klozon-ai/klozon-skills --list
npx skills add klozon-ai/klozon-skills --all`)
add('初始化与预览','Create and preview','核对 operationContract 为 3。选择 base 获得最小前端。doctor 应显示 initialized 和 ready。仅在本地开发使用初始化身份。','Verify operationContract is 3. Choose base for a small frontend. Expect initialized and ready in doctor. Keep bootstrap credentials local.',`klz new demo --starter base
cd demo
klz doctor --format json
klz dev`)
add('第一次写入','First write','另开终端回到 demo。先读取模型，用新 slug 试算，检查差异再创建草稿。未发布的内容不会出现在公开查询中。','In another terminal inside demo, inspect the model and preview an unused slug. Check the diff before creating a draft. Public queries exclude drafts.',`klz schema show --type page --format json
echo '{"slug":"hello","title":"Hello"}' > hello.json
klz content validate --type page --file hello.json
klz content create --type page --file hello.json --dry-run
klz content create --type page --file hello.json
klz content get --type page --slug hello --format json`)
add('构建与交付','Build and hand off','检查模板和路由，再生成前端产物。构建完成后用预览地址检查页面。部署前进入部署运维章节。','Validate templates and routes before compiling. Inspect rendered pages on the preview origin. Continue to Deployment before shipping.',`klz check --format json
klz build
klz preview`)
sub('getting-started/upgrade','从 0.x 升级','Migrate from 0.x','保持旧环境可恢复。仅在隔离副本中第一次执行迁移。','Keep the old environment recoverable. Run the first migration in a restored clone.')
add('先停写','Quiesce writes','暂停调度、核对在途回执并停止旧 worker。保存站点、媒体和一致数据库备份。交易数据需单独转换和对账。更新 CLI 与 MCP 的可执行路径。','Pause schedules, reconcile in-flight receipts and stop old workers. Back up site, media and a consistent database. Convert and reconcile commerce independently. Update CLI and MCP executable paths.',`klz upgrade --help
klz version --format json
klz db migrate --format json
klz doctor --intent operate --format json`)
add('验证与卸载','Verify and uninstall','确认迁移到 0020、内容数量一致、授权满足，再启用调度。使用 new、site attach、change plan 和 status 更新脚本。卸载时停止相关服务，按 version 返回的 executable 删除对应二进制并清理 PATH，保留站点与备份。','Check migration 0020, record counts and grants before restarting schedules. Update scripts to new, site attach, change plan and status. To uninstall, stop services, remove only the executable identified by version and clean PATH. Preserve sites and backups.')
chapter(1,'architecture','运行边界','Runtime boundaries','Agent 宿主负责推理。站点定义契约。KLZ 负责授权、执行和证据。','Hosts reason, sites define contracts and KLZ authorizes, executes and records actions.')
add('工作区','Workspace','klozon.yaml 定义站点、端口、公开地址与路径。首先查看目录映射。模板可以放在非默认位置。内容扩展字段存入 contents.payload，强事务使用自有表或独立服务。','klozon.yaml defines site, ports, public URLs and paths. Read its mapping before assuming a frontend path. Flexible fields live in contents.payload. Use site tables or dedicated services for strong transactions.',`schemas/    → content contracts
views/      → named reads
routes/     → HTTP contracts
sql/        → statement files
modules/    → editable actions
workflows/  → delegated steps
services/   → pinned service descriptors`)
add('配置优先级','Precedence','参数优先于 KLZ_* 环境变量，其次是 KLZ_CONFIG 指定的配置和内嵌默认。凭证由宿主注入，禁止进入 YAML。','Flags override KLZ_* variables, then KLZ_CONFIG and embedded defaults. Inject secrets from the host, never through YAML.','klz config show --format json')
add('事务与事件','Transactions & events','声明式写路由将 SQL、成功审计和 emit 事件放入同一事务。失败回滚。投递由独立进程执行，重放前核对已成功的接收端回执。','Declared writes commit SQL, success audit and emit events together. Failures roll back. A separate process dispatches events. Reconcile successful receipts before replay.',`klz events list --dead --format json
klz events replay --id "$EVENT" --dry-run`)
chapter(2,'cli','命令目录','Command directory','从正式二进制同步操作、签名、权限与 MCP 对应关系。','Operations, signatures, permissions and MCP mappings from the release binary.')
add('发现操作','Discover operations','选择下方操作查看所有参数。先确认 executable 与版本，再检查必填字段。runtime 表示权限或风险依赖输入与目标。读操作也可能记录审计。','Choose an operation below to inspect all flags. Verify executable and version, then required fields. Runtime means permission or risk depends on input and target. Reads may still write audits.',`klz version --format json
klz help --format json
klz help content revision publish --format json`)
chapter(3,'schema','数据模型与迁移','Models and migrations','从查询和校验需求设计字段，再向客户端导出类型。','Model validation and query needs before exporting client types.')
add('字段与关联','Fields & relations','标题用 string，长文用 text，嵌套数据用 json。仅对有查询需求的字段声明 filterable 或 sortable。关联只展开一层，多对多与反向统计用预注册视图。','Use string for titles, text for prose and json for nested data. Opt fields into filtering or sorting deliberately. Include one relation level. Move reverse and many-to-many aggregates to named views.',`klz schema show --type page --format json
klz schema export --ts --module @klozon-ai/core --out ./types.ts`)
add('导入前审阅','Inspect imported models','对脱敏 SQL 先试算。检查 advisories 中的关联与状态表。保留原始 DDL，改动候选模型前记录影响基线。','Preview a sanitized dump. Inspect advisories for relations and stateful tables. Preserve original DDL and capture a baseline before editing candidates.',`klz schema import --sql dump.sql --out ./schemas --dry-run --format json
klz change plan --format json`)
add('数据与数据库','Data and databases','SQLite 使用一致快照，PostgreSQL 与 MySQL 使用各自的备份恢复工具。跨环境移动用 data export 和 data import。站点迁移只处理自有表，不能修改引擎或 svc_ 表。按方言单独验证 SQL。','Use a consistent SQLite snapshot or native PostgreSQL and MySQL backups. Move portable data with data export and data import. Site migrations target owned tables only. Exclude engine and svc_ tables. Test each dialect independently.',`klz data export --help
klz data import --help
klz db migrate --migrations-dir ./migrations --format json`)
chapter(4,'content','审阅已发布的内容','Review published content','新记录从草稿开始。已发布页面的修改创建独立修订。','Start new records as drafts. Edit published pages through isolated revisions.')
add('创建修订','Create a revision','选择已有已发布页面。数组和对象按顶层字段整体替换。保存返回的修订 ID 为 REV。','Select a published page. Arrays and objects replace entire top-level fields. Save the returned revision ID as REV.',`echo '{"title":"Updated title"}' > patch.json
klz content revision create --type page --slug "$SLUG" --file patch.json --dry-run
klz content revision create --type page --slug "$SLUG" --file patch.json --format json
klz content revision show --type page --slug "$SLUG" --id "$REV"`)
add('隔离预览','Isolated preview','在本机保持预览进程运行。另开终端，将返回的 apiUrl 赋给 API。对照公开站点检查标题，公开页面应保持不变。','Keep the loopback process running. In another terminal set API to the returned apiUrl. Compare the title against the unchanged public site.',`klz content revision preview --type page --slug "$SLUG" --id "$REV" --ttl 15m
klz dev --api-url "$API" --host 127.0.0.1 --web-port 4322`)
add('发布与恢复','Publish and recover','发布人复核差异和基线。仅在批准后执行确认。需要恢复时将历史版本复制为新草稿，再走同样审核。','The publisher reviews the diff and baseline. Confirm only after approval. To recover, copy a historic version to a new draft and repeat review.',`klz content revision publish --type page --slug "$SLUG" --id "$REV" --dry-run
klz content revision publish --type page --slug "$SLUG" --id "$REV" --confirm
klz content revision list --type page --slug "$SLUG"
klz content revision restore --type page --slug "$SLUG" --id "$PREVIOUS" --dry-run`)
add('批量、媒体与检索','Batch, media & search','按类型整理 JSON，预览 upsert 后核对状态。上传媒体后保存返回的引用。统计只选择已开放的字段。混合检索前配置嵌入服务，重建向量需要额外授权。','Group JSON by type and check status before upsert. Store returned media references. Aggregate only allowed fields. Configure embeddings before hybrid search and obtain authorization before reindexing.',`klz content apply --dir ./content --dry-run
klz media list --format json
klz stats --type page --metrics count
klz ai reindex --help`)
chapter(5,'api','HTTP 接口','HTTP API','以本地 API 为例，将 demo 替换为目标站点。检查 HTTP 状态和 JSON 信封的 ok、data、meta、error。','Replace demo with your site on the local API. Check HTTP status and the envelope fields ok, data, meta and error.')
add('读取与分页','Reads and pagination','按 slug 获取详情。fields 选择字段，page 从 1 开始。按模型白名单使用 filter、sort 和 include，关联应按需选择。','Fetch detail by slug. Select fields and start page at 1. Apply filter, sort and include only on allowed fields. Request relations selectively.',`curl 'http://127.0.0.1:8080/api/v1/singletons/site_config?site=demo'
curl 'http://127.0.0.1:8080/api/v1/contents/page?site=demo&fields=slug,title&page=1&pageSize=10'
curl -g 'http://127.0.0.1:8080/api/v1/contents/page?site=demo&filter[slug]=hello'
curl 'http://127.0.0.1:8080/api/v1/search?site=demo&q=hello&types=page'`)
add('鉴权与缓存','Authentication & cache','受保护接口使用服务端 Authorization Bearer。401 检查令牌，403 检查权限、范围和能力。公开命名视图按 cacheTtl 缓存；写请求与身份数据禁止共享缓存。','Send Authorization Bearer from the server for protected routes. For 401 check the token, for 403 check grants, scope and capability. Cache public views by cacheTtl. Never share writes or identity-specific responses.')
add('提交与媒体','Intake & media','公开收集需要 publicIntake 和已启用的 intakeCapability。验证提交后进入待审流程。媒体上传需授权，大文件先 presign 再 confirm。路由使用固定 ext 前缀，未声明参数会被拒绝。','Public intake requires publicIntake and an enabled intakeCapability. Verify the pending record. Authorize uploads and presign then confirm large files. The fixed ext prefix accepts only declared parameters.')
sub('api/ai','问答、知识与工作流','Chat, knowledge and workflows','在站点根目录显式配置问答。浏览器只调用同源入口，不持有模型密钥或执行令牌。','Configure chat in the site workspace. Browsers call same-origin endpoints without model keys or runner tokens.')
add('基础问答','Basic answers','把下面的配置合并到 klozon.yaml。发布的 site_config 需要开启 aiChat，在后端设置 KLZ_LLM_ENDPOINT、KLZ_LLM_MODEL 和托管模型使用的 KLZ_LLM_API_KEY。仅使用已发布的 page 即可开始。','Merge this block into klozon.yaml. Enable aiChat in the published site configuration. Set KLZ_LLM_ENDPOINT and KLZ_LLM_MODEL on the backend and KLZ_LLM_API_KEY for hosted models. Published pages are sufficient.',`ai:
  chat:
    capability: aiChat
    model: default
    types: [page]
  context:
    capability: aiChat`)
add('流式请求','Stream an answer','接收 sources 和 delta 事件。只有 done 才表示完成。空来源可能返回澄清提示。','Read sources and delta events. Only done marks completion. Empty sources may produce a clarification.',`curl -N http://127.0.0.1:8080/api/v1/ai/chat -H 'Content-Type: application/json' -H 'Accept: text/event-stream' -d '{"message":"How do I start?","lang":"en"}'`)
add('文档来源','Document sources','添加 knowledge 模型与 knowledge.sources，按需将 knowledge 添加到 chat.types。核对将要归档的片段后再确认同步。禁用文件来源后重启服务和常驻处理进程。','Add a knowledge schema and knowledge.sources. Include knowledge in chat.types if needed. Review proposed archival before confirming sync. Restart the API and workers after disabling a file source.',`klz knowledge sync --dry-run --format json
klz knowledge status --format json`)
add('业务操作','Business actions','在 ai.workflows 中逐项选择 sync 工作流。服务端验证访客身份，使用授权凭证请求 POST /api/v1/workflows/stream。留资和转人工需单独选择动作。旧版 support/chat 请求由站点代理适配，不得把私有消息转为公开问答。','Select sync workflows explicitly in ai.workflows. Verify the visitor on the server and call POST /api/v1/workflows/stream with a scoped token. Select lead and handoff actions separately. Adapt legacy support/chat requests at the proxy and keep private messages out of public answers.',`klz workflow list --format json
klz module inspect ai-support --format json`)
chapter(6,'sdk','选择客户端','Choose a client','选择下方框架查看安装命令、可复制示例、导出清单与完整类型。','Select a framework for installation, a copyable example, export list and full declarations.')
add('服务端读取','Server rendering','在服务端实例化客户端。为每个站点与语言隔离缓存。预览地址只在隔离进程使用。请求失败时保留可观测错误，禁止返回虚构内容。','Instantiate clients on the server. Partition cache by site and locale. Reserve preview endpoints for isolated processes. Surface request failures without synthetic content.')
chapter(7,'templates','起点与发布','Starters and releases','base 提供最小示例，blank 提供空白起点。行业模板来自摘要锁定的发布目录。','Base supplies a minimal example and blank a clean starting point. Industry templates come from a digest-pinned catalog.')
add('选择与定制','Choose and customize','核对 framework、engine、sdk 和 capabilities。true 要求站点已启用该能力。检查样式变量预览后再修改。升级前备份自定义差异。','Check framework, engine, sdk and capabilities. A true capability must already be enabled. Inspect style variables before applying. Back up local differences before upgrades.',`klz template list --format json
klz template scaffold studio --out ./studio
klz template check --dir ./studio/template
klz template style preview --help
klz site upgrade-template --help`)
add('打包与分发','Package and distribute','在 template.yaml 声明各框架目录和兼容范围，清单中列出依赖模型。用模板仓库打包脚本生成归档和目录，核对 SHA-256 后在空目录安装复验。','Declare framework directories and supported ranges in template.yaml and required models in the manifest. Use the templates repository packaging scripts, check SHA-256 and repeat installation in an empty directory.')
add('可选协作契约','Optional collaboration contracts','默认行业包省略项目协作模型。选择对应的 -team 版本可增加 task、feedback、goal、task_board 和 audit_trail，授权仍须单独管理。','Default industries omit project collaboration contracts. Select the matching -team variant for task, feedback, goal, task_board and audit_trail. Grant permissions separately.',`klz new demo --template corporate-standard --industry corporate-team`)
chapter(8,'modules','可编辑模块','Editable modules','模块安装在站点内。klozon.lock 记录来源和初始摘要，Git 记录后续修改。','Modules live in the site. klozon.lock records provenance and initial digest. Git tracks subsequent edits.')
add('检查来源与权限','Review provenance & grants','将 KLZ_MODULE_REGISTRY 绑定到可信 dist 目录。先审阅来源和权限。安装不会自动迁移、授权、运行测试或发送请求。遇到同名模块先对比本地改动，禁止直接覆盖。','Set KLZ_MODULE_REGISTRY to a trusted dist directory. Review source and actions first. Installation neither migrates nor grants, tests or sends requests. Diff existing modules before resolving name collisions.',`klz module search review
klz add page-review --dry-run
klz add page-review
klz module inspect page-review
klz module test page-review`)
add('组合包与连接器','Packages and connectors','组合包产生候选变更。检查依赖、摘要、迁移和站点适配，再走变更集审批。外部连接器只绑定受控地址，在 worker 注入凭证，离线检查不会向外发送请求。','Packages stage candidate changes. Check dependencies, digests, migrations and local adaptations before change approval. Bind connectors to controlled endpoints. Inject credentials in workers. Offline checks make no delivery.',`klz connector check
klz module check
klz change plan --format json`)
add('模块路由与命名视图','Module routes and named views','先检查模块归档、动作权限、站点模型和本地迁移。按 inspect 的 selection 在 routes/modules.yaml 逐项绑定。写入先试算，同一业务请求保留幂等键，按契约复核后确认。私有交易数据和支付密钥只在服务端处理。','Review archives, permissions, schemas and migrations. Bind individual selections from inspect in routes/modules.yaml. Preview writes, retain the request key and review the result before confirming. Keep payment secrets and private records on the server.',`klz module inspect receipt --format json
klz module migrate receipt --dry-run
klz route check --format json`)
chapter(9,'agents','让 Agent 接手站点','Give an agent site access','宿主运行模型与工具，Skills 提供操作知识，KLZ 验证真实身份和授权。','The host runs models and tools. Skills provide operating knowledge. KLZ verifies identity and permissions.')
add('安装与更新','Install and update','核对来源后安装四个 Skills。klozon 路由任务，fullstack 管工程，growth 管内容，orchestrator 管协作。更新前核对兼容性并复验操作契约。','Verify the source. Install the router, fullstack for engineering, growth for content and orchestrator for governance. Check compatibility before updating and verify the operation contract again.',`npx skills add klozon-ai/klozon-skills --list
npx skills add klozon-ai/klozon-skills --all
npx skills update
klz version --format json`)
add('MCP 最小接入','Minimal MCP setup','将可执行文件改为 version 返回的绝对路径，替换工作区目录，由宿主注入限定身份。完成 initialize 后调用 tools/list，确认仅暴露预期工具。','Use the absolute executable from version, replace the workspace and inject scoped credentials from the host. After initialize call tools/list and compare against the allowlist.',`{
  "mcpServers": {
    "site": {
      "command": "/usr/local/bin/klz",
      "args": ["mcp","serve","--dir","/srv/site","--tools","schema_show,content_list"]
    }
  }
}`)
add('首次交付','First handoff','使用目标身份验证 schema:read。向模型要求只读报告包含站点、记录数量、检查失败和下一步。宿主保留执行证据，不记录凭证。','Verify schema:read as the target identity. Request a read-only report with site, counts, failed checks and next actions. Retain execution evidence without credentials.',`klz doctor --require schema:read --format json
klz doctor --intent handoff --format json`)
chapter(10,'workflows','从触发到验收','From trigger to acceptance','调度产生待执行工作，worker 推进运行，外部宿主认领并提交结果。','Schedules queue work. Workers advance runs. External hosts claim tasks and submit results.')
add('最小工作流','Minimal workflow','保存为 workflows/sample.yaml。runner 需要 workflow:read、workflow:run，assistant 需要 workflow:task。cron 采用指定时区，必须单独启用。','Save as workflows/sample.yaml. Grant the runner workflow:read and workflow:run, the assistant workflow:task. Activate the zoned cron schedule separately.',`schemaVersion: 1
name: sample
agent: runner
inputs:
  source: {type: string, default: timer}
budget: 4
cron: "0 9 * * 1"
timezone: Asia/Shanghai
steps:
  - id: review
    task: assistant
    params: {source: "\${input}"}
    output:
      type: object
      properties:
        note: {type: string, required: true}`)
add('检查与试算','Check and preview','同一次逻辑运行复用 key。审阅摘要后才确认入队，调度还需 workflow:schedule。条件分支引用已验证输出。只重试可重复执行或有幂等回执的步骤。','Reuse a key per logical run. Confirm the digest only after review. Scheduling also requires workflow:schedule. Branch on validated outputs. Retry only replayable steps or those backed by idempotent receipts.',`klz workflow check sample
klz workflow run sample --key trial-1 -p source=trial --dry-run --format json
klz workflow run sample --key trial-1 -p source=trial --confirm "$DIGEST"
klz runs work --once
klz schedule enable sample --dry-run`)
add('诊断与恢复','Diagnose and recover','检查积压、轮询、租约、预算和告警。核对外部回执后才恢复，未知结果先暂停。运行历史记录执行，效果数据由有权身份单独写入，缺失值不能当作零。','Check backlog, polls, leases, budgets and alerts. Reconcile external receipts before recovery. Pause on uncertain effects. History describes execution. Authorized observations measure outcomes. Missing is not zero.',`klz status --format json
klz runs budget
klz runs list --orphaned
klz runs recover "$RUN" --dry-run
klz runs history --help
klz runs record --help
klz events alerts`)
add('快照与归档','Snapshots and archiving','运行快照与内容备份分开保存。在隔离库先检查恢复计划。只归档截止日期前、已备份的终态运行。','Keep runtime snapshots separate from content backups. Inspect the recovery plan on an isolated database. Archive only backed-up terminal runs before the cutoff.',`klz deploy backup --operations --out ./run-backup
klz deploy plan --operations --in ./run-backup
klz deploy archive --in ./run-backup --before "$CUTOFF" --dry-run`)
chapter(11,'changes','可验证的交付','Verifiable delivery','契约提案使用完整目录快照。构建后记录 ID 和摘要，任何输入变化都应重新检查。','Propose complete contract directories. Record ID and digest after building and recheck whenever inputs change.')
add('构建前后版本','Build both versions','先缓存锁定的 pnpm 依赖。检查基线与候选都能在临时站点完成 release。确认受影响工作流和待执行迁移。','Cache locked pnpm dependencies first. Both baseline and candidate must pass release checks in isolated sites. Inspect affected workflows and pending migrations.',`klz change plan revise --gate
klz change check revise --format json`)
add('审批与交付','Approve and deliver','由独立审批人审阅提案，再由执行人应用。两次试算分别返回确认摘要。导出冻结交付物，核对摘要和目标。','An independent reviewer approves before an operator applies. Each preview has its own digest. Export the frozen delivery and verify target and integrity.',`klz change approve "$ID" --dry-run
klz change approve "$ID" --confirm "$APPROVAL"
klz change apply "$ID" --dry-run
klz change apply "$ID" --confirm "$APPLICATION"
klz change verify "$ID" --out ./delivery`)
add('回退演练','Rollback rehearsal','回退需要专门审批。恢复的是契约快照，数据库和外部操作需要各自的恢复方案。','Rollback needs separate approval. A contract snapshot cannot reverse database mutations or external effects.',`klz change approve "$ID" --rollback --dry-run
klz change approve "$ID" --rollback --confirm "$APPROVAL"
klz change rollback "$ID" --dry-run
klz change rollback "$ID" --confirm "$ROLLBACK"`)
chapter(12,'security','独立身份与授权','Identity and permissions','角色权限与附加权限合并，再应用显式拒绝。每个执行端独立持有短期作用域令牌。','Combine role and extra grants, then apply explicit denials. Each executor has its own short-lived scoped token.')
add('注册与轮换','Register and rotate','治理身份注册只读 Agent。通过安全通道注入凭证。轮换时先签发新令牌并用目标进程验权，再吊销旧令牌。异常时先挂起身份并检查审计。','A governance identity registers a reader. Inject tokens through a secure channel. During rotation verify the replacement in its target process before revoking the old token. Suspend anomalous identities and review audit history.',`klz agent register --name inspector --role reader --sites demo --types page
klz token create --help
klz token revoke --help`)
add('多站点隔离','Fleet isolation','每站独立数据库与凭证。平台权限影响整个数据库，站点过滤不能收窄该权限。先枚举站点再逐站检查，保留各自失败结果。','Use separate databases and credentials. Platform permissions span the database regardless of site filters. Enumerate and check each site while retaining individual failures.',`klz fleet list --help
klz fleet doctor --help`)
chapter(13,'deployment','准备自托管环境','Prepare a self-hosted deployment','隔离测试与正式环境，分别配置域名、数据库、媒体位置和运行身份。','Separate test and production domains, databases, media and identities.')
add('打包前检查','Preflight','核对模板、服务、路由和工作流来源，release 会执行受信任的测试。将编译产物与环境机密分开。','Review template, service, route and workflow sources. Release runs trusted fixtures. Keep compiled output separate from runtime secrets.',`klz doctor --format json
klz check --profile release --format json
klz deploy bundle --mode pm2 --out ./bundle`)
add('入口与缓存','Ingress & caching','在反向代理终止 TLS，转发 API 和媒体至服务端，其他路径转至前端。配置公开域名，检查 canonical。只缓存公开响应。持久化本地媒体，或配置独立对象存储凭证。','Terminate TLS at the reverse proxy. Forward API and media to the engine and other paths to the frontend. Set the public origin and inspect canonical URLs. Cache only public responses. Persist local media or provision scoped object storage.')
add('备份与恢复','Backup and recovery','在源站创建备份。使用独立测试环境和已迁移数据库核对范围与摘要，确认后恢复并抽查媒体和内容数量。','Create a source snapshot. In an isolated migrated test database verify scope and digest before restoring. Sample media and compare content counts.',`klz deploy backup --out ./backup-01
klz deploy plan --in ./backup-01 --env test
klz deploy restore --in ./backup-01 --env test --confirm "$DIGEST"`)
chapter(14,'tutorials','十二项实战','Twelve hands-on labs','每项实战使用独立测试环境。替换示例路径和站点名，切换身份时单独启动进程。','Use an isolated environment for each lab. Replace example paths and sites. Start separate processes per identity.')
add('验收方法','Acceptance criteria','先核对命令退出状态和 JSON 信封，再通过独立查询检查持久化结果。部署和服务实验只在本地进行。','Inspect exit status and the JSON envelope, then verify persisted outcomes with an independent read. Run deployment and service labs locally.')
const lab=(id,...args)=>sub('tutorials/'+id,...args)
lab('company','01 企业官网','01 Company site','从已发布的企业模板起步。','Start with the published corporate template.')
add('创建和验证','Create and verify','在空目录创建站点，查看模型和模板依赖，确认首页与导航在 dev 中正常显示。内容由实际模型决定。','Create in an empty directory, inspect models and template requirements, then verify home and navigation in dev. Use only fields declared by the template.',`klz new company --template corporate-standard
cd company
klz site describe --format json
klz check
klz dev`)
lab('publication','02 内容网站','02 Content site','从内容模板检查文章页面、索引和检索。','Inspect article pages, indexing and retrieval on a publishing template.')
add('检查公开内容','Check public content','查看站点返回的具体类型。使用真实文章类型替换 TYPE。核对已发布标题能被读取，草稿不可见。','Inspect the returned types. Set TYPE to the actual article type. Check that published titles appear while drafts stay private.',`klz new journal --template docs-blog
cd journal
klz site describe
klz schema show --type "$TYPE"
klz content list --type "$TYPE"
klz dev`)
lab('attach','03 接入已有前端','03 Attach a frontend','准备独立 Starter 目录。已有 klozon.yaml 的项目只运行诊断。','Prepare a standalone Starter. Run diagnostics only if klozon.yaml already exists.')
add('建立工作区','Initialize the workspace','在空白父目录复现。检查生成的路径、环境文件、前端脚本和本地 API。保留原有源码提交。','Reproduce inside a clean parent. Inspect generated paths, environment files, frontend scripts and local API. Preserve the original source commit.',`klz template scaffold studio --out ./studio
cd studio
klz site attach
klz doctor --format json
klz dev`)
lab('schema','04 自定义模型','04 Custom schema','运行命令创建离线 API 工作区。','Create an offline headless workspace.')
add('创建 FAQ','Create FAQ','以下仅用于新的实验项目。正式站点先走变更计划。校验缺失必填项会失败，再验证完整记录。','Use this only in a new lab. Propose a change first on live sites. Verify missing fields fail before testing a complete record.',`klz new lab --headless
cd lab
cat > schemas/faq.yaml <<'YAML'
type: faq
fields:
  slug: {type: string, required: true, filterable: true}
  title: {type: string, required: true}
  answer: {type: text, required: true}
YAML
klz schema show --type faq
echo '{"slug":"start","title":"Start?","answer":"Use klz new."}' > faq.json
klz content validate --type faq --file faq.json
klz content create --type faq --file faq.json --dry-run`)
lab('route','05 声明式 API','05 Declarative API','在空的 headless 工作区创建一个公开、只读的回显接口。','Create a public read-only echo endpoint in an empty headless workspace.')
add('参数绑定','Bind a parameter','固定 SQL 使用命名参数。检查路由后启动服务，另开终端请求。省略 message 时应返回参数错误。','Use a named parameter in static SQL. Check and serve, then request from another terminal. Omitting message should fail validation.',`mkdir -p sql routes
echo 'SELECT :message AS message' > sql/echo.sql
cat > routes/echo.yaml <<'YAML'
schemaVersion: 1
engine: ">=1.0.0"
routes:
  - id: echo
    method: GET
    auth: public
    params:
      message: {in: query, type: string, required: true, maxLength: 80}
    steps:
      - {id: result, sql: sql/echo.sql}
    respond: {status: 200, shape: single, from: result}
YAML
klz route check
klz serve
curl 'http://127.0.0.1:8080/api/v1/ext/echo?message=hello'`)
lab('module','06 分发自有模块','06 Distribute a module','使用 module:write 身份生成本地模块。','Generate a local module with module:write.')
add('测试与打包','Test and package','核对 echo 输出。打包后将 REGISTRY 设为 distribution 的绝对路径，在另一工作区试装。','Verify the echo output. After packing set REGISTRY to the absolute distribution path and preview installation in another workspace.',`klz module init local-tools --template script
klz run local-tools.echo -p value=hello
klz module test local-tools
mkdir distribution
klz module pack local-tools --test --out ./distribution/local-tools.tgz
klz module index ./distribution
klz add local-tools --registry "$REGISTRY" --dry-run`)
lab('service','07 验证回执模块','07 Verify the receipt module','在隔离站点验证声明式 receipt 模块。原独立 Go 服务已退役。','Use an isolated site to verify the declarative receipt module. The standalone Go service is retired.')
add('预检和安装','Preview and install','从可信的本地发布目录安装，先复核摘要与目标目录。安装不会授予权限或启用写入。','Review the digest and destination before installing from a trusted local registry. Installation grants no permissions.',`export KLZ_MODULE_REGISTRY=../klozon-modules/dist
klz add receipt --dry-run
klz add receipt
klz module inspect receipt --format json`)
lab('agent','08 只读巡检','08 Read-only agent','使用 Agent 章节的 MCP 配置，注入 reader 凭证。','Use the MCP configuration in Agents with a reader token.')
add('交叉验证','Cross-check','发送提示词后用同一身份核对返回记录。如工具不可见，先检查 tools/list 和允许清单。','After prompting, verify records under the same identity. For missing tools inspect tools/list and the allowlist.',`Inspect page with schema_show, then call content_list for page.
Report slugs and missing titles. Do not modify anything.

klz schema show --type page
klz content list --type page --format json`)
lab('team','09 多智能体交付','09 Team delivery','将引擎仓库 engine/testdata/team.yaml 复制到 workflows/team.yaml。','Copy engine/testdata/team.yaml from the engine repository into workflows/team.yaml.')
add('分派','Dispatch','coordinator 持有 workflow:read/run。gate 持有 workflow:approve。left、right、writer 各持有 workflow:task。所有进程使用独立令牌。','Grant coordinator workflow:read and workflow:run, gate workflow:approve, and left, right and writer workflow:task separately. Use distinct tokens.',`klz workflow check team
klz workflow run team --key trial-1 -p text=demo --dry-run
klz workflow run team --key trial-1 -p text=demo --confirm "$DIGEST"
klz runs work --once`)
add('认领与验收','Claim and review','gate 审阅派发和结果。左右分支分别交付字符串与整数，writer 汇总。各身份独立运行对应命令，worker 继续取批直到终态。','Gate reviews dispatch and results. Left and right submit a string and integer, writer merges. Run only the commands for each identity. Keep the worker advancing to terminal state.',`klz approval list
klz approval approve "$PROPOSAL" --confirm "$APPROVAL"
klz runs tasks
klz runs claim "$TASK"
klz runs heartbeat "$TASK" --claim "$CLAIM"
klz runs complete "$TASK" --claim "$CLAIM" --file result.json
klz runs show "$RUN"`)
lab('adapt','10 契约变化后适配','10 Adapt a module','在已安装 page-review 的测试站点准备候选目录。','Prepare a candidate on a test site with page-review installed.')
add('比较依赖','Compare dependencies','在候选副本修改字段后重新执行 gate。按输出定位模块读取的字段和契约，复制完整模块目录到候选并更新消费者。仅在阻断项归零后检查交付。','Edit a candidate field and rerun the gate. Locate affected module field reads and contracts. Copy the complete modules directory into the candidate and update consumers. Check delivery only when blockers are resolved.',`klz change plan
mkdir -p changes/revise
cp -R schemas changes/revise/
klz module inspect page-review
klz change plan revise --gate
klz change check revise`)
lab('release','11 从创建到部署包','11 From creation to bundle','使用本地 PM2 目标验证部署准备情况。','Verify local deployment readiness for a PM2 target.')
add('检查交付物','Inspect the artifact','核对生成目录不含真实凭证。部署机独立注入环境配置，配置代理后检查单例接口、页面、资源和缓存。','Inspect the bundle for leaked secrets. Inject environment settings on the target, configure the proxy and check singleton, pages, assets and cache.',`klz new delivery --starter base
cd delivery
klz doctor
klz check --profile release
klz deploy bundle --mode pm2 --out ./bundle
klz doctor --intent handoff --format json`)
lab('website','12 官网工程实践','12 The Klozon website','官网沿用已有 Astro 工作区。运营内容由站点管理，文档由源码和版本化快照生成。','This site retains an attached Astro workspace. Site content and versioned documentation snapshots have separate owners.')
add('复核文档','Review documentation','在官网根目录核对工作区。在并列检出对应源码且 SDK 已构建的机器上生成漂移报告。发现新命令先补齐中文摘要和示例。','Check the website root. With sibling repositories and a built SDK, run the drift check. Supply localized descriptions and examples for new commands.',`klz doctor --format json
cd template/astro
node scripts/docs.mjs --check`)
chapter(15,'reference','配置与排障','Configuration & troubleshooting','以安装版本和操作契约为准。检查站点、身份、依赖和迁移后再排查业务契约。','Start with the installed version and operation contract. Check site, identity, dependencies and migrations before debugging business contracts.')
add('兼容性','Compatibility','CLI 1.2.1 使用操作契约 3。六个 SDK 包为 1.2.0，ai-chat 独立发布为 1.0.0。模板与模块分别按发布清单锁定。','CLI 1.2.1 uses operation contract 3. Six SDK packages ship at 1.2.0 and ai-chat at 1.0.0. Pin template and module versions from their catalogs.',`klz version --format json`)
add('术语','Glossary','工作区是站点文件与配置的根目录。修订是已发布记录的候选版本。租约是限时任务认领凭据。摘要绑定已审阅输入。交付物是有权限边界的版本化输出。','Workspace means the site root. Revision means a candidate for a published record. A lease limits task ownership in time. A digest binds reviewed inputs. An artifact is a versioned, scoped output.')
add('诊断未通过怎么办？','Why is doctor failing?','检查 data.issues。DEPENDENCIES_MISSING 时检查前端依赖和类型工具。MIGRATIONS_PENDING 时先恢复副本再迁移。AUDIT_UNAVAILABLE 时检查审计表和写入权限，恢复前暂停写入。','Inspect data.issues. For DEPENDENCIES_MISSING check frontend dependencies and type tooling. For MIGRATIONS_PENDING migrate a restored copy first. For AUDIT_UNAVAILABLE inspect audit tables and write access. Suspend writes until resolved.','klz doctor --format json')
function more(i,...args){group=i;sub(...args)}
more(3,'schema/contract','模型语法','Schema syntax','每份 YAML 描述一个 type。模型名以字母开头，字段名可含字母、数字和下划线。','Each YAML file declares a type. Start names with a letter. Fields accept letters, digits and underscores.')
add('顶层属性','Top-level settings','singleton 将模型限制为单例。publicIntake 与 intakeCapability 配对使用。fields 定义验证规则，fieldSets 为投影命名，relations 声明允许关联的目标。','Use singleton for a single record. Pair publicIntake with intakeCapability. Define validation in fields, named projections in fieldSets and allowed targets in relations.',`type: article
description: Editorial articles
singleton: false
fields:
  title: {type: string, required: true}
  kind: {type: string, enum: [news, guide], filterable: true}
  minutes: {type: integer, sortable: true, aggregatable: true}
  cover: {type: string, media: true}
  related: {type: array}
fieldSets:
  card: [title, kind, cover]
relations:
  pages: {target: page, field: related, multiple: true}`)
add('类型与约束','Types and constraints','可用类型为 string、text、number、integer、boolean、datetime、array、object、json。用 required 控制缺失值，用 enum 限定候选字符串。description 说明用途。media 标记媒体引用。跨类型关联用 target 指明模型，field 指向源字段。','Supported types are string, text, number, integer, boolean, datetime, array, object and json. Use required for presence, enum for string choices, description for meaning and media for asset references. In a relation, target names the model and field the source field.')
add('权限与导出','Permissions and exports','每个类型派生读取、写入、发布和删除权限。模型不会自动授予身份这些权限。使用强类型前将生成文件加入 TypeScript 编译范围。','Each type derives four permissions. Defining it does not grant them to callers. Include generated files in TypeScript compilation to enable typed access.',`content:article:read
content:article:write
content:article:publish
content:article:delete`)
more(5,'api/views','命名 SQL 视图','Named SQL views','跨表读取使用预注册查询。以下示例在名为 lab 的 headless 工作区读取最新页面。','Use registered queries for cross-table reads. This example selects recent pages in a headless site named lab.')
add('限定公开范围','Limit public access','将 SQL 保存为 views/latest.sql。公开视图要显式限定站点、类型、发布状态与软删除，并只选择公开列。参数使用驱动绑定。','Save as views/latest.sql. Public views must restrict site, type, publication and soft deletion. Select public columns only. Values use driver bindings.',`/* ---
name: latest
role: public
params: [{name: site, type: string, required: true}]
--- */
SELECT slug, title FROM contents
WHERE site=:site AND type='page' AND status='published' AND deleted_at IS NULL
ORDER BY published_at DESC LIMIT 5`)
add('核对结果','Check results','先通过命令核对 columns、rows 和 truncated。启动服务，在另一终端确认匿名调用返回相同的公开数据。','Check columns, rows and truncated in the CLI. Start the server and verify the same public rows anonymously from another terminal.',`klz view run latest --site lab --format json
klz serve
curl 'http://127.0.0.1:8080/api/v1/views/latest?site=lab'`)
more(5,'api/routes','路由与错误码','Routes and errors','站点在 routes 中注册契约，sql 与之同级。加载失败时整个服务拒绝启动。','Register contracts in routes with sql alongside. A load error stops startup.')
add('入口与响应','Dispatch and response','GET 可声明 public，写操作要求 agent 和具体权限。输入来自 query、body 或服务端 generated。single 返回首行或 null，list 返回受限行数并报告截断，none 不返回记录。','GET may declare public. Writes require agent authentication and a specific grant. Supply query and body values but never override generated fields. single returns the first row or null, list bounds rows and reports truncation, none returns no records.',`klz route list --format json
klz route check --format json
klz route export --ts --module @klozon-ai/core --out ./route-types.ts`)
add('定位失败','Diagnose failure','404 先核对方法和标识。400 先校验加载契约，再核对未声明字段。403 分别核对角色与站点开关。超时后先对账，避免重复副作用。','For 404 inspect method and ID. For 400 validate the contract and check undeclared fields. For 403 distinguish access from capability state. Reconcile before retrying after timeouts.',`400 INVALID_ROUTE / INVALID_QUERY
401 UNAUTHORIZED
403 FORBIDDEN / FEATURE_DISABLED
404 ROUTE_NOT_FOUND
500 ENGINE_TOO_OLD
504 ROUTE_TIMEOUT`)
more(7,'templates/author','作者工作流','Author workflow','从独立前端到发布归档，保留可复查的风格与依赖契约。','Maintain auditable styles and requirements from standalone frontend to archive.')
add('模板契约','Template contract','示例节选。每个框架给出实际目录和范围。可选的 configTemplate、faviconTemplate 用于生成站点文件。自定义能力默认声明为 false，不自动开启。','Manifest excerpt. Give every framework an existing directory and version ranges. Optional configTemplate and faviconTemplate generate site files. Declare optional custom capabilities as false without automatically enabling them.',`frameworks:
  astro:
    directory: astro
    engine: ">=1.0.0"
    sdk: "^1.2.0"
capabilities:
  leadForm: false`)
add('打包与复测','Pack and retest','在模板仓库的临时分支运行。检查清单中目录和归档摘要，只在所有发布约束满足后交给维护者。','Run on a temporary templates branch. Inspect manifest paths and archive digests. Hand off for publication only after release checks.',`node scripts/pack.ts corporate-standard --platform web
node scripts/pack.ts --manifest-only
pnpm test`)
more(8,'modules/manifest','动作清单','Action manifest','module init 默认为 business。下面用 --template script 生成带入口脚本和测试的模块。','The default template is business. Use --template script for an entry script and tests.')
add('检查权限','Inspect permissions','下面的 echo 动作要求调用者已有 schema:read。修改输入或输出后，检查所有绑定该动作的工作流及调度摘要。','This echo action expects the caller to hold schema:read. After changing inputs or outputs, check every dependent workflow and schedule fingerprint.',`schemaVersion: 2
name: local-tools
version: 1.0.0
engine: ">=1.1.2"
actions:
  echo:
    permission: schema:read
    entry: scripts/echo.js
    input:
      value: {type: string, required: true}
    output: {type: string}`)
add('审阅组合包','Review a package','使用专用目录解包来自可信来源的归档。预览缺失模型、目标冲突和所需授权，审阅摘要后生成候选目录。保持调度停用。','Review archives from trusted sources in a dedicated directory. Preview missing models, conflicts and grants, then use the digest to create the candidate. Keep schedules disabled.',`klz add ./package --dry-run --format json
klz add ./package --confirm "$DIGEST" --format json
klz change plan "$NAME" --gate`)
more(10,'workflows/branching','条件分支与重试','Branches and retries','以下片段放入工作流。first 和 second 分别使用独立执行身份。','Insert this fragment into a workflow with separate identities for first and second.')
add('条件与回退','Conditions and fallback','count 不足 5 或 enabled 为 false 时 primary 被跳过，后续引用得到 0，alternative 才执行。显式重试包含首次尝试，还受站点上限约束。','When count is below 5 or enabled is false, primary is skipped. References receive 0 and alternative runs. Explicit retry limits include the initial attempt and are capped by site policy.',`inputs:
  count: {type: integer, required: true}
  enabled: {type: boolean, default: true}
steps:
  - id: primary
    when:
      all:
        - {ref: input.enabled, op: eq, value: true}
        - {ref: input.count, op: gte, value: 5}
    task: first
    params: {size: "\${input.count}"}
    output: {type: integer}
    fallback: 0
    retry: {mode: manual, maxAttempts: 2}
  - id: alternative
    otherwise: primary
    task: second
    output: {type: string}
    retry: {mode: auto, maxAttempts: 3, delaySeconds: 10, backoff: exponential, maxDelaySeconds: 60}`)
add('调度与进程','Schedule and process','确认 runner 已授权且摘要与试算一致。定时调度依赖常驻 worker。仅运行一次无法证明持续运行健康。','Confirm runner grants and the preview digest. A persistent worker advances schedules. One batch cannot establish continuous health.',`klz schedule enable sample --confirm "$DIGEST"
klz schedule list
klz runs work
klz doctor --intent operate --format json`)
more(10,'workflows/metrics','效果与运行历史','Observations and history','运行成功描述执行结果。实际转化、访问等指标来自独立数据源。','Run success describes execution. Conversion and traffic measurements need independent sources.')
add('观测窗口','Observation windows','按运行 ID 检查历史，按 observed 时间查看指标。窗口为左闭右开。跨页查询固定窗口并去重。以下命令仅试算示例数量。','Inspect history by run ID and metrics by observed time. Windows include the start and exclude the end. Fix the window and deduplicate pages. This sample previews a synthetic quantity only.',`klz runs history "$RUN" --limit 100 --format json
klz runs report --workflow sample --since 2026-12-01T00:00:00Z --until 2026-12-08T00:00:00Z
klz runs record "$RUN" --metric quantity --unit items --value 4 --key sample-window-1 --at 2026-12-02T00:00:00Z --dry-run
klz runs metrics --workflow sample --metric quantity --summary`)
add('私有交付物','Private artifacts','运行负责人和持有效租约的任务执行者需要 artifact:write。显式共享接收人。读取需要 artifact:read 和可见范围。校验本地摘要再验收。','The run owner and active lease holder require artifact:write. Share explicitly. Reading needs artifact:read and visibility. Verify the local digest before acceptance.',`klz artifact put --run "$RUN" --step "$STEP" --name evidence --file report.json --share reviewer --ttl 168h --dry-run
klz artifact list --run "$RUN"
klz artifact get "$ARTIFACT" --out ./review.json`)
more(12,'security/fleet','多站点清单','Fleet manifest','fleet.yaml 由可信运维方控制。相对路径基于清单所在目录。','Trusted operators own fleet.yaml. Relative roots resolve against the manifest directory.')
add('按站点注入','Per-site injection','两个目录必须分别包含与站点名一致的 klozon.yaml。注入 KLZ_FLEET_ALPHA_TOKEN 与 KLZ_FLEET_BETA_TOKEN，不在清单保存密钥。','Each directory must contain a matching klozon.yaml. Inject KLZ_FLEET_ALPHA_TOKEN and KLZ_FLEET_BETA_TOKEN outside the manifest.',`schemaVersion: 1
sites:
  - {site: alpha, root: ./sites/alpha, agent: runner, prefix: ALPHA, groups: [primary]}
  - {site: beta, root: ./sites/beta, agent: runner, prefix: BETA, groups: [primary]}`)
add('按组试算','Preview a group','先确认站点清单，再诊断当前身份，逐站核对执行摘要。一个站点成功不能证明其他站点完成。','Verify the site list, diagnose current identities and inspect each preview separately. Success at one site proves nothing about others.',`klz fleet list --format json
klz fleet doctor --group primary --format json
klz fleet run sample --group primary --key cycle-001 --dry-run --format json`)
more(3,'schema/import','跨库导入与导出','Move data between databases','在源站导出内容和引用的媒体。在空白、已迁移的目标库选择明确的冲突策略。','Export content with referenced media. Choose an explicit conflict policy in an empty migrated target.')
add('检查范围','Check scope','只导出业务数据，保留环境间身份隔离。不要带入系统凭证和运行状态。检查导出目录里的清单和媒体，单独核对目标端对象存储权限。','Keep system identities and runtime state local. Inspect the manifest and media in the exported directory. Verify object storage permissions independently on the receiving end.',`klz data export --site demo --out ./bundle --with-media
klz data import --site demo --in ./bundle --env test --on-conflict fail --dry-run`)
add('核对差异','Reconcile','关系表冲突可选择 fail、skip 或 upsert；内容按类型与 slug 合并。媒体上传在数据库事务之外，重试前核对已有对象。完成后按类型抽查记录与媒体引用。','Choose fail, skip or upsert for relational rows. Content merges by type and slug. Media uploads are outside the database transaction, so reconcile objects before retrying. Sample records and media references after transfer.')
more(10,'workflows/incidents','无人接单怎么办？','Why is nobody claiming tasks?','先区分未入队、等待审批、等待执行人和租约中断。','First distinguish missing runs, pending reviews, waiting delegates and broken leases.')
add('从运行 ID 追溯','Trace by run ID','runner 检查已启用调度和运行阶段。审批人核对提案。指定执行身份检查收件箱、最近轮询和 claim。读取收件箱会记录轮询，不能据此认定长期宿主健康。','The runner inspects schedules and phase, the reviewer checks proposals, and each delegate checks inbox, last poll and claim. Inbox reads record a poll. A single poll cannot demonstrate host health.',`klz schedule list --format json
klz runs show "$RUN" --format json
klz approval list --format json
klz runs tasks --format json`)
add('限制影响','Contain impact','schedule pause 停止新触发；runs pause 停止本站新执行与认领。确认告警并不会自动解决故障。检查未确认外部效果，获得授权后分别提交各次试算的摘要。','Pausing a schedule stops new triggers. Pausing runs stops new execution and claims across the site. Acknowledging an alert does not fix the incident. Reconcile external effects and obtain approval for each preview digest.',`klz schedule pause sample --dry-run
klz runs pause --dry-run
klz events alerts
klz events ack "$ALERT" --dry-run
klz runs recover "$RUN" --dry-run
klz runs resume --dry-run`)
more(15,'reference/grants','关键权限矩阵','Key grants','操作目录列出基础权限。运行时继续检查依赖、作用域、审批身份与目标环境。','Discovery shows baseline grants. Runtime checks dependencies, scope, reviewer separation and environments.')
add('内容与变更','Content and changes','撰稿身份只写草稿。发布由独立身份执行。变更创建者不能审批自己的变更。应用与回退执行者须与对应审批人分离。','Writers draft and publishers release. Authors cannot approve their own changes. Apply and rollback actors must differ from the respective reviewer.',`page draft       content:page:read + content:page:write
page publish     content:page:publish
change plan      schema:read + dependency reads
change check     change:check + schema:read + workflow:read + dependency reads
change approve   change:approve
change apply     change:apply + input reads
change export    schema:read + change:apply + input reads`)
add('运行与平台权限','Runtime and platform grants','工作流按动作继续检查权限。平台级权限只授予平台方，非管理员额外授予时显式审核 allow-platform。三个迁移档位互不隐含。','Workflow actions check additional grants. Restrict platform grants to platform operators. Review allow-platform explicitly for non-admin grants. Migration levels are independent.',`runner        workflow:read + workflow:run
reviewer      workflow:approve
delegate      workflow:task
scheduling    workflow:schedule
artifacts     artifact:write / artifact:read
engine DDL    db:migrate
local DDL     db:migrate:local
strict DDL    db:migrate:local:production`)

// Each lab keeps its runnable snippets next to the expected results and failure path.
const topic=slug=>guides.find(([id])=>id===slug)
const step=(z,e,zh,en,code)=>[[z,e],[zh,en],code]
const setup=(zh,en,code)=>step('准备工作','Before you begin',zh,en,code)
const verify=(zh,en,code)=>step('验收结果','Verify the result',zh,en,code)
const recover=(zh,en,code)=>step('排障与下一步','Troubleshooting and next steps',zh,en,code)
const extend=(slug,...steps)=>topic('tutorials/'+slug)[4].push(...steps)
const before=(slug,z,e)=>{
 const intro=topic('tutorials/'+slug)[3]
 intro[0]+=z
 intro[1]+=' '+e
}
const getting=topic('getting-started')[4]
getting.splice(0,2,
 setup('选择与你的系统匹配的一组命令。正式安装脚本检测操作系统和处理器，并用发行版 checksums.txt 校验文件。请先检查现有 klz 路径和版本，保留可恢复的原程序。前端示例需要 Git、Node.js 20.19 或更高版本和 pnpm。仅运行 API 时无需前端依赖。','Choose one platform below. The official installer detects the OS and processor and checks the download against the release checksums.txt. Locate any existing klz binary and keep a recoverable copy first. Frontend examples need Git, Node.js 20.19 or newer and pnpm. API-only usage has no frontend toolchain requirement.'),
 step('macOS · Apple Silicon 与 Intel','macOS · Apple Silicon and Intel','在终端查看 uname。arm64 为原生 Apple Silicon，x86_64 为 Intel 或翻译环境。若使用 Rosetta，请先确认需要哪种二进制。下载后审阅脚本，再执行安装。安装器优先使用可写的 /usr/local/bin，无法写入时改用 ~/.local/bin。','Check uname in Terminal. arm64 denotes native Apple Silicon, x86_64 denotes Intel or translation. Under Rosetta, first decide which architecture you need. Inspect the downloaded file before running it. The installer prefers a writable /usr/local/bin and falls back to ~/.local/bin.',`uname -m
type -a klz || true
curl -fsSLo install-klz.sh https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.sh
less install-klz.sh
KLZ_VERSION=v1.2.1 sh install-klz.sh
export PATH="$HOME/.local/bin:$PATH"
command -v klz
klz version --format json`),
 step('Linux · 用户级安装','Linux · User-local install','支持 amd64 和 arm64。此例固定安装到当前用户目录，不需要修改系统目录。在新会话中找不到命令时，将下面的 PATH 设置加入对应 shell 的启动文件。后台服务使用绝对路径。','Supported architectures are amd64 and arm64. Pin a user-owned destination without changing system directories. If a new shell cannot find the command, persist the PATH setting in its startup file. Configure services with absolute executable paths.',`uname -sm
command -v curl
curl -fsSLo install-klz.sh https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.sh
cat install-klz.sh
KLZ_VERSION=v1.2.1 KLZ_INSTALL_DIR="$HOME/.local/bin" sh install-klz.sh
export PATH="$HOME/.local/bin:$PATH"
"$HOME/.local/bin/klz" version --format json
klz version --format json`),
 step('Windows · PowerShell','Windows · PowerShell','适用于 AMD64 或 ARM64。在 PowerShell 中审阅脚本，再由符合组织执行策略的会话运行。默认目录是用户本地 Programs 下的 klz。安装后打开新窗口执行最后两行，检查多个版本是否冲突。','Use AMD64 or ARM64 PowerShell. Inspect the script and use a session permitted by your organization’s execution policy. The default directory is the user’s local Programs folder under klz. Open a new window for the last two commands and check for conflicting versions.',`$env:PROCESSOR_ARCHITECTURE
Invoke-WebRequest https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/install.ps1 -OutFile install-klz.ps1
Get-Content .\\install-klz.ps1
$env:KLZ_VERSION="v1.2.1"
.\\install-klz.ps1
Get-Command klz -All
klz version --format json`),
 verify('version 应显示 v1.2.1、operationContract 3 和预期 executable。比较宿主和终端路径。校验失败时停止安装，确认发行标签、网络代理和下载来源，不跳过摘要验证。以下命令检查前端工具链与建站入口。','Expect v1.2.1, operationContract 3 and the intended executable. Compare host and terminal paths. Stop on a checksum mismatch and verify the release tag, proxy and download origin. Preserve checksum validation. Check frontend tools and inspect the creation command.',`git --version
node --version
pnpm --version
klz help new --format json`))
getting.push(step('没有网络或前端？','No frontend or network?','在空目录选择另一条路径。headless 使用内嵌的 page 和 site_config，无需下载行业模板。保持 serve 启动，在另一终端检查接口。','Use this alternative in a fresh directory. Headless mode uses embedded page and site_config contracts without downloading a template. Leave serve running and query from a second terminal.',`klz new offline --headless
cd offline
klz doctor --format json
klz serve
curl 'http://127.0.0.1:8080/api/v1/contents/page?site=offline'`))
getting.push(recover('其余实验默认使用 POSIX shell；Windows 可在独立 WSL 环境安装 Linux 版本后执行，或把示例 JSON 保存为 UTF-8 文件。遇到初始化中断时先在已创建目录运行 doctor 核对 issues 和 next，避免重复覆盖。端口冲突时同时选择新的 API 和 Web 端口。','Remaining labs use a POSIX shell. On Windows install the Linux binary in an isolated WSL environment or save JSON examples as UTF-8 files. After interrupted setup inspect doctor issues and next in the existing directory before retrying. For port conflicts reserve new API and web ports together.',`klz doctor --format json
klz dev --api-port 18080 --web-port 14321`))
before('company','准备独立父目录、Node.js、pnpm 和可访问正式模板清单的网络。确认 company 目录尚不存在。','Prepare a clean parent directory, Node.js, pnpm and network access to the released catalog. Confirm company does not already exist.')
extend('company',
 step('识别真实页面','Find the live page','保持第一个终端的开发服务运行。第二个终端进入 company，以本站账号列出 page。选择一个 published 记录，把它的 slug 填入 SLUG。检查标题和 summary 的类型。','Keep the dev process running. In another shell inside company, list pages using the site identity. Set SLUG to a published entry and inspect title and summary types.',`klz schema show --type page --format json
klz content list --type page --format json
klz content get --type page --slug "$SLUG" --format json`),
 step('准备一次受控编辑','Prepare a controlled edit','撰稿身份需有 content:page:read 与 content:page:write。试算前记录原始 summary，确认只变化一个字段后再创建修订。将返回 id 记作 REV。','Grant the drafter content:page:read and content:page:write. Record the original summary before previewing. Create the revision only after verifying one field changes. Set REV to the returned id.',`echo '{"summary":"Request a technical consultation."}' > consultation.json
klz content revision create --type page --slug "$SLUG" --file consultation.json --dry-run
klz content revision create --type page --slug "$SLUG" --file consultation.json --format json
klz content revision show --type page --slug "$SLUG" --id "$REV"`),
 verify('在预览进程中检查新摘要，公开接口仍应返回旧值。将试算差异和预览截图交给独立发布人。若模板不展示 summary，核对 API 返回值和模板字段投影。','Check the revised summary in the preview process. The public endpoint should still expose the prior value. Hand the diff and preview to an independent publisher. If the template omits summary, check the API and field projection.',`klz content revision preview --type page --slug "$SLUG" --id "$REV" --ttl 15m
curl "http://127.0.0.1:8080/api/v1/contents/page/$SLUG?site=company"`),
 recover('模板安装失败时先查看锁定版本及摘要。存在部分目录就运行诊断，避免重新初始化。基线发生变化时重新读取线上记录，再创建修订。发布步骤见内容治理。','For failed installation check the locked template version and digest. Diagnose an existing partial directory before initializing again. If the baseline changed, read the current record and prepare a fresh revision. Continue in Content for publishing.','klz doctor --intent build --format json'))
before('publication','使用带 article 和 doc_page 模型的 docs-blog。开始前在 POSIX shell 中执行 export TYPE=article。','Use docs-blog with article and doc_page models. Start by running export TYPE=article in your POSIX shell.')
extend('publication',
 step('准备一篇技术文章','Prepare a technical article','保持 dev 运行，另开终端进入 journal。确认 slug 未被占用。示例使用文章的 Markdown 正文和纯文本标题。先校验并预览写入。','Keep dev running and open a second terminal in journal. Choose an unused slug. Use Markdown for the body and plain text for the title. Validate and preview first.',`cat > article.json <<'JSON'
{"slug":"first-run","title":"First run","summary":"How to check a site","body":"## Inspect the workspace\\nRun klz doctor."}
JSON
klz content validate --type article --file article.json
klz content create --type article --file article.json --dry-run
klz content create --type article --file article.json
klz content get --type article --slug first-run --format json`),
 verify('确认草稿存在且未公开。由持有 content:article:publish 的人员核对状态试算，获准后只在本地测试站执行发布。再用公开详情接口和检索交叉检查。','Confirm that the draft exists privately. Have a content:article:publish holder review the transition. After approval publish only in the local lab, then cross-check the public detail endpoint and search.',`klz content set-status --type article --slug first-run --to published --dry-run
klz content set-status --type article --slug first-run --to published
curl 'http://127.0.0.1:8080/api/v1/contents/article/first-run?site=journal'
curl 'http://127.0.0.1:8080/api/v1/search?site=journal&q=First&types=article'`),
 recover('若字段校验失败，以当前 article 模型为准修正 JSON。若命令成功但页面缺失，检查站点参数、发布状态、文章路由和模板查询，再查看索引。后续修改用修订流程。','For validation errors align JSON with the installed article model. If a successful write is missing on the site, check site argument, publication status, frontend route and template query before indexing. Use revisions for subsequent edits.'))
before('attach','在接入前备份现有前端、锁文件和环境配置。验证前端能独立启动，且存在模板描述文件。','Back up the frontend, lockfile and environment. Verify standalone startup and locate the template descriptor.')
extend('attach',
 step('替换为真实前端','Use your own frontend','以上是复现路径。接入既有独立 Starter 时跳过 scaffold，在其根目录查找 template.yaml。若描述文件位于 ./template，采用下列命令。若位于其他位置，用该目录相对路径替换。缺少描述文件时先补齐框架、引擎和 SDK 约束。','The preceding commands reproduce a standalone project. For an existing Starter skip scaffold and locate template.yaml from its root. Use these commands if the descriptor lives in ./template. Otherwise substitute its relative directory. Add framework, engine and SDK constraints first if missing.',`klz site attach --template-dir ./template --framework astro --git=false
klz site describe --format json
klz dev --api-port 18080 --web-port 14321`),
 verify('在另一个终端请求返回配置时使用 klozon.yaml 的实际 site。识别响应中的站点名，检查前端是否读取该值。API 不可达时确认后端进程、端口和站点绑定。','From another shell set SITE to the site key in klozon.yaml. Check the returned site name and confirm the frontend uses it. If unreachable, inspect backend process, port and binding.',`curl "http://127.0.0.1:18080/api/v1/singletons/site_config?site=$SITE"
klz change plan --format json
klz check --format json`),
 recover('已有接入记录时停止 attach，改用 doctor 检查迁移和依赖。核对 Git 差异，排除 .env 和数据库文件。需要撤销时在独立目录恢复原前端和备份，保留新数据供核对。','Stop attaching if a workspace exists. Use doctor to inspect migrations and dependencies. Review Git changes and exclude .env and database files. To undo, restore the original frontend and backup in a separate directory while retaining new data for reconciliation.'))
before('schema','在无同名子目录的父目录操作。需要模型管理权限和 FAQ 草稿写权限。','Start in a parent without a lab folder. Use schema management and FAQ draft permissions.')
extend('schema',
 step('验证失败路径','Test the failure path','故意省略 answer。确认返回非零状态与字段校验信息。这一步不应写入记录。若通过，检查是否在 lab 下以及实际加载的字段。','Omit answer deliberately. Expect a nonzero status and a field validation message without persisting anything. If accepted, inspect your current directory and loaded schema.',`echo '{"slug":"broken","title":"Missing answer"}' > invalid.json
klz content validate --type faq --file invalid.json --format json`),
 verify('同意写入后创建有效草稿，查询 slug 并导出类型。检查返回标题和 answer，以及生成的 ContentMap 中的 faq 类型。','After authorizing the write create the valid draft, read its slug and export types. Check title and answer in the response and faq under ContentMap.',`klz content create --type faq --file faq.json
klz content get --type faq --slug start --format json
klz schema export --ts --module @klozon-ai/core --out ./lab-types.ts
klz change plan --format json`),
 recover('如果 slug 已存在，不要覆盖原记录。换一个测试标识重新校验。修改必填字段前先导出并验证存量记录，检查关联视图和模块，最后更新应用类型。','Do not overwrite an existing slug. Validate with a new test identifier. Before tightening required fields export and test existing records, inspect dependent views and modules, then refresh application types.'))
before('route','先执行 klz new route-lab --headless，再进入 route-lab。实验使用 SQLite 与默认本机端口。','Run klz new route-lab --headless and enter route-lab. Use the default local port and SQLite.')
extend('route',
 step('验证 HTTP 之外的入口','Verify the CLI entry','保持 HTTP 服务运行。另开终端进入相同工作区，调用同一动作并检查返回的 message。通过路由导出生成 RouteMap 供客户端使用。','Leave HTTP running. In a second shell at the same root, call the same route and inspect message. Export RouteMap for the application.',`klz route list --format json
klz route run echo --param message=hello --format json
klz route export --ts --module @klozon-ai/core --out ./lab-routes.ts`),
 verify('对照正常请求。缺必填参数与多余参数应得到 400 INVALID_QUERY。错误方法应得到 404 ROUTE_NOT_FOUND。记录响应状态和 error.code。','Compare with the successful request. Missing and undeclared arguments should return 400 INVALID_QUERY. A method mismatch should return 404 ROUTE_NOT_FOUND. Capture status and error.code.',`curl -i 'http://127.0.0.1:8080/api/v1/ext/echo'
curl -i 'http://127.0.0.1:8080/api/v1/ext/echo?message=ok&unknown=1'
curl -i -X POST 'http://127.0.0.1:8080/api/v1/ext/echo'`),
 recover('服务拒绝启动时先检查重复路由 ID、SQL 文件位置和绑定名，再执行 route check。写接口必须声明 agent、权限和站点能力依赖。先用试验库验证事务回滚与事件，再接入业务。','If startup fails inspect duplicate IDs, SQL paths and binding names, then rerun route check. Require agent authentication and explicit permissions for writes. Declare any capability dependency. Verify rollback and events in a disposable database before integration.'))
before('module','准备两个独立 headless 工作区 author 与 consumer。在 author 内开始，确认不存在 local-tools 模块或 distribution 目录。','Create separate author and consumer headless sites. Start in author without an existing local-tools module or distribution folder.')
topic('tutorials/module')[4][0][2]=topic('tutorials/module')[4][0][2].replace('klz add local-tools','export REGISTRY="$PWD/distribution"\ncd ../consumer\nklz add local-tools')
extend('module',
 step('安装到消费者工作区','Install in the consumer','检查试算中的名称、版本和来源摘要。授权后安装并运行测试。查看 module.yaml 中的 echo 入口和 schema:read 授权。','Check name, version and source digest in the preview. Once approved install and test. Inspect the echo entry and schema:read permission in module.yaml.',`klz add local-tools --registry "$REGISTRY"
klz module inspect local-tools
klz module test local-tools
klz run local-tools.echo -p value=hello`),
 step('改写站点副本','Customize the site copy','仅对刚生成的实验代码操作。保留原脚本和样例，再为输出添加前缀。先运行原测试确认它能捕获变化，然后按批准后的新契约更新断言。','Use only the freshly generated lab files. Keep the original script and fixture. Add an output prefix. Run the old test to confirm it detects the change before replacing the assertion with the approved expectation.',`cp modules/local-tools/scripts/echo.js original-echo.js
cp modules/local-tools/tests/echo.json original-test.json
echo 'function run({ params }) { return "site:" + params.value; }' > modules/local-tools/scripts/echo.js
klz module test local-tools`),
 verify('新的输出应为 site:hello。在 author 再次运行同一命令仍应返回 hello，表明消费者独立拥有源码。','Expect site:hello. In author the same command should still return hello, demonstrating independent ownership.',`echo '{"action":"echo","params":{"value":"sample"},"expected":"site:sample"}' > modules/local-tools/tests/echo.json
klz module check local-tools
klz module test local-tools
klz run local-tools.echo -p value=hello`),
 recover('冲突时比对初始摘要和当前源码。测试不通过时恢复保留的两个文件并再次检查。需要分发定制版本时更新版本号，在新的目录重新生成归档和目录索引。','Resolve conflicts by comparing initial integrity and current source. On failures restore both saved files and rerun tests. To distribute the customization, bump its version and generate a fresh archive and catalog in a new directory.'))
before('service','准备一个已初始化的开发站点和同级的 klozon-modules 仓库。仅使用合成数据。','Use a development workspace beside klozon-modules. Use synthetic inputs only.')
extend('service',
 step('检查契约','Check contracts','检查 record 和 get 的权限与 selection，审阅迁移计划。','Check the permissions and selections for record and get, then inspect the migration plan.',`klz module check receipt
klz module migrate receipt --dry-run`),
 verify('隔离测试应通过 tests/integration/record.json。该样例核对回执编号、来源、字节数和摘要。真实接入时由受信服务验签和计算摘要。','Expect tests/integration/record.json to pass. The fixture checks the ID, source, byte count and digest. In production, verify signatures and compute digests on a trusted server.',`klz module test receipt --format json`),
 recover('正式绑定后，同一逻辑请求复用同一幂等键，参数变化时停止并核对原回执。','After binding, reuse the key for the same operation. If parameters change, stop and reconcile the original receipt.'))
before('agent','目标工作区须有 page 模型，宿主只持有独立 reader 的本站限时令牌。先在相同进程环境中核对当前身份。','The target must declare page. Give the host only a site-scoped, time-limited reader token. Verify the identity in the same process environment first.')
extend('agent',
 step('复现工具发现','Reproduce tool discovery','在工作区根目录向 stdio 服务逐行发送 JSON-RPC。notifications/initialized 不应有响应。检查 tools/list 只含 schema_show 和 content_list，确认返回的 inputSchema。','Send newline-delimited JSON-RPC to the stdio process at the workspace root. The initialized notification has no response. Verify that tools/list exposes only schema_show and content_list and inspect inputSchema.',`klz mcp serve --dir . --tools schema_show,content_list <<'RPC'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"lab","version":"1"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/list"}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"schema_show","arguments":{"type":"page"}}}
RPC`),
 verify('对比 ID 3 结果和 schema show 的字段名。让宿主汇报实际工具、当前页记录数量和已见 slug，不允许将当前页长度当总量。重复请求时确认宿主没有尝试写入。','Compare field names in response 3 with schema show. Ask the host for actual tools, page size and observed slugs. Do not assume one page is the entire collection. Confirm repeated reads do not trigger writes.',`klz doctor --require schema:read --format json
klz doctor --require content:page:read --format json
klz content list --type page --format json`),
 recover('握手失败核对两个进程使用的绝对路径、协议与当前目录。工具不可见先检查白名单。权限拒绝检查有效权限与类型范围。将巡检结果保存为脱敏记录，交由独立撰稿身份处理。','For handshake issues compare executable paths, protocol and working directory. Inspect the allowlist for missing tools and effective grants and type scope for denial. Preserve a redacted report for a separate writing identity.'))
before('team','按此示例创建五个独立身份，每个在独立终端由宿主注入限时令牌。在同一已迁移的测试站点执行。','Provision five distinct identities, each in a separate terminal with a short-lived host-injected token. Work in one migrated test site.')
topic('tutorials/team')[4][0][1]=['coordinator 需要 workflow:read 和 workflow:run。gate 需要 workflow:approve。left、right 与 writer 各需要 workflow:task。核对 delegations、minimumUnits 和 blockers。保存试算摘要为 DIGEST，批准后入队，将运行 ID 记为 RUN。最后一条命令保持常驻。','Grant coordinator workflow:read and workflow:run, gate workflow:approve and each of left, right and writer workflow:task. Inspect delegations, minimumUnits and blockers. Save the preview digest as DIGEST. After approval enqueue and set RUN to the returned ID. Leave the final process running.']
topic('tutorials/team')[4][0][2]=topic('tutorials/team')[4][0][2].replace('--dry-run','--dry-run --format json').replace('--once','--format json')
topic('tutorials/team')[4][1]=step('审核派发','Review dispatch','gate 审阅 stage 为 dispatch 的提案，确认各分支输入、预算和接收人。分别将该提案的 id 和 approval 赋给环境变量，获准后提交。','Gate checks the dispatch proposal for branch inputs, budget and recipients. Set PROPOSAL and APPROVAL to its id and approval values. Submit after review.',`klz approval list --format json
klz approval approve "$PROPOSAL" --confirm "$APPROVAL"`)
extend('team',
 step('认领与续租','Claim and renew','left 与 right 共用 RUN，但各自持有不同的 claim。将本次返回的租约值保存在对应执行进程。长任务按 expires 提前续租。','Left and right share RUN but receive distinct claims. Keep each returned lease inside its own process. Renew long tasks before expires.',`klz runs tasks --available --format json
klz runs claim "$RUN" --format json
klz runs heartbeat "$RUN" --claim "$CLAIM" --format json`),
 step('提交与类型校验','Submit typed output','每个执行人使用独立私有目录。left 提交 JSON 字符串，right 提交整数。只运行对应的文件准备命令。各自保存试算摘要为 RESULT_DIGEST，续租后重新试算。','Use a private directory per delegate. Left submits a JSON string and right an integer. Run only the matching file preparation command. Set RESULT_DIGEST separately from each preview. Preview again after renewal.',`umask 077
# left
echo '"reviewed"' > left.json
# right
echo '3' > right.json
# RESULT is the absolute path to this delegate's own file.
klz runs complete "$RUN" --claim "$CLAIM" --file "$RESULT" --dry-run --format json
klz runs complete "$RUN" --claim "$CLAIM" --file "$RESULT" --confirm "$RESULT_DIGEST"`),
 verify('两人均提交后，gate 重新获取 acceptance 提案，独立核对结果并按新摘要批准。writer 的派发与验收重复上述流程，输出为 JSON 字符串。负责人检查运行终态及每个分支进度。','After both submit, gate retrieves the acceptance proposal, inspects outputs and approves the fresh digest. Repeat dispatch and acceptance for writer with JSON string output. Coordinator verifies terminal state and branch progress.',`klz runs show "$RUN" --format json
klz status --format json`),
 recover('ready 长时间不变时检查收件箱轮询。leased 超时先核对外部副作用，再由原执行人重新认领。submitted 表示等待验收。重试前核对失败分支、剩余额度及保留的成功结果。','Investigate inbox polling for a long ready state. On expired leases reconcile any external effects before the original delegate claims again. Submitted means acceptance is pending. Check failed branches, remaining budget and retained outputs before retry.',`klz runs list --orphaned --format json
klz runs retry "$RUN" --dry-run`))
before('adapt','需要能读取模型、模块和工作流的开发身份。使用带 page.summary 的一次性工作区，确保 changes/revise 尚不存在。','Use a developer who can read models, modules and workflows. Choose a disposable site with page.summary and no existing changes/revise.')
topic('tutorials/adapt')[4][0]=step('捕获基线','Capture a baseline','先核对 page-review 的 audit 动作读取 slug、title、summary。保留初始测试结果。候选 schemas 替换完整目录，遗漏文件可能被理解为删除。','Confirm the page-review audit action reads slug, title and summary. Save baseline test results. A candidate schemas directory replaces the entire set. Omitted models may count as deletions.',`klz module inspect page-review
klz module test page-review
klz change plan --format json
mkdir -p changes/revise
cp -R schemas changes/revise/`)
extend('adapt',
 step('观察阻断','Observe a blocker','仅在候选 schemas/page.yaml 中临时删除 summary 字段定义及其在 fieldSets 中的引用。比较 actions、templateIssues、workflows 和 breaking。gate 非零时继续读取 data，不要进入 apply。','Temporarily remove the summary definition and its fieldSets references only from candidate schemas/page.yaml. Compare actions, templateIssues, workflows and breaking. When the gate exits nonzero inspect data and do not apply.',`klz change plan revise --format json
klz change plan revise --gate --format json`),
 step('以兼容方式演进','Evolve compatibly','本次改为增加可选字段 excerpt，保留旧字段。下面的脚本只改候选文件，适用于两空格缩进的 page 模型。将完整 page-review 复制到提案，其他模块保持原状。','For this change add an optional excerpt while keeping the original field. The script touches only the candidate and expects the two-space page model. Copy the whole page-review module into the proposal without replacing other modules.',`cp schemas/page.yaml changes/revise/schemas/page.yaml
mkdir -p changes/revise/modules
cp -R modules/page-review changes/revise/modules/
python3 - <<'PY'
from pathlib import Path
p = Path('changes/revise/schemas/page.yaml')
s = p.read_text()
assert '  excerpt:' not in s and 'fields:\\n' in s
p.write_text(s.replace('fields:\\n', 'fields:\\n  excerpt: {type: text}\\n', 1))
PY`),
 step('调整消费者','Update the consumer','在候选 module.yaml 的 audit.read.fields 加入 excerpt。仅修改候选 scripts/audit.js，在解构字段中加入 excerpt，并将缺少摘要的判断改为下方表达式。保留现有 summary 数据作为兼容输入。','In the candidate module.yaml add excerpt to audit.read.fields. In the candidate scripts/audit.js include excerpt in the destructured fields and use the following missing-summary check. Existing summary data remains a compatible input.',`for (const { slug, title, summary, excerpt } of rows) {
  if (!excerpt?.trim() && !summary?.trim()) {
    findings.push({ slug, reason: "missing-summary" });
  }
  if (Array.from(title).length > maxTitle) {
    findings.push({ slug, reason: "long-title" });
  }
}`),
 verify('检查 gatePassed，确认 actions 中的依赖问题已解决。候选构建验证前后两版。抽查仅有 summary、仅有 excerpt 和两者皆空的样本，只有最后一种应产生 missing-summary。','Check gatePassed and confirm dependency issues are cleared under actions. Build both baseline and candidate. Test rows with only summary, only excerpt and neither. Only the final case should yield missing-summary.',`klz change plan revise --gate --format json
klz change check revise --format json`),
 recover('依赖仍阻断时定位旧模型、工作流摘要、模板清单或权限，不跳过检查。隔离检查成功后把 ID 和摘要交独立审批人。字段删除需要另一个有数据迁移与回退方案的提案。','Trace remaining failures to models, workflow fingerprints, template requirements or permissions. Keep checks enabled. Hand ID and digest to a reviewer after isolation succeeds. Remove old fields in a separate proposal with migration and rollback.'))
before('release','准备已审核的 Starter、可用的依赖源、独立目录及本地测试配置。此流程止于本地产物与模拟验收。','Prepare a reviewed Starter, working package registry, clean directory and isolated test configuration. The lab ends at a local artifact and rehearsal.')
topic('tutorials/release')[4][0][2]=topic('tutorials/release')[4][0][2].replace('klz doctor --intent handoff --format json','')
extend('release',
 step('检查部署范围','Inspect the deployment boundary','检查站点路径和服务端口。新目录内查看生成的进程配置与运行入口，排除本机 .env、真实凭证、数据库和临时日志。发现污染时停止交付，清理来源后重新生成。','Check paths and service ports. Inspect the generated process configuration and entry points in the fresh directory. Exclude local .env, live credentials, databases and transient logs. If contaminated, stop and regenerate from a clean source.',`find ./bundle -maxdepth 2 -type f
find ./bundle -name '.env' -o -name '*.db' -o -name '*.log'
klz doctor --intent build --format json`),
 step('独立演练恢复','Rehearse recovery independently','在源工作区生成内容备份。为测试环境配好独立数据库、迁移、相同站点名和专用凭证之后，核对 test 目标。只读取恢复计划，不对生产库导入。','Create a content backup in the source workspace. Provision a separate test database with migrations, the same site key and dedicated credentials. Verify the test target. Review the restore plan without importing into production.',`klz deploy backup --out ./before-delivery
klz deploy plan --in ./before-delivery --env test --format json
klz doctor --intent deploy --env test --format json`),
 verify('在可信目标的测试进程中注入环境配置。按输出地址检查首页、API 单例和媒体链接。比较浏览器内容与站点记录。用执行身份再核对 handoff 的 deferredChecks、issues 和 deliveries。','Inject settings into trusted test processes. Check the homepage, singleton and media links at the reported origins. Compare browser content with site records. As the runner inspect deferredChecks, issues and deliveries under handoff.',`klz preview
klz doctor --intent handoff --format json`),
 recover('存在工作流时，单次轮询或入队不能证明交付。需要当前令牌与工作流摘要下含真实完成步骤的合格运行。交付失败时保留旧包和备份，分开核对部署诊断、运行证据及第三方回执。','With workflows, a poll or enqueue is insufficient. A qualifying run must include actual completed steps under the current token and workflow digest. Keep the previous artifact and backup on failure. Check deployment diagnostics, run evidence and third-party receipts separately.'))
before('website','仅在已经恢复官网数据的本地副本进行编辑。单独检出源码没有已发布记录或运行凭证，不能直接开展修订。','Edit only a local restored copy of the site. A source checkout alone lacks published records and runtime credentials needed for revisions.')
extend('website',
 step('检查双重事实来源','Trace both sources','从官网根目录检查已发布 page/home 的 content 对象和 site_config。技术正文由 scripts/docs-guides.mjs 管理，工具参考从正式 CLI 和 SDK 生成。分别确认负责修订内容和生成代码的身份。','From the website root inspect the published page/home content and site_config. Technical prose lives in scripts/docs-guides.mjs inside the frontend. CLI and SDK references are generated. Identify separate owners for content and generated code.',`klz schema show --type page --format json
klz content get --type page --slug home --format json
klz content get --type site_config --slug site-config --format json`),
 step('准备首页双语修订','Prepare a bilingual revision','只在副本内调整 scripts/editorial/home.json 的中英文文案。content 字段按对象整体更新，需要同时保留两种语言和未修改字段。脚本默认只显示试算差异；复核后才使用 --stage 保存草稿。','Edit both translations in scripts/editorial/home.json only in the local copy. The content object is replaced as a unit, so retain both languages and untouched fields. The script shows a diff by default. Stage the draft only after review.',`python3 scripts/editorial/revise.py home
python3 scripts/editorial/revise.py home --stage
klz content revision show --type page --slug home --id "$REV" --format json
klz content revision preview --type page --slug home --id "$REV" --ttl 15m`),
 verify('将脚本输出的修订 ID 设为 REV。预览进程返回的 apiUrl 设为 API，在另一终端启动独立前端。核对 / 与 /en，并确认普通开发端口仍显示旧内容。之后从站点根目录重跑文档、示例和能力矩阵检查。','Set REV to the staged ID and API to the preview process apiUrl. In another shell start an isolated frontend. Compare / and /en and verify the normal development port retains published copy. Then rerun docs, examples and matrix checks from the site root.',`klz dev --api-url "$API" --host 127.0.0.1 --web-port 14321
pnpm --dir template/astro run check:drift
pnpm --dir template/astro run check:examples
pnpm --dir template/astro run check:coverage`),
 recover('若 publishable 为 false，先比较当前基线与校验错误，禁止自动发布。若生成快照漂移，核对工具提交与 SDK 构建后生成候选差异。内容交发布人，工程契约走独立变更集。','When publishable is false compare the current baseline and validation errors before any publication. On snapshot drift check the tool commit and SDK build, then regenerate a candidate diff. Route content to the publisher and engineering contracts through a separate change set.'))

chapter(0,'getting-started/maintenance','更新、回退与卸载','Update, revert and uninstall','用可执行文件的真实路径识别安装来源。站点数据、SDK 与 CLI 分开管理。','Resolve the active executable first. Site data, SDK packages and the CLI have separate lifecycles.')
add('更新前留存证据','Before updating','记录 executable、commit 和 operationContract。停止受影响的 worker，保留当前二进制和可恢复的数据库备份。在新目录验证目标版本和四个 Skills。','Save the executable path, commit and operation contract. Stop affected workers and preserve the binary and a restorable backup. Check the target version and four Skills in a new directory.',`klz version --format json
klz upgrade --help
klz doctor --format json`)
add('安装源缺少版本','Registry lag','若 npm 返回 ETARGET，检查当前 registry，再比较官方 registry 返回的版本和完整性。仅为本次命令指定来源，保留现有项目的锁文件与包管理器。','On npm ETARGET compare your registry against the version and integrity reported by npm upstream. Override the registry per command and keep the project package manager and lockfile.',`npm config get registry
npm view @klozon-ai/astro@1.2.0 version dist.integrity --registry=https://registry.npmjs.org/`)
add('回退与卸载','Revert or uninstall','先停掉引用旧路径的服务和 MCP 客户端，再用原安装方式移除程序或将已确认的单文件移至备份目录。检查 PATH 中是否仍有其他副本。不要删除站点目录、媒体或数据库。回退二进制前验证旧版本能否读取新迁移；不兼容时在隔离环境恢复配套快照。','Stop services and MCP clients using the old path. Use the original installer to remove it or move the verified standalone binary into backup storage. Look for additional copies on PATH. Preserve site directories, media and data. Before reverting, check migration compatibility and restore a matching snapshot in isolation if required.',`# macOS / Linux
command -v klz
# PowerShell
Get-Command klz -All`)

chapter(1,'architecture/workspace','从目录到运行实例','From files to a running site','从根目录定位配置、源码、内容和运行状态。','Trace configuration, source, content and runtime state from the site root.')
add('路径由配置决定','Resolve paths from configuration','先核对 doctor 返回的 root、site、frontend 与 environment。框架目录可能嵌套在模板中，manifest 也可能与框架目录同级。下例是官网布局，其他项目以 paths 为准。','Read root, site, frontend and environment from doctor. The frontend can be nested with a sibling manifest. This example follows the portal. Use your own paths for other sites.',`klozon.yaml
schemas/                 views/
template/template.manifest.json
template/astro/src/
modules/                 workflows/
data/                    media/
backups/                 .env`)
add('选择存储层','Choose the storage layer','页面和 FAQ 使用 contents 的公共列与 payload。高频事务写入采用站点自有表或独立服务。视图聚合读取，路由用绑定参数执行站点事务。服务私有表由服务迁移负责，不经本地 SQL 访问。','Pages and FAQs use shared columns and payload in contents. Place frequent transactional writes in site tables or a separate service. Views aggregate reads and routes bind transaction parameters. The service owns its private tables and migrations.')
add('配置排障','Diagnose configuration','确认 CLI 和宿主使用同一个站点根目录。flag 优先于环境变量，外部 KLZ_CONFIG 覆盖内嵌值。数据库连接及令牌单独注入，输出配置时复核敏感字段。','Check that the CLI and host agree on the site root. Flags override environment values and KLZ_CONFIG overrides embedded settings. Inject credentials independently and review output before sharing.',`klz config show --format json
klz site describe --format json`)

chapter(4,'content/quality','媒体、检索与内容质量','Media, search and content quality','用同一条公开记录定位列表、搜索和页面显示差异。','Use one published record to reconcile listings, search and rendered pages.')
add('按状态隔离','Check status first','在正确站点读取 slug，检查 status 和更新时间。已发布对象的新修订只在专用预览中检查。未发布内容不能用公开列表验收。','Read the slug under the correct site and inspect status and update time. Use the dedicated preview for revisions. Public lists cannot verify unpublished content.',`klz content get --type page --slug home --format json
klz content revision list --type page --slug home --format json`)
add('核对媒体引用','Inspect media references','先检查 Schema 中 media 标记。上传需媒体权限，保存返回的引用，再用 SDK 按当前媒体域名解析。迁移前核对文件和数据库引用是否成对，公开页面不得包含临时签名或令牌。','Inspect media flags first. Upload under a media grant, store the returned reference and resolve it against the current media origin. Reconcile files and records before transfer. Keep temporary signatures and credentials out of public HTML.',`klz media list --format json
klz media upload --help`)
add('检查索引滞后','Investigate stale results','先查详情，再用标题关键词查公开检索。检查发布状态、站点、类型和缓存。只有确认需要并获授权后才重建索引。stats 的分组和指标需满足字段许可。','Read the detail endpoint before searching for a title term. Inspect publication, site, type and cache. Reindex only when needed and authorized. Stats grouping and metrics must respect the schema.',`curl 'http://127.0.0.1:8080/api/v1/contents/page/home?site=demo'
curl 'http://127.0.0.1:8080/api/v1/search?site=demo&types=page&q=Home'
klz ai reindex --help
klz stats --type page --metrics count --format json`)

chapter(5,'api/responses','请求、响应与错误处理','Requests, responses and failures','分别处理 HTTP 状态、JSON 信封和业务结果。','Handle HTTP status, JSON envelopes and domain results separately.')
add('对齐请求与返回值','Match request and result','选择字段后直接从 data 中读取。列表返回数组和分页元数据，单例用单独的入口。下方是说明结构的示例，站点记录和总数会变化。','Read projected fields directly from data. Lists include pagination and singletons use a dedicated endpoint. This illustrative response shows the structure only. Counts and records depend on the site.',`GET /api/v1/contents/page?site=demo&fields=slug,title&page=1&pageSize=10
{"ok":true,"data":[{"slug":"home","title":"Home"}],"meta":{"pagination":{"page":1,"pageSize":10,"total":1,"pageCount":1}},"error":null}`)
add('处理失败','Handle failures','400 先检查字段白名单、参数位置和类型。401 核对身份与令牌，403 核对操作权限、站点范围和 capability。404 检查方法、契约 ID 和公开状态。504 时先核对审计及幂等标识，再决定是否重试。','For 400 inspect allowlists, parameter locations and types. On 401 check identity and token. On 403 inspect grants, site scope and capability. Check method, ID and publication for 404. After 504 reconcile audit evidence and idempotency before retrying.',`{"ok":false,"data":null,"error":{"code":"INVALID_QUERY","message":"…"}}`)
add('缓存与会话','Caching and sessions','公共缓存键区分站点、语言和查询参数。将用户会话留给独立交互组件。带有身份的运行历史、私有交付物、预览和写入均绕过共享缓存。发布后检查源站和边缘节点的同一 URL。','Partition shared cache entries by site, language and query. Keep user sessions in separate interactive components. Bypass shared caches for authenticated history, private artifacts, previews and writes. Compare the same URL at origin and edge after release.')

chapter(11,'changes/attached','已有前端的隔离交付','Delivery for attached frontends','核对嵌套目录、模板清单与输入数据，避免验证了另一份站点。','Check nested paths, the manifest and published inputs to verify the intended site.')
add('工作流影响','Workflow impact','即使只新增可选字段，也可能改变工作流指纹。若 runtimeRisk 为真，核对在途任务和生效调度，再重新预检。','Even optional fields can change workflow fingerprints. If runtimeRisk is true, reconcile outstanding runs and active schedules before checking again.',`klz change plan metadata --gate --format json`)

chapter(13,'deployment/operations','部署清单与恢复演练','Deployment and restore checklist','在相同版本的隔离环境演练构建、启动、探测和恢复。','Rehearse build, startup, probing and recovery on matching versions in isolation.')
add('启动顺序','Startup order','首先恢复独立数据库和媒体，验证迁移版本，再启动回环 API 和 SSR 进程。将 KLOZON_BASE_URL 指向 API。正式构建核对站点域名与媒体地址。反向代理只向外暴露必要的公开路径。','Restore the site database and media first. Check the migration ledger and start the loopback API and SSR server. Set KLOZON_BASE_URL to the API. Check canonical and media origins during build. Expose only intended public paths at the proxy.',`klz doctor --intent build --format json
klz check --profile release --format json
klz doctor --intent deploy --format json`)
add('备份和恢复','Back up and restore','在同一维护窗口暂停写入和调度。内容与媒体备份和私有运行快照分开保管。SQLite 使用一致性备份，不能只复制活动数据库的主文件。远程数据库使用各自的备份工具。把快照恢复到新目录并确认保持暂停。','Quiesce writes and scheduling in one maintenance window. Store content and media separately from private operational snapshots. Use a consistent SQLite backup instead of copying only the live main file. Use native tools for remote databases. Restore into a new root and verify the paused state.',`klz deploy backup --out ./backups/content-trial --format json
klz deploy backup --operations --out ./backups/run-trial --format json`)
add('上线判据','Acceptance criteria','依次检查公开详情、首页 HTML、媒体、文档索引和受控写入。由当前运行身份复核调度与轮询证据。没有外部回执时禁止将队列完成解释为客户收到通知。','Check a public detail, home HTML, media, documentation indexes and an authorized write. Verify schedules and polling under the actual runner credential. A completed queue cannot prove notification delivery without an external receipt.',`klz status --format json
klz doctor --intent handoff --format json`)
