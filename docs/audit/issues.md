# v1.0.0 官网实测问题与修复

测试日期为 2026-12-20，平台 macOS arm64。正式二进制 /usr/local/bin/klz，提交 d93688e，Operation Contract 3。

| 严重性 | 复现与影响 | 修复或处置 | 验证 |
|---|---|---|---|
| P0 | 已有开发库 doctor 报告 0011–0018 待迁移和 AUDIT_UNAVAILABLE | 在一致性备份副本迁移，复核后升级本地开发库。保留原始数据 | 三条历史内容均可读取，重复迁移应用零项，doctor 通过 |
| P0 | 旧首页使用历史查询 URL，异常时返回示例，页面显示成功却没有使用站点正文 | SDK 1.0.0 读取 page/home 及 site_config，删除在线 mock | 两种语言返回真实正文，停止 API 后首页 503，文档 200 |
| P1 | 隔离构建用默认内容预填数据库，再合并站点数据。官网 Schema 无默认 body、template 字段，正式版 change check 报 isolated klz content failed | 引擎 e52eee4 仅建立隔离运行库和凭证，从已发布输入开始 | TestCandidateStartsWithoutPresetContent 和官网临时副本交付测试通过 |
| P1 | 前端目录 template/astro，清单在上层，原快照漏清单且父目录未参与源摘要。修复内容问题后暴露 release before integrity mismatch | 引擎 e52eee4 收集外置清单并纳入生成的父目录，避免重复收集嵌套清单 | TestCandidateIncludesAttachedManifestExactlyOnce 校验两种布局及物化摘要，正反切换验证通过 |
| P1 | 旧工程缺类型工具，依赖 0.1.0，文档和 README 描述旧命令与内置交易 | 更新正式依赖与锁文件、重建双语命令参考、废弃命令检查 | 安装、类型检查和全量站点回归通过 |
| P1 | Astro 宽泛语言参数把 /product/modules 解析到模块列表，未知产品返回 200 | 显式中英文详情入口，页面级 404，非法语言拒绝 | 对所有 URL 逐一核对 canonical，三个非法路径返回 404 |
| P2 | 当前 npm 镜像无法解析 @klozon-ai/astro@1.0.0 | 仅在独立测试目录使用 npm 官方 registry，无全局改动 | 六包 JS、类型入口与本机源码构建一致，Starter 两种接入验收通过 |
| P2 | 部分模板安装示例后首页或内页列表仍为空 | 保留实际默认画面与版本。未把缺少示例数据判为运行错误 | 八个摘要校验通过，24 张实拍图保留现状 |

## 仍需关注

- 引擎改动只存在于本地提交。正式版隔离交付限制仍然存在。升级后必须重新创建审核凭据与冻结包。
- 建议为隔离子进程提供不含输入值的结构化错误摘要，指出失败步骤、类型和字段。当前 CLI 错误只指向子命令。
- 建议模板作者为每个预览路径定义预期的最小公开内容数量，空状态与样例状态分开验收。
- 官网开发库也已完成[本地运行验收](../verification/local-handoff.md)。正式运营前分别检查服务身份、定时触发器、独立进程监督及真实回执。
