"""From template/astro run python3 scripts/eco-shot.py (Playwright, Chrome, cwebp, pnpm)."""
import base64, hashlib, json, os, subprocess as sp, tempfile, time, urllib.request, tarfile
from pathlib import Path
from contextlib import contextmanager
from playwright.sync_api import sync_playwright

repo=Path('../../../klozon-templates').resolve()
out=Path(os.getenv('PREVIEW_DIR','public/previews')).resolve()
out.mkdir(exist_ok=True)
inner=dict(zip('agency-services corporate-standard docs-blog ecommerce-store knowledge-commerce saas-landing saas-landing-01 topic-showcase'.split(), 'services products blog products courses pricing pricing stories'.split()))
@contextmanager
def server(cmd,folder,env,url):
    proc=sp.Popen(cmd.split(),cwd=folder,env=env,stdout=sp.DEVNULL)
    try:
        for i in range(60):
            if proc.poll() is not None: raise RuntimeError(cmd)
            try:
                with urllib.request.urlopen(url,timeout=2): break
            except OSError: time.sleep(.15)
        else: raise TimeoutError(url)
        yield
    finally:
        proc.terminate()
        proc.wait()

def capture(item,root,browser):
    slug=item['name']
    print(slug,flush=True)
    archive=repo/'artifacts/web'/Path(item['source']).name
    assert 'sha256-'+base64.b64encode(hashlib.sha256(archive.read_bytes()).digest()).decode()==item['integrity']
    with tarfile.open(archive) as tar: tar.extractall(root,filter="data")
    site=root/slug
    def run(args,cwd=root): sp.run(args.split(),check=True,cwd=cwd,stdout=sp.DEVNULL)
    run('klz new '+slug+' --from-dir package --with-examples --git=false --install=false')
    web=site/'template'
    run('klz template check --manifest template/template.manifest.json',site)
    run('pnpm install',web)
    api='http://127.0.0.1:19182'
    url='http://127.0.0.1:19183'
    env=dict(os.environ,HOST='127.0.0.1',PORT='19183',KLOZON_BASE_URL=api,KLOZON_MEDIA_BASE_URL=api+'/media',KLOZON_SITE=slug,PUBLIC_SITE_URL=url)
    with server('klz serve --port 19182',site,env,api+'/api/v1/singletons/site_config?site='+slug):
        sp.run(['pnpm','build'],cwd=web,env=env,check=True,stdout=sp.DEVNULL)
        with server('node dist/server/entry.mjs',web,env,url):
            for key,path,w,h in [('home','',1440,936),('inside',inner[slug],1440,936),('mobile','',390,844)]:
                page=browser.new_page(viewport={'width':w,'height':h},color_scheme='light')
                page.route("**/*", lambda r: r.continue_() if r.request.url.startswith((api+'/',url+'/')) else r.abort())
                response=page.goto(url+'/'+path,wait_until='networkidle')
                assert response.ok, response.status
                print(key,page.title(),page.locator('h1').first.inner_text(timeout=3000),page.evaluate('Array.from(document.images).filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)'),flush=True)
                page.screenshot(path=root/'page.png',animations='disabled')
                sp.run(['cwebp','-quiet','-q','87',root/'page.png','-o',out/(slug+'-'+key+'.webp')],check=True)
                page.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for item in json.loads((repo/'templates.json').read_text())['web']:
        if os.getenv('ONLY') and item['name'] not in os.environ['ONLY'].split(): continue
        with tempfile.TemporaryDirectory() as tmp: capture(item,Path(tmp),browser)
    browser.close()
