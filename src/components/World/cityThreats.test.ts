// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import { threatsData } from '@/data/threatsData'
import { CITY_BUILDINGS, PQC_TODAY_TOWER, type CityBuilding } from './cityBuildings'
import { buildingThreats, isAttack, threatsUrl, useCaseThreats } from './cityThreats'

const cases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const casesOf = (b: CityBuilding) =>
  b.useCaseIds.map((id) => cases.get(id)).filter((u): u is IndustryUseCase => !!u)
const byId = (id: string) => CITY_BUILDINGS.find((b) => b.id === id)!

describe('city threats', () => {
  it('reads the published threats', () => {
    expect(threatsData.length).toBeGreaterThan(20)
  })

  it('matches the Threats page industry by industry', () => {
    for (const b of CITY_BUILDINGS) {
      for (const ind of buildingThreats(b, casesOf(b)).industries) {
        const page = threatsData.filter((t) => canonicalThreatIndustry(t.industry) === ind.industry)
        expect(ind.attacks.length + ind.other.length, `${b.id} / ${ind.industry}`).toBe(page.length)
      }
    }
  })

  it('never counts guidance, deadlines or milestones as attacks', () => {
    for (const b of CITY_BUILDINGS) {
      const bt = buildingThreats(b, casesOf(b))
      expect(bt.attacks.every(isAttack)).toBe(true)
      expect(bt.other.some(isAttack)).toBe(false)
    }
  })

  it('computes which buildings have no published attack from the data', () => {
    for (const b of CITY_BUILDINGS) {
      const bt = buildingThreats(b, casesOf(b))
      const main = bt.industries.filter((i) => !i.minor)
      const published = main.flatMap((i) => [...i.attacks, ...i.other])
      const expected = main.some((i) => i.attacks.length)
        ? 'attacks'
        : published.length
          ? 'no-attack'
          : 'none'
      expect(bt.status, b.id).toBe(expected)
    }
  })

  it('keeps a lone use case from another industry from colouring the building', () => {
    const tower = byId('office-tower-every-organisation')
    const bt = buildingThreats(tower, casesOf(tower))
    expect(bt.industries.some((i) => i.industry === 'Cross-Industry' && !i.minor)).toBe(true)
    const wifi = useCaseThreats(bt, 'telecom-wifi-wpa3-dpp')
    expect(wifi?.industry).toBe('Telecommunications')
    expect(
      bt.attacks.some((t) => canonicalThreatIndustry(t.industry) === 'Telecommunications')
    ).toBe(false)
  })

  it('gives the PQC Today tower no threats', () => {
    expect(buildingThreats(PQC_TODAY_TOWER, []).status).toBe('none')
  })

  it('encodes Threats page links', () => {
    expect(threatsUrl('Finance & Banking', 'FIN-001')).toBe(
      '/threats?industry=Finance%20%26%20Banking&q=FIN-001'
    )
    expect(threatsUrl('Critical Infrastructure / OT')).toBe(
      '/threats?industry=Critical%20Infrastructure%20%2F%20OT'
    )
  })
})
