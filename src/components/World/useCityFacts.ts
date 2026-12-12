// SPDX-License-Identifier: AGPL-3.0-only
// Shared computed World City facts (use cases, threat records, exposure ratios, dependency links,
// and the Critical Threats tour). Used by both the 3D CityView and the phone MobileWorldView so
// both surfaces always display identical numbers, statuses, and tour stops.
import { useCallback, useMemo } from 'react'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS, CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { certificateBuildings, cityLinks, type CityLink } from './cityLinks'
import { buildingThreats, type BuildingThreats } from './cityThreats'
import { criticalTour, notToured, type TourStop } from './cityTour'
import { isQuantumExposed } from './worldCrypto'

const NAME_MAP = new Map(ALL_BUILDINGS.map((b) => [b.id, b.name]))

export function buildingNameOf(id: string): string {
  return NAME_MAP.get(id) ?? id
}

export interface CityFacts {
  threats: Map<string, BuildingThreats>
  exposure: Map<string, number>
  links: CityLink[]
  certificates: number
  tourStops: TourStop[]
  tourLeftOut: number
}

export function useCityFacts() {
  const useCases = useMemo(() => {
    const map = new Map<string, IndustryUseCase>()
    for (const u of loadIndustryLandscape().useCases) map.set(u.useCaseId, u)
    return map
  }, [])

  const casesOf = useCallback(
    (b: CityBuilding) =>
      b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is IndustryUseCase => !!u),
    [useCases]
  )

  const facts = useMemo<CityFacts>(() => {
    const threats = new Map<string, BuildingThreats>()
    const exposure = new Map<string, number>()
    for (const b of ALL_BUILDINGS) {
      const cases = casesOf(b)
      threats.set(b.id, buildingThreats(b, cases))
      exposure.set(b.id, cases.length ? cases.filter(isQuantumExposed).length / cases.length : 0)
    }
    const links = cityLinks(CITY_BUILDINGS, casesOf)
    const certificates = certificateBuildings(CITY_BUILDINGS, casesOf).length
    const records = new Map(
      [...threats].map(([id, bt]) => [id, bt.industries.flatMap((i) => [...i.attacks, ...i.other])])
    )
    const tourStops = criticalTour(ALL_BUILDINGS, records)
    const tourLeftOut = notToured(tourStops, records).length
    return { threats, exposure, links, certificates, tourStops, tourLeftOut }
  }, [casesOf])

  return { useCases, casesOf, facts, nameOf: buildingNameOf }
}
