// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { isStandaloneDoc } from './standaloneDocs'

describe('isStandaloneDoc: real pages the service worker must not answer with the app', () => {
  it('the World Globe and any other World page shown in a frame', () => {
    expect(isStandaloneDoc('/world/globe.html')).toBe(true)
    expect(isStandaloneDoc('/world/city/other.html')).toBe(true)
  })

  it('archived proofs and the licence notices', () => {
    expect(isStandaloneDoc('/migrate-proofs/vendor-x.html')).toBe(true)
    expect(isStandaloneDoc('/licenses')).toBe(true)
    expect(isStandaloneDoc('/licenses/index.html')).toBe(true)
  })

  it('app routes still get the app, including the World page itself', () => {
    for (const p of [
      '/',
      '/world',
      '/world/',
      '/library',
      '/learn/tls-basics',
      '/worldwide',
      '/migrate-proofs',
    ]) {
      expect(isStandaloneDoc(p), p).toBe(false)
    }
  })

  it('the service worker uses this predicate for its navigation fallback', () => {
    const sw = readFileSync(path.resolve(__dirname, '../sw.ts'), 'utf8')
    expect(sw).toContain("from './utils/standaloneDocs'")
    expect(sw).toContain('const isStandaloneDoc = isStandaloneDocPath(url.pathname)')
  })
})
