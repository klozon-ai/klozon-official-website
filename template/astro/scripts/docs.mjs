import { readFileSync as read, writeFileSync as write, readdirSync as ls } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cli, sdk as sdkVersion, chat, operationCount } from './versions.mjs'
import { guides, sections } from './docs-guides.mjs'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const base=process.env.KLOZON_REPOS || resolve('../../..'), engine=base+'/klozon/engine'
const load=p=>read(p,'utf8')
const klz=(...args)=>execFileSync(process.env.KLZ_BIN||'klz',args,{encoding:'utf8',cwd:base,env:{PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C'}}).trim()
const json=(...args)=>{
 const result=JSON.parse(klz(...args,'--format','json'))
 if(!result.ok)throw Error(result.error?.code || args.join(' '))
 return result.data
}
const v=json('version'), ops=json('help').operations
if(v.version!==cli||ops.length!==operationCount||v.operationContract!==3)throw Error('Check CLI version & operation contract')
const pages=[]
function page(slug,group,title,desc,blocks){
 if(pages.some(p=>p.slug===slug))throw Error(slug)
 for(const pair of [title,desc,...blocks.flatMap(b=>[b[0],b[1]])])if(pair.length!==2||!pair.every(Boolean))throw Error('Missing translation '+slug)
 pages.push({slug,group,title,desc,blocks})
}
const names=load('scripts/docs-commands.txt').trim().split('\n').map(line=>line.split('|'))
const labels=new Map(names)
const extra=load('scripts/docs-examples.txt').trim().split('\n')
const byLength=[...ops].sort((a,b)=>b.path.length-a.path.length)
const operation=line=>byLength.find(o=>(line+' ').startsWith('klz '+o.path+' '))
const ref=path=>'cli/'+path.replaceAll(' ','-')
for(const [slug,group,title,desc,blocks] of guides)page(slug,group,title,desc,blocks)
const guidesOnly=pages.slice()
for(const op of ops){
 const {path,summary,permission,risk,flags,required=[],usage,tool,dryRun,confirm}=op
 const zh=labels.get(path)
 if(!zh)throw Error('Translate '+path)
 const help=klz(...path.split(' '),'--help')
 const lines=help.split('\n').filter(s=>/^\s+(-., )?\s*--/.test(s))
 const syntax=Object.entries(flags).map(([k,t])=>'--'+k+'   '+t+(required.includes(k)?' *':'')).join('\n')
 const riskZh={write:'写操作',read:'读操作',runtime:'运行时判定'}[risk]
 const ext=' · MCP '+(tool||'—')+' · --dry-run '+(dryRun?'✓':'—')+' · --confirm '+(confirm?'✓':'—')
 const cmd='klz '+path
 const samples=[...new Set(guidesOnly.flatMap(p=>p.blocks.flatMap(b=>(b[2]||'').split('\n').filter(line=>operation(line)===op&&!line.includes('--help')))))]
 const examples=help.split('Examples:')[1]?.split('Flags:')[0]?.trim()
 const usageExamples=samples.length?samples.slice(0,3).join('\n'):extra.find(line=>operation(line)===op)||examples
 if(!usageExamples) throw Error('Missing command example '+path)
 page(ref(path),2,[cmd,cmd],[zh,summary],[
 [['调用方式','Usage'],['星号表示发现目录声明的必填参数。条件必填项请结合当前工作区与下方帮助核对。','An asterisk marks a required flag in discovery. Check conditional inputs against your workspace and help below.'],usage+'\n\n'+syntax],
 ...(usageExamples?[[['调用示例','Examples'],['替换站点、ID、路径和环境变量。在测试副本中复现。涉及写入的命令须经授权。','Replace site, IDs, paths and environment variables. Reproduce on a test copy. Obtain authorization for writes.'],usageExamples]]:[]),
 [['权限与副作用','Access & effects'],[riskZh+' · 基础权限 '+permission+ext,risk+' · base permission '+permission+ext]],
 [['参数、默认值与环境变量','Flags, defaults & environment'],['以下为正式二进制的帮助原文。未列出默认值时请检查生效配置。','Verbatim help from the release binary. Inspect effective configuration for unspecified defaults.'],lines.join('\n')],
 [['安全验证','Safe inspection'],['下面的命令只读取操作描述。实际执行时同时检查退出码、ok、data 和 error。拒绝访问时核对当前身份、作用域与显式拒绝项。','This inspects the operation without invoking it. For execution check exit status, ok, data and error. On denial inspect identity, scope and explicit exclusions.'],'klz help '+path+' --format json\n\n'+JSON.stringify({path,permission,risk,dryRun,confirm,tool},null,2)],
 ...(op.mcpInput?[[['工具输入','Tool input'],['MCP 参数依照工具契约传入，不能直接复制 CLI 参数。','Send this MCP input shape instead of CLI flags.'],JSON.stringify(op.mcpInput,null,2)]]:[])
 ])
}
const src=load(engine+'/cmd/klz/serve.go')
const kinds=src.match(/for _, kind := range \[\]string\{([^}]+)\}/)[1].replaceAll('"','').split(', ')
const routes=[...src.matchAll(/mux.HandleFunc\("([^"]+)"(\+kind)?/g)].flatMap(m=>m[2]?kinds.map(k=>m[1]+k):[m[1]])
pages.find(p=>p.slug==='api').blocks.push([['已注册路由','Registered routes'],['来自正式版本的 HTTP 路由注册。ext 的方法由站点声明。','From the release HTTP router. Site contracts select the method for ext.'],routes.join('\n')])
const sdk=['core','astro','next','nuxt','svelte','storefront','ai-chat']
for(const [i,name] of sdk.entries()){
 const pkg=base+'/klozon-sdk/packages/'+name
 const version=JSON.parse(load(pkg+'/package.json')).version
 if(version!==(name==='ai-chat'?chat:sdkVersion))throw Error(name)
 const dts=load(pkg+'/dist/index.d.ts').trim()
 const title='@klozon-ai/'+name, fn='create'+['','Astro','Next','Nuxt','Svelte'][i]+'KlozonClient'
 const example=name==='ai-chat'?'import { sendChatMessage } from "@klozon-ai/ai-chat";\nconst reply = await sendChatMessage({ endpoint: "/api/v1/ai/chat", message: "How do I start?", lang: "en" });\nconsole.log(reply.answer, reply.sources);':i===5?'import { createStorefront } from "@klozon-ai/storefront";\nconst shop = createStorefront({baseUrl: "http://127.0.0.1:8081", site: "demo"});\nexport const readOrder = (session: string, id: string) => shop.order(session, id);':'import { '+fn+' } from "'+title+'";\nconst client = '+fn+'({baseUrl: "http://127.0.0.1:8080", site: "demo"'+(i===2?', revalidate: 60':'')+'});\nconst pages = await client.list("page", {pageSize: 10});\nconsole.log(pages.data);'
 const desc=[
 ['使用标准 Fetch。把生成的类型声明纳入 tsconfig，按字段投影读取数据。','Use standard Fetch. Include exported declarations in tsconfig and project only required fields.'],
 ['在 Astro 服务端前置脚本中查询。klozon 集成会暴露公开环境变量，勿填密钥。','Query in Astro server frontmatter. The klozon integration exposes public settings, never secrets.'],
 ['在 App Router 服务端组件中使用 revalidate 和 tags。写入后按对应缓存标签失效。','Use revalidate and tags in App Router server components. Invalidate the matching tags after a write.'],
 ['在 setup 中把客户端与 useAsyncData 交给 createKlozonNuxtComposables，跨语言请求使用不同键。','In setup pass the client and useAsyncData to createKlozonNuxtComposables. Use distinct keys per locale.'],
 ['在 SvelteKit 的 load 里传入 event.fetch 作为第二个参数，避免跨请求保存用户状态。','Pass event.fetch as the second argument in SvelteKit load. Keep session state request-local.'],
 ['此客户端面向兼容 klz-shop 的独立服务。新版 commerce 模块通过选定路由接入。结算重试需复用原 requestKey。','Use this client with a klz-shop compatible service. The commerce module uses selected routes. Reuse requestKey on checkout retries.']
 ,['仅在启用问答后加载。浏览器请求同源端点，工作流身份留在服务端。','Load only for enabled chat. Use a same-origin endpoint and keep workflow credentials on the server.']
 ][i]
 page('sdk/'+name,6,[title,title],desc,[
 [['安装','Install'],['按包锁定已验证的发行版本。','Pin the reviewed release of each package.'],'pnpm add '+title+'@'+version],
 [['接入','Integration'],['替换演示站点和端口，在应用边界捕获异常并记录安全的错误摘要。','Replace the example site and port. Catch exceptions at the application boundary and log a sanitized summary.'],example],
 [['公开导出','Public exports'],['含类型导出，取自构建声明文件。','Includes type exports from the built declarations.'],dts.slice(dts.lastIndexOf('export {')).replaceAll(', ',',\n')],
 [['类型与签名','Types & signatures'],['完整声明如下。','Full package declarations.'],dts]
 ])
}
const cfg=load(engine+'/internal/config/config.yaml')
const files=ls(engine,{recursive:true}).filter(f=>f.endsWith('.go')&&!f.endsWith('_test.go'))
const sources=files.map(f=>load(engine+'/'+f)).join('\n')
const tokens=r=>[...new Set([...sources.matchAll(r)].map(m=>m[1]))].sort().join('\n')
pages.find(p=>p.slug==='reference').blocks.push(
 [['默认配置','Defaults'],['出厂配置原文。','Embedded factory configuration.'],cfg],
 [['环境变量索引','Environment keys'],['源码中出现的固定名称，动态连接器变量另行配置。','Static names in engine source. Configure generated connector variables separately.'],tokens(/\b(KLZ_[A-Z0-9_]+[A-Z0-9])\b/g)],
 [['错误标识索引','Error identifiers'],['来自错误构造和响应位置的静态标识。动态错误以实际信封为准。','Static identifiers from error construction and response sites. Inspect the envelope for dynamic errors.'],tokens(/(?:Error|Code|Fail|Denied|issue|error|fail)[^"\n]{0,130}"([A-Z]+_[A-Z_]+)"/g)])
const lines=[...extra,...guidesOnly.flatMap(p=>p.blocks.flatMap(b=>(b[2]||'').split('\n')))]
for(const line of lines){
 if(!line.startsWith('klz '))continue
 const op=operation(line)
 if(!op)throw Error(line)
 for(const m of line.matchAll(/ --([a-z0-9-]+)/g))if(!(m[1] in op.flags))throw Error(line)
}
for(const [file,obj] of Object.entries({'catalog.json':{sections,pages},'routes.json':['/docs',...pages.map(p=>'/docs/'+p.slug)]})){
 const path='src/docs/'+file, data=JSON.stringify(obj,null,1)+'\n'
 if(process.argv.includes('--check')){if(load(path)!==data)throw Error(path+' drift')}else write(path,data)
}
console.log(pages.length+' pages per language · '+ops.length+' CLI operations · '+routes.length+' HTTP registrations · '+sdk.length+' SDK packages')
