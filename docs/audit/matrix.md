# Klozon v1.2.1 产品能力与证据

Phase associations are documentation groupings. P0–P2 and P4 numbering is inferred from chronology, not release metadata.
Permission is the CLI baseline. Runtime target, role denials, credentials, dependencies, external configuration and scope still apply. Null means no documented mapping.
Implemented describes shipped code, not completion of every scenario. Examples include writes. Review the named guides before execution.

[完整机器清单](./matrix.json) 覆盖 157 个操作、89 个模块动作、8 个模板及 7 个 SDK 包。

| 阶段 | 能力 | 用户价值 | 示例入口 | 文档 | 证据 |
|---|---|---|---|---|---|
|P0|工作区与模型|用同一套契约约束前端和自动化输入|`klz schema show`|/docs/schema|klozon/docs/site-workspaces.md|
|P1|修订与预览|修改上线内容时保持公开版本稳定|`klz content revision preview`|/docs/content|klozon/docs/content-revisions.md|
|P2|建站、诊断与恢复|先检查依赖和数据库，再迁移或构建|`klz doctor`|/docs/getting-started|klozon/docs/preflight.md|
|P3|站点模块|保留源代码并按业务修改动作|`klz run`|/docs/modules/manifest|klozon/docs/modules.md|
|P4|持续运营|让定时和手工触发的工作跨进程推进|`klz workflow run`|/docs/workflows|klozon/docs/automation.md|
|P5|官方业务模块|从授权输入产生运营建议|`klz module test`|/docs/modules|klozon/docs/ROADMAP.md|
|P6|模块目录|校验模块来源并控制站点升级|`klz module search`|/docs/tutorials/module|klozon/docs/modules.md|
|P7|Agent 工具|把工具发现与调用限制在授权范围|`klz mcp serve`|/docs/agents|klozon/docs/MCP.md|
|P8|观测与效果数据|区分运行结果与业务效果|`klz runs metrics`|/docs/workflows/metrics|klozon/docs/observations.md|
|P9|多站点治理|独立诊断和执行各站任务|`klz fleet doctor`|/docs/security/fleet|klozon/docs/fleet.md|
|P10|可信预检|在执行前识别依赖和权限缺口|`klz check`|/docs/deployment|klozon/docs/preflight.md|
|P11|引擎去业务化|将原生依赖、支付与回调交给独立服务|`klz site describe`|/docs/modules|klozon/docs/services.md|
|P12|多人协作|分派并行任务并独立验收|`klz runs claim`|/docs/tutorials/team|klozon/docs/collaboration.md|
|P13|收件箱与诊断|识别无人接单与失联租约|`klz status`|/docs/workflows/incidents|klozon/docs/collaboration.md|
|P14|条件分支和重试|避免无条件重复外部副作用|`klz workflow check`|/docs/workflows/branching|klozon/docs/automation.md|
|P15|契约影响|提前定位受影响的消费者|`klz change plan`|/docs/tutorials/adapt|klozon/docs/impact.md|
|P16|可信变更交付|审批冻结摘要并可验证回退|`klz change verify`|/docs/changes|klozon/docs/changes.md|
|P17|操作发现|自动核对操作、参数和权限|`klz help`|/docs/cli|klozon/docs/commands.md|
|P18|外部宿主|在独立进程执行模型任务并续租|`klz runs heartbeat`|/docs/agents|klozon/docs/collaboration.md|
|P19|私有交付物|限定工作流证据接收人|`klz artifact list`|/docs/workflows/metrics|klozon/docs/operations-control.md|
|P20|组合包|审阅完整提案后分阶段交付|`klz add`|/docs/modules/manifest|klozon/docs/operations-control.md|
|P21|目标复盘|比较可比观测窗口并记录下一轮建议|`klz runs report`|/docs/workflows/metrics|klozon/docs/operations-control.md|
|P22|资源与告警|限制用量并控制故障影响|`klz events alerts`|/docs/workflows/incidents|klozon/docs/operations-control.md|
|P23|运行连续性|隔离恢复工作流并归档终态记录|`klz deploy backup`|/docs/workflows|klozon/docs/continuity.md|
|P24|回执模块|验证回执与幂等记录|`klz module test`|/docs/tutorials/service|klozon/docs/continuity.md|
|P25|首次交付|按当前凭证检查交付证据和失效项|`klz doctor`|/docs/agents|klozon/docs/continuity.md|
