// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { PERSONA_IDS } from '@/data/learningPersonas'
import { ALL_BUILDINGS, type CityBuilding } from './cityBuildings'
import { matchesQuantumFocus } from './worldCrypto'
import { buildingDecisionTakeaway, learningFrameForBuilding } from './worldNext'
import { personaBuildingIds, roleDecisionForBuilding } from './worldPersona'

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const casesOf = (b: CityBuilding) =>
  b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is NonNullable<typeof u> => !!u)

describe('worldPersona and Wave 1/2 helpers', () => {
  it.each(PERSONA_IDS)('resolves priority buildings and decision prompts for %s', (persona) => {
    const ids = personaBuildingIds(persona, ALL_BUILDINGS, casesOf)
    expect(ids.size).toBeGreaterThan(0)
    expect(ids.has('pqc-today')).toBe(false)

    const bank = ALL_BUILDINGS.find((b) => b.id === 'bank')!
    const bankCases = casesOf(bank)
    const prompt = roleDecisionForBuilding(
      persona,
      bank.name,
      bankCases,
      { decryptLater: true, forgeLater: true },
      0,
      bankCases.length
    )
    expect(prompt).not.toBeNull()
    expect(prompt!.decision.length).toBeGreaterThan(20)
  })

  it('classifies Quantum focus sub-lenses accurately', () => {
    const bank = ALL_BUILDINGS.find((b) => b.id === 'bank')!
    const bankCases = casesOf(bank)
    expect(matchesQuantumFocus(bankCases, { decryptLater: true, forgeLater: false }, 'hndl')).toBe(
      true
    )
    expect(matchesQuantumFocus(bankCases, { decryptLater: true, forgeLater: false }, 'hnfl')).toBe(
      false
    )
    expect(matchesQuantumFocus(bankCases, undefined, 'all')).toBe(true)
  })

  it('builds grounded decision takeaways and building-level LearningFrame', () => {
    const bank = ALL_BUILDINGS.find((b) => b.id === 'bank')!
    const bankCases = casesOf(bank)
    const takeaway = buildingDecisionTakeaway(
      bank.name,
      bankCases,
      { decryptLater: true, forgeLater: true, hasCritical: true },
      0,
      bankCases.length,
      'quantum'
    )
    expect(takeaway).toMatch(/Decrypt later/i)

    const frame = learningFrameForBuilding(bank.name, bankCases, bankCases.length)
    expect(frame.shows).toContain('Bank')
    expect(frame.limits).toMatch(/does not inspect/i)
    expect(frame.withYourTools.length).toBeGreaterThan(20)
  })
})
