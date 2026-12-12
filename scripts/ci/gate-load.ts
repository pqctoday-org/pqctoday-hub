// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Machine-load check at the start of a release gate. A gate that shares the machine with other heavy
 * jobs stalls and times out, so before the gate starts this records what else is running and warns
 * when another process (or one process group's worker pool) has used more than half a CPU core for
 * the whole window.
 *
 * Usage:  npm run gate:load            (first step of gate:release)
 * Env:    GATE_LOAD_WINDOW   seconds to sample (default 60)
 *         GATE_LOAD_STRICT=1 refuse to start (exit 1) when a warning fires; default warns and exits 0
 *         GATE_LOCK_FILE     a lock file to report (holder, task, ETA), if the machine uses one
 *
 * It never kills or renices anything. The renice line it prints is for a human to run on exact PIDs.
 * The gate's own processes are this checker's ancestors: it runs first, before any gate worker exists.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

export const THRESHOLD = 0.5
const STEP_SECONDS = 15
const WATCHED =
  /\b(node|npm|npx|tsx|vite|vitest|esbuild|playwright|chrom\w*|python\d?(\.\d+)?|grep|ugrep)\b/i

export interface Proc {
  pid: number
  ppid: number
  pgid: number
  nice: number
  pcpu: number
  cpu: number // cumulative CPU seconds
  args: string
}

/** macOS `ps -o time`: M:SS.cc (minutes unbounded); Linux: [D-]HH:MM:SS. */
export function parseCpuTime(s: string): number {
  const [d, rest] = s.includes('-') ? s.split('-') : ['0', s]
  const parts = rest.split(':').map(Number)
  const secs = parts.reduce((acc, p) => acc * 60 + p, 0)
  return Number(d) * 86400 + secs
}

export function parsePs(out: string): Proc[] {
  const procs: Proc[] = []
  for (const line of out.split('\n')) {
    const m = line.match(/^\s*(\d+)\s+(\d+)\s+(\d+)\s+(-?\d+)\s+([\d.]+)\s+(\S+)\s?(.*)$/)
    if (!m) continue
    procs.push({
      pid: Number(m[1]),
      ppid: Number(m[2]),
      pgid: Number(m[3]),
      nice: Number(m[4]),
      pcpu: Number(m[5]),
      cpu: parseCpuTime(m[6]),
      args: m[7].trim(),
    })
  }
  return procs
}

const SECRET_FLAG =
  /((?:--?[\w-]*(?:key|token|secret|passw(?:or)?d|auth|credential|cookie)[\w-]*|-[up])(?:[=\s]+))("[^"]*"|'[^']*'|\S+)/gi

/** Process listings can carry secrets in their arguments: redact the whole line, then shorten it. */
export function redact(args: string, max = 60): string {
  const out = args
    .replace(/(:\/\/)[^/\s:@]+:[^/\s@]+@/g, '$1***:***@')
    .replace(/\b(authorization:?\s+(?:(?:bearer|basic)\s+)?|bearer\s+|basic\s+)\S+/gi, '$1***')
    .replace(SECRET_FLAG, '$1***')
    .replace(/\b[\w-]*(?:KEY|TOKEN|SECRET|PASSWORD)[\w-]*=\S+/g, (m) => `${m.split('=')[0]}=***`)
    .replace(/\b(ghp_|gho_|github_pat_|sk-|AKIA|AIza|xox[abpr]-|eyJ)[\w.-]+/g, '$1***')
  return out.length > max ? `${out.slice(0, max - 1)}…` : out
}

export interface Heavy {
  kind: 'process' | 'group'
  pid: number // the process, or the group leader id
  nice: number
  share: number // CPU cores used on average over the window
  args: string
}

/**
 * CPU share over the window, summed interval by interval so a pool of short-lived workers in one
 * process group still counts. A pid whose command changed between samples is treated as a new
 * process (pid reuse). Processes in `own` are skipped.
 */
export function assess(samples: Proc[][], windowSec: number, own: Set<number>): Heavy[] {
  const perPid = new Map<number, { cpu: number; first: number; last: number; p: Proc }>()
  const perGroup = new Map<number, { cpu: number; nice: number; args: string; pids: Set<number> }>()
  for (let i = 1; i < samples.length; i++) {
    const before = new Map(samples[i - 1].map((p) => [p.pid, p]))
    for (const p of samples[i]) {
      if (own.has(p.pid)) continue
      const b = before.get(p.pid)
      const fresh = !b || b.args !== p.args
      const delta = Math.max(0, p.cpu - (fresh ? 0 : b.cpu))
      // A process started inside this interval: all its CPU time is new. One that already existed
      // under another command (pid reuse) restarts its own record.
      const rec = perPid.get(p.pid)
      if (!rec || fresh) perPid.set(p.pid, { cpu: delta, first: fresh ? i : i - 1, last: i, p })
      else Object.assign(rec, { cpu: rec.cpu + delta, last: i, p })
      const g = perGroup.get(p.pgid) ?? { cpu: 0, nice: p.nice, args: p.args, pids: new Set() }
      g.cpu += delta
      g.pids.add(p.pid)
      if (p.pid === p.pgid) Object.assign(g, { nice: p.nice, args: p.args })
      perGroup.set(p.pgid, g)
    }
  }
  const heavy: Heavy[] = []
  const whole = samples.length - 1
  for (const [pid, r] of perPid) {
    if (r.first === 0 && r.last === whole && r.cpu / windowSec > THRESHOLD)
      heavy.push({ kind: 'process', pid, nice: r.p.nice, share: r.cpu / windowSec, args: r.p.args })
  }
  const flagged = new Set(heavy.map((h) => h.pid))
  for (const [pgid, g] of perGroup) {
    // Only groups whose load is not already one flagged process: a churning worker pool.
    const ownLoad = [...g.pids].filter((p) => flagged.has(p)).length
    if (g.pids.size > 1 && ownLoad === 0 && g.cpu / windowSec > THRESHOLD)
      heavy.push({ kind: 'group', pid: pgid, nice: g.nice, share: g.cpu / windowSec, args: g.args })
  }
  return heavy.sort((a, b) => b.share - a.share)
}

export function ancestors(procs: Proc[], pid: number): Set<number> {
  const byPid = new Map(procs.map((p) => [p.pid, p]))
  const own = new Set<number>()
  for (let cur = byPid.get(pid); cur && !own.has(cur.pid) && cur.pid > 1; cur = byPid.get(cur.ppid))
    own.add(cur.pid)
  return own
}

const ps = () =>
  parsePs(
    execFileSync('ps', ['-axo', 'pid=,ppid=,pgid=,nice=,%cpu=,time=,args='], {
      encoding: 'utf8',
      maxBuffer: 1 << 26,
    })
  )

async function main() {
  const windowSec = Number(process.env.GATE_LOAD_WINDOW ?? 60)
  const strict = process.env.GATE_LOAD_STRICT === '1'
  const lock = process.env.GATE_LOCK_FILE
  const first = ps()
  const own = ancestors(first, process.pid)
  console.log(
    `gate-load: ${new Date().toISOString()} window ${windowSec}s${strict ? ' strict' : ''}`
  )
  if (lock)
    console.log(
      `gate-load: lock ${lock}: ${existsSync(lock) ? readFileSync(lock, 'utf8').trim() || '(empty)' : 'not held'}`
    )
  const competing = first.filter(
    (p) => !own.has(p.pid) && p.args && (WATCHED.test(p.args) || p.pcpu > THRESHOLD * 100)
  )
  console.log(`gate-load: ${competing.length} competing process(es) at start`)
  console.log('    pid  nice   %cpu  command')
  for (const p of competing.sort((a, b) => b.pcpu - a.pcpu))
    console.log(
      `${String(p.pid).padStart(7)} ${String(p.nice).padStart(5)} ${p.pcpu.toFixed(1).padStart(6)}  ${redact(p.args)}`
    )

  const samples = [first]
  const t0 = Date.now()
  while ((Date.now() - t0) / 1000 < windowSec) {
    const left = windowSec * 1000 - (Date.now() - t0)
    await new Promise((r) => setTimeout(r, Math.min(STEP_SECONDS * 1000, left)))
    samples.push(ps())
  }
  const elapsed = (Date.now() - t0) / 1000
  const heavy = assess(samples, elapsed, own)
  if (!heavy.length) {
    console.log(`gate-load: no other process above ${THRESHOLD} core for ${Math.round(elapsed)}s`)
    return
  }
  const bar = '!'.repeat(78)
  console.warn(
    `\n${bar}\nWARNING: ${heavy.length} job(s) outside this gate used more than ${THRESHOLD} core`
  )
  console.warn(`for the whole ${Math.round(elapsed)}s window. The gate may stall or time out.`)
  for (const h of heavy)
    console.warn(
      `  ${h.kind === 'group' ? 'group' : 'pid  '} ${h.pid} nice ${h.nice} ${h.share.toFixed(2)} cores  ${redact(h.args)}`
    )
  console.warn('Nothing was changed. A human may lower an exact pid (macOS -n is an increment):')
  console.warn(`  renice -n 10 -p ${heavy.find((h) => h.kind === 'process')?.pid ?? '<pid>'}`)
  console.warn(bar)
  if (strict) {
    console.error('gate-load: GATE_LOAD_STRICT=1, refusing to start the gate')
    process.exit(1)
  }
}

if (process.argv[1]?.endsWith('gate-load.ts')) await main()
