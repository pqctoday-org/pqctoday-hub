// SPDX-License-Identifier: AGPL-3.0-only
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { CITY_BUILDINGS } from './cityBuildings'
import { CITY_STORIES, openingStep } from './cityStories'

const useCases = new Set(loadIndustryLandscape().useCases.map((u) => u.useCaseId))
const buildings = new Set(CITY_BUILDINGS.map((b) => b.id))

describe('city stories', () => {
  it('belong to a real use case or building, each at most once', () => {
    expect(CITY_STORIES.length).toBeGreaterThan(50)
    const owners: string[] = []
    for (const s of CITY_STORIES) {
      expect(!!s.useCaseId !== !!s.buildingId, s.id).toBe(true)
      if (s.useCaseId) expect(useCases.has(s.useCaseId), s.id).toBe(true)
      if (s.buildingId) expect(buildings.has(s.buildingId), s.id).toBe(true)
      owners.push(s.useCaseId ?? `building:${s.buildingId}`)
    }
    expect(new Set(owners).size).toBe(owners.length)
    expect(new Set(CITY_STORIES.map((s) => s.id)).size).toBe(CITY_STORIES.length)
  })

  it('start when things work and end with what happens next', () => {
    for (const s of CITY_STORIES) {
      expect(s.steps[0].phase, s.id).toBe('normal')
      expect(s.steps[s.steps.length - 1].phase, s.id).toBe('impact')
      expect(
        s.steps.some((x) => x.phase === 'breach'),
        s.id
      ).toBe(true)
    }
  })

  it('ship every picture they name', () => {
    for (const s of CITY_STORIES)
      for (const step of s.steps)
        expect(
          existsSync(join(process.cwd(), 'public/images/world/stories', step.image)),
          step.image
        ).toBe(true)
  })

  it('open on the break in the matching mode', () => {
    for (const s of CITY_STORIES) {
      expect(openingStep(s, 'normal')).toBe(0)
      const q = openingStep(s, 'quantum')
      if (s.kind === 'quantum' || s.kind === 'crypto') expect(s.steps[q].phase).toBe('breach')
      else expect(q).toBe(0)
    }
  })
})
