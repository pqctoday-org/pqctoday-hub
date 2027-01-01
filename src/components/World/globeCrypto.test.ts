// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CRYPTO_MECHANISMS } from '@/data/cryptoMechanisms'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS, CITY_BUILDINGS } from './cityBuildings'
import { CITY_ROOMS } from './cityRooms'
import {
  exposureLevel,
  globeCrypto,
  globeLayersOf,
  GLOBE_LAYER_LINKS,
  mechanism,
} from './globeCrypto'

const crypto = globeCrypto(loadIndustryLandscape().useCases)

describe('the Globe link to cryptography', () => {
  it('links every layer to a real City building and a room of that building', () => {
    for (const [layer, link] of Object.entries(GLOBE_LAYER_LINKS)) {
      const b = ALL_BUILDINGS.find((x) => x.id === link.building)
      expect(b, layer).toBeTruthy()
      if (link.room) expect(b!.rooms, layer).toContain(link.room)
      if (link.room !== null) expect(CITY_ROOMS[link.room ?? b!.rooms[0]], layer).toBeTruthy()
    }
  })

  it('lists use cases that exist, the picked ones first', () => {
    for (const [layer, link] of Object.entries(GLOBE_LAYER_LINKS)) {
      const info = crypto[layer]
      expect(info.total, layer).toBeGreaterThan(0)
      expect(info.uses.length, layer).toBeGreaterThan(0)
      expect(info.uses.length, layer).toBeLessThanOrEqual(4)
      const b = ALL_BUILDINGS.find((x) => x.id === link.building)!
      for (const p of link.pick ?? [])
        expect(
          b.useCaseIds.some((id) => id.startsWith(p)),
          `${layer} picks ${p}`
        ).toBe(true)
    }
  })

  it('says what each kind of site is, and why it matters for the move to post-quantum', () => {
    for (const [layer, info] of Object.entries(crypto)) {
      expect(info.note, layer).toMatch(/^Kind of site: [A-Z]/)
      expect(info.note, layer).not.toContain(`Kind of site: ${layer}.`)
      if (info.exposed && !GLOBE_LAYER_LINKS[layer].noRing)
        expect(info.note, layer).toMatch(/Why it matters: .* need(s)? a post-quantum replacement\./)
    }
    for (const info of Object.values(crypto)) expect(info.note).not.toMatch(/all 2 |the 1 /i)
    const { exposed, total, note } = crypto.ai
    expect(note).toContain(
      exposed === total ? `all ${total} services` : `${exposed} of the ${total} `
    )
  })

  it('ships a Globe page whose card names the break in the quantum view, not the protection', () => {
    const page = readFileSync(resolve(process.cwd(), 'public/world/globe.html'), 'utf-8')
    // The card takes its heading from the place's scene for the chosen mode (globePlaces.test.ts).
    expect(page).toMatch(/\w+\.scenes\[\w+\]/)
    expect(page).toMatch(/\("h4",\w+\.heading\)/)
    expect(page).not.toContain('"Protected by cryptography"')
    expect(page).not.toMatch(/\} more services in the City/)
  })

  it('counts exposure from the use cases, never more than there are', () => {
    for (const [layer, info] of Object.entries(crypto)) {
      expect(info.exposed, layer).toBeLessThanOrEqual(info.total)
      expect(info.migrated, layer).toBeLessThanOrEqual(info.total)
      expect(info.unstarted, layer).toBeLessThanOrEqual(info.exposed)
      expect(info.uses.filter((u) => u.exposed).length, layer).toBeLessThanOrEqual(info.exposed)
    }
    expect(exposureLevel(0, 0, 5)).toBe('none')
    // Exposed, but every migration has started: an outline ring, never no ring.
    expect(exposureLevel(5, 0, 5)).toBe('exposed')
    expect(exposureLevel(5, 1, 5)).toBe('low')
    expect(exposureLevel(5, 2, 5)).toBe('medium')
    expect(exposureLevel(5, 4, 5)).toBe('high')
    // The levels must tell kinds of site apart, or the colours say nothing.
    expect(new Set(Object.values(crypto).map((c) => c.level)).size).toBeGreaterThanOrEqual(3)
  })

  it('shows mechanism names a visitor can read, with a break and an AI outcome for each layer', () => {
    for (const [layer, info] of Object.entries(crypto)) {
      for (const u of info.uses) {
        expect(u.today.join(' '), layer).not.toMatch(/-sig|-kex/)
        // Every mechanism is named in words, e.g. 'ML-DSA signatures', never a bare id.
        for (const m of [...u.today, ...u.fix]) expect(m, layer).toMatch(/ /)
      }
      if (GLOBE_LAYER_LINKS[layer].room === null) continue
      // Shipping's City scene is about a customs declaration, which the voyage does not make.
      if (GLOBE_LAYER_LINKS[layer].noScene?.includes('quantum'))
        expect(info.quantum, layer).toBeUndefined()
      else expect(info.quantum?.impact, layer).toBeTruthy()
      expect(info.ai?.impact, layer).toMatch(/\bAI (finds|helps|imitates)\b/)
    }
  })

  it('names every mechanism family in the site vocabulary in words', () => {
    for (const m of CRYPTO_MECHANISMS) {
      const name = mechanism(m.family)
      expect(name, m.family).toMatch(/ (signatures|key exchange|encryption|hashing|commitments)$/)
      expect(name, m.family).not.toMatch(/-sig|-kex/)
    }
    expect(mechanism('RSA-kex')).toBe('RSA key exchange')
    expect(mechanism('SLH-DSA')).toBe('SLH-DSA signatures')
  })

  it('ties each kind of site to a fitting room and services', () => {
    // Coal, gas and renewable plants have no customers' meters: their scene is about remote control.
    for (const l of ['coal-generation', 'gas-generation', 'renewable-generation'])
      for (const scene of [crypto[l].normal, crypto[l].quantum]) {
        expect(scene?.impact, l).toMatch(/control/)
        expect(`${scene?.indicator} ${scene?.impact}`, l).not.toMatch(/\bmeters?\b|billing/i)
      }
    expect(crypto['hydro-generation'].uses.map((u) => u.id)).toEqual(['water-dams'])
    expect(crypto['certificate-authorities'].uses.map((u) => u.id)).toContain('it-webpki')
    // A layer whose building has several rooms names one, or says none fits.
    for (const [layer, link] of Object.entries(GLOBE_LAYER_LINKS)) {
      const b = ALL_BUILDINGS.find((x) => x.id === link.building)!
      if (b.rooms.length > 1) expect(link.room !== undefined, layer).toBe(true)
    }
  })

  it('never leaves an exposed kind of site without a ring, except where its note says why', () => {
    for (const [layer, info] of Object.entries(crypto)) {
      if (GLOBE_LAYER_LINKS[layer].noRing) {
        expect(info.note, layer).toMatch(/no ring/)
        continue
      }
      if (info.exposed > 0) expect(info.level, layer).not.toBe('none')
    }
    // Defence services are exposed and at most drafted: a filled ring, not an outline.
    expect(crypto['defense-naval'].level).toMatch(/^(high|medium|low)$/)
  })

  it('lists the Threats page records of the linked building, with links', () => {
    expect(crypto['banking-payments'].threats.length).toBeGreaterThan(0)
    for (const [layer, info] of Object.entries(crypto)) {
      expect(info.threats.length, layer).toBeLessThanOrEqual(4)
      for (const r of info.threats) expect(r.href, layer).toBe(`/threats?open=${r.id}`)
    }
  })

  it('says when a service has no public-key cryptography to replace', () => {
    const entropy = crypto.hsm.uses.find((u) => u.id === 'hsm-entropy')
    if (entropy) expect(entropy.status).toMatch(/no public-key/)
  })

  it('gives every City building with a real-world counterpart a way to the Globe', () => {
    const without = CITY_BUILDINGS.filter((b) => !globeLayersOf(b.id).length).map((b) => b.id)
    expect(without).toEqual([])
  })

  it('counts a drafted standard as not started', () => {
    const drafted = loadIndustryLandscape().useCases.map((u) => ({
      ...u,
      migrationStatus: 'draft' as const,
    }))
    for (const [layer, info] of Object.entries(globeCrypto(drafted)))
      expect(info.unstarted, layer).toBe(info.exposed)
  })
})
