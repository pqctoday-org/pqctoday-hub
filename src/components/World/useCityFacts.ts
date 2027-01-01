// SPDX-License-Identifier: AGPL-3.0-only
// Shared computed World City facts (use cases, threat records, exposure ratios, dependency links,
// and the Critical Threats tour). Used by both the 3D CityView and the phone MobileWorldView so
// both surfaces always display identical numbers, statuses, and tour stops.
import { useCallback, useMemo } from 'react'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS, CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { certificateBuildings, cityLinks, type CityLink } from './cityLinks'
import { buildingThreats, type BuildingThreats } from './cityThreats'
import {
  criticalTour,
  notToured,
  untouredAttacks,
  type TourStop,
  type UntouredAttack,
} from './cityTour'
import {
  QUANTUM_ATTACK_FOCUSES,
  quantumFocusLevel,
  type QuantumAttackFocus,
  type QuantumFocusSets,
} from './quantumFocusLevels'
import { isQuantumExposed, matchesQuantumFocus } from './worldCrypto'

const NAME_MAP = new Map(ALL_BUILDINGS.map((b) => [b.id, b.name]))

export function buildingNameOf(id: string): string {
  return NAME_MAP.get(id) ?? id
}

export interface CitySummaryCounts {
  totalServices: number
  exposedServices: number
  productionPqcServices: number
  /** Buildings each quantum filter highlights, counted with the filter's own rule. */
  hndlBuildings: number
  hnflBuildings: number
  pqcBuildings: number
}

export interface CityFacts {
  threats: Map<string, BuildingThreats>
  exposure: Map<string, number>
  links: CityLink[]
  certificates: number
  tourStops: TourStop[]
  tourLeftOut: number
  /** Critical attacks without a stop, named on the tour's last card. */
  tourUntold: UntouredAttack[]
  summary: CitySummaryCounts
  /** The buildings each quantum attack filter highlights, on two separate levels. */
  focusLevels: Record<QuantumAttackFocus, QuantumFocusSets>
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
    let totalServices = 0
    let exposedServices = 0
    let productionPqcServices = 0
    const focusLevels = {
      hndl: { scenario: new Set<string>(), exposed: new Set<string>() },
      hnfl: { scenario: new Set<string>(), exposed: new Set<string>() },
    }
    let pqcBuildings = 0
    for (const b of ALL_BUILDINGS) {
      const cases = casesOf(b)
      const bt = buildingThreats(b, cases)
      threats.set(b.id, bt)
      const brokenCount = cases.filter(isQuantumExposed).length
      const prodCount = cases.filter((u) => u.migrationStatus === 'production').length
      exposure.set(b.id, cases.length ? brokenCount / cases.length : 0)
      totalServices += cases.length
      exposedServices += brokenCount
      productionPqcServices += prodCount
      for (const f of QUANTUM_ATTACK_FOCUSES) {
        const level = quantumFocusLevel(cases, bt, f)
        // eslint-disable-next-line security/detect-object-injection -- both keys are fixed unions
        if (level) focusLevels[f][level].add(b.id)
      }
      if (matchesQuantumFocus(cases, bt, 'pqc')) pqcBuildings += 1
    }
    const links = cityLinks(CITY_BUILDINGS, casesOf)
    const certificates = certificateBuildings(CITY_BUILDINGS, casesOf).length
    const records = new Map(
      [...threats].map(([id, bt]) => [id, bt.industries.flatMap((i) => [...i.attacks, ...i.other])])
    )
    const tourStops = criticalTour(ALL_BUILDINGS, records)
    const tourLeftOut = notToured(tourStops, records).length
    const tourUntold = untouredAttacks(ALL_BUILDINGS, records)
    const summary: CitySummaryCounts = {
      totalServices,
      exposedServices,
      productionPqcServices,
      hndlBuildings: focusLevels.hndl.scenario.size + focusLevels.hndl.exposed.size,
      hnflBuildings: focusLevels.hnfl.scenario.size + focusLevels.hnfl.exposed.size,
      pqcBuildings,
    }
    return {
      threats,
      exposure,
      links,
      certificates,
      tourStops,
      tourLeftOut,
      tourUntold,
      summary,
      focusLevels,
    }
  }, [casesOf])

  return { useCases, casesOf, facts, nameOf: buildingNameOf }
}
