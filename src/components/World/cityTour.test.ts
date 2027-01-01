// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { threatsData } from '@/data/threatsData'
import { ALL_BUILDINGS } from './cityBuildings'
import { buildingThreats, isAttack } from './cityThreats'
import {
  THREAT_STORY,
  TOUR_END,
  WHY_NO_STORY,
  criticalTour,
  notToured,
  smoothRoute,
  stopInAddress,
  storyBuilding,
  storyById,
  untouredAttacks,
} from './cityTour'

const cases = loadIndustryLandscape().useCases
const records = new Map(
  ALL_BUILDINGS.map((b) => {
    const bt = buildingThreats(
      b,
      cases.filter((u) => b.useCaseIds.includes(u.useCaseId))
    )
    return [b.id, bt.industries.flatMap((i) => [...i.attacks, ...i.other])]
  })
)
const tour = criticalTour(ALL_BUILDINGS, records)
const recordsOf = (b: (typeof ALL_BUILDINGS)[number]) => records.get(b.id) ?? []
const at = (id: string) => ALL_BUILDINGS.find((b) => b.id === id)!

/** True when segments ab and cd cross (sharing an end point does not count). */
function crosses(
  a: { x: number; z: number },
  b: { x: number; z: number },
  c: { x: number; z: number },
  d: { x: number; z: number }
) {
  const o = (p: typeof a, q: typeof a, r: typeof a) =>
    Math.sign((q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x))
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0
}

