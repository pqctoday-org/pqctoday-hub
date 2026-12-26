// SPDX-License-Identifier: AGPL-3.0-only
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { FAIL_MB, judge, measure, WARN_MB } from './site-size'

describe('site size', () => {
  let dir: string
  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'site-size-'))
  })
  afterEach(() => rmSync(dir, { recursive: true }))

  it('adds up nested files, largest entry first, without following links', () => {
    mkdirSync(path.join(dir, 'images/deep'), { recursive: true })
    writeFileSync(path.join(dir, 'images/deep/a.png'), Buffer.alloc(300))
    writeFileSync(path.join(dir, 'images/b.png'), Buffer.alloc(200))
    writeFileSync(path.join(dir, 'index.html'), Buffer.alloc(50))
    symlinkSync(path.join(dir, 'images'), path.join(dir, 'link'))
    expect(measure(dir)).toEqual({
      total: 550,
      parts: [
        { name: 'images', bytes: 500 },
        { name: 'index.html', bytes: 50 },
      ],
    })
  })

  it('warns, then stops, below the 1 GB publishing limit', () => {
    expect(judge(WARN_MB * 1e6)).toBe('ok')
    expect(judge(WARN_MB * 1e6 + 1)).toBe('warn')
    expect(judge(FAIL_MB * 1e6)).toBe('warn')
    expect(judge(FAIL_MB * 1e6 + 1)).toBe('fail')
    expect(FAIL_MB).toBeLessThan(1000)
  })
})
