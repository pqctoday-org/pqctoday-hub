// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { threatsData } from '@/data/threatsData'
import { ALL_BUILDINGS } from './cityBuildings'
import { buildingThreats } from './cityThreats'
import { THREAT_STORY, criticalTour, smoothRoute, storyBuilding, storyById } from './cityTour'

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
  it('visits every record the Threats page rates Critical, exactly once', () => {
    const visited = tour.flatMap((s) => s.threats.map((t) => t.threatId))
    const critical = threatsData.filter((t) => t.criticality === 'Critical').map((t) => t.threatId)
    expect([...visited].sort()).toEqual([...critical].sort())
  })

  it('stops only where there is something to see, once per building', () => {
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

  it('names stories only for Critical records', () => {
    const critical = new Set(
      threatsData.filter((t) => t.criticality === 'Critical').map((t) => t.threatId)
    )
    for (const id of Object.keys(THREAT_STORY)) expect(critical.has(id), id).toBe(true)
  })

  it('follows one route that never crosses itself', () => {
    const p = tour.map((s) => at(s.buildingId))
    for (let i = 0; i < p.length - 1; i++)
      for (let j = i + 2; j < p.length - 1; j++)
        expect(crosses(p[i], p[i + 1], p[j], p[j + 1]), `${i}-${j}`).toBe(false)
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
