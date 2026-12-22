"""Exercise the complete change protocol on a private local copy of this website."""
import argparse, json, secrets, tempfile, os, subprocess, shutil
from pathlib import Path

parser=argparse.ArgumentParser()
parser.add_argument('--content-only',action='store_true',
                    help='Exercise the full change cycle on exported content without copying credentials or task queues')
options=parser.parse_args()
os.umask(0o077)
root=Path(__file__).resolve().parents[1]
base={k:os.environ[k] for k in ('PATH','HOME','TMPDIR') if k in os.environ}
def run(*args, review=False):
    env=dict(base)
    if review:
        env.update(KLZ_TOKEN=token,KLZ_AGENT='review-local')
    p=subprocess.run([os.environ.get('KLZ_BIN','klz'),*args,'--format','json'],cwd=site,env=env,capture_output=True,text=True,timeout=300)
    result=json.loads(p.stdout or p.stderr)
    if p.returncode or not result['ok']: raise RuntimeError(args[:2],result.get('error'))
    return result['data']

def confirm(op,*args):
    options={'review':op=='approve'}
    preview=run('change',op,cid,*args,'--dry-run',**options)
    run('change',op,cid,*args,'--confirm',preview['digest'],**options)
    print(op,*args,'passed',flush=True)

with tempfile.TemporaryDirectory() as tmp:
    site=Path(tmp)/root.name
    site.mkdir()
    if 'KLZ_DB=./data/klozon-website-project.db' not in (root/'.env').read_text().splitlines():
        raise RuntimeError('Expected the local development SQLite workspace')
    for name in ['klozon.yaml','klozon.lock','template','schemas','views','presets','modules','workflows','routes','sql','media','content']:
        path=root/name
        if path.is_dir():
            shutil.copytree(path,site/name,ignore=shutil.ignore_patterns('node_modules','.astro','dist','.history','.playwright-cli','.env*'))
        elif path.is_file():shutil.copy(path,site)
    if options.content_only:
        # A new site identity keeps real jobs, leases and operator tokens out of the lab.
        export=Path(tmp)/'published'
        result=subprocess.run(['klz','content','export','--site',root.name,'--status','published',
                              '--dir',str(export),'--format','json'],cwd=root,env=base,check=True,capture_output=True)
        receipt=json.loads(result.stdout)
        assert receipt['ok'] and receipt['data']['totalItems']>0
        secret=Path(tmp)/'bootstrap'
        secret.write_text(secrets.token_hex(32))
        (site/'data').mkdir()
        db='./data/'+root.name+'.db'
        run('token','bootstrap-secret','--db',db,'--secret-file',str(secret))
        admin=run('token','init','--db',db,'--secret-file',str(secret))['token']
        (site/'.env').write_text('KLZ_DB_DRIVER=sqlite\nKLZ_DB='+db+'\nKLZ_TOKEN='+admin+'\n')
        (site/'.env').chmod(0o600)
        run('db','migrate')
        apply=['content','apply','--dir',str(export),'--site',root.name,'--publish']
        preview=run(*apply,'--dry-run')
        if preview['updated'] or preview['created']!=receipt['data']['totalItems']:
            raise RuntimeError('Expected a fresh lab and only the exported records')
        run(*apply)
        print('Content-only lab initialized with independent credentials',flush=True)
    else:
        (site/'data').mkdir()
        db='data/klozon-website-project.db'
        subprocess.run(['sqlite3',str(root/db),".backup '"+str(site/db)+"'"],check=True)
        key=next(x for x in (root/'.env').read_text().splitlines() if x.startswith('KLZ_TOKEN='))
        (site/'.env').write_text('KLZ_DB=./'+db+'\nKLZ_DB_DRIVER=sqlite\n'+key+'\n')
        (site/'.env').chmod(0o600)
    token=run('agent','register','--name','review-local','--role','reader','--sites',root.name,'--types','*','--emit-token','--ttl','1h')['token']['token']
    run('agent','grant','--name','review-local','--perm','change:approve')
    change=site/'changes'/'metadata'/'schemas'
    shutil.copytree(site/'schemas',change)
    file=change/'page.yaml'
    original=file.read_text()
    file.write_text(original+'  reviewedBy:\n    type: string\n')
    assert run('change','plan','metadata','--gate')['gatePassed']
    cid=run('change','check','metadata')['id']
    print('before and after build passed',flush=True)
    confirm('approve')
    confirm('apply')
    assert 'reviewedBy:' in (site/'schemas/page.yaml').read_text()
    run('change','verify',cid,'--out',str(site/'delivery'))
    confirm('approve','--rollback')
    confirm('rollback')
    assert original==(site/'schemas/page.yaml').read_text()
    run('change','verify',cid,'--out',str(site/'previous'))
    print('verified both frozen exports and restored original schema')
