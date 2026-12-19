// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { PERSONA_IDS } from '@/data/learningPersonas'
import { ALL_BUILDINGS, CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { matchesQuantumFocus } from './worldCrypto'
import { buildingDecisionTakeaway, learningFrameForBuilding } from './worldNext'
import { personaBuildingIds, roleDecisionForBuilding } from './worldPersona'

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const casesOf = (b: CityBuilding) =>
  b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is NonNullable<typeof u> => !!u)

describe('worldPersona and Wave 1/2 helpers', () => {
  it.each(PERSONA_IDS)('resolves priority buildings and decision prompts for %s', (persona) => {
    const ids = personaBuildingIds(persona, ALL_BUILDINGS, casesOf)
    expect(ids.size).toBeGreaterThanOrEqual(8)
    expect(ids.has('pqc-today')).toBe(true)
    expect(ids.has('office-tower-every-organisation')).toBe(true)

    const bank = ALL_BUILDINGS.find((b) => b.id === 'bank')!
    const bankCases = casesOf(bank)
    const prompt = roleDecisionForBuilding(
      persona,
      bank.name,
      bankCases,
      { decryptLater: true, forgeLater: true },
      0,
      bankCases.length,
      bank.id
    )
    expect(prompt).not.toBeNull()
    expect(prompt!.decision.length).toBeGreaterThan(20)
  })

  it('includes essential domain sectors for executive, grc, architect, ops, cert-engineer, and curious', () => {
    const execIds = personaBuildingIds('executive', ALL_BUILDINGS, casesOf)
    expect(execIds.has('bank')).toBe(true)
    expect(execIds.has('data-centre')).toBe(true)
    expect(execIds.has('hospital-pharmacy')).toBe(true)

    const grcIds = personaBuildingIds('grc', ALL_BUILDINGS, casesOf)
    expect(grcIds.has('bank')).toBe(true)
    expect(grcIds.has('shop-till-card')).toBe(true)
    expect(grcIds.has('notary-law-office')).toBe(true)

    const archIds = personaBuildingIds('architect', ALL_BUILDINGS, casesOf)
    expect(archIds.has('telecom-mast-exchange')).toBe(true)
    expect(archIds.has('data-centre')).toBe(true)
    expect(archIds.size).toBeGreaterThan(8)

    const opsIds = personaBuildingIds('ops', ALL_BUILDINGS, casesOf)
    expect(opsIds.has('telecom-mast-exchange')).toBe(true)
    expect(opsIds.has('power-plant-substation')).toBe(true)

    const certIds = personaBuildingIds('cert-engineer', ALL_BUILDINGS, casesOf)
    expect(certIds.has('chip-factory')).toBe(true)
    expect(certIds.has('shop-till-card')).toBe(true)
    expect(certIds.has('government-defence-building')).toBe(true)

    const curiousIds = personaBuildingIds('curious', ALL_BUILDINGS, casesOf)
    for (const b of CITY_BUILDINGS.filter((x) => x.group === 'life')) {
      expect(curiousIds.has(b.id), b.id).toBe(true)
    }
  })

  it('classifies Quantum focus sub-lenses accurately across all exposed sectors', () => {
    // Previously disappearing buildings without published Threat attacks now match their true crypto risk
    for (const id of [
      'airport',
      'container-port',
      'launch-site',
      'shop-till-card',
      'software-company',
      'chip-factory',
      'train-station-railway',
      'water-treatment-plant-dam',
    ]) {
      const b = ALL_BUILDINGS.find((x) => x.id === id)!
      const cases = casesOf(b)
      expect(
        matchesQuantumFocus(cases, undefined, 'hndl') ||
          matchesQuantumFocus(cases, undefined, 'hnfl'),
        id
      ).toBe(true)
    }
    const hospital = ALL_BUILDINGS.find((x) => x.id === 'hospital-pharmacy')!
    expect(
      matchesQuantumFocus(casesOf(hospital), { decryptLater: true, forgeLater: false }, 'hnfl')
    ).toBe(true)
  })

  it('builds grounded decision takeaways and building-level LearningFrame without broken grammar', () => {
    for (const b of CITY_BUILDINGS) {
      const cases = casesOf(b)
      const takeaway = buildingDecisionTakeaway(
        b.name,
        cases,
        { decryptLater: true, forgeLater: true, hasCritical: true },
        0,
        cases.length,
        'quantum',
        b.id
      )
      expect(takeaway).not.toContain('trust services everyone uses services')
      const frame = learningFrameForBuilding(b.name, cases, cases.length, b.id)
      expect(frame.shows).toContain(b.name)
      expect(frame.limits).toMatch(/does not inspect/i)
      expect(frame.withYourTools.length).toBeGreaterThan(20)
    }
  })
})
