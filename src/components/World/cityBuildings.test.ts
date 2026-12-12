// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import fs from 'node:fs'
import path from 'node:path'
import { CITY_BUILDINGS, CITY_GROUPS, GROUP_SWATCH, PQC_TODAY_TOWER } from './cityBuildings'
import { BUILDING_ICONS } from './cityIcons'
import { GROUP_RING_COLOR } from './cityPalette'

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

  it('gives the 3D group rings the same colours as the legend tokens', () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'src/styles/index.css'), 'utf8')
    for (const g of CITY_GROUPS) {
      const token = GROUP_SWATCH[g.id].replace(/^bg-/, '--color-')
      const m = css.match(new RegExp(`${token}:\\s*([^;]+);`))
      expect(m?.[1].trim().toLowerCase(), token).toBe(GROUP_RING_COLOR[g.id].toLowerCase())
    }
  })

  it('gives every interactive city building a rooftop icon', () => {
    for (const b of CITY_BUILDINGS) expect(BUILDING_ICONS[b.id], b.id).toBeTypeOf('function')
  })
})
