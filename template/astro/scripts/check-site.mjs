import {spawn,execFileSync} from 'node:child_process'
import {createServer} from 'node:net'
import {setTimeout as sleep} from 'node:timers/promises'
import {once} from 'node:events'
async function port(){
 const s=createServer()
 s.listen(0,'127.0.0.1')
 await once(s,'listening')
 const n=s.address().port
 await new Promise(resolve=>s.close(resolve))
 return n
}
const api=await port(), web=await port()
const local=port=>'http://127.0.0.1:'+port
const processes=[]
async function start(command,args,cwd,url,env={}){
 const proc=spawn(command,args,{cwd,env:{...process.env,...env},stdio:'inherit'})
 processes.push(proc)
 for(let j=0;j<100 && proc.exitCode===null;j++){
  const res=await fetch(url,{signal:AbortSignal.timeout(2000)}).catch(()=>null)
  if(res?.ok){await res.body?.cancel();return}
  await sleep(100)
 }
 throw Error('Not ready: '+url)
}
try{
 await start('klz',['serve','--host','127.0.0.1','--port',String(api)],'../..',local(api)+'/api/v1/contents/page/home?site=klozon-website-project')
 await start('node',['dist/server/entry.mjs'],'.',local(web),{KLOZON_BASE_URL:local(api),PORT:String(web),HOST:'127.0.0.1'})
 for(const script of ['links','browser']) execFileSync('node',['scripts/'+script+'.mjs'],{env:{...process.env,PORTAL_URL:local(web)},stdio:'inherit'})
}finally{for(const p of processes.reverse())if(p.exitCode===null)p.kill()}
