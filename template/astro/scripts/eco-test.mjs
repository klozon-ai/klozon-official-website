// Smoke-test the published archives in an ephemeral development workspace.
import {readFileSync, mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve, join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root=resolve(process.env.KLOZON_REPOS||'../../..')
const {modules}=JSON.parse(readFileSync('src/lib/eco-data.json','utf8'))
const tmp=mkdtempSync(join(tmpdir(),'eco-test-'))
const env={PATH:process.env.PATH,HOME:process.env.HOME,KLZ_MODULE_REGISTRY:root+'/klozon-modules/dist'}
function run(...args){
  const cwd=args[0]==='new'?tmp:join(tmp,'demo')
  const result=JSON.parse(execFileSync('klz',[...args,'--format','json'],{cwd,env,encoding:'utf8'}))
  assert.equal(result.ok,true)
  return result.data
}
try {
  run('new','demo','--git=false','--install=false','--from-dir',root+'/klozon-templates/web/agency-services/template')
  for(const {name,actions} of modules){
    run('add',name,'--dry-run')
    run('add',name)
    run('module','check',name)
    const tests=run('module','test',name)
    for(const {id,params,expected,reads} of actions){
      const args=Object.entries(params).flatMap(([k,v])=>['-p',k+'='+(typeof v==='string'?v:JSON.stringify(v))])
      if(id==='propose') args.push('--dry-run')
      const result=run('run',name+'.'+id,...args)
      if(!reads.length && id!=='propose') assert.deepEqual(result.output,expected)
    }
    console.log(name,tests.passed.length,'fixtures,',actions.length,'actions')
  }
} finally { rmSync(tmp,{recursive:true,force:true}) }
