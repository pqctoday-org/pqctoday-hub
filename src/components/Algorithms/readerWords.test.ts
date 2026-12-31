// SPDX-License-Identifier: AGPL-3.0-only
/** Real data: no key, file name or "matrix id" of the site's own data reaches a reader. */
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { CRYPTO_CONSTRUCTIONS } from '@/data/cryptoConstructions'
import {
  commonCriteriaWords,
  constructionWord,
  fipsWords,
  mechanismWord,
  noProtocolWords,
} from './readerWords'

const { useCases } = loadIndustryLandscape()

describe('reader words', () => {
  it('no reason for a missing protocol names the site’s own files or ids', () => {
    const reasons = useCases.map((u) => u.noProtocolReason).filter(Boolean)
    expect(reasons.length).toBeGreaterThan(0)
    for (const r of reasons)
      expect(noProtocolWords(r)).not.toMatch(/\bmatrix\b|\.ts\b|\bids?\b|ieee-802/)
  })

  it('keeps a reason that has nothing internal in it as it is, apart from its first letter', () => {
    expect(noProtocolWords('No standard protocol exists.')).toBe('No standard protocol exists.')
  })

  it('every family split by use and every construction id with a hyphen has words of its own', () => {
    const families = new Set(
      useCases.flatMap((u) => [...u.classicalMechanisms, ...u.pqcMechanisms])
    )
    for (const f of families) expect(mechanismWord(f)).not.toMatch(/-(sig|kex)$/)
    for (const c of CRYPTO_CONSTRUCTIONS)
      if (/^[A-Z][A-Za-z0-9]*-[A-Z]/.test(c.id)) expect(constructionWord(c.id), c.id).not.toBe(c.id)
    // Two constructions must not read the same.
    const words = CRYPTO_CONSTRUCTIONS.map((c) => constructionWord(c.id))
    expect(new Set(words).size).toBe(words.length)
  })

  it('names a certification by its version and level, or plainly when the source gives none', () => {
    expect(fipsWords('140-3 L3')).toBe('FIPS 140-3 Level 3')
    expect(fipsWords('not-specified')).toBe('FIPS 140 validation')
    expect(commonCriteriaWords('EUCC')).toBe('Common Criteria (EUCC)')
    expect(commonCriteriaWords('not specified')).toBe('Common Criteria')
  })
})
