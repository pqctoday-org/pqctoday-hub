// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { CURRENT_QUANTUM_COMPUTERS } from '@/components/PKILearning/modules/QuantumThreats/data/quantumConstants'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { libraryData } from '@/data/libraryData'
import { threatsData } from '@/data/threatsData'
import { ALL_BUILDINGS } from './cityBuildings'
import { globeCrypto, GLOBE_LAYER_LINKS } from './globeCrypto'
import { GLOBE_LAYER_OUTCOMES } from './globeLayerOutcomes'
import { globeRecordCards } from './globeRecordCards'

const useCases = loadIndustryLandscape().useCases
const crypto = globeCrypto(useCases)
const scenes = Object.entries(GLOBE_LAYER_OUTCOMES).flatMap(([layer, modes]) =>
  Object.entries(modes).map(([mode, outcome]) => ({ layer, mode, outcome: outcome! }))
)

describe("the Globe's own scenes", () => {
  it('belong to Globe layers whose City room does not describe them', () => {
    for (const layer of Object.keys(GLOBE_LAYER_OUTCOMES)) {
      expect(GLOBE_LAYER_LINKS[layer], layer).toBeTruthy()
      expect(GLOBE_LAYER_LINKS[layer].room, layer).toBeNull()
    }
  })

  it('name a use case of the building the card shows', () => {
    for (const { layer, mode, outcome } of scenes) {
      const building = ALL_BUILDINGS.find((b) => b.id === GLOBE_LAYER_LINKS[layer].building)!
      expect(building.useCaseIds, `${layer} ${mode}`).toContain(outcome.useCaseId)
      expect(
        useCases.some((u) => u.useCaseId === outcome.useCaseId),
        `${layer} ${mode}`
      ).toBe(true)
    }
  })

  it('cite sources that resolve: a Library entry, a published Threats record or an https page', () => {
    for (const { layer, mode, outcome } of scenes) {
      expect(outcome.sources.length, `${layer} ${mode}`).toBeGreaterThan(0)
      for (const s of outcome.sources) {
        const lib = /^\/library\?ref=(.+)$/.exec(s.href)
        const threat = /^\/threats\?open=(.+)$/.exec(s.href)
        if (lib) {
          const id = decodeURIComponent(lib[1])
          expect(
            libraryData.some((l) => l.referenceId === id),
            `${layer} ${mode} ${id}`
          ).toBe(true)
          expect(s.label, id).not.toContain(id)
        } else if (threat) {
          const id = decodeURIComponent(threat[1])
          expect(
            threatsData.some((t) => t.threatId === id),
            `${layer} ${mode} ${id}`
          ).toBe(true)
        } else {
          expect(s.href, `${layer} ${mode}`).toMatch(/^https:\/\//)
          expect(s.label, `${layer} ${mode}`).toMatch(/\(saved \d{1,2} \w{3} \d{4}\)$/)
        }
      }
    }
  })

  it('give quantum scenes a forge-later or decrypt-later attack, and no other mode one', () => {
    for (const { layer, mode, outcome } of scenes) {
      if (mode === 'quantum') expect(outcome.attack, layer).toMatch(/^(forgeLater|decryptLater)$/)
      else expect(outcome.attack, `${layer} ${mode}`).toBeUndefined()
    }
  })

  it('do not claim that origin checks or BGPsec stop route leaks', () => {
    const { normal } = GLOBE_LAYER_OUTCOMES['internet-exchanges']
    expect(normal!.impact).toMatch(/Neither .* designed to stop route leaks/)
  })

  it('keep TLS-based and pre-shared-key protocols apart, and cite forged firmware correctly', () => {
    for (const layer of ['grid-operators', 'grid-interconnectors', 'hydro-generation']) {
      const { normal, quantum } = GLOBE_LAYER_OUTCOMES[layer]
      const dnp3 = normal!.impact.split('. ').find((s) => s.includes('DNP3'))
      expect(dnp3, layer).toMatch(/pre-shared keys/)
      expect(dnp3, layer).not.toMatch(/TLS|X\.509|ECDH/)
      // CRIT-002 is about recorded traffic decrypted later, not about forged signatures.
      const hrefs = quantum!.sources.map((s) => s.href).join(' ')
      expect(hrefs, layer).not.toContain('CRIT-002')
      expect(hrefs, layer).toContain('US-CISA-PQC-OT-2024')
    }
  })

  it('reach the Globe card in place of the missing room outcome', () => {
    for (const { layer, mode, outcome } of scenes) {
      expect(crypto[layer][mode as 'normal' | 'quantum'], `${layer} ${mode}`).toBe(outcome)
    }
    // No AI scene is written without a documented threat.
    for (const layer of Object.keys(GLOBE_LAYER_OUTCOMES))
      expect(crypto[layer].ai, layer).toBeUndefined()
  })
})

describe('record cards for kinds of site with no City building', () => {
  const cards = globeRecordCards()

  it('cover only layers without a City building', () => {
    for (const layer of Object.keys(cards)) expect(GLOBE_LAYER_LINKS[layer], layer).toBeUndefined()
  })

  it('list every quantum computer in the record, with the figures it holds', () => {
    const card = cards['quantum-manufacturer-hq']
    expect(card.items).toHaveLength(CURRENT_QUANTUM_COMPUTERS.length)
    for (const m of CURRENT_QUANTUM_COMPUTERS) {
      const item = card.items!.find((i) => i.label === `${m.vendor}: ${m.name} (${m.year})`)
      expect(item, m.name).toBeTruthy()
      expect(item!.detail).toContain(`${m.physicalQubits.toLocaleString('en-US')} physical qubits`)
    }
    expect(card.links?.[0].href).toBe('/threats')
  })

  it('send the chip-making suppliers to the chip factory', () => {
    for (const layer of ['substrate', 'chip-materials']) {
      expect(cards[layer].building?.id, layer).toBe('chip-factory')
      expect(cards[layer].items, layer).toBeUndefined()
    }
  })
})
