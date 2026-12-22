// Inspect the pinned archives through klz. Never read credentials or data from the portal.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

export function withLab(fn) {
  const root = resolve(process.env.KLOZON_REPOS || '../../..')
  const modules = join(root, 'klozon-modules')
  const tmp = mkdtempSync(join(tmpdir(), 'klz-examples-'))
  const env = { PATH: process.env.PATH, HOME: tmp, KLZ_MODULE_REGISTRY: join(modules, 'dist') }
  let cwd = tmp
  function run(...args) {
    const res = JSON.parse(execFileSync(process.env.KLZ_BIN || 'klz', [...args, '--format', 'json'], {cwd, env, encoding:'utf8'}))
    if (!res.ok) throw Error(res.error.code)
    return res.data
  }
  try {
    run('new','demo','--headless','--git=false')
    cwd = join(tmp,'demo')
    copyFileSync(join(modules,'commerce/schemas/product.yaml'),join(cwd,'schemas/product.yaml'))
    return fn(run,cwd)
  } finally {
    rmSync(tmp,{recursive:true,force:true})
  }
}
