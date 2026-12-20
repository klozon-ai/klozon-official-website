"""Read-only local checks. Observes worker evidence, never acknowledges a task."""
from datetime import datetime
import json
from pathlib import Path
import runpy
import subprocess
import sys
import urllib.request
from zoneinfo import ZoneInfo

root = Path(__file__).resolve().parents[1]
call = runpy.run_path(str(root/'scripts/ops-bootstrap.py'))['call']
service = runpy.run_path(str(root/'scripts/ops-service.py'))
problems = []
for agent in service['AGENTS']:
    job = service['DOMAIN'] + '/com.klozon.official.local.' + agent
    info = subprocess.run(['launchctl','print',job],capture_output=True,text=True)
    if info.returncode or '\tstate = running' not in info.stdout:
        problems.append(agent+' not running')
    if agent == 'web-runner':
        continue
    state = service['STATE']/agent
    health = subprocess.run([sys.executable,service['HOST'].with_name('health.py'),state],
                            capture_output=True,text=True)
    print(agent,health.stdout.strip())
    if health.returncode:
        problems.append(agent+' poll stale or needs reconciliation')

schedules = call('schedule','list',actor='web-runner')
for item in schedules:
    when = datetime.fromtimestamp(item['next'],ZoneInfo('Asia/Shanghai'))
    print(item['name'], 'enabled' if item['enabled'] else 'paused', when.isoformat())

report = call('doctor','--intent','handoff',actor='web-runner')
print('handoff',json.dumps({key:report[key] for key in ('ready','agent','issues','deliveries')}))
print('queue',json.dumps(report['queue']))
try:
    with urllib.request.urlopen('http://127.0.0.1:14322/',timeout=5) as response:
        if response.status != 200:
            problems.append('Local portal returned '+str(response.status))
except OSError:
    problems.append('Start the local portal on port 14322 before accepting daily checks.')
if problems:
    sys.exit('\n'.join(problems))
