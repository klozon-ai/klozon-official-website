"""User launchd jobs. Never store a token in a plist or a process argument."""
import argparse
import json
import os
from pathlib import Path
import plistlib
import subprocess
import sys

SITE = Path(__file__).resolve().parents[1]
STATE = SITE / '.logs' / 'consumers'
HOST = SITE.parent / 'klozon-modules/services/agent-host/host.py'
CLI = '/usr/local/bin/klz'
AGENTS = ('web-runner', 'web-research', 'web-growth', 'web-writer')
DOMAIN = 'gui/' + str(os.getuid())
HOME = Path.home()


def run(agent):
    os.chdir(SITE)
    os.umask(0o077)
    if 'KLZ_DB=./data/klozon-website-project.db' not in (SITE/'.env').read_text().splitlines():
        raise SystemExit('Local database profile changed')
    key = SITE / 'backups/private-ops' / agent
    if key.is_symlink() or key.stat().st_mode & 0o077 or key.stat().st_uid != os.getuid():
        raise SystemExit('Unsafe credential file')
    secret = key.read_text().strip()
    if not secret:
        raise SystemExit('Missing scoped credential')
    env = dict(HOME=str(HOME), PATH=f'/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:{HOME}/Library/pnpm/bin',
               KLZ_AGENT=agent, KLZ_TOKEN=secret)
    # Reject a changed profile or fallback identity before polling any queue.
    env.update(KLZ_DB_DRIVER='sqlite', KLZ_DB=str(SITE/'data/klozon-website-project.db'))
    result = subprocess.run([CLI,'doctor','--format','json'], env=env,
                            capture_output=True, text=True, timeout=30)
    response = json.loads(result.stdout or result.stderr)
    if result.returncode or not response.get('ok'):
        raise SystemExit('Local preflight: '+response['error']['code'])
    report = response['data']
    if (report.get('agent'), report.get('site'), report.get('environment'),
            report.get('database'), report.get('root')) != (
            agent, 'klozon-website-project', '.env', 'sqlite', str(SITE)):
        raise SystemExit('Unexpected local workspace or identity')
    if agent == 'web-runner':
        args = [CLI, 'runs', 'work', '--format', 'json']
    else:
        args = [sys.executable, str(HOST), '--site', str(SITE), '--state', str(STATE / agent),
                '--klz', CLI, '--wait', '20', '--timeout', '240', '--',
                sys.executable, str(SITE/'scripts/ops-adapter.py'), agent]
    os.execve(args[0], args, env)


def manage(action, agent):
    label = 'com.klozon.official.local.' + agent
    job = DOMAIN + '/' + label
    dest = HOME/'Library/LaunchAgents'/ (label+'.plist')
    active = subprocess.run(['launchctl','print',job],capture_output=True,text=True)
    if action == 'status':
        print(agent, *(x.strip() for x in active.stdout.splitlines()
                       if x.startswith(('\tstate =','\tpid =','\tlast exit code ='))) or ['not loaded'])
        return
    if action == 'stop':
        if not active.returncode:
            subprocess.run(['launchctl','bootout',job],check=True)
        if dest.exists() and plistlib.loads(dest.read_bytes()).get('Label')==label:
            dest.unlink()
        return
    if not active.returncode:
        print(agent,'already loaded')
        return
    if not HOST.is_file() or not (SITE/'scripts/ops-adapter.py').is_file():
        raise SystemExit('Missing host or adapter')
    STATE.mkdir(parents=True,exist_ok=True,mode=0o700)
    dest.parent.mkdir(parents=True,exist_ok=True)
    cfg = dict(Label=label,ProgramArguments=[sys.executable,str(Path(__file__).resolve()),'run',agent],
               WorkingDirectory=str(SITE),RunAtLoad=True,KeepAlive=True,ThrottleInterval=30,
               ProcessType='Background',Umask=0o077,StandardOutPath='/dev/null',
               StandardErrorPath=str(STATE/(agent+'.err')))
    if dest.exists() and plistlib.loads(dest.read_bytes())!=cfg:
        raise SystemExit('Review existing launch agent '+label)
    if not dest.exists():
        with dest.open('xb') as out:
            plistlib.dump(cfg,out)
    subprocess.run(['launchctl','bootstrap',DOMAIN,str(dest)],check=True)


if __name__ == '__main__':
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=('start','status','stop','run'))
    parser.add_argument('agent',nargs='?',choices=AGENTS)
    opts=parser.parse_args()
    if opts.action=='run':
        if not opts.agent:
            parser.error('Specify an identity')
        run(opts.agent)
    for actor in ([opts.agent] if opts.agent else AGENTS):
        manage(opts.action,actor)
