// Run in template/astro. Checkout the two release repositories beside the site.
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
const modules=load(mr+'/dist/modules.json').modules.map(m=>{
  if ('sha256:'+hash(mr+'/dist/'+m.file).digest('hex')!==m.integrity) throw Error(m.name)
  const tests=mr+'/'+m.name+'/tests/'
  const fixtures=readdirSync(tests).filter(p=>p.endsWith('.json')).sort().map(p=>load(tests+p))
  const actions=Object.entries(m.actions).map(([id,a])=>{
    const sample=fixtures.find(f=>f.action===id)
    if(!sample) throw Error('Missing example '+m.name+'.'+id)
    return {id,permission:a.permission,params:sample.params??{},expected:sample.expected,
      inputs:Object.entries(a.input||{}).map(([key,input])=>key+(input.required?'':'?')+' · '+input.type),
      reads:a.read?.fields||[]}
  })
  return {name:m.name,version:m.version,engine:m.engine,integrity:m.integrity,actions}
})
save('eco-data',{templates,modules,templatesRef:rev(tr),modulesRef:rev(mr)})
save('eco-routes',['/templates','/modules','/services',...templates.map(t=>'/templates/'+t.name),...modules.map(m=>'/modules/'+m.name)])
if(process.argv.includes('--check')) {
  for(const t of templates) for(const kind of ['home','inside','mobile']) {
    const img=readFileSync('public/previews/'+t.name+'-'+kind+'.webp')
    if(img.toString('ascii',8,12)!=='WEBP') throw Error('Bad preview '+t.name)
  }
}
