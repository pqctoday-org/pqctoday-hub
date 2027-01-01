// SPDX-License-Identifier: AGPL-3.0-only
// The critical-threats tour: one stop per building, visiting the attack records the Threats page
// rates Critical, along one smooth route through the city that never doubles back. Each record is told
// once, at the building whose picture story shows it. An attack whose source carries no story
// (WHY_NO_STORY) is no stop: the tour's last card names it instead (cityTour.test.ts checks that every
// record is visited or named exactly once, and that the route never crosses itself).
import { threatMatchesClass } from '@/components/Threats/threatClassification'
import type { ThreatData } from '@/data/threatsData'
import type { CityBuilding } from './cityBuildings'
import { CITY_STORIES, storyBuilding, storyById, type CityStory } from './cityStories'
import { isAttack } from './cityThreats'

export { storyBuilding, storyById }

/** The picture story that shows a Critical or High attack record, only where the story is about the
 *  same system; records without one are listed only. */
const STORY_OF_RECORD: Record<string, string> = {
  'CI-006': 'scada',
  'AUTO-001': 'v2x',
  'AUTO-003': 'vehicle_update',
  'CLOUD-001': 'cloud_backup',
  'CRYPTO-001': 'bitcoin',
  'IOT-003': 'iot_firmware',
  'GOV-001': 'classified_comms',
  'AUS-GOV-001': 'classified_comms',
  'HLTH-002': 'ehr_exchange',
  'LEG-001': 'pdf_archive',
  'TELCO-001': 'suci_privacy',
  'CROSS-009': 'dnssec',
  'CROSS-010': 'routing_origin',
  'GOVID-001': 'passport_gate',
  'TELCO-005': 'roaming_link',
  'FIN-003': 'online_banking',
  'AUS-FIN-002': 'interbank_payment',
  'CRYPTO-002': 'ethereum_account',
  'RETAIL-001': 'online_checkout',
  'LEG-003': 'backdated_timestamp',
  'FIN-002': 'ledger_contract',
  'CRYPTO-003': 'ledger_copy',
  'CRIT-002': 'ot_remote_link',
  'CI-007': 'secure_boot_ot',
  'IT-011': 'os_update',
}

/** The same, for the stories that are shown. A record whose story still waits for pictures has none. */
export const THREAT_STORY: Record<string, string> = Object.fromEntries(
  Object.entries(STORY_OF_RECORD).filter(([, storyId]) => storyById(storyId))
)

/** Attacks we tell no story about, because their source does not carry one, and why in plain words.
 *  The tour leaves them out and names them on its last card. */
export const WHY_NO_STORY: Readonly<Record<string, string>> = {
  'MEDIA-002':
    'We tell no story about this attack. The study behind it finds that these systems lack post-quantum protection, but does not describe how an attack on them would go.',
}

export interface TourStop {
  buildingId: string
  /** The Critical attack records told at this stop. */
  threats: ThreatData[]
  /** The building's other Critical records (deadlines, milestones, guidance, evidence). */
  underway: ThreatData[]
}

/** The stop's attacks that no story shows. */
export const untoldThreats = (stop: TourStop): ThreatData[] =>
  stop.threats.filter((t) => !Object.hasOwn(THREAT_STORY, t.threatId))

/** Another story of the stop's building, for its attacks that have none of their own: a quantum
 *  story of the same kind of attack (read later, fake later) when there is one, then any quantum
 *  story, then any story at all. A story already offered beside another attack of the stop comes
 *  last. An implementation attack is of neither kind, so it asks for no kind of story. */
export function relatedStory(
  stop: TourStop,
  buildings: readonly CityBuilding[]
): CityStory | undefined {
  const untold = untoldThreats(stop)
  const wanted = untold.some((t) => threatMatchesClass(t, 'hndl'))
    ? 'decryptLater'
    : untold.some((t) => threatMatchesClass(t, 'hnfl'))
      ? 'forgeLater'
      : null
  const offered = new Set(
    stop.threats.filter((t) => !untold.includes(t)).map((t) => THREAT_STORY[t.threatId])
  )
  const rank = (s: CityStory) =>
    (offered.has(s.id) ? 8 : 0) +
    (s.kind === 'quantum'
      ? wanted && s.quantumAttack !== wanted
        ? 1
        : 0
      : s.kind === 'ai'
        ? 3
        : 2)
  return CITY_STORIES.filter((s) => storyBuilding(s, buildings) === stop.buildingId).sort(
    (a, b) => rank(a) - rank(b)
  )[0]
}

export interface UntouredAttack {
  threat: ThreatData
  /** The first building that lists it. */
  buildingId: string
}

/** The Critical attacks the tour does not stop at, because their source carries no story. */
export function untouredAttacks(
  buildings: readonly CityBuilding[],
  recordsByBuilding: Map<string, ThreatData[]>
): UntouredAttack[] {
  const found = new Map<string, UntouredAttack>()
  for (const b of buildings)
    for (const t of recordsByBuilding.get(b.id) ?? [])
      if (
        t.criticality === 'Critical' &&
        isAttack(t) &&
        Object.hasOwn(WHY_NO_STORY, t.threatId) &&
        !found.has(t.threatId)
      )
        found.set(t.threatId, { threat: t, buildingId: b.id })
  return [...found.values()]
}

