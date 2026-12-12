// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Release rehearsal: the steps of `gate:release`, one by one, continuing past failures, each timed.
 * `gate:release` stops at the first failure; a rehearsal shows every failure in one run.
 *
 * Usage, from a Hub checkout:  npm run gate:release-rehearsal -- <port> [log-dir]
 * Set the PKCS11_EXAMPLE_* variables that `test:local` needs before running. Writes no receipt:
 * a passing rehearsal is not a gate run. Exit 0 only when every step passed.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const [port, dir] = process.argv.slice(2)
if (!port) {
  console.error('usage: npm run gate:release-rehearsal -- <port> [log-dir]')
  process.exit(2)
}
const sh = (cmd: string, args: string[]) =>
  spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 })
if (sh('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN']).stdout.trim()) {
  console.error(`port ${port} is taken`)
  process.exit(5)
}
if (sh('git', ['status', '--porcelain']).stdout.trim()) {
  console.error('tree not clean')
  process.exit(2)
}
const logs = dir ?? mkdtempSync(path.join(tmpdir(), 'release-rehearsal-'))
mkdirSync(logs, { recursive: true })
const head = sh('git', ['rev-parse', 'HEAD']).stdout.trim()

/** gate:release's own steps, with gate:local and gate:e2e opened up so each part is timed. */
const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts as Record<string, string>
const expand = (name: string) =>
  scripts[name].split(' && ').map((s) => s.trim().replace(/^npm run /, ''))
const steps = expand('gate:release')
  .filter((s) => s !== 'gate:receipt')
  .flatMap((s) => (s === 'gate:local' || s === 'gate:e2e' ? expand(s) : [s]))

console.warn(`rehearsal on ${head} port ${port}, ${steps.length} steps, logs ${logs}`)
const env = {
  ...process.env,
  PLAYWRIGHT_DEV_PORT: port,
  NODE_OPTIONS: process.env.NODE_OPTIONS ?? '--max-old-space-size=8192',
}
const t0 = Date.now()
const failed: string[] = []
for (const step of steps) {
  const s = Date.now()
  const r = spawnSync('npm', ['run', step], { env, encoding: 'utf8', maxBuffer: 1 << 30 })
  writeFileSync(
    path.join(logs, `${step.replace(/[^A-Za-z0-9:.-]+/g, '_')}.log`),
    `${r.stdout}${r.stderr}`
  )
  console.warn(
    `${step.padEnd(40)} exit=${r.status} ${String(Math.round((Date.now() - s) / 1000)).padStart(5)}s`
  )
  if (r.status !== 0) failed.push(step)
  if (step === 'build') sh('git', ['restore', 'public/sitemap.xml'])
}
sh('git', ['restore', 'public/sitemap.xml'])
console.warn(
  `done, ${Math.round((Date.now() - t0) / 60000)} min; failed steps: ${failed.join(', ') || 'none'}`
)
if (sh('git', ['rev-parse', 'HEAD']).stdout.trim() !== head)
  console.error('HEAD MOVED during the rehearsal')
const dirty = sh('git', ['status', '--porcelain']).stdout.trim()
if (dirty) console.error(`tree changed:\n${dirty}`)
process.exit(failed.length ? 1 : 0)
