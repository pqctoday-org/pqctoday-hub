// SPDX-License-Identifier: AGPL-3.0-only
// The critical-threats tour: one stop per building, visiting every attack record the Threats page
// rates Critical, along one smooth route through the city that never doubles back. Each record is told
// once, at the building whose picture story shows it (cityTour.test.ts checks every record is
// visited exactly once and that the route never crosses itself).
import type { ThreatData } from '@/data/threatsData'
import type { CityBuilding } from './cityBuildings'
import { CITY_STORIES, type CityStory } from './cityStories'
import { isAttack } from './cityThreats'

/** The picture story that shows a Critical or High attack record, only where the story is about the
 *  same system; records without one are listed only. */
export const THREAT_STORY: Record<string, string> = {
  'AUTO-001': 'v2x',
  'AUTO-003': 'vehicle_update',
  'CLOUD-001': 'cloud_backup',
  'CRYPTO-001': 'bitcoin',
  'INSU-001': 'policyholder_privacy',
  'IOT-003': 'iot_firmware',
  'LEG-003': 'timestamp',
  'GOV-001': 'classified_comms',
  'AUS-GOV-001': 'classified_comms',
  'HLTH-002': 'ehr_exchange',
  'LEG-001': 'pdf_archive',
  'MEDIA-002': 'media_drm',
  'TELCO-001': 'suci_privacy',
  'CROSS-009': 'dnssec',
  'CROSS-010': 'routing_origin',
}

export interface TourStop {
  buildingId: string
  /** The Critical attack records told at this stop. */
  threats: ThreatData[]
  /** The building's other Critical records (deadlines, milestones, guidance, evidence). */
  underway: ThreatData[]
}

/** Critical records that are not attacks and are listed by no building the tour stops at: left out
 *  of the tour, which visits attacks only, and counted on its last card. */
export function notToured(
  stops: TourStop[],
  recordsByBuilding: Map<string, ThreatData[]>
): ThreatData[] {
  const told = new Set(stops.flatMap((s) => [...s.threats, ...s.underway].map((t) => t.threatId)))
  const left = new Map<string, ThreatData>()
  for (const list of recordsByBuilding.values())
    for (const t of list)
      if (t.criticality === 'Critical' && !told.has(t.threatId)) left.set(t.threatId, t)
  return [...left.values()]
}

export function storyById(id: string): CityStory | undefined {
  return CITY_STORIES.find((s) => s.id === id)
}

/** The building a story happens in: its own, or the one holding its use case. */
export function storyBuilding(s: CityStory, buildings: CityBuilding[]): string | undefined {
  if (s.buildingId) return s.buildingId
  return buildings.find((b) => s.useCaseId && b.useCaseIds.includes(s.useCaseId))?.id
}

type Point = { id: string; x: number; z: number }

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
const length = (p: Point[]) => p.slice(1).reduce((s, q, i) => s + dist(p[i], q), 0)

/** The shortest open route found by nearest neighbour from every start, then 2-opt until stable. */
export function smoothRoute(points: Point[]): Point[] {
  let best: Point[] = points
  for (const start of points) {
    const left = points.filter((p) => p !== start)
    const route = [start]
    while (left.length) {
      const last = route[route.length - 1]
      left.sort((a, b) => dist(last, a) - dist(last, b))
      route.push(left.shift()!)
    }
    for (let improved = true; improved;) {
      improved = false
      for (let i = 0; i < route.length - 2; i++)
        for (let j = i + 2; j < route.length; j++) {
          const before =
            dist(route[i], route[i + 1]) + (j + 1 < route.length ? dist(route[j], route[j + 1]) : 0)
          const after =
            dist(route[i], route[j]) + (j + 1 < route.length ? dist(route[i + 1], route[j + 1]) : 0)
          if (after < before - 1e-9) {
            route.splice(i + 1, j - i, ...route.slice(i + 1, j + 1).reverse())
            improved = true
          }
        }
    }
    if (best === points || length(route) < length(best)) best = route
  }
  return best
}

/**
 * Build the tour from each building's published threat records (as its panel shows them). A record
 * listed in several buildings is told where its story happens, otherwise in the building that holds
 * the most Critical records, so the tour has as few stops as it needs.
 */
export function criticalTour(
  buildings: CityBuilding[],
  recordsByBuilding: Map<string, ThreatData[]>
): TourStop[] {
  const critical = new Map<string, { t: ThreatData; homes: string[] }>()
  for (const b of buildings)
    for (const t of recordsByBuilding.get(b.id) ?? [])
      if (t.criticality === 'Critical') {
        const seen = critical.get(t.threatId) ?? { t, homes: [] }
        if (!seen.homes.includes(b.id)) seen.homes.push(b.id)
        critical.set(t.threatId, seen)
      }
  // Attacks first: each is told where its story happens, otherwise where the most Critical attacks
  // are, so the tour has as few stops as it needs. Those buildings are the stops.
  const attacks = [...critical.entries()].filter(([, c]) => isAttack(c.t))
  const load = (id: string) => attacks.filter(([, c]) => c.homes.includes(id)).length
  const at = new Map<string, ThreatData[]>()
  const put = (home: string, t: ThreatData) => at.set(home, [...(at.get(home) ?? []), t])
  for (const [id, { t, homes }] of attacks) {
    const story = THREAT_STORY[id] ? storyById(THREAT_STORY[id]) : undefined
    const storyHome = story ? storyBuilding(story, buildings) : undefined
    put(
      storyHome && homes.includes(storyHome)
        ? storyHome
        : (storyHome ?? [...homes].sort((a, b) => load(b) - load(a))[0]),
      t
    )
  }
  const stopIds = new Set(at.keys())
  // The other Critical records ride along, at a stop that lists them.
  const underway = new Map<string, ThreatData[]>()
  for (const [, { t, homes }] of critical) {
    if (isAttack(t)) continue
    const home = [...homes].filter((h) => stopIds.has(h)).sort((a, b) => load(b) - load(a))[0]
    if (home) underway.set(home, [...(underway.get(home) ?? []), t])
  }
  const stops = buildings.filter((b) => stopIds.has(b.id))
  const points = stops.map((b) => ({ id: b.id, x: b.x, z: b.z }))
  return smoothRoute(points).map((p) => ({
    buildingId: p.id,
    threats: at.get(p.id) ?? [],
    underway: underway.get(p.id) ?? [],
  }))
}
