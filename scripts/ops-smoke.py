"""Isolated official CLI rehearsal. Never uses a pre-existing database."""
import json
import os
from pathlib import Path
import shutil
import subprocess as sp
import tempfile

ROOT = Path(__file__).resolve().parents[1]
cli = shutil.which('klz')
base = {key: os.environ[key] for key in ('HOME','PATH','TMPDIR') if key in os.environ}
tokens = {}

def env(actor):
    return dict(base, KLZ_AGENT=actor, KLZ_TOKEN=tokens[actor]) if actor else base

def run(actor, *args, deny=False):
    p = sp.run([cli,*args,'--format','json'], cwd=site, env=env(actor), capture_output=True, text=True, timeout=30)
    d = json.loads(p.stdout or p.stderr)
    if (not p.returncode and d['ok']) == deny:
        raise RuntimeError(actor,args[:2],d.get('error'))
    return d['error'] if deny else d['data']

def confirm(actor,*args):
    plan = run(actor,*args,'--dry-run')
    return run(actor,*args,'--confirm',plan['digest'])

def worker():
    return run('web-runner','runs','work','--once')

def setup():
    assert run(None,'version')['operationContract']==3
    run(None,'new','trial','--dir',str(site),'--headless','--git=false')
    for module in ('page-review','seo-audit'):
        src = str(ROOT/'modules'/module)
        assert not run(None,'add',src,'--dry-run')['issues']
        run(None,'add',src)
        assert run(None,'module','test',module)['passed']
        assert run(None,'run',module+'.audit')['output']['sampled']==1
    assert run(None,'change','plan')['gatePassed']
    shutil.copytree(ROOT/'workflows',site/'workflows')
    for name,role,perms in (
        ('web-runner','reader',['workflow:read','workflow:run','workflow:schedule']),
        ('web-gate','reader',['workflow:approve']),
        ('web-research','reader',['workflow:task']),
        ('web-growth','reader',['workflow:task']),
        ('web-writer','drafter',['workflow:task']),
        ('web-observer','reader',['workflow:observe','workflow:measure']),
        ('web-release','publisher',[]),
    ):
        tokens[name]=run(None,'agent','register','--name',name,'--role',role,'--sites','trial','--types','page','--emit-token','--ttl','1h')['token']['token']
        for perm in perms:
            run(None,'agent','grant','--name',name,'--perm',perm)

