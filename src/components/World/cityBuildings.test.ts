// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { CITY_BUILDINGS, PQC_TODAY_TOWER } from './cityBuildings'

const ALL = [...CITY_BUILDINGS, PQC_TODAY_TOWER]

describe('city buildings', () => {
  const active = loadIndustryLandscape().useCases
  const activeIds = new Set(active.map((u) => u.useCaseId))

  it('reads the Industry Landscape', () => {
    expect(active.length).toBeGreaterThan(100)
  })

  it('places every active Industry Landscape use case in exactly one building', () => {
    const placed = ALL.flatMap((b) => b.useCaseIds)
    const missing = [...activeIds].filter((id) => !placed.includes(id))
    expect(missing).toEqual([])
    const twice = placed.filter((id, i) => placed.indexOf(id) !== i)
    expect(twice).toEqual([])
  })

  it('names only active use cases', () => {
    const unknown = ALL.flatMap((b) => b.useCaseIds).filter((id) => !activeIds.has(id))
    expect(unknown).toEqual([])
  })

  it('gives every industry building use cases and keeps buildings apart', () => {
    for (const b of CITY_BUILDINGS) expect(b.useCaseIds.length, b.id).toBeGreaterThan(0)
    const spots = ALL.map((b) => `${b.x},${b.z}`)
    expect(new Set(spots).size).toBe(spots.length)
  })
})
