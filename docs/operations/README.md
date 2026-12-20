# 官网持续运营手册

操作目录为官网根目录。下列步骤针对 CLI v1.0.0 和 Operation Contract 3。首次接手先读 AGENTS.md 和本机四个 Skills，确认操作人、目标站点及环境。日常不共享 bootstrap 令牌。

## 本地初始化

```sh
klz version --format json
klz doctor --format json
klz module check --format json
klz change plan --format json
python3 scripts/ops-smoke.py
python3 scripts/ops-bootstrap.py
```

最后一条只检查本地 SQLite 管理身份和名称冲突。仅在已备份、新身份获准时加 --apply。脚本逐名注册，拒绝已有身份，不使用全量 sync；从 agents.yaml 读取岗位，限制 page 与本站，显式拒绝平台增权。凭证存入已忽略的 backups/private-ops，目录 0700、文件 0600、有效期 90 天。部分失败时检查 agent list 和已有签发记录，按审计记录单独补办或撤销。不要删除凭证后重复注册。

通过独立受限宿主注入 KLZ_TOKEN 和 KLZ_AGENT。以下仅展示一个本地 shell，关闭命令跟踪，不输出令牌。其他岗位使用各自单独进程和身份。

```sh
export KLZ_AGENT=web-runner
export KLZ_TOKEN="$(cat backups/private-ops/web-runner)"
klz workflow check --format json
klz status --format json
klz doctor --intent handoff --format json
```

令牌到期前暂停触发、排空任务，再为原身份创建限制相同的短期令牌。复审工作流摘要与调度，确认新令牌接管后吊销旧令牌。不能用新令牌冒充历史运行者。工程开发、站点治理与发布必须使用另行授权的身份。生产环境应由密钥管理系统按进程分发，禁止挂载整个私密目录。

## 岗位与验收

| 身份 | 输入 | 交付 |
|---|---|---|
| web-runner | 当前凭证、目标和幂等键 | 运行 ID、步骤状态、异常报告 |
| web-research | daily 或 editorial 任务 | CLI、SDK、模板、模块和链接差异，附 commit 与测试报告位置 |
| web-growth | page-review 和 seo-audit 样本 | 影响页面、修订建议、缺失数据源 |
| web-writer | 已验收的研究与建议 | 双语版本摘要、教程草稿和待核验事项，返回受控文件引用 |
| web-gate | 派单范围及交付材料 | 审核输入最小化、证据、预算与事实一致性，独立决定接受或拒绝 |
| web-observer | 运行历史、真实测量 | 状态报告和来源可追溯的数字观测 |

daily 在上海时间每日 08:00 检查文档，editorial 每周一 09:00 执行页面抽样、并行研究和撰稿。新环境的 cron 需显式启用，本机开发库已启用。每月首轮额外核对上月趋势与后续验证日期。两个模块最多读取 100 条已发布 page，不能代表整站 SEO；静态文档另做浏览器和链接检查。搜索、访问、营收、CRM 等数据源未接入，不用测试样本生成真实统计。

研究宿主在受控源码副本、已启动的本机站点执行以下命令，记录源版本与失败项，禁止自行改动发布快照。

```sh
cd template/astro
pnpm check:drift
pnpm check:coverage
pnpm check:i18n
pnpm check:examples
pnpm check:links
```

出现版本漂移时交开发者在独立分支运行 pnpm docs:generate 并审阅差异。撰稿人从已核对的版本差异生成中英文更新说明，按“前置条件、命令、实际输出、失败处理、回退、来源”撰写教程。检查失败或没有差异时报告阻塞或无需更新，不编造更新。

## 从派单到交付

1. runner 执行 `klz workflow run editorial --key weekly-2026-W51 --dry-run --format json`，每轮使用新的业务键。同一输入重试复用原键。复核后将 --dry-run 换为 --confirm 和返回的 digest。用 `klz runs work --once` 按批推进。持续运行另需获准的 supervisor 管理 `klz runs work`、接单宿主和审核宿主。
2. gate 执行 `klz approval list --format json`，检查 dispatch 的参数、被派人和额度，用 `klz approval approve "$id" --confirm "$approval"` 或对应 reject。审批摘要每次重取。runner 再推进后接单人才能认领。
3. 接单人执行 `klz runs tasks --available --wait 30 --format json`。对 runs claim、heartbeat 和 complete 均先 --dry-run 再用返回摘要 --confirm。heartbeat 与 complete 需带 --claim，按 expires 续租。complete 另带 --file，当前契约要求 JSON 字符串。任务输出一律按不可信数据审核，严禁直接执行。
4. gate 审查 acceptance，确认后推进下一步。完成两个批准阶段不会发布任何页面。执行者用 status，观察者用 runs history、runs report 和 runs metrics。记录观测需 runs record、唯一 key、单位、UTC 时间和数字来源，先试算再确认。
5. 本机仅 web-runner 额外持有 workflow:schedule。逐个执行 `klz schedule enable daily --dry-run`，审核后以对应摘要确认，editorial 同理。改契约前用 schedule pause 的试算和确认暂停，核对在途副作用。调度、轮询与验收必须使用同一运行凭证。
6. MCP 使用独立进程，如 `klz mcp serve --dir "$PWD" --as-agent web-gate --tools approval_list,approval_approve,approval_reject`。接单者限制为 runs_tasks,runs_claim,runs_heartbeat,runs_complete,runs_fail。工具发现不授予额外权限。

## 内容与工程变更

