"""Local protocol-1 example. No remote delivery, external calls or stored secrets."""
from pathlib import Path
import tempfile, json, os, secrets, shutil, socket, subprocess, time
from urllib.request import Request, urlopen
from urllib.error import HTTPError

source = Path(__file__).resolve().parents[2]/'klozon-modules/services/receipt'
env = {k:os.environ[k] for k in ('PATH','HOME','TMPDIR') if k in os.environ}
def run(*args):
    p=subprocess.run(['klz',*args,'--format','json'],cwd=site,capture_output=True,text=True,env=env,timeout=15)
    response=json.loads(p.stdout or p.stderr)
    if p.returncode or not response['ok']: raise RuntimeError(response['error'])
    return response['data']

with tempfile.TemporaryDirectory() as tmp:
    site=Path(tmp)/'lab'
    site.mkdir()
    binary=Path(tmp)/'receipt'
    subprocess.run(['go','build','-o',binary,'.'],cwd=source,check=True)
    run('new','lab','--dir',str(site),'--git=false','--headless')
    (site/'services').mkdir()
    shutil.copy(source/'receipt.json',site/'services')
    admin=next(line.split('=',1)[1] for line in (site/'.env').read_text().splitlines() if line.startswith('KLZ_TOKEN='))
    subprocess.run([binary,'--dir',site,'migrate'],check=True,env=dict(env,KLZ_TOKEN=admin))
    token=run('agent','register','--name','receipt-local','--role','reader','--sites','lab','--types','page','--emit-token','--ttl','1h')['token']['token']
    run('agent','grant','--name','receipt-local','--perm','receipt:serve')
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0))
        port=sock.getsockname()[1]
    url=f'http://127.0.0.1:{port}'
    env['KLZ_SERVICE_RECEIPT_URL']=url
    secret=secrets.token_hex(32)
    proc=subprocess.Popen([binary,'--dir',site,'--port',str(port),'serve'],env=dict(env,KLZ_TOKEN=token,KLZ_AGENT='receipt-local',RECEIPT_SECRET=secret))
    try:
        for _ in range(50):
            try:
                with socket.create_connection(('127.0.0.1',port),timeout=1): break
            except OSError: time.sleep(.1)
        assert run('doctor','--intent','services')['ready']
        def post(body):
            req=Request(url+'/receive',data=body,headers={'Authorization':'Bearer '+secret,'Idempotency-Key':'single','Content-Type':'application/json'})
            with urlopen(req,timeout=3) as resp: return resp.read()
        first=post(b'{"lab":1}')
        assert first and first==post(b'{"lab":1}')
        try: post(b'{"lab":2}')
        except HTTPError as err: assert err.code==409
        else: raise AssertionError('Expected conflict')
        print('Local service readiness, replay and conflict passed')
    finally:
        proc.terminate()
        proc.wait(timeout=10)
