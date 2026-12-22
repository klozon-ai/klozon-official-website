import {execFileSync} from 'node:child_process'
import {mkdtempSync, mkdirSync,readFileSync, writeFileSync,rmSync,symlinkSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('..',import.meta.url))
const repos=process.env.KLOZON_REPOS||resolve(root,'../../..')
const {pages}=JSON.parse(readFileSync(join(root,'src/docs/catalog.json')))
const temp=mkdtempSync(join(tmpdir(),'klozon-docs-'))
try{
 const lib=join(temp,'node_modules/@klozon-ai')
 mkdirSync(lib,{recursive:true})
 const names=[]
 for(const {slug,blocks} of pages.filter(p=>p.slug.startsWith('sdk/'))){
   const name=slug.slice(4)
   symlinkSync(resolve(repos,'klozon-sdk/packages',name),join(lib,name),'dir')
   names.push(name+'.ts')
   writeFileSync(join(temp,name+'.ts'),blocks[1][2])
 }
 execFileSync(join(root,'node_modules/.bin/tsc'),['--module','ESNext','--moduleResolution','bundler','--target','ES2022','--strict','--noEmit',...names],{cwd:temp,stdio:'inherit'})
 console.log('Typechecked SDK snippets:',names)
 const site=join(temp,'lab')
 const run=(cwd,...args)=>JSON.parse(execFileSync(process.env.KLZ_BIN||'klz',[...args,'--format','json'],{cwd,env:{HOME:temp,PATH:process.env.PATH}}))
 assert(run(temp,'new','lab','--headless','--git=false').ok)
 const klz=(...args)=>{const r=run(site,...args);assert(r.ok,JSON.stringify(r.error));return r.data}
 const code=slug=>pages.find(p=>p.slug===slug).blocks[0][2]
 for(const [section,file] of [['schema','schemas/faq.yaml'],['route','routes/echo.yaml']]){
  const snippet=code('tutorials/'+section)
  const def=snippet.split("<<'YAML'\n")[1].split('\nYAML')[0]
  mkdirSync(join(site,file.split('/')[0]),{recursive:true})
  writeFileSync(join(site,file),def)
 }
 mkdirSync(join(site,'sql'),{recursive:true})
 writeFileSync(join(site,'sql/echo.sql'),code('tutorials/route').split("echo '")[1].split("'")[0])
 writeFileSync(join(site,'faq.json'),code('tutorials/schema').split("echo '")[1].split("'")[0])
 mkdirSync(join(site,'views'),{recursive:true})
 writeFileSync(join(site,'views/latest.sql'),code('api/views'))
 klz('content','validate','--type','faq','--file','faq.json')
 klz('content','create','--type','faq','--file','faq.json','--dry-run')
 klz('route','check')
 assert.equal(klz('route','run','echo','--param','message=hello').data.message,'hello')
 assert.equal(klz('view','run','latest','--site','lab').rows[0].slug,'home')
 klz('module','init','local-tools','--template','script')
 assert.equal(klz('run','local-tools.echo','-p','value=hello').output,'hello')
 klz('module','test','local-tools')
 console.log('Headless, model, content, view, route and module verified in disposable SQLite site.')
}finally{rmSync(temp,{recursive:true,force:true})}
