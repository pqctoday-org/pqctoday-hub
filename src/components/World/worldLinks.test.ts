// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { threatsData } from '@/data/threatsData'
import { CITY_BUILDINGS } from './cityBuildings'
import { buildingThreats } from './cityThreats'
import { storyBuilding, storyById, THREAT_STORY } from './cityTour'
import { worldThreatHref, worldUseCaseHref } from './worldHref'
import { buildingForThreat, buildingForUseCase } from './worldLinks'

const useCases = loadIndustryLandscape().useCases
const byId = new Map(useCases.map((u) => [u.useCaseId, u]))
const listed = (buildingId: string, threatId: string) => {
  const b = CITY_BUILDINGS.find((x) => x.id === buildingId)!
  const cases = b.useCaseIds.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []))
  const bt = buildingThreats(b, cases)
  return bt.industries.some((i) => [...i.attacks, ...i.other].some((r) => r.threatId === threatId))
}

describe('links into the World', () => {
  it('opens a building for every Industry Landscape use case', () => {
    const missing = useCases.filter((u) => !buildingForUseCase(u.useCaseId))
    expect(missing.map((u) => u.useCaseId)).toEqual([])
  })

  it('opens, for every Threats record, a building that lists it', () => {
    const missing: string[] = []
    for (const t of threatsData) {
      const id = buildingForThreat(t, useCases)
      if (!id) missing.push(t.threatId)
      else expect(listed(id, t.threatId), t.threatId).toBe(true)
    }
    expect(missing).toEqual([])
  })

  it("opens a record's picture story where its building lists it", () => {
    for (const [threatId, storyId] of Object.entries(THREAT_STORY)) {
      const t = threatsData.find((x) => x.threatId === threatId)
      if (!t) continue
      const home = storyBuilding(storyById(storyId)!, CITY_BUILDINGS)!
      if (listed(home, threatId)) expect(buildingForThreat(t, useCases), threatId).toBe(home)
    }
  })

  it('builds addresses that carry only the id', () => {
    expect(worldUseCaseHref('aero-cpdlc')).toBe('/world?level=city&usecase=aero-cpdlc')
    expect(worldThreatHref('AUS-GOV-001')).toBe('/world?level=city&mode=quantum&threat=AUS-GOV-001')
  })
})