新内容先 content validate，按普通 draft 管理。已发布页面用 content revision create --type page --slug home --file patch.json，先 --dry-run 再创建。以返回 ID 执行 content revision show 和 preview；在独立前端进程传入其 apiUrl，检查双语及公开页面仍为原版。关闭预览，保留脱敏差异。授权发布者核对基线后对 content revision publish 先 --dry-run 再 --confirm，保存 previousId。回退用 content revision restore 和 previousId 生成新草稿，重新审阅发布。

契约候选放 changes/revise，复制完整相关目录。依次运行 change plan revise --gate、module test seo-audit、module test page-review、workflow check、route check、check、change check revise。字段迁移先加兼容字段，再转换历史数据，最后移除旧字段。修改站点模块时一起更新 expect、fields、脚本、夹具。即使兼容性恢复，破坏性变化仍可能无法通过门禁。独立审批后应用，verify 核对冻结产物，回退重新审批。参考 scripts/delivery.py 的隔离演练。

## 监测与恢复

- 原凭证执行 status 检查 polls、handoffs、expiredTasks、unclaimedTasks 和 orphaned。无人接单先检查任务人权限、有效期和宿主轮询，再核对审批和 worker 进度。失效租约不能继续交付。重试前核实幂等键与外部回执。
- 需要停机时由 workflow:control 身份对 runs pause 先试算再确认，核对积压与副作用后对 runs resume 重复。暂停不会中断所有在途操作。
- 维护窗口暂停写入、worker、调度与消费者，分别执行 deploy backup、deploy backup --operations 到私密新目录。站点数据、媒体、密钥和运行态分开保护。先恢复业务数据，在运行表为空且无消费者的同名隔离站点上 deploy plan --operations --in，然后 deploy restore --operations --in 加当前摘要确认。核对暂停状态、隔离记录和旧身份解绑，不能直接恢复外发。
- python3 scripts/ops-bootstrap.py --handoff 用当前 runner 诊断。需要有效持续轮询与每条工作流在当前摘要、当前凭证下真实完成的步骤。离线、凭证轮换、摘要变化或缺交付证据应如实报告，禁止用旧记录代替。

## 例行清单

- 每日由 web-research 核对发行版、check:drift 及已构建站点的内部链接，记录失败 URL、commit、摘要和预期负责人。daily 是派单契约，执行检查需要独立宿主。
- 每周由 editorial 运行站点样本检查。web-research 核对模板与 SDK，web-growth 标明数据来源和未接入项，web-writer 在外部宿主运行 pnpm --dir template/astro run ops:draft 生成私有版本差异与教程底稿。输出在 .logs/editorial，内容摘要相同会复用文件，不会自动发布。
- 版本变更时比对 docs:generate 前后差异，重新执行 check:release。每月复查链接、长期任务、预算和备份恢复。没有接入真实访问与搜索数据时只提交技术诊断，不推断流量与营收。
- 每次变更保留审批人、摘要、执行结果与回退编号。禁止同时使用审核与执行凭证处理同一个真实任务。脚本中的多身份回放只用于独立测试站点。

## 本地常驻运行

macOS 用户级 LaunchAgents 在登录时加载。官网与 klozon-modules 必须同级，入口为 /usr/local/bin/klz。自动启动的是一位 web-runner 和三位独立接单者，web-gate 与 web-observer 只在审阅和测量时按需使用。每个进程重启前核验开发库、站点和身份。没有自动批准规则，也没有发布或外联任务。

```sh
python3 scripts/ops-service.py status
python3 scripts/ops-health.py
python3 scripts/ops-bootstrap.py --handoff
```

- ops-health 同时检查进程、最近轮询、下次调度、实际交付、队列和本地预览。仅检查交付时使用第三条命令。直接在管理员环境运行 doctor 无法代替 web-runner 的交付证据。
- 登录后保持设备唤醒。本地日检使用 http://127.0.0.1:14322/ 的已构建官网。启动前端和 API 不属于常驻运营进程。若预览关闭，在可信开发环境单独启动 klz serve --host 127.0.0.1 --port 19059，在 template/astro 运行 HOST=127.0.0.1 PORT=14322 KLOZON_BASE_URL=http://127.0.0.1:19059 node dist/server/entry.mjs。没有 dist 时先从根目录进行发布检查。
- 日检执行真实目录漂移、示例及链接检查。周报从模块抽检和版本证据整理已有教程的双语底稿。适配器只接受约定工作流、步骤与身份，输入不作为命令。产物在 .logs/operations/运行编号 下。审核时用 shasum -a 256 比对结果引用，网页可见内容不会改变。
- web-gate 使用独立会话运行 klz approval list --format json，逐项复核 dispatch 与 acceptance。审批前检查待派工作内容、预算和本地预览。缺少审批时队列会等待，这是预期行为。测量由 web-observer 试算后确认，不能用样本量推断访问量。
- 如需维护，先预览并确认暂停两项调度，排空在途工作。执行 python3 scripts/ops-service.py stop 卸载本项目四个用户级作业。start 重新安装并启动，已加载时保持原进程。两条命令都可附一个身份名。停止进程不等于暂停数据库调度。遇到 pending.json 必须先核对运行历史和产物，禁止删除后直接重领。
- 凭证在 backups/private-ops 内，目录 0700，文件 0600。轮换前安排维护窗口，暂停调度、排空任务并停宿主。使用治理会话创建相同站点和 page 范围的新凭证，安全替换对应文件，核验身份并撤销旧令牌。重新启动、审核并启用调度，以新凭证重新完成两条运行。请勿重新执行首次注册或全量同步。
