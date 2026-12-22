"""Test the official receipt module on disposable SQLite data. No remote delivery."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile

root = Path(os.environ.get('KLOZON_REPOS', Path(__file__).resolve().parents[2]))
with tempfile.TemporaryDirectory() as work:
    site = Path(work)
    env = dict(PATH=os.environ['PATH'], HOME=work, KLZ_MODULE_REGISTRY=str(root / 'klozon-modules/dist'))

    def run(*args, reject=False):
        p = subprocess.run([os.environ.get('KLZ_BIN', 'klz'), *args, '--format', 'json'],
                           cwd=site, env=env, capture_output=True, text=True, timeout=30)
        result = json.loads(p.stdout or p.stderr)
        if reject:
            assert p.returncode and not result['ok']
            return result['error']
        if p.returncode or not result['ok']:
            raise RuntimeError(args[:2], result.get('error'))
        return result['data']

    run('new', 'lab', '--headless', '--git=false')
    site = site / 'lab'
    run('add', 'receipt', '--dry-run')
    run('add', 'receipt')
    run('module', 'test', 'receipt')
    routes = run('module', 'inspect', 'receipt')['installation']['routes']
    plan = run('module', 'migrate', 'receipt', '--dry-run')
    run('module', 'migrate', 'receipt', '--confirm', plan['digest'])
    (site / 'routes').mkdir(exist_ok=True)
    (site / 'routes/modules.yaml').write_text(json.dumps({
        'schemaVersion': 1, 'engine': '>=1.1.2',
        'moduleActions': [routes[k]['selection'] for k in ('record', 'get')]
    }))
    run('route', 'check')

    def record(body):
        return ['run', 'receipt.record', '--idempotency-key', 'lab-1', '-p', 'receiptId=demo',
                '-p', 'source=lab', '-p', 'receivedAt=1', '-p', 'byteSize='+str(len(body)),
                '-p', 'payloadSha256='+hashlib.sha256(body).hexdigest()]

    args = record(b'fixture')
    preview = run(*args, '--dry-run')
    committed = run(*args, '--confirm', preview['confirm'])
    assert committed['payload_sha256'] == hashlib.sha256(b'fixture').hexdigest()
    assert run(*args, '--confirm', preview['confirm']) == committed
    err = run(*record(b'changed'), '--confirm', preview['confirm'], reject=True)
    assert 'CONFLICT' in json.dumps(err), err
    assert run('run', 'receipt.get', '-p', 'receiptId=demo') == committed
    print('Receipt preview, confirmation, replay, conflict and readback verified')
