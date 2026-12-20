"""First checkout only. Creates a private local DB from the two editorial patches."""
from pathlib import Path
import json, os, secrets, subprocess, tempfile

root=Path(__file__).resolve().parents[1]
site='klozon-website-project'
db=root/'data'/(site+'.db')
credentials=root/'.env'
os.umask(0o077)
if any(root.glob('.env.local')) or credentials.exists() or db.exists() or db.is_symlink() or db.parent.is_symlink():
    raise SystemExit('Existing environment or database. Use klz doctor instead.')
env={k:os.environ[k] for k in ('PATH','HOME','TMPDIR') if k in os.environ}
env.update(KLZ_DB_DRIVER='sqlite',KLZ_DB='./data/'+site+'.db')
def run(*args):
    p=subprocess.run(['klz',*args,'--format','json'],cwd=root,env=env,text=True,capture_output=True)
    r=json.loads(p.stdout or p.stderr)
    if p.returncode or not r['ok']: raise RuntimeError(r['error'])
    return r['data']

assert run('version')['operationContract']==3
db.parent.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    secret=Path(tmp)/'bootstrap'
    secret.write_text(secrets.token_hex(32))
    run('token','bootstrap-secret','--secret-file',str(secret))
    env['KLZ_TOKEN']=run('token','init','--secret-file',str(secret))['token']
    with credentials.open('x') as f:
        for name in ('KLZ_DB_DRIVER','KLZ_DB','KLZ_TOKEN'):
            f.write(name+'='+env[name]+'\n')
    run('db','migrate')
    seed=Path(tmp)/'seed'
    seed.mkdir()
    for slug,kind in [('site-config','site_config'),('home','page')]:
        row=json.loads((root/'scripts/editorial'/(slug+'.json')).read_text())
        if kind=='site_config': row['capabilities']={}
        (seed/(kind+'.json')).write_text(json.dumps([dict(row,slug=slug)]))
    args=['content','apply','--dir',str(seed),'--publish']
    preview=run(*args,'--dry-run')
    if preview['created']!=2 or preview['updated']: raise RuntimeError('Expected exactly two new local records')
    print('New local pages only:',[(x['type'],x['slug']) for x in preview['items']],flush=True)
    print('Local records created:',run(*args)['created'])
