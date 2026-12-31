// SPDX-License-Identifier: AGPL-3.0-only
// What a visitor reads in the City's panels never shows a raw field name or an internal value.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PERSONA_IDS } from '@/data/personaIds'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS, CITY_BUILDINGS } from './cityBuildings'
import { BuildingPanel, StoryViewer, UseCaseCard } from './CityPanels'
import { BUILDING_PURPOSE } from './cityPurpose'
import { CITY_STORIES, storiesForBuilding, storiesForUseCase } from './cityStories'
import { buildingThreats } from './cityThreats'
import { roleDecisionForBuilding } from './worldPersona'
import { isQuantumExposed, serviceCounts, serviceCountsInWords } from './worldCrypto'

vi.mock('@/utils/analytics', () => ({ logWorldRoomOpened: vi.fn() }))

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const casesOf = (b: (typeof ALL_BUILDINGS)[number]) =>
  b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is IndustryUseCase => !!u)
const MODES = ['normal', 'quantum', 'ai'] as const

/** Official scheme names that records quote are written with underscores. */
const OFFICIAL_NAMES = /\becdsa_secp256r1_sha256\b|\bPKCS1-v1_5\b/g
/** Raw inside a sentence. `null` and `none` are words too, so those count only as a whole value. */
const RAW_ANYWHERE = /\b(all-of|any-of|none status|not-specified|undefined|NaN|\[object)\b/i
/** Our own field names are lower case; a standard's constants, which records quote, are not. */
const FIELD_NAME = /\b[a-z][a-z0-9]*_[a-z0-9_]+\b/
const RAW_VALUE = /^\s*(null|none|mandated|de-facto|not specified|incident|hndl|hnfl)\s*$/i

function rawText(root: HTMLElement): string[] {
  // Open everything first: what is folded away is read too.
  root
    .querySelectorAll<HTMLElement>('button[aria-expanded="false"]')
    .forEach((el) => fireEvent.click(el))
  const found: string[] = []
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const text = (walk.currentNode.textContent ?? '').replace(OFFICIAL_NAMES, '')
    if (RAW_ANYWHERE.test(text) || FIELD_NAME.test(text) || RAW_VALUE.test(text)) found.push(text)
  }
  return found
}

describe('the City’s panels', () => {
  it('open with what the place does for people and what cryptography protects there', () => {
    for (const b of ALL_BUILDINGS) {
      const purpose = BUILDING_PURPOSE[b.id]
      expect(purpose, b.id).toMatch(/cryptography|digital signature/)
      expect(purpose, b.id).not.toMatch(/CRQC|TLS|SCADA|cutover|Decrypt later/i)
    }
    for (const b of CITY_BUILDINGS)
      expect(BUILDING_PURPOSE[b.id].match(/\.(\s|$)/g), b.id).toHaveLength(1)
  })

  it('show no raw value in a building, in any view or for any role', () => {
    for (const b of ALL_BUILDINGS)
      for (const mode of MODES)
        for (const persona of mode === 'normal' ? PERSONA_IDS : [null]) {
          const cases = casesOf(b)
          const threats = buildingThreats(b, cases)
          const { container, unmount } = render(
            <MemoryRouter>
              <BuildingPanel
                building={b}
                cases={cases}
                broken={isQuantumExposed}
                threats={threats}
                links={[]}
                nameOf={(id) => id}
                certificateCount={0}
                totalBuildings={1}
                unlisted
                mode={mode}
                rolePrompt={roleDecisionForBuilding(persona, cases, threats, 0)}
                storiesFor={storiesForUseCase}
                buildingStories={storiesForBuilding(b.id)}
                openUseCase={() => {}}
                openStory={() => {}}
                onClose={() => {}}
              />
            </MemoryRouter>
          )
          expect(document.querySelector('[data-building-purpose]'), b.id).not.toBeNull()
          expect(rawText(container), `${b.id} ${mode} ${persona}`).toEqual([])
          unmount()
        }
  }, 60_000)

  it('show no raw value in a service', () => {
    const raw = new Set<string>()
    for (const b of CITY_BUILDINGS)
      for (const u of casesOf(b))
        for (const mode of ['quantum', 'ai'] as const) {
          const { container, unmount } = render(
            <MemoryRouter>
              <UseCaseCard
                useCase={u}
                broken={isQuantumExposed(u)}
                mode={mode}
                stories={storiesForUseCase(u.useCaseId)}
                threats={buildingThreats(b, casesOf(b))}
                onBack={() => {}}
                openStory={() => {}}
              />
            </MemoryRouter>
          )
          for (const text of rawText(container)) raw.add(`${u.useCaseId}: ${text}`)
          unmount()
        }
    expect([...raw]).toEqual([])
  }, 60_000)

  it('show no raw value in a story, and say what an illustration is', () => {
    for (const s of CITY_STORIES) {
      const { container, unmount } = render(
        <MemoryRouter>
          <StoryViewer
            story={s}
            useCase={s.useCaseId ? useCases.get(s.useCaseId) : undefined}
            mode="normal"
            onClose={() => {}}
          />
        </MemoryRouter>
      )
      expect(container, s.id).toHaveTextContent(/Illustration/)
      expect(container, s.id).toHaveTextContent(/not a measurement|not on a reported/)
      for (const step of document.querySelectorAll<HTMLElement>('[aria-label^="Step "]')) {
        fireEvent.click(step)
        expect(rawText(container), s.id).toEqual([])
      }
      unmount()
    }
  }, 60_000)
})

describe('a building’s counts', () => {
  it('add up to its services', () => {
    for (const b of CITY_BUILDINGS) {
      const c = serviceCounts(casesOf(b))
      expect(c.exposed + c.moved + c.other, b.id).toBe(c.total)
      expect(c.exposedInPilot, b.id).toBeLessThanOrEqual(c.exposed)
      expect(c.other, b.id).toBeGreaterThanOrEqual(0)
    }
  })

  it('say when one count is part of another', () => {
    const words = (id: string) =>
      serviceCountsInWords(casesOf(ALL_BUILDINGS.find((b) => b.id === id)!))
    expect(words('hospital-pharmacy')).toBe(
      '9 services: all 9 rely on public keys a quantum computer could break; 1 of those 9 is already testing a post-quantum replacement.'
    )
    expect(words('data-centre')).toBe(
      '11 services: up to 8 rely on public keys a quantum computer could break; 2 of those 8 are already testing a post-quantum replacement; 2 already use post-quantum cryptography; 1 lists no such keys.'
    )
  })
})
