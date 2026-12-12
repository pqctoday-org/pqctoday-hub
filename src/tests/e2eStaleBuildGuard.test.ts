// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-non-literal-fs-filename */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { findStaleBuildReason } from '../../scripts/ci/stale-dist-guard'

describe('e2e stale dist/ build guard', () => {
  const tempDirs: string[] = []

  const makeTempRepo = () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stale-dist-guard-'))
    tempDirs.push(dir)
    fs.mkdirSync(path.join(dir, 'dist'), { recursive: true })
    fs.mkdirSync(path.join(dir, 'public', 'data'), { recursive: true })
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true })
    return dir
  }

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()!
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  it('passes when dist/index.html is newer than public/data and src/', () => {
    const repo = makeTempRepo()
    const past = new Date(Date.now() - 60_000)
    const now = new Date()

    const ragFile = path.join(repo, 'public', 'data', 'rag-corpus.json')
    const srcFile = path.join(repo, 'src', 'App.tsx')
    const distFile = path.join(repo, 'dist', 'index.html')

    fs.writeFileSync(ragFile, '{}')
    fs.writeFileSync(srcFile, 'export {}')
    fs.writeFileSync(distFile, '<!doctype html>')
    fs.utimesSync(ragFile, past, past)
    fs.utimesSync(srcFile, past, past)
    fs.utimesSync(distFile, now, now)

    expect(findStaleBuildReason(repo)).toBeNull()
  })

  it('fails fast when public/data/rag-corpus.json is newer than dist/', () => {
    const repo = makeTempRepo()
    const past = new Date(Date.now() - 60_000)
    const future = new Date(Date.now() + 5_000)

    const ragFile = path.join(repo, 'public', 'data', 'rag-corpus.json')
    const distFile = path.join(repo, 'dist', 'index.html')

    fs.writeFileSync(distFile, '<!doctype html>')
    fs.writeFileSync(ragFile, '{}')
    fs.utimesSync(distFile, past, past)
    fs.utimesSync(ragFile, future, future)

    const reason = findStaleBuildReason(repo)
    expect(reason).toContain('public/data/rag-corpus.json')
    expect(reason).toContain('rebuild or set E2E_SERVER=dev')
  })

  it('fails fast when dist/index.html is missing', () => {
    const repo = makeTempRepo()
    fs.rmSync(path.join(repo, 'dist'), { recursive: true, force: true })
    expect(findStaleBuildReason(repo)).toContain('rebuild or set E2E_SERVER=dev')
  })
})
