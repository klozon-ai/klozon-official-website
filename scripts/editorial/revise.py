"""Review one local revision. Publishing is an independent command."""
from pathlib import Path
import json, subprocess, argparse
p=argparse.ArgumentParser()
p.add_argument('slug',choices=['site-config','home'])
p.add_argument('--stage',action='store_true')
a=p.parse_args()
def call(*args):
    r=subprocess.run(['klz','content',*args,'--type',typ,'--slug',a.slug,'--format','json'],capture_output=True,text=True)
    d=json.loads(r.stdout or r.stderr)
    if r.returncode or not d['ok']: raise SystemExit(d['error'])
    return d['data']
typ='page' if a.slug=='home' else 'site_config'
file=Path(__file__).with_name(a.slug+'.json')
args=['revision','create','--file',str(file)]
print(json.dumps(call(*args,'--dry-run')['diffs'],ensure_ascii=False,indent=2))
if a.stage:
    rev=call(*args)['id']
    print(rev)
    print('Publishable:',call('revision','show','--id',rev)['publishable'])
