// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { LINK_RULES, certificateBuildings, cityLinks, hasUnlistedProtocols } from './cityLinks'

const all = loadIndustryLandscape().useCases
const cases = new Map(all.map((u) => [u.useCaseId, u]))
const casesOf = (b: CityBuilding) =>
  b.useCaseIds.map((id) => cases.get(id)).filter((u): u is IndustryUseCase => !!u)

describe('city links', () => {
  it('only name protocol ids the use cases really list', () => {
    const listed = new Set(all.flatMap((u) => u.protocolsCurrent))
    for (const r of LINK_RULES) {
      expect(
        CITY_BUILDINGS.some((b) => b.id === r.hubId),
        r.hubId
      ).toBe(true)
      for (const p of r.protocols) expect(listed.has(p), p).toBe(true)
    }
  })

  it('never link a building to itself, and every link has a protocol behind it', () => {
    const links = cityLinks(CITY_BUILDINGS, casesOf)
    expect(links.length).toBeGreaterThan(0)
    for (const l of links) {
      expect(l.from).not.toBe(l.to)
      const b = CITY_BUILDINGS.find((x) => x.id === l.from)!
      const protocols = casesOf(b).flatMap((u) => u.protocolsCurrent)
      expect(l.via.every((p) => protocols.includes(p))).toBe(true)
    }
  })

  it('counts certificate buildings from the data', () => {
    const n = CITY_BUILDINGS.filter((b) =>
      casesOf(b).some((u) => u.protocolsCurrent.includes('x509'))
    ).length
    expect(certificateBuildings(CITY_BUILDINGS, casesOf).length).toBe(n)
    expect(n).toBeGreaterThan(10)
  })

  it('flags buildings whose use cases list no protocol', () => {
    const flagged = CITY_BUILDINGS.filter((b) => hasUnlistedProtocols(casesOf(b)))
    const expected = CITY_BUILDINGS.filter((b) =>
      casesOf(b).some((u) => u.protocolsCurrent.length === 0)
    )
    expect(flagged.map((b) => b.id)).toEqual(expected.map((b) => b.id))
  })
})
