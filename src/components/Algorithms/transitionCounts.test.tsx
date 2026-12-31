// SPDX-License-Identifier: AGPL-3.0-only
/** Every number of the Transition Guide's strip, checked against the data and never against a pinned figure. */
import { describe, it, expect } from 'vitest'
import { algorithmsData } from '@/data/algorithmsData'
import { transitionGroupKey } from './transitionGroups'
import { classicalAlgorithmNames, finalNistStandard, transitionCounts } from './transitionCounts'

const selections = {
  all: algorithmsData,
  Korea: algorithmsData.filter((t) => /KR|KpqC/.test(t.region)),
  NIST: algorithmsData.filter((t) => t.region === 'NIST'),
  none: [],
}

describe('transitionCounts', () => {
  for (const [name, rows] of Object.entries(selections)) {
    it(`counts what the ${name} selection holds`, () => {
      const c = transitionCounts(rows)
      expect(c.paths).toBe(rows.length)
      expect(c.rows).toBe(new Set(rows.map(transitionGroupKey)).size)
      const statuses = new Set(
        rows.filter((t) => t.statusTier === 'final').map((t) => t.status.trim())
      )
      expect(new Set(c.finalNistStandards)).toEqual(
        new Set([...statuses].filter((s) => /^(FIPS|SP) /.test(s)))
      )
    })
  }

  it('counts an algorithm once, whatever its key sizes, and never more often than it has rows', () => {
    const c = transitionCounts(algorithmsData)
    expect(c.classicalAlgorithms).toContain('RSA')
    expect(new Set(c.classicalAlgorithms).size).toBe(c.classicalAlgorithms.length)
    expect(c.classicalAlgorithms.length).toBeLessThan(c.rows)
    expect(c.rows).toBeLessThan(c.paths)
  })

  it('reads a name for every label that names an algorithm', () => {
    const unnamed = new Set(
      algorithmsData.map((t) => t.classical).filter((l) => classicalAlgorithmNames(l).length === 0)
    )
    for (const label of unnamed) expect(label).toMatch(/^(Any\b|\(classical)/)
  })

  it('does not call a draft, a regional or a non-NIST document a final NIST standard', () => {
    for (const t of algorithmsData) {
      const std = finalNistStandard(t)
      if (std) {
        expect(t.statusTier).toBe('final')
        expect(std).toMatch(/^(FIPS|SP) \d/)
      } else if (t.statusTier === 'final') {
        expect(t.status).not.toMatch(/^(FIPS|SP) /)
      }
    }
  })
})
