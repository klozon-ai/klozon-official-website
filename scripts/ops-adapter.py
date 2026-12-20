"""Local, credential-free host adapters. No model, publication or arbitrary command execution."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[1]
WEB=ROOT/'template/astro'
OUT=ROOT/'.logs'/'operations'
TASKS={('daily','checks','web-research'),('editorial','review','web-research'),
       ('editorial','review','web-growth'),('editorial','draft','web-writer')}


def execute(request, actor):
    key=(request['workflow'], request['step'], request['agent'])
    if (request['protocol']!=1 or key not in TASKS or actor!=key[2]
            or not re.fullmatch(r'[a-zA-Z0-9_-]{1,128}',request['id'])):
        raise ValueError('Unrecognized local task')
    fields=request['input']
    dest=OUT/request['id']
    dest.mkdir(parents=True,exist_ok=True,mode=0o700)
    report=dest/(actor+'.md')
    def check(*args):
        return subprocess.run(args,cwd=WEB,env={'PATH':os.environ['PATH'],'HOME':str(Path.home())},
                              text=True,capture_output=True,timeout=90,check=True).stdout.strip()
    if not report.exists():
        if actor=='web-research':
            commit=check('git','rev-parse','HEAD')
            logs=[check('node',str(Path('scripts')/file),'--check')
                  for file in ['legacy.mjs','docs.mjs','releases.mjs','eco-sync.mjs']]
            tests=check('node','--test','scripts/test.mjs')
            text=f'# Local release review\n\nWebsite {commit}\n\n'+fields['brief']+'\n\n'+'\n'.join(logs)
            text+='\n\nRelease and catalog drift checks passed.\n\n'+tests
            if request['workflow']=='daily':
                link=json.loads(check('node','scripts/links.mjs'))
                if link['failed']: raise ValueError('Broken links')
                text+='\n\n'+json.dumps(link)
        elif actor=='web-growth':
            text='# 页面抽检 / Page audit\n'
            for label in ['pages','seo']:
                result=fields[label]
                text+=f"\n{label}: sampled={result['sampled']}, findings={len(result['findings'])}\n"
                text+=json.dumps(result['findings'],ensure_ascii=False,indent=2)+'\n'
            text+='\n仅覆盖授权页面样本。未接入访问与搜索数据，不能推断流量变化。\n'
        else:
            notes=[]
            for field,role in [('evidence','web-research'),('findings','web-growth')]:
                src=dest/(role+'.md')
                if fields[field]!=reference(src): raise ValueError('Evidence changed')
                notes.append(src.read_text())
            result=check('node','scripts/editorial.mjs')
            draft=re.fullmatch('Private editorial review ([0-9a-f]{16})',result)
            if not draft: raise ValueError('Unrecognized draft')
            text=(ROOT/'.logs/editorial'/(draft[1]+'.md')).read_text()
            text+='\n\n## 本次验收依据 / Run evidence\n\n'+'\n\n'.join(notes)
        with tempfile.NamedTemporaryFile(mode='w',dir=dest,delete=False) as f:
            f.write(text+'\n')
        os.replace(f.name,report)
    return reference(report)


def reference(file):
    return str(file.relative_to(ROOT))+' sha256='+hashlib.sha256(file.read_bytes()).hexdigest()


if __name__=='__main__':
    os.umask(0o077)
    try:
        print(json.dumps(execute(json.load(sys.stdin),sys.argv[1])))
    except Exception as exc:
        OUT.mkdir(parents=True,exist_ok=True,mode=0o700)
        with (OUT/'adapter-errors.log').open('a') as log:
            print(sys.argv[1],type(exc).__name__,getattr(exc,'cmd',''),file=log)
        sys.exit(10)
