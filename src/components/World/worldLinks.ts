// SPDX-License-Identifier: AGPL-3.0-only
// Which City building a link from another page opens (see worldHref.ts).
// - An Industry Landscape use case opens the one building that holds it.
// - A Threats record opens the building whose picture story shows it, when that building lists it;
//   otherwise the building listing it that holds the most use cases of the record's industry.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import type { ThreatData } from '@/data/threatsData'
import { CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { buildingThreats } from './cityThreats'
import { storyBuilding, storyById, THREAT_STORY } from './cityTour'

export function buildingForUseCase(
  useCaseId: string,
  buildings: CityBuilding[] = CITY_BUILDINGS
): string | undefined {
  return buildings.find((b) => b.useCaseIds.includes(useCaseId))?.id
}

export function buildingForThreat(
  t: ThreatData,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): string | undefined {
  const byId = new Map(useCases.map((u) => [u.useCaseId, u]))
  const casesOf = (b: CityBuilding) =>
    b.useCaseIds.map((id) => byId.get(id)).filter((u): u is IndustryUseCase => !!u)
  const listing = buildings.filter((b) => {
    const bt = buildingThreats(b, casesOf(b))
    return bt.industries.some((i) =>
      [...i.attacks, ...i.other].some((r) => r.threatId === t.threatId)
    )
  })
  if (!listing.length) return undefined
  const story = THREAT_STORY[t.threatId] ? storyById(THREAT_STORY[t.threatId]) : undefined
  const storyHome = story ? storyBuilding(story, buildings) : undefined
  if (storyHome && listing.some((b) => b.id === storyHome)) return storyHome
  const industry = canonicalThreatIndustry(t.industry)
  const weight = (b: CityBuilding) =>
    casesOf(b).filter((u) => canonicalThreatIndustry(u.industry) === industry).length
  return [...listing].sort((a, b) => weight(b) - weight(a))[0].id
}
