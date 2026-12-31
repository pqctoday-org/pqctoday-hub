// SPDX-License-Identifier: AGPL-3.0-only
// Which City building (and optional use case / mode) a link from another page opens (see worldHref.ts).
// - An Industry Landscape use case opens the one building that holds it, and its UseCaseCard.
// - A Threats record opens the building whose picture story shows it, when that building lists it;
//   otherwise the building listing it that holds the most use cases of the record's industry.
// - Learn modules, Playground tools, Migrate products, Library docs, protocols and mechanisms
//   resolve deterministically to the building that holds the most matching use cases.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import type { ThreatData } from '@/data/threatsData'
import { CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { CITY_STORIES } from './cityStories'
import { buildingThreats } from './cityThreats'
import { storyBuilding, storyById, THREAT_STORY } from './cityTour'
import type { BreakMode } from './worldCrypto'

export interface WorldTarget {
  buildingId: string
  useCaseId?: string
  mode?: BreakMode
}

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

/** Pick the building with the most matching use cases; attach useCaseId when specific. */
function bestBuildingForPredicate(
  useCases: IndustryUseCase[],
  predicate: (u: IndustryUseCase) => boolean,
  buildings: CityBuilding[] = CITY_BUILDINGS,
  preferShared = false
): WorldTarget | undefined {
  const byId = new Map(useCases.map((u) => [u.useCaseId, u]))
  const matches: { building: CityBuilding; cases: IndustryUseCase[] }[] = []
  for (const b of buildings) {
    const matched = b.useCaseIds
      .map((id) => byId.get(id))
      .filter((u): u is IndustryUseCase => !!u && predicate(u))
    if (matched.length) matches.push({ building: b, cases: matched })
  }
  if (!matches.length) return undefined
  if (preferShared) {
    const shared = matches.find((m) => m.building.id === 'office-tower-every-organisation')
    if (shared) {
      return {
        buildingId: shared.building.id,
        useCaseId: shared.cases.length === 1 ? shared.cases[0].useCaseId : undefined,
      }
    }
  }
  matches.sort((a, b) => b.cases.length - a.cases.length)
  const top = matches[0]
  return {
    buildingId: top.building.id,
    useCaseId: top.cases.length === 1 ? top.cases[0].useCaseId : undefined,
  }
}

export function targetForLearnModule(
  moduleId: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  const direct = bestBuildingForPredicate(useCases, (u) => u.learnModuleId === moduleId, buildings)
  if (direct) return direct
  const story = CITY_STORIES.find((s) => s.steps.some((st) => st.lesson === moduleId))
  if (story) {
    const home = storyBuilding(story, buildings)
    if (home) {
      return {
        buildingId: home,
        useCaseId: story.useCaseId,
        mode: story.kind === 'ai' ? 'ai' : story.kind === 'quantum' ? 'quantum' : undefined,
      }
    }
  }
  if (moduleId === 'ai-crypto-attacks' || moduleId === 'ai-security-pqc') {
    return { buildingId: 'office-tower-every-organisation', mode: 'ai' }
  }
  if (moduleId === 'quantum-threats') {
    return { buildingId: 'office-tower-every-organisation', mode: 'quantum' }
  }
  if (moduleId === 'energy-utilities-pqc') {
    return { buildingId: 'power-plant-substation' }
  }
  if (moduleId === 'network-security-pqc') {
    return { buildingId: 'office-tower-every-organisation', useCaseId: 'cross-vpn' }
  }
  if (moduleId === 'pci-certification') {
    return { buildingId: 'shop-till-card', useCaseId: 'pci-emv' }
  }
  return undefined
}

export function targetForTool(
  toolId: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  const direct = bestBuildingForPredicate(
    useCases,
    (u) => u.playgroundTools.includes(toolId),
    buildings
  )
  if (direct) return direct
  if (toolId === 'openssl-studio') {
    return { buildingId: 'software-company', useCaseId: 'it-webpki' }
  }
  return undefined
}

/** The Assess page's industry names that no use case carries, and the building each one opens.
 *  "Other" and "Cross-cutting & Other" name no single sector: they open the building every
 *  organisation shares. worldLinks.test.ts fails when a page's industry name is missing here. */
const INDUSTRY_BUILDING: Record<string, string> = {
  healthcare: 'hospital-pharmacy',
  technology: 'software-company',
  'energy & utilities': 'power-plant-substation',
  automotive: 'street-car',
  aerospace: 'airport',
  education: 'university-campus',
  manufacturing: 'smart-home-factory-floor',
  'cross-cutting & other': 'office-tower-every-organisation',
  other: 'office-tower-every-organisation',
}

/** The building for an industry name used by Assess, Threats or the Industry Landscape;
 *  undefined when the name is none of theirs. */
export function knownIndustryTarget(
  industry: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  const name = industry.trim().toLowerCase()
  const canonical = canonicalThreatIndustry(industry.trim()).toLowerCase()
  const direct = bestBuildingForPredicate(
    useCases,
    (u) =>
      canonicalThreatIndustry(u.industry).toLowerCase() === canonical ||
      u.industry.toLowerCase() === name,
    buildings
  )
  if (direct) return direct
  const buildingId = new Map(Object.entries(INDUSTRY_BUILDING)).get(name)
  return buildingId ? { buildingId } : undefined
}

/** As above, with a guess from the words of a name no page uses, and the shared building last. */
export function targetForIndustry(
  industry: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  const trimmed = industry.trim()
  if (!trimmed) return undefined
  const known = knownIndustryTarget(trimmed, useCases, buildings)
  if (known) return known
  const lower = trimmed.toLowerCase()
  if (/\btech/.test(lower) || lower.includes('software') || lower === 'it') {
    return { buildingId: 'software-company' }
  }
  if (lower.includes('retail') || lower.includes('payment')) {
    return { buildingId: 'shop-till-card' }
  }
  if (lower.includes('finance') || lower.includes('bank')) {
    return { buildingId: 'bank' }
  }
  if (lower.includes('health') || lower.includes('pharma')) {
    return { buildingId: 'hospital-pharmacy' }
  }
  if (lower.includes('gov') || lower.includes('defense') || lower.includes('defence')) {
    return { buildingId: 'government-defence-building' }
  }
  if (lower.includes('telecom')) {
    return { buildingId: 'telecom-mast-exchange' }
  }
  if (lower.includes('energy') || lower.includes('utilit')) {
    return { buildingId: 'power-plant-substation' }
  }
  if (/\bauto(?:motive|mobile|mobiles)?\b/.test(lower)) {
    return { buildingId: 'street-car' }
  }
  if (lower.includes('aero') || lower.includes('aviation')) {
    return { buildingId: 'airport' }
  }
  return { buildingId: 'office-tower-every-organisation' }
}

export function targetForProduct(
  productId: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  return bestBuildingForPredicate(
    useCases,
    (u) => u.migrateProductRefs.includes(productId),
    buildings
  )
}

export function targetForLibraryRef(
  refId: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  const primary = bestBuildingForPredicate(useCases, (u) => u.sourceLibraryRef === refId, buildings)
  if (primary) return primary
  return bestBuildingForPredicate(useCases, (u) => u.mechanismRefs.includes(refId), buildings)
}

export function targetForProtocol(
  protocolId: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  return bestBuildingForPredicate(
    useCases,
    (u) => u.protocolsCurrent.includes(protocolId) || u.protocolsTarget.includes(protocolId),
    buildings,
    true
  )
}

export function targetForMechanism(
  mechanism: string,
  useCases: IndustryUseCase[],
  buildings: CityBuilding[] = CITY_BUILDINGS
): WorldTarget | undefined {
  return bestBuildingForPredicate(
    useCases,
    (u) => u.classicalMechanisms.includes(mechanism) || u.pqcMechanisms.includes(mechanism),
    buildings,
    true
  )
}