/** The stops as they were numbered while phone addresses still counted them (`stop=3`). */
const NUMBERED_STOPS = [
  'notary-law-office',
  'bank',
  'government-defence-building',
  'hospital-pharmacy',
  'power-plant-substation',
  'telecom-mast-exchange',
  'digital-asset-exchange-custody-vault',
  'software-company',
  'office-tower-every-organisation',
  'passport-office-border-gate',
  'shop-till-card',
  'cinema-broadcaster',
  'street-car',
] as const

/** The address of the tour's last card. */
export const TOUR_END = 'end'

/** The place a `stop` in the address names: a building, or the tour's end. Links saved when stops
 *  were numbered still open the place they were saved for, also when the tour has changed since. */
export function stopInAddress(raw: string | null): string | null {
  if (!raw || !/^\d+$/.test(raw)) return raw || null
  const n = Number.parseInt(raw, 10)
  if (n < 1) return null
  return NUMBERED_STOPS[n - 1] ?? TOUR_END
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
      if (t.criticality === 'Critical' && !isAttack(t) && !told.has(t.threatId))
        left.set(t.threatId, t)
  return [...left.values()]
}

type Point = { id: string; x: number; z: number }

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)

/** True when segments ab and cd properly cross. */
function segmentsCross(a: Point, b: Point, c: Point, d: Point): boolean {
  const o = (p: Point, q: Point, r: Point) =>
    Math.sign((q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x))
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0
}

function hasCrossing(route: Point[]): boolean {
  for (let i = 0; i < route.length - 1; i++)
    for (let j = i + 2; j < route.length - 1; j++)
      if (segmentsCross(route[i], route[i + 1], route[j], route[j + 1])) return true
  return false
}

/**
 * Combined route cost: total Euclidean distance plus a turn-smoothness penalty that strongly
 * discourages back-and-forth reversals (turns > 90°, i.e. negative dot product between consecutive
 * legs) while keeping the path short and non-crossing.
 */
function routeCost(p: Point[]): number {
  let total = 0
  for (let i = 1; i < p.length; i++) total += dist(p[i - 1], p[i])
  for (let i = 1; i < p.length - 1; i++) {
    const ax = p[i].x - p[i - 1].x
    const az = p[i].z - p[i - 1].z
    const bx = p[i + 1].x - p[i].x
    const bz = p[i + 1].z - p[i].z
    const la = Math.hypot(ax, az)
    const lb = Math.hypot(bx, bz)
    if (la < 1e-6 || lb < 1e-6) continue
    // cos(turn): +1 = straight ahead, 0 = 90° turn, -1 = 180° back-and-forth reversal.
    const cos = (ax * bx + az * bz) / (la * lb)
    if (cos < 0) {
      // Strongly penalize moving backwards (> 90° turn) so the camera sweeps smoothly.
      total += -cos * 28 + cos * cos * 18
    } else {
      // Mild preference for gentler bends over sharp 90° corners when distances tie.
      total += (1 - cos) * 4
    }
  }
  return total
}

/**
 * Smooth open route through all points: nearest-neighbour from every start, refined with full
 * open-path 2-opt (including prefix reversals) and Or-opt single-stop relocations under a
 * distance + anti-backtracking cost, guaranteeing zero self-crossings.
 */
export function smoothRoute(points: Point[]): Point[] {
  if (points.length <= 2) return [...points]
  let best: Point[] | null = null
  let bestCost = Infinity

  for (const start of points) {
    const left = points.filter((p) => p !== start)
    const route = [start]
    while (left.length) {
      const last = route[route.length - 1]
      left.sort((a, b) => dist(last, a) - dist(last, b))
      route.push(left.shift()!)
    }

    let currentCost = routeCost(route)
    for (let improved = true; improved;) {
      improved = false

      // 1. Full open-path 2-opt (including prefix 0..j and middle i..j reversals).
      for (let i = 0; i < route.length - 1; i++) {
        for (let j = i + 1; j < route.length; j++) {
          if (i === 0 && j === route.length - 1) continue
          const candidate = [
            ...route.slice(0, i),
            ...route.slice(i, j + 1).reverse(),
            ...route.slice(j + 1),
          ]
          if (hasCrossing(candidate)) continue
          const c = routeCost(candidate)
          if (c < currentCost - 1e-9) {
            route.splice(0, route.length, ...candidate)
            currentCost = c
            improved = true
          }
        }
      }

      // 2. Or-opt: relocate a single stop to a smoother position along the path.
      for (let i = 0; i < route.length; i++) {
        const node = route[i]
        const without = [...route.slice(0, i), ...route.slice(i + 1)]
        for (let pos = 0; pos <= without.length; pos++) {
          if (pos === i) continue
          const candidate = [...without.slice(0, pos), node, ...without.slice(pos)]
          if (hasCrossing(candidate)) continue
          const c = routeCost(candidate)
          if (c < currentCost - 1e-9) {
            route.splice(0, route.length, ...candidate)
            currentCost = c
            improved = true
            break
          }
        }
        if (improved) break
      }
    }

    if (!hasCrossing(route) && currentCost < bestCost - 1e-9) {
      best = route
      bestCost = currentCost
    }
  }

  const chosen = best ?? [...points]
  // Consistent sweep orientation: start from the west / south-west end so the tour flows naturally.
  const first = chosen[0]
  const last = chosen[chosen.length - 1]
  if (first.x > last.x || (first.x === last.x && first.z < last.z)) {
    chosen.reverse()
  }
  return chosen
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
  const attacks = [...critical.entries()].filter(
    ([id, c]) => isAttack(c.t) && !Object.hasOwn(WHY_NO_STORY, id)
  )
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
