# Klozon 官网工作区 · 操作契约 3

本目录是已接入的 Astro 站点。先在根目录执行 `klz version --format json`、`klz help --format json` 与 `klz doctor --format json`，核对可执行文件、站点、环境和身份。禁止重复 attach。任何命令都核对进程退出码和 JSON ok，输出脱敏。使用对应岗位 Skill 读取任务所需 references。

- **工程**。klozon-fullstack 维护 schemas、views、routes、sql、modules、workflows 与 template/astro。先读 template/template.manifest.json、template/DESIGN.md、db/schema.snapshot.sql。klz change plan 检查基线，候选放 changes 下，按操作手册预检与独立审批。禁止直接写库、编辑生成类型、访问 svc_ 私有表或将业务功能接入核心。
- **运营**。klozon-growth 维护 page，已发布内容只走修订、隔离预览和授权复核。技术文档维护双语源码及生成器。产品事实取自正式版本、仓库清单与可复现结果，公开页面禁用伪造统计、客户案例和静默回退。
- **治理**。klozon-orchestrator 负责调度、身份与证据。agents.yaml 只描述官网运营成员，不能直接全量 sync 覆盖已有身份。每个进程绑定自己的凭证。web-gate 审核派单与结果，发布另行授权。外部 Agent 负责推理与工具调用，KLZ 负责执行边界。
- **保密**。klozon.yaml 是站点、公开地址和端口的配置来源。令牌、任务租约、预览地址、个人数据、运行快照和 .env 不进入 Git、日志或前端。公共 SSR 不读访客 Cookie。未经授权禁止激活调度、外联、生产变更和对外发布。
- **验收**。参考 [维护手册](docs/operations/README.md)。契约变动核对 schema show、schema export、route check、template check、content validate、module check 与 workflow check。前端完成 typecheck、lint、test、build 和真实浏览器双语、深浅色、移动端回归。运行 klz check，独立记录 handoff 检查结果与未接入项。
