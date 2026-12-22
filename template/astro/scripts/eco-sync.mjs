// Run in template/astro. Checkout the two release repositories beside the site.
import { withLab } from "./module-lab.mjs"
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
const root = resolve(process.env.KLOZON_REPOS || '../../..')
const tr = root+'/klozon-templates', mr = root+'/klozon-modules'
const rev = dir => execFileSync('git',['-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim()
const load = path => JSON.parse(readFileSync(path,'utf8'))
const hash = file => createHash('sha256').update(readFileSync(file))
function save(name, data) {
  const path = 'src/lib/'+name+'.json', output=JSON.stringify(data,null,2)+'\n'
  if (process.argv.includes('--check')) {
    if(readFileSync(path,'utf8')!==output) throw Error('Catalog drift: '+path)
  } else writeFileSync(path,output)
}
const templates=load(tr+'/templates.json').web.map(t=>{
  const file=tr+'/artifacts/web/'+new URL(t.source).pathname.split('/').pop()
  if ('sha256-'+hash(file).digest('base64')!==t.integrity) throw Error(file)
  return {...t,pages:readdirSync(tr+'/web/'+t.name+'/template/astro/src/pages').sort()
    .filter(p=>!p.startsWith('[')&&!p.includes('.ts')&&p!=='api').map(p=>p.replace('.astro',''))}
})
const modules=withLab((run,site)=>load(mr+'/dist/modules.json').modules.map(m=>{
  if ('sha256:'+hash(mr+'/dist/'+m.file).digest('hex')!==m.integrity) throw Error(m.name)
  run('add',m.name)
  const {module, installation}=run('module','inspect',m.name)
  if(module.version!==m.version || installation.modified ||
     Object.keys(module.actions).sort().join()!==Object.keys(m.actions).sort().join()) throw Error('Archive mismatch '+m.name)
  const tests=site+'/modules/'+m.name+'/tests/'
  const fixtures=readdirSync(tests,{recursive:true}).filter(p=>p.endsWith('.json')).sort().map(file=>({file,...load(tests+file)}))
  const actions=Object.keys(m.actions).map(id=>{
    const a=module.actions[id], route=installation.routes?.[id]
    if(a.route && route?.route!==a.route)throw Error('Missing route '+a.route)
    const sample=fixtures.find(f=>f.action===id)
    const kind=a.route?'route':a.view?'view':a.draft?'draft':'script'
    if(!sample && kind==='script')throw Error('Missing script example '+m.name+'.'+id)
    const permission=route?.permission || a.permission
    if(!permission)throw Error('Missing permission '+id)
    const inputs=Object.entries(kind==='route'?route.parameters:a.input??{}).filter(([,v])=>v.in!=='generated')
      .map(([key,v])=>key+(v.required?'':'?')+' · '+v.type)
    return {id,kind,permission,inputs,reads:a.read?.fields||[],route:route?.route||'',view:a.view||'',
      method:route?.method||'',capability:route?.capability||'',subject:!!route?.subjectRequired,
      idempotent:!!route?.idempotencyRequired,review:!!route?.reviewRequired,approval:route?.approvalPermission||"",
      selection:route?.selection??null,
      binding:route?.subjectRequired ? {...route.selection,delegate:{site:'demo',agent:'site-proxy',permission:'proxy:delegate'}} : route?.selection??null,role:route?.role||'',
      fixture:sample?.file||'',params:sample?.params??{},expected:sample?.expected??null}
  })
  return {name:m.name,version:m.version,engine:m.engine,integrity:m.integrity,actions,
    migrations:!!installation.pending?.length,fixtures:fixtures.map(f=>f.file)}
}))
save('eco-data',{templates,modules,templatesRef:rev(tr),modulesRef:rev(mr)})
save('eco-routes',['/templates','/modules','/services',...templates.map(t=>'/templates/'+t.name),...modules.map(m=>'/modules/'+m.name)])
if(process.argv.includes('--check')) {
  for(const t of templates) for(const kind of ['home','inside','mobile']) {
    const img=readFileSync('public/previews/'+t.name+'-'+kind+'.webp')
    if(img.toString('ascii',8,12)!=='WEBP') throw Error('Bad preview '+t.name)
  }
}