describe('critical threats tour', () => {
  it('visits or names at its end every attack the Threats page rates Critical, exactly once', () => {
    const named = untouredAttacks(ALL_BUILDINGS, records)
    const visited = [...tour.flatMap((s) => s.threats), ...named.map((u) => u.threat)].map(
      (t) => t.threatId
    )
    // Only an attack with a written reason is left out, and no stop is without a story of its own.
    for (const u of named) expect(WHY_NO_STORY[u.threat.threatId]).toBeDefined()
    for (const s of tour)
      for (const t of s.threats) expect(THREAT_STORY[t.threatId], t.threatId).toBeDefined()
    const critical = threatsData
      .filter((t) => t.criticality === 'Critical' && isAttack(t))
      .map((t) => t.threatId)
    expect([...visited].sort()).toEqual([...critical].sort())
    for (const s of tour) for (const t of s.threats) expect(isAttack(t), t.threatId).toBe(true)
  })

  it('shows the other Critical records as what is being done, each once, or counts them as left out', () => {
    const underway = tour.flatMap((s) => s.underway.map((t) => t.threatId))
    expect(new Set(underway).size).toBe(underway.length)
    for (const s of tour) for (const t of s.underway) expect(isAttack(t), t.threatId).toBe(false)
    const left = notToured(tour, records).map((t) => t.threatId)
    const others = threatsData
      .filter((t) => t.criticality === 'Critical' && !isAttack(t))
      .map((t) => t.threatId)
    expect([...underway, ...left].sort()).toEqual([...others].sort())
    // A left-out record belongs to no stop's building.
    for (const id of left)
      for (const s of tour)
        expect(
          records.get(s.buildingId)?.some((t) => t.threatId === id),
          `${id} at ${s.buildingId}`
        ).not.toBe(true)
  })

  it('stops only where there is an attack to see, once per building', () => {
    const ids = tour.map((s) => s.buildingId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of tour) expect(s.threats.length, s.buildingId).toBeGreaterThan(0)
  })

  it('tells each record with a story in the building where its story happens', () => {
    for (const s of tour)
      for (const t of s.threats) {
        const id = THREAT_STORY[t.threatId]
        if (!id) continue
        const story = storyById(id)
        expect(story, id).toBeDefined()
        expect(storyBuilding(story!, ALL_BUILDINGS), t.threatId).toBe(s.buildingId)
      }
  })

  it('names stories only for Critical or High records, told in a building that lists the record', () => {
    const byId = new Map(threatsData.map((t) => [t.threatId, t]))
    for (const [threatId, storyId] of Object.entries(THREAT_STORY)) {
      const t = byId.get(threatId)
      expect(t, threatId).toBeDefined()
      expect(['Critical', 'High'], threatId).toContain(t!.criticality)
      const story = storyById(storyId)
      expect(story, storyId).toBeDefined()
      const building = ALL_BUILDINGS.find((b) => b.id === storyBuilding(story!, ALL_BUILDINGS))
      expect(building, storyId).toBeDefined()
      // Listed by the building's industries, or placed there by the tour (cross-industry records).
      const listed = [
        ...recordsOf(building!),
        ...(tour.find((x) => x.buildingId === building!.id)?.threats ?? []),
        ...(tour.find((x) => x.buildingId === building!.id)?.underway ?? []),
      ].map((r) => r.threatId)
      expect(listed, `${threatId} in ${building!.id}`).toContain(threatId)
    }
  })

  it('says why, in plain words, only for attacks that really have no story', () => {
    for (const [id, why] of Object.entries(WHY_NO_STORY)) {
      expect(
        threatsData.some((t) => t.threatId === id),
        id
      ).toBe(true)
      expect(THREAT_STORY[id], id).toBeUndefined()
      expect(why, id).toMatch(/^We tell no story about this attack\. The study .{20,}\.$/)
    }
  })

  it('leaves the cinema out, and names its attack at the end only while it is Critical', () => {
    expect(tour.some((s) => s.buildingId === 'cinema-broadcaster')).toBe(false)
    // Its record is rated High now, so the last card has nothing to name.
    expect(untouredAttacks(ALL_BUILDINGS, records)).toEqual([])
    const asCritical = new Map(
      [...records].map(([id, list]) => [
        id,
        list.map((t) =>
          t.threatId === 'MEDIA-002' ? { ...t, criticality: 'Critical' as const } : t
        ),
      ])
    )
    expect(untouredAttacks(ALL_BUILDINGS, asCritical).map((u) => u.buildingId)).toEqual([
      'cinema-broadcaster',
    ])
  })

  it('reads a stop from the address, and an older number as the place it was saved for', () => {
    expect(stopInAddress(null)).toBeNull()
    expect(stopInAddress('bank')).toBe('bank')
    expect(stopInAddress('end')).toBe(TOUR_END)
    expect(stopInAddress('0')).toBeNull()
    expect(stopInAddress('3')).toBe('government-defence-building')
    expect(stopInAddress('12')).toBe('cinema-broadcaster')
    expect(stopInAddress('13')).toBe('street-car')
    expect(stopInAddress('14')).toBe(TOUR_END)
    for (let n = 1; n <= 13; n++) expect(at(stopInAddress(String(n))!), String(n)).toBeDefined()
  })

  it('does not tell recorded traffic decrypted later as forged controller software', () => {
    expect(THREAT_STORY['CRIT-002']).not.toBe('scada')
    expect(THREAT_STORY['CI-006']).toBe('scada')
  })

  it('follows one route that never crosses itself', () => {
    const p = tour.map((s) => at(s.buildingId))
    for (let i = 0; i < p.length - 1; i++)
      for (let j = i + 2; j < p.length - 1; j++)
        expect(crosses(p[i], p[i + 1], p[j], p[j + 1]), `${i}-${j}`).toBe(false)
  })

  it('avoids sharp back-and-forth hairpin reversals along the tour', () => {
    const p = tour.map((s) => at(s.buildingId))
    let hairpins = 0
    for (let i = 1; i < p.length - 1; i++) {
      const ax = p[i].x - p[i - 1].x
      const az = p[i].z - p[i - 1].z
      const bx = p[i + 1].x - p[i].x
      const bz = p[i + 1].z - p[i].z
      const cos = (ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz))
      // cos < -0.866 corresponds to a sharp >150° U-turn back-and-forth jump
      if (cos < -0.866) hairpins += 1
    }
    expect(hairpins).toBe(0)
  })

  it('finds the short way round a simple square', () => {
    const pts = [
      { id: 'a', x: 0, z: 0 },
      { id: 'c', x: 10, z: 10 },
      { id: 'b', x: 10, z: 0 },
      { id: 'd', x: 0, z: 10 },
    ]
    const r = smoothRoute(pts)
    const len = r.slice(1).reduce((s, q, i) => s + Math.hypot(q.x - r[i].x, q.z - r[i].z), 0)
    expect(len).toBeCloseTo(30)
  })
})
