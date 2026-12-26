// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pictures-only re-gate: when a new head differs from a head that passed the full `gate:release`
 * only in City pictures and the lines that name them (see pictures-regate-delta.ts), run the checks
 * that read pictures or the built site instead of the whole gate.
 *
 * Usage, from a Hub checkout at the new head:  npm run gate:pictures-regate -- <gated-sha> [port]
 * Exit 0 = pictures-only and every check passed; 3 or 4 = not pictures-only or a bad picture (run the
 * full gate); 2 = tree not clean; 5 = port taken; 6 = a check failed. DRYRUN=1 stops after the delta.
 * The release's remaining checks on the new head still follow.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { DeltaVerdict, checkPicturesOnly } from './pictures-regate-delta'

const [gated, port = '4417'] = process.argv.slice(2)
if (!gated) {
  console.error('usage: npm run gate:pictures-regate -- <gated-sha> [port]')
  process.exit(2)
}
const sh = (cmd: string, args: string[]) =>
  spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 })
const next = sh('git', ['rev-parse', 'HEAD']).stdout.trim()
console.warn(`pictures-only re-gate: gated ${gated} -> new ${next}`)

if (sh('git', ['status', '--porcelain']).stdout.trim()) {
  console.error('tree not clean')
  process.exit(2)
}
try {
  console.warn(`  ${checkPicturesOnly(process.cwd(), gated, next)}`)
} catch (e) {
  if (e instanceof DeltaVerdict) {
    console.error(e.message)
    process.exit(e.code)
  }
  throw e
}
if (process.env.DRYRUN) {
  console.warn('DRYRUN: stop before the checks')
  process.exit(0)
}
if (sh('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN']).stdout.trim()) {
  console.error(`port ${port} is taken: pick another`)
  process.exit(5)
}

const logs = mkdtempSync(path.join(tmpdir(), 'pictures-regate-'))
const env = { ...process.env, PLAYWRIGHT_DEV_PORT: port }
const steps: [string, string[]][] = [
  ['npx', ['vitest', 'run', 'src/components/World']], // every named picture exists
  ['npm', ['run', 'gate:leak']],
  ['npm', ['run', 'build']], // includes the precache check (pictures stay out of the precache)
  ['npm', ['run', 'check:sbom-bundle']],
  ['npm', ['run', 'gate:leak:dist']],
  ['npx', ['playwright', 'test', '--project=local-sw', 'e2e/world-views.local.spec.ts']],
]
let failed = false
for (const [cmd, args] of steps) {
  const t0 = Date.now()
  const r = spawnSync(cmd, args, { env, encoding: 'utf8', maxBuffer: 1 << 28 })
  const name = [cmd, ...args].join(' ')
  writeFileSync(
    path.join(logs, `${name.replace(/[^A-Za-z0-9:.-]+/g, '_')}.log`),
    `${r.stdout}${r.stderr}`
  )
  console.warn(`  ${name} exit=${r.status} ${Math.round((Date.now() - t0) / 1000)}s`)
  if (r.status !== 0) {
    failed = true
    break
  }
}
sh('git', ['restore', 'public/sitemap.xml']) // the build's lastmod drift only
console.warn(`  logs: ${logs}`)
if (failed) process.exit(6)
console.warn(
  `pictures-only re-gate PASS ${next} (the release's remaining checks on this head still follow)`
)
