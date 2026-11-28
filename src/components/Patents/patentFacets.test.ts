// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Explore facet groups (owner decision 59): each group is one URL key of the filter, and a value's
 * count is taken over every other filter, so it is the number of patents its press leaves.
 */
import { describe, it, expect } from 'vitest'
import { patentsData } from '@/data/patentsData'
import { filterPatents } from '@/data/patentFilters'
import { PATENT_FACETS, facetValues } from './patentFacets'

const def = (param: string) => PATENT_FACETS.find((f) => f.param === param)!

describe('Explore facet groups', () => {
  it('every group is a key the filter reads, once', () => {
    const params = PATENT_FACETS.map((f) => f.param)
    expect(new Set(params).size).toBe(params.length)
    for (const f of PATENT_FACETS) {
      const first = facetValues(patentsData, new URLSearchParams(), f)[0]
      if (!first) continue
      const left = filterPatents(patentsData, new URLSearchParams({ [f.param]: first.value }))
      expect(left.length).toBe(first.count)
    }
  })

  it('counts a group over every other filter, not its own', () => {
    const none = facetValues(patentsData, new URLSearchParams(), def('impact'))
    const high = new URLSearchParams({ impact: 'High' })
    // With Impact chosen, its own counts do not change; another group's counts shrink to the High patents.
    expect(facetValues(patentsData, high, def('impact'))).toEqual(none)
    const agilityAll = facetValues(patentsData, new URLSearchParams(), def('agility'))
    const agilityHigh = facetValues(patentsData, high, def('agility'))
    expect(agilityHigh.reduce((n, v) => n + v.count, 0)).toBeLessThanOrEqual(
      agilityAll.reduce((n, v) => n + v.count, 0)
    )
  })

  it('names agility and relevance values in words and keeps the raw value for the address', () => {
    const agility = facetValues(patentsData, new URLSearchParams(), def('agility'))
    expect(agility.find((v) => v.value === 'pqc_only')?.label).toBe('PQC only')
  })
})
