// Exercise the archived code, with migrations and bindings confined to a fresh lab.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {withLab} from './module-lab.mjs'
const {modules}=JSON.parse(readFileSync('src/lib/eco-data.json','utf8'))
withLab((run,site)=>{
  const selections=[]
  for(const {name,actions,fixtures,version} of modules){
    run('add',name,'--dry-run')
    run('add',name)
    run('module','check',name)
    const info=run('module','inspect',name).installation
    assert.equal(info.version,version)
    assert.equal(info.modified,false)
    const tests=run('module','test',name)
    assert.deepEqual(tests.passed.sort(),fixtures.map(p=>'tests/'+p).sort())
    assert.deepEqual(info.actions.sort(),actions.map(a=>a.id).sort())
    if(info.pending?.length){
      const plan=run('module','migrate',name,'--dry-run')
      assert.ok(plan.digest)
      run('module','migrate',name,'--confirm',plan.digest)
    }
    for(const {id,kind,selection,binding,params,expected,reads} of actions){
      if(kind==='route'||kind==='view'){
        assert.deepEqual(info.routes[id].selection,selection)
        selections.push(binding)
        continue
      }
      const args=Object.entries(params).flatMap(([k,v])=>['-p',k+'='+(typeof v==='string'?v:JSON.stringify(v))])
      if(kind==='draft') args.push('--dry-run')
      const result=run('run',name+'.'+id,...args)
      if(!reads.length && kind!=='draft') assert.deepEqual(result.output,expected)
    }
    console.log(name,tests.passed.length,'fixtures,',actions.length,'actions')
  }
  mkdirSync(join(site,'routes'),{recursive:true})
  writeFileSync(join(site,'routes/modules.yaml'),JSON.stringify({schemaVersion:1,engine:">=1.1.2",moduleActions:selections}))
  run('route','check')
  console.log(selections.length,'selected route/view contracts validated')
})
