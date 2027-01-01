// SPDX-License-Identifier: AGPL-3.0-only
/** Former names and standard numbers find every algorithm that has one. Real data. */
import { describe, expect, it } from 'vitest'
import { algorithmsData } from '@/data/algorithmsData'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'
import { matchesAlgorithmQuery, renamedIn } from './algorithmSearch'
import {
  passesAlgoFilterState,
  passesTransitionFilterState,
  WIDE_OPEN_FILTERS,
} from './useAlgorithmExplorer'

const catalogue = await loadPQCAlgorithmsData()
const guide = (q: string) =>
  algorithmsData.filter((t) =>
    passesTransitionFilterState(t, { ...WIDE_OPEN_FILTERS, q }, null, undefined)
  )
const detailed = (q: string) =>
  catalogue.filter((a) => passesAlgoFilterState(a, { ...WIDE_OPEN_FILTERS, q }, null))

const FORMER: [string, RegExp][] = [
  ['kyber', /ML-?KEM/i],
  ['CRYSTALS-Kyber', /ML-?KEM/i],
  ['dilithium', /ML-?DSA/i],
  ['falcon', /FN-?DSA/i],
  ['sphincs', /SLH-?DSA/i],
  ['SPHINCS+', /SLH-?DSA/i],
]

describe('former names', () => {
  it.each(FORMER)('%s finds every row of the algorithm it became, on both tabs', (q, now) => {
    const rows = algorithmsData.filter((t) => now.test(t.pqc) || now.test(t.classical))
    const records = catalogue.filter((a) => now.test(a.name))
    expect(rows.length).toBeGreaterThan(0)
    expect(records.length).toBeGreaterThan(0)
    for (const t of rows) expect(guide(q), t.pqc).toContain(t)
    for (const a of records) expect(detailed(q), a.name).toContain(a)
  })

  it('names the change for the filter that shows the search', () => {
    expect(renamedIn('kyber 768')).toEqual({ from: 'Kyber', to: 'ML-KEM' })
    expect(renamedIn('sphincs')).toEqual({ from: 'SPHINCS+', to: 'SLH-DSA' })
    expect(renamedIn('RSA')).toBeNull()
  })
})

describe('standard numbers', () => {
  it.each([
    ['203', /ML-?KEM/i],
    ['204', /ML-?DSA/i],
    ['205', /SLH-?DSA/i],
  ])('FIPS %s, however it is typed, finds the algorithm it specifies', (no, now) => {
    for (const q of [`FIPS ${no}`, `fips${no}`, `FIPS-${no}`, `FIPS PUB ${no}`]) {
      expect(guide(q).length, q).toBeGreaterThan(0)
      for (const t of algorithmsData.filter((x) => now.test(x.pqc)))
        expect(guide(q), `${q}: ${t.pqc}`).toContain(t)
      for (const a of catalogue.filter((x) => now.test(x.name)))
        expect(detailed(q), `${q}: ${a.name}`).toContain(a)
    }
  })

  it('a bare number is a whole number, never a part of another', () => {
    expect(matchesAlgorithmQuery('204', ['RSA-2048'])).toBe(false)
    expect(matchesAlgorithmQuery('204', ['FIPS 204'])).toBe(true)
    expect(matchesAlgorithmQuery('FIPS 204', ['RSA-2048', 'FIPS 205'])).toBe(false)
    expect(matchesAlgorithmQuery('2048', ['RSA', '2048-bit'])).toBe(true)
  })
})
