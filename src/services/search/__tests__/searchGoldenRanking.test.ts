// SPDX-License-Identifier: AGPL-3.0-only
/**
 * CI Golden Search Test (v4.245.0 / FM-2):
 * - Asserts top-3 results on the real published corpus (public/data/rag-corpus.json)
 *   for >= 15 golden queries.
 * - Asserts 0 fixture / test / React component identifier leaks.
 * - Asserts duplicate titles in Authoritative-only mode are disambiguated
 *   without dropping distinct records.
 */
import fs from 'node:fs'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { RAGChunk } from '@/types/ChatTypes'
import { UnifiedSearchService } from '../UnifiedSearchService'
import { pageSearchEntries } from '../pageSearchEntries'
import { toolSearchEntries } from '../toolSearchEntries'

interface GoldenTop3 {
  query: string
  /** Matches if any top-3 result satisfies this predicate. */
  match: (r: {
    id: string
    source: string
    title: string
    metadata?: Record<string, unknown>
  }) => boolean
  description: string
}

const GOLDEN_TOP3: GoldenTop3[] = [
  {
    query: 'KAT',
    description: 'Known-Answer Test / KAT validation',
    match: (r) => /known-answer test|\bkat\b/i.test(r.title) || r.metadata?.acronym === 'KAT',
  },
  {
    query: 'ACVP',
    description: 'ACVP glossary/standard/tool',
    match: (r) => /\bacvp\b/i.test(r.title) || r.metadata?.acronym === 'ACVP',
  },
  {
    query: 'CMVP',
    description: 'CMVP glossary/program',
    match: (r) => /\bcmvp\b/i.test(r.title) || r.metadata?.acronym === 'CMVP',
  },
  {
    query: 'CSWP.39',
    description: 'NIST CSWP 39 (Crypto Agility)',
    match: (r) =>
      /cswp[\s.-]*39/i.test(r.title) ||
      /cswp[\s.-]*39/i.test(String(r.metadata?.referenceId ?? '')),
  },
  {
    query: 'ML-KEM',
    description: 'ML-KEM algorithm / FIPS 203',
    match: (r) => /ml-kem/i.test(r.title),
  },
  {
    query: 'FIPS 140-3',
    description: 'FIPS 140-3 standard / module validation',
    match: (r) => /fips 140-3/i.test(r.title),
  },
  {
    query: 'HNDL',
    description: 'Harvest Now, Decrypt Later',
    match: (r) => /harvest now|hndl/i.test(r.title) || r.metadata?.acronym === 'HNDL',
  },
  {
    query: 'TLS 1.3',
    description: 'TLS 1.3 protocol',
    match: (r) => /tls 1\.3/i.test(r.title),
  },
  {
    query: 'OpenSSL',
    description: 'OpenSSL library / studio',
    match: (r) => /openssl/i.test(r.title),
  },
  {
    query: 'CBOM',
    description: 'CBOM (Cryptography Bill of Materials)',
    match: (r) => /\bcbom\b/i.test(r.title) || r.metadata?.acronym === 'CBOM',
  },
  {
    query: 'X25519MLKEM768',
    description: 'X25519MLKEM768 hybrid KEM',
    match: (r) => /x25519mlkem768/i.test(r.title),
  },
  {
    query: 'ML-DSA',
    description: 'ML-DSA signature algorithm',
    match: (r) => /ml-dsa/i.test(r.title),
  },
  {
    query: 'SLH-DSA',
    description: 'SLH-DSA stateless hash-based signature',
    match: (r) => /slh-dsa/i.test(r.title),
  },
  {
    query: 'CNSA 2.0',
    description: 'NSA CNSA 2.0 suite',
    match: (r) => /cnsa 2\.0/i.test(r.title),
  },
  {
    query: 'FIPS 203',
    description: 'FIPS 203 (ML-KEM standard)',
    match: (r) =>
      /fips 203/i.test(r.title) || /fips 203/i.test(String(r.metadata?.referenceId ?? '')),
  },
  {
    query: 'FIPS 204',
    description: 'FIPS 204 (ML-DSA standard)',
    match: (r) =>
      /fips 204/i.test(r.title) || /fips 204/i.test(String(r.metadata?.referenceId ?? '')),
  },
  {
    query: 'ANSSI',
    description: 'ANSSI agency / guidance',
    match: (r) => /\banssi\b/i.test(r.title) || r.metadata?.acronym === 'ANSSI',
  },
]

