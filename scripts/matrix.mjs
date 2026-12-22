// Run at the website root. Checks release evidence without invoking business operations.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {cli as cliPin,sdk as sdkPin,chat as chatPin,operationCount} from '../template/astro/scripts/versions.mjs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(f,'utf8')
const app='template/astro/'
const {pages}=JSON.parse(read(app+'src/docs/catalog.json'))
const eco=JSON.parse(read(app+'src/lib/eco-data.json'))
const get=cmd=>JSON.parse(execFileSync(process.env.KLZ_BIN||'klz',[cmd,'--format','json'],{encoding:'utf8',cwd:app})).data
const {version,commit,operationContract,features}=get('version')
assert.equal(version,cliPin)

assert.equal(operationContract,3)
const operations=get('help').operations
assert.equal(operations.length,operationCount)
const docs=new Map(pages.map(p=>['/docs/'+p.slug,p]))
const metadata=`工作区与模型|用同一套契约约束前端和自动化输入|schema show|schema|site-workspaces|F|初始化工作区与可读模型
修订与预览|修改上线内容时保持公开版本稳定|content revision preview|content|content-revisions|G|已发布记录和修订 ID
建站、诊断与恢复|先检查依赖和数据库，再迁移或构建|doctor|getting-started|preflight|F|CLI 与站点目录，交易由独立服务处理
站点模块|保留源代码并按业务修改动作|run|modules/manifest|modules|F|已安装并检查的模块及动作授权
持续运营|让定时和手工触发的工作跨进程推进|workflow run|workflows|automation|O|已检查工作流、runner 和 worker
官方业务模块|从授权输入产生运营建议|module test|modules|ROADMAP|G|从可信发布目录安装，外联和写回单独配置
模块目录|校验模块来源并控制站点升级|module search|tutorials/module|modules|F|已固定目录及归档摘要
Agent 工具|把工具发现与调用限制在授权范围|mcp serve|agents|MCP|O|独立宿主、凭证、工作区和工具许可清单
观测与效果数据|区分运行结果与业务效果|runs metrics|workflows/metrics|observations|G|授权观测，真实效果另接数据源
多站点治理|独立诊断和执行各站任务|fleet doctor|security/fleet|fleet|O|fleet.yaml、独立数据库和凭证
可信预检|在执行前识别依赖和权限缺口|check|deployment|preflight|F|经审核的工作区与锁文件
引擎去业务化|将原生依赖、支付与回调交给独立服务|site describe|modules|services|F|服务独立安装授权，功能开关不安装服务
多人协作|分派并行任务并独立验收|runs claim|tutorials/team|collaboration|O|独立任务身份和审核人
收件箱与诊断|识别无人接单与失联租约|status|workflows/incidents|collaboration|O|持久宿主与最近轮询记录
条件分支和重试|避免无条件重复外部副作用|workflow check|workflows/branching|automation|F|有类型的输入输出、受限重试策略
契约影响|提前定位受影响的消费者|change plan|tutorials/adapt|impact|F|候选目录与完整依赖
可信变更交付|审批冻结摘要并可验证回退|change verify|changes|changes|F|隔离构建、审批身份及凭据
操作发现|自动核对操作、参数和权限|help|cli|commands|R|正式 CLI
外部宿主|在独立进程执行模型任务并续租|runs heartbeat|agents|collaboration|O|外部适配器、有效租约及持久化宿主状态
私有交付物|限定工作流证据接收人|artifact list|workflows/metrics|operations-control|O|站点内显式共享
组合包|审阅完整提案后分阶段交付|add|modules/manifest|operations-control|F|可信组合包和完整性摘要
目标复盘|比较可比观测窗口并记录下一轮建议|runs report|workflows/metrics|operations-control|G|outcome-review 示例、同单位同来源实测数据
资源与告警|限制用量并控制故障影响|events alerts|workflows/incidents|operations-control|O|运行限额和站点告警授权
运行连续性|隔离恢复工作流并归档终态记录|deploy backup|workflows|continuity|O|运行快照与隔离目标
回执模块|验证回执与幂等记录|module test|tutorials/service|continuity|F|已固定回执模块与隔离样例
首次交付|按当前凭证检查交付证据和失效项|doctor|agents|continuity|O|当前身份真实运行和交付证据`.split('\n').map(s=>s.split('|'))
const skills={R:'klozon',F:'klozon-fullstack',O:'klozon-orchestrator',G:'klozon-growth'}
const sdk={0:'createKlozonClient',8:'createWorkflowObserver',9:'createWorkflowFleet (read-only)',19:'createArtifactReader',24:'verifySiteService'}
const site=i=>['/product/schema','/product/content','/product/engine','/product/modules','/product/workflows','/modules','/modules','/product/mcp','/product/recovery','/product/fleet','/product/deployment','/services','/product/team','/agents','/product/workflows','/product/changes','/product/changes','/product/architecture','/agents','/agents','/modules','/modules','/product/recovery','/product/recovery','/services','/agents'][i]
const phaseRows=metadata.map(([name,value,path,doc,source,skill,requires],i)=>{
 const op=operations.find(o=>o.path===path)
 const cli='klz '+path
 return {phase:'P'+i,attribution:[0,1,2,4].includes(i)?'editorial grouping by implementation history; original stage label unconfirmed':'explicit in roadmap or proposal',name,value,repository:[5,18,21,24].includes(i)?'klozon-modules + klozon':'klozon',cli,mcp:op.tool||null,sdk:sdk[i]||null,skill:skills[skill],requires,permission:op.permission,implemented:true,kind:[18,21].includes(i)?'reference implementation':'released',website:site(i),docs:'/docs/'+doc,evidence:'klozon/docs/'+source+'.md',verification:'source and command discovery',example:({23:'klz deploy backup --operations --out ./run-backup',24:'klz doctor --intent services --format json',25:'klz doctor --intent handoff --format json'})[i]||'klz help '+path+' --format json'}
})
function family(path){
 const rules=[
 [1,/^content revision/],[2,/^(new|doctor|dev|preview|build|deploy|site attach|template|upgrade|data )/],
 [23,/^deploy archive/],[2,/^deploy$/],[3,/^knowledge /],[12,/^runs host$/],[6,/^module (index|init|pack|search)/],[3,/^(module |run$|add$)/],[4,/^(workflow |schedule |runs |approval |connector )/],
 [7,/^mcp /],[8,/^runs (history|metrics|record|report)/],[9,/^fleet /],[10,/^check$/],[12,/^runs (claim|complete|fail|heartbeat|tasks)/],
 [13,/^(status|runs recover)/],[15,/^change plan/],[16,/^change (?!plan)/],[17,/^(help|version)$/],[19,/^artifact /],[22,/^(runs (budget|pause|resume)|events (ack|alerts))/]]
 return rules.reduce((i,[n,re])=>re.test(path)?n:i,0)
}
const cliRows=operations.map(o=>{
 const doc='/docs/cli/'+o.path.replaceAll(' ','-'),page=docs.get(doc)
 assert(page,doc)
 const i=family(o.path)
 const name='klz '+o.path
 const skill=/^(agent|role|token|approval|events |fleet|schedule|runs |artifact|mcp|status)/.test(o.path)?'O':/^(content|media|stats|ai )/.test(o.path)?'G':i===17?'R':'F'
 const sample=page.blocks.find(b=>b[0][1]==='Examples')?.[2]
 assert(sample,name)
 const requires=/^(help|version|upgrade|new|template (list|scaffold))$/.test(o.path)?'独立 CLI，远程源另需网络或缓存':/^(agent |role |token |db )/.test(o.path)?'目标数据库与专用治理身份':/^(site attach|template preview)/.test(o.path)?'独立前端目录':i===0?'已初始化工作区与当前操作身份':phaseRows[i].requires
 return {phase:'P'+i,name,value:page.desc[0],summary:o.summary,repository:'klozon',cli:o.usage,permission:o.permission,risk:o.risk,dryRun:o.dryRun,confirm:o.confirm,mcp:o.tool||null,sdk:null,skill:skills[skill],requires,implemented:true,website:/^(agent |role |token )/.test(o.path)?"/product/security":/^(route |view |serve)/.test(o.path)?"/product/api":/^(content|stats|media)/.test(o.path)?"/product/content":o.path.startsWith("template ")?"/templates":phaseRows[i].website,docs:doc,verification:'operation discovery + help',evidence:'klz help '+o.path+' --format json',example:sample}
})
assert.equal(cliRows.length,pages.filter(p=>p.slug.startsWith('cli/')).length)
const actions=eco.modules.flatMap(m=>m.actions.map(a=>({phase:'P5',name:m.name+'.'+a.id,value:({'ai-support':'管理客服会话与留资',commerce:'管理购物车、订单与库存',identity:'管理会员身份与会话',receipt:'登记已验证的回执摘要',analytics:'汇总授权会话',cmo:'审核预算与渠道建议',crm:'整理商机和跟进队列','funnel-review':'比较转化和流失','lead-triage':'按匿名信号确定复核顺序',outreach:'按同意与退订状态准备候选',revenue:'按币种核算净额','page-review':'审阅已发布页面或生成草稿','seo-audit':'核对已发布页面元数据'})[m.name],repository:'klozon-modules',version:m.version,integrity:m.integrity,cli:a.selection?'klz module inspect '+m.name:'klz run '+m.name+'.'+a.id,mcp:'module_run',sdk:null,skill:skills.G,requires:a.selection?'核对迁移、显式选择、能力与授权，再复核写入':'已安装站点模块，按契约提供授权输入或样本，不自动发送或发布',permission:a.permission,implemented:true,website:'/modules/'+m.name,docs:'/docs/modules',verification:'published manifest and test fixtures',evidence:'template/astro/scripts/eco-test.mjs',example:'klz module test '+m.name})))
const templates=eco.templates.map(t=>({phase:'P2',name:t.name,value:t.description,repository:'klozon-templates',version:t.version,integrity:t.integrity,cli:'klz new',mcp:null,sdk:'@klozon-ai/astro',skill:skills.F,requires:'Node.js, pnpm, trusted catalog and empty directory',permission:'workspace write access',implemented:true,website:'/templates/'+t.name,docs:'/docs/templates',verification:'published manifest',evidence:'klozon-templates/templates.json',example:'klz new demo --template '+t.name}))
const packages=pages.filter(p=>p.slug.startsWith('sdk/')).map(p=>({phase:p.slug==='sdk/storefront'?'P11':'P0',name:p.title[0],value:p.desc[0],repository:'klozon-sdk',version:p.slug==='sdk/ai-chat'?chatPin:sdkPin,cli:null,mcp:null,sdk:p.title[0],skill:skills.F,requires:p.slug==='sdk/storefront'?'independent klz-shop origin':'configured API origin',permission:p.slug==='sdk/storefront'?'member session':'public read or operation-specific authorization',implemented:true,website:'/docs/sdk',docs:'/docs/'+p.slug,verification:'declaration snapshot + TypeScript sample',evidence:'template/astro/scripts/docs-test.mjs',example:p.blocks[1][2]}))
const matrix={version,commit,operationContract,features,notes:['Phase associations are documentation groupings. P0–P2 and P4 numbering is inferred from chronology, not release metadata.','Permission is the CLI baseline. Runtime target, role denials, credentials, dependencies, external configuration and scope still apply. Null means no documented mapping.','Implemented describes shipped code, not completion of every scenario. Examples include writes. Review the named guides before execution.'],phaseRows,cliRows,actions,templates,packages}
for(const row of [...phaseRows,...cliRows,...actions,...templates,...packages]){
 assert(docs.has(row.docs),row.docs)
 for(const k of ['name','value','repository','permission','skill','requires','docs','website','evidence','example'])assert(row[k],row.name+' '+k)
}
const md=['# Klozon '+version+' 产品能力与证据','',...matrix.notes,'','[完整机器清单](./matrix.json) 覆盖 '+cliRows.length+' 个操作、'+actions.length+' 个模块动作、'+templates.length+' 个模板及 '+packages.length+' 个 SDK 包。','', '| 阶段 | 能力 | 用户价值 | 示例入口 | 文档 | 证据 |','|---|---|---|---|---|---|',...phaseRows.map(r=>'|'+[r.phase,r.name,r.value,'`'+r.cli+'`',r.docs,r.evidence].join('|')+'|'),''].join('\n')
mkdirSync('docs/audit',{recursive:true})
for(const [file,data] of [['matrix.json',JSON.stringify(matrix,null,2)+'\n'],['matrix.md',md]]){
 const p='docs/audit/'+file
 if(process.argv.includes('--check'))assert(read(p)===data,p+' drift')
 else writeFileSync(p,data)
}
console.log(phaseRows.length+' phases · '+cliRows.length+' commands · '+actions.length+' module actions · '+templates.length+' templates · '+packages.length+' packages')
