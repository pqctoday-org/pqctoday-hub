// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { CITY_BUILDINGS } from './cityBuildings'
import { CITY_TOUR } from './cityTour'

const cases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))

describe('city tour', () => {
  it('visits everyday-life buildings and the use cases they hold', () => {
    for (const s of CITY_TOUR) {
      const b = CITY_BUILDINGS.find((x) => x.id === s.buildingId)
      expect(b?.group, s.buildingId).toBe('life')
      expect(b?.useCaseIds, s.useCaseId).toContain(s.useCaseId)
    }
  })

  it('quotes each use case summary word for word', () => {
    for (const s of CITY_TOUR) {
      const summary = cases.get(s.useCaseId)?.summary ?? ''
      expect(summary.includes(s.quote), s.useCaseId).toBe(true)
    }
  })
})
