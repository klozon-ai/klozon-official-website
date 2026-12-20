import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const {
  data: { version, commit, operationContract },
} = JSON.parse(execFileSync('klz', ['version', '--format', 'json']));
const file = 'src/lib/release.json';
const source = readFileSync(process.env.KLZ_CHANGELOG || '../../../klozon/CHANGELOG.md', 'utf8');
if (!source.includes('## ' + version + '\n')) throw Error('Missing changelog section for ' + version);
const release =
  JSON.stringify(
    { version, commit, operationContract, changelog: createHash('sha256').update(source).digest('hex') },
    null,
    2,
  ) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== release)
    throw Error('Review changelog and translations for ' + version);
} else writeFileSync(file, release);
