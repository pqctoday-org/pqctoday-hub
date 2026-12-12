// SPDX-License-Identifier: AGPL-3.0-only
import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { type Proc, ancestors, assess, parseCpuTime, parsePs, redact } from './gate-load'

const p = (pid: number, cpu: number, extra: Partial<Proc> = {}): Proc => ({
  pid,
  ppid: 1,
  pgid: pid,
  nice: 0,
  pcpu: 0,
  cpu,
  args: `node job-${pid}`,
  ...extra,
})

describe('gate-load', () => {
  it('parses macOS and Linux ps cpu times', () => {
    expect(parseCpuTime('0:04.66')).toBeCloseTo(4.66)
    expect(parseCpuTime('3216:44.62')).toBeCloseTo(3216 * 60 + 44.62)
    expect(parseCpuTime('01:02:03')).toBe(3723)
    expect(parseCpuTime('1-02:03:04')).toBe(86400 + 7384)
  })

  it('keeps paths with spaces in the args column', () => {
    const [x] = parsePs(
      ' 1129     1  1128  0   0.0   0:04.66 /Applications/Some App.app/Contents/Helpers/chrome_helper --type=gpu\n'
    )
    expect(x).toMatchObject({ pid: 1129, pgid: 1128, cpu: 4.66 })
    expect(x.args).toBe('/Applications/Some App.app/Contents/Helpers/chrome_helper --type=gpu')
  })

  it('flags a process above half a core for the whole window, not one below it or owned', () => {
    const s0 = [p(10, 100), p(11, 100), p(12, 100)]
    const s1 = [p(10, 131), p(11, 110), p(12, 160)]
    const heavy = assess([s0, s1], 60, new Set([12]))
    expect(heavy.map((h) => [h.kind, h.pid])).toEqual([['process', 10]])
    expect(heavy[0].share).toBeCloseTo(31 / 60)
  })

  it('sums intervals and ignores a process that started or exited inside the window', () => {
    const s = [[p(10, 0)], [p(10, 20), p(20, 50, { pgid: 99 })], [p(10, 40)], [p(10, 61)]]
    const heavy = assess(s, 60, new Set())
    expect(heavy.map((h) => h.pid)).toEqual([10])
    expect(heavy[0].share).toBeCloseTo(61 / 60)
  })

  it('flags a churning worker pool by process group', () => {
    const w = (pid: number, cpu: number) => p(pid, cpu, { pgid: 500 })
    const s = [
      [p(500, 0)],
      [p(500, 1), w(501, 14)],
      [p(500, 2), w(502, 14)],
      [p(500, 3), w(503, 14)],
    ]
    const heavy = assess(s, 60, new Set())
    expect(heavy).toHaveLength(1)
    expect(heavy[0]).toMatchObject({ kind: 'group', pid: 500 })
    expect(heavy[0].share).toBeCloseTo(45 / 60)
  })

  it('treats a reused pid with a new command as a new process', () => {
    const s = [[p(10, 500)], [p(10, 5, { args: 'python other' })]]
    expect(assess(s, 60, new Set())).toEqual([])
  })

  it('walks ancestors only', () => {
    const procs = [
      p(1, 0),
      p(5, 0, { ppid: 1 }),
      p(6, 0, { ppid: 5 }),
      p(7, 0, { ppid: 6 }),
      p(8, 0, { ppid: 5 }),
    ]
    expect([...ancestors(procs, 7)].sort()).toEqual([5, 6, 7])
  })

  it('redacts before shortening', () => {
    const r = (s: string) => redact(s, 500)
    expect(r('curl -H Authorization: Bearer abc.def https://u:pw@host/x')).toBe(
      'curl -H Authorization: Bearer *** https://***:***@host/x'
    )
    expect(r('tool --api-key=sk-123 --token abc -p hunter2 MY_TOKEN=xyz')).toBe(
      'tool --api-key=*** --token *** -p *** MY_TOKEN=***'
    )
    expect(r('run ghp_abcdef AKIAXYZ eyJhbGciOi.payload')).toBe('run ghp_*** AKIA*** eyJ***')
    expect(redact(`node ${'x'.repeat(100)} --secret=abc`, 60)).toHaveLength(60)
  })

  it('warns and, in strict mode, refuses to start under a busy loop outside the gate', async () => {
    const busy = spawn(process.execPath, ['-e', 'console.log("go");for(;;){}'], {
      detached: true,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    try {
      await new Promise<void>((r) => busy.stdout!.once('data', () => r()))
      const r = spawnSync('npx', ['tsx', path.join(import.meta.dirname, 'gate-load.ts')], {
        env: { ...process.env, GATE_LOAD_WINDOW: '3', GATE_LOAD_STRICT: '1' },
        encoding: 'utf8',
      })
      expect(r.status).toBe(1)
      expect(r.stderr).toMatch(new RegExp(`pid\\s+${busy.pid} `))
      expect(r.stderr).toContain('refusing to start')
    } finally {
      process.kill(-busy.pid!, 'SIGKILL')
    }
  }, 30_000)
})