def editorial():
    from datetime import datetime, timezone
    runner='web-runner'
    gate='web-gate'
    assert all(w['ready'] for w in run(runner,'workflow','check'))
    job=confirm(runner,'workflow','run','editorial','--key','weekly-1')['id']
    assert confirm(runner,'workflow','run','editorial','--key','weekly-1')['id']==job
    def approve(stage):
        pending=run(gate,'approval','list')
        for _ in range(4):
            if pending: break
            worker()
            pending=run(gate,'approval','list')
        proposal,=pending
        assert proposal['id']==job and proposal['proposal']['stage']==stage
        run(gate,'approval','approve',job,'--confirm',proposal['approval'])
    for members in (['web-research','web-growth'],['web-writer']):
        approve('dispatch'); worker()
        for member in members:
            assert run(member,'runs','tasks','--available')
            result=confirm(member,'runs','claim',job)
            claim=result['claim']
            confirm(member,'runs','heartbeat',job,'--claim',claim)
            (site/'response.json').write_text(json.dumps('Test fixture: '+member))
            confirm(member,'runs','complete',job,'--claim',claim,'--file','response.json')
        approve('acceptance')
    worker()
    obs='web-observer'
    assert run(runner,"runs","list")[0]["phase"]=="done"
    confirm(obs,'runs','record',job,'--metric','branches','--unit','items','--value','3','--key','accepted','--at',datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
    assert not run(runner,'status')['paused']
    print('Editorial accepted',job)

def recovery():
    global site
    confirm(None,'runs','pause')
    confirm(None,'runs','resume')
    snapshot=str(site.parent/'snapshot')
    run(None,'deploy','backup','--operations','--out',snapshot)
    site=Path(tmp)/'recovered'
    site.mkdir()
    run(None,'new','trial','--dir',str(site),'--headless','--git=false')
    plan=run(None,'deploy','plan','--operations','--in',snapshot)
    assert plan['ready']
    restored=run(None,'deploy','restore','--operations','--in',snapshot,'--confirm',plan['digest'])
    assert restored['paused']
    print('Runtime restored in isolation, paused')

def mcp():
    messages=[
        ('initialize',{'protocolVersion':'2024-11-05','capabilities':{},'clientInfo':{'name':'ops','version':'1'}}),
        ('notifications/initialized',{}),('tools/list',{}),
        ('tools/call',{'name':'module_list','arguments':{}})]
    payload=''.join(json.dumps({'jsonrpc':'2.0','method':name,'params':params,**({} if i==1 else {'id':i+1})})+'\n' for i,(name,params) in enumerate(messages))
    p=sp.run([cli,'mcp','serve','--dir',str(site),'--as-agent','web-research','--tools','module_list'],cwd=site,input=payload,env=env('web-research'),capture_output=True,text=True,timeout=15)
    responses={obj['id']:obj['result'] for obj in map(json.loads,p.stdout.splitlines())}
    assert [t['name'] for t in responses[3]['tools']]==['module_list']
    assert 'seo-audit' in str(responses[4])
    print('MCP allowlist and module discovery passed')

def revisions():
    import urllib.request
    writer='web-writer'
    release='web-release'
    args=['--type','page','--slug','home']
    def revise(actor,op,*flags,**kwargs):
        return run(actor,'content','revision',op,*args,*flags,**kwargs)
    (site/'patch.json').write_text('{"title":"Preview"}')
    revise(writer,'create','--file','patch.json','--dry-run')
    rid=revise(writer,'create','--file','patch.json')['id']
    assert run(writer,'content','get',*args)['title']=='Home'
    p=sp.Popen([cli,'content','revision','preview',*args,'--id',rid,'--format','json'],cwd=site,env=env(writer),stdout=sp.PIPE,text=True)
    try:
        line=''
        for value in p.stdout:
            line+=value
            if value.strip()=='}' and value.startswith('}'): break
        assert json.loads(line)["ok"],json.loads(line)["error"]
        url=json.loads(line)['data']['apiUrl']
        with urllib.request.urlopen(url+'/api/v1/contents/page/home?site=trial',timeout=5) as resp:
            assert json.load(resp)['data']['title']=='Preview'
    finally:
        p.terminate()
        p.wait(timeout=5)
    revise(writer,'publish','--id',rid,'--dry-run',deny=True)
    def publish(r):
        revise(release,'publish','--id',r,'--dry-run')
        return revise(release,'publish','--id',r,'--confirm')['previousId']
    old=publish(rid)
    assert run(writer,'content','get',*args)['title']=='Preview'
    revise(writer,'restore','--id',old,'--dry-run')
    publish(revise(writer,'restore','--id',old)['id'])
    assert run(writer,'content','get',*args)['title']=='Home'
    print('Preview isolation, publisher boundary, restore passed')

def adaptation():
    candidate=site/'changes'/'adapt'
    shutil.copytree(site/'schemas',candidate/'schemas')
    schema=candidate/'schemas'/'page.yaml'
    original=schema.read_text()
    schema.write_text(original.replace('seoTitle','searchTitle'))
    broken=run(None,'change','plan','adapt')
    assert broken['breaking'] and not broken['compatible']
    shutil.copytree(site/'modules',candidate/'modules')
    for path in (candidate/'modules'/'seo-audit').rglob('*'):
        if path.is_file():
            path.write_text(path.read_text().replace('seoTitle','searchTitle'))
    adapted=run(None,'change','plan','adapt')
    assert adapted['compatible'] and not adapted['gatePassed']
    schema.write_text(original.replace('  seoTitle:', '  searchTitle: {type: string}\n  seoTitle:'))
    assert run(None,'change','plan','adapt','--gate')['gatePassed']
    print('Breaking change detected; additive candidate + adapted source passed')

def handoff():
    import time
    runner='web-runner'
    reviewer='web-gate'
    member='web-research'
    job=confirm(runner,'workflow','run','daily','--key','daily-proof')['id']
    def approve(stage):
        for _ in range(5):
            worker()
            pending=run(reviewer,'approval','list')
            if pending: break
        proposal,=pending
        assert proposal['id']==job and proposal['proposal']['stage']==stage
        run(reviewer,'approval','approve',job,'--confirm',proposal['approval'])
    approve('dispatch')
    worker()
    claim=confirm(member,'runs','claim',job)['claim']
    (site/'response.json').write_text(json.dumps('Isolated daily workflow fixture'))
    confirm(member,'runs','complete',job,'--claim',claim,'--file','response.json')
    approve('acceptance')
    worker()
    for flow in ('daily','editorial'):
        confirm(runner,'schedule','enable',flow)
    proc=sp.Popen([cli,'runs','work','--format','json'],cwd=site,env=env(runner),stdout=sp.DEVNULL)
    try:
        time.sleep(1)
        report=run(runner,'doctor','--intent','handoff')
        assert report['ready']
        print('Continuous worker and current credential handoff passed')
    finally:
        proc.terminate()
        proc.wait(timeout=10)
        for flow in ('daily','editorial'):
            confirm(runner,'schedule','pause',flow)

def diagnostics():
    runner='web-runner'
    confirm(runner,'schedule','enable','daily')
    confirm(runner,'schedule','pause','daily')
    job=confirm(runner,'workflow','run','daily','--key','daily-check')['id']
    worker()
    pr,=run('web-gate','approval','list')
    run('web-gate','approval','reject',job,'--confirm',pr['approval'])
    print('Isolated schedule enable/pause and rejection passed')

with tempfile.TemporaryDirectory() as tmp:
    site=Path(tmp)/'trial'
    site.mkdir()
    setup()
    adaptation()
    mcp()
    revisions()
    editorial()
    handoff()
    diagnostics()
    recovery()
