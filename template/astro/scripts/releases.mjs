import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { cli } from './versions.mjs';

const {ok,data:{version,commit,operationContract}} = JSON.parse(
  execFileSync(process.env.KLZ_BIN || 'klz', ['version', '--format', 'json'])
);
const source = resolve(process.env.KLOZON_REPOS || '../../..', 'klozon');
const git = (...args) => execFileSync('git', ['-C', source, ...args], {encoding:'utf8'}).trim();
const revision = git('rev-parse', '--verify', cli+'^{commit}');
if (!ok || version !== cli || operationContract !== 3 || !revision.startsWith(commit) ||
    git('rev-parse','HEAD') !== revision) throw Error('Release tag, checkout and CLI must match');
// The source CHANGELOG stops at v1.0.0. Pin the annotated release and the
// reviewed bilingual page, so changing either requires a fresh snapshot.
const file = 'src/lib/release.json';
const notes = readFileSync('src/pages/[...lang]/changelog.astro');
const changelog = createHash('sha256').update(git('cat-file','tag',cli)).update(notes).digest('hex');
const release = JSON.stringify({version,commit,operationContract,revision,changelog},null,2)+'\n';
if (process.argv.includes('--check')) {
  if (readFileSync(file,'utf8') !== release) throw Error('Review release and translations for '+version);
} else writeFileSync(file,release);
