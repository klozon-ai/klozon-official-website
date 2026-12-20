"""Provision new local demo agents only. No sync, task execution or activation."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SITE = 'klozon-website-project'
KEYS = ROOT / 'backups' / 'private-ops'
ENV = {k: v for k, v in os.environ.items() if k in ('HOME','PATH','TMPDIR')}
ROSTER = json.loads((ROOT / 'agents.yaml').read_text())['agents']

def call(*args, actor=None):
    env = ENV.copy()
    if actor:
        env.update(KLZ_TOKEN=(KEYS / actor).read_text().strip(), KLZ_AGENT=actor)
    p = subprocess.run(['klz', *args, '--format','json'], cwd=ROOT, env=env, text=True, capture_output=True)
    result = json.loads(p.stdout or p.stderr)
    if p.returncode or not result['ok']:
        if actor:
            print(json.dumps(result['data'], ensure_ascii=False, indent=2))
        sys.exit(result['error']['code'])
    return result['data']

def main():
    parser=argparse.ArgumentParser()
    action=parser.add_mutually_exclusive_group()
    action.add_argument('--apply',action='store_true')
    action.add_argument('--handoff',action='store_true')
    opts=parser.parse_args()
    if opts.handoff:
        print(json.dumps(call('doctor','--intent','handoff',actor='web-runner'),indent=2))
        return
    d=call('doctor')
    if (d['site'],d['environment'],d['database'],d['role'])!=(SITE,'.env','sqlite','admin') or d.get('pending'):
        sys.exit('Requires migrated local SQLite admin')
    existing={a['name'] for a in call('agent','list')}
    for a in ROSTER:
        if a['name'] in existing or (KEYS / a['name']).exists():
            sys.exit('Already present: '+a['name']+'; inspect before any changes')
        print(a['name'],a['role'],a['extraPermissions'])
    if not opts.apply:
        return
    os.umask(0o077)
    KEYS.mkdir(mode=0o700,parents=True,exist_ok=False)
    for a in ROSTER:
        name=a['name']
        data=call('agent','register','--name',name,'--role',a['role'],'--sites',SITE,'--types','page','--emit-token','--ttl','2160h')
        with (KEYS/name).open('x') as f:
            f.write(data['token']['token'])
        for perm in a['deniedPermissions']:
            call('agent','revoke-perm','--name',name,'--perm',perm)
        for perm in a['extraPermissions']:
            call('agent','grant','--name',name,'--perm',perm)
    checks=call('workflow','check',actor='web-runner')
    print([(w['name'],w['ready'],w.get('blockers')) for w in checks])
    if not all(w['ready'] for w in checks):
        sys.exit('Check grants and scopes')
if __name__=='__main__':
    main()