let unified: UnifiedSearchService

beforeAll(async () => {
  const corpusPath = process.env.RAG_CORPUS_TEST_PATH || path.resolve('public/data/rag-corpus.json')
  const raw = JSON.parse(fs.readFileSync(corpusPath, 'utf8')) as { chunks: RAGChunk[] }
  const extraPages = await pageSearchEntries()
  const extraTools = toolSearchEntries()
  UnifiedSearchService.resetInstance()
  unified = UnifiedSearchService.getInstance()
  unified.initializeWithCorpus([...raw.chunks, ...extraTools, ...extraPages])
}, 60_000)

afterAll(() => UnifiedSearchService.resetInstance())

describe('CI Golden Search Ranking (top-3)', () => {
  it.each(GOLDEN_TOP3)('"$query" ranks $description in top 3', ({ query, match }) => {
    const top3 = unified.searchPalette(query, { limit: 3 })
    expect(top3.length).toBeGreaterThan(0)
    expect(
      top3.some(match),
      `top 3 for "${query}": ${top3.map((r) => `${r.id} (${r.title})`).join(' | ')}`
    ).toBe(true)
  })

  it('"KAT" ranks Known-Answer Test above people named Kat/Nat', () => {
    const top10 = unified.searchPalette('KAT', { limit: 10 })
    const katIdx = top10.findIndex(
      (r) => /known-answer test/i.test(r.title) || r.metadata?.acronym === 'KAT'
    )
    const personIdx = top10.findIndex((r) => /nat sakimura|katie arrington/i.test(r.title))
    expect(katIdx).toBeGreaterThanOrEqual(0)
    expect(katIdx).toBeLessThan(3)
    if (personIdx !== -1) {
      expect(katIdx).toBeLessThan(personIdx)
    }
  })
})

describe('CI Golden Search Provenance (0 fixture/component leaks)', () => {
  it('excludes pciListingFixture and HsmPqcIntroduction from search results', () => {
    expect(unified.searchPalette('pciListingFixture', { limit: 10 })).toHaveLength(0)
    expect(unified.searchPalette('HsmPqcIntroduction', { limit: 10 })).toHaveLength(0)
  })

  it('indexes zero test/fixture provenance files and zero leaked module-content component titles', () => {
    const leakedFixtures = unified.corpus.filter((c) => {
      const fp = typeof c.metadata?.filePath === 'string' ? c.metadata.filePath : ''
      return (
        /(?:fixture|mock|stub)s?\.[cm]?[jt]sx?$/i.test(fp) ||
        /(?:\.test|\.spec)\.[cm]?[jt]sx?$/i.test(fp)
      )
    })
    expect(leakedFixtures).toEqual([])

    const genericSections = new Set(['Introduction', 'Exercises', 'Workshop', 'Reference'])
    const leakedComponentTitles = unified.corpus.filter((c) => {
      if (c.source !== 'module-content') return false
      const comp = typeof c.metadata?.component === 'string' ? c.metadata.component.trim() : ''
      if (!comp || genericSections.has(comp)) return false
      return c.title.includes(comp)
    })
    expect(leakedComponentTitles).toEqual([])
  })
})

describe('CI Golden Search — Authoritative-only duplicate title disambiguation', () => {
  it('disambiguates identical titles in Authoritative-only mode without dropping distinct records', () => {
    const hits = unified.searchPalette('FIPS 140-3 Tier 3 assurance requirement', {
      limit: 20,
      authoritativeOnly: true,
    })
    expect(hits.length).toBeGreaterThan(1)
    const uniqueTitles = new Set(hits.map((h) => h.title))
    expect(uniqueTitles.size).toBe(hits.length)
  })
})
