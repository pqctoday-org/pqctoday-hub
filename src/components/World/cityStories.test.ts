// SPDX-License-Identifier: AGPL-3.0-only
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { CITY_BUILDINGS } from './cityBuildings'
import { CITY_ROOMS } from './cityRooms'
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
      for (const step of s.steps) {
        // Only the attacker's step may wait for its picture.
        if (!step.image) expect(step.phase, s.id).toBe('attacker')
        else
          expect(
            existsSync(join(process.cwd(), 'public/images/world/stories', step.image)),
            step.image
          ).toBe(true)
      }
  })

  it('say how each protection fails and who gains, with the attacker\u2019s step before the consequence', () => {
    for (const s of CITY_STORIES) {
      expect(s.cause, s.id).toBeTruthy()
      expect(s.gain?.actor, s.id).toBeTruthy()
      expect(s.gain?.gain, s.id).toBeTruthy()
      const at = s.steps.findIndex((x) => x.phase === 'attacker')
      expect(at, s.id).toBe(s.steps.length - 2)
    }
  })

  it('name the right cause for each kind of story', () => {
    const breaksMaths =
      /\b(breaks?|cracks?|factors?) (the )?(RSA|ECDSA|ECDH|EdDSA|X25519|mathematics|algorithm)/i
    for (const s of CITY_STORIES) {
      const cause = s.cause ?? ''
      const text = [cause, ...s.steps.map((x) => x.text)].join(' ')
      expect(text, s.id).not.toMatch(/RSA-sig|RSA-kex/)
      if (s.kind === 'quantum' || s.kind === 'crypto')
        expect(cause, s.id).toMatch(/quantum computer/)
      if (s.kind === 'ai') {
        expect(cause, s.id).toMatch(/\bAI\b/)
        expect(text, s.id).not.toMatch(breaksMaths)
        // An AI-assisted attack is named in the story itself, not only in its label.
        expect(
          s.steps.filter((x) => x.phase === 'breach').some((x) => /\bAI\b/.test(x.text)),
          s.id
        ).toBe(true)
      }
      if (s.kind === 'other') expect(cause, s.id).toMatch(/cryptography holds/)
    }
  })

  it('give every room outcome a cause an AI can really use, and someone who gains', () => {
    for (const [id, room] of Object.entries(CITY_ROOMS)) {
      if (!room.normal) continue
      expect(room.quantum?.gain?.gain, id).toBeTruthy()
      expect(room.ai?.gain?.gain, id).toBeTruthy()
      expect(room.ai?.impact, id).toMatch(/\bAI (finds|helps|imitates)\b/)
    }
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
