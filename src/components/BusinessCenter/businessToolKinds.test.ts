// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { CHIP_FAMILIES } from '@/components/grammar'
import { ARCHETYPE_SLOTS } from '@/components/grammar'
import { OUTPUT_KIND_BY_EVIDENCE_CLASS, businessToolEvidence } from '@/data/businessToolEvidence'

const byId = (id: string) => BUSINESS_TOOLS.find((t) => t.id === id)!

describe('Output kind and archetype are fields of the tool record', () => {
  it('gives every tool one of the five Output-kind words', () => {
    const words = Object.keys(CHIP_FAMILIES.outputKind)
    expect(words).toHaveLength(5)
    for (const tool of BUSINESS_TOOLS) expect(words).toContain(tool.outputKind)
  })

  it('agrees with the evidence class the notice line and its More text come from', () => {
    for (const tool of BUSINESS_TOOLS) {
      const evidence = businessToolEvidence(tool.id)!
      expect(OUTPUT_KIND_BY_EVIDENCE_CLASS[evidence.evidenceClass], tool.id).toBe(tool.outputKind)
      expect(evidence.label, tool.id).toBe(tool.outputKind)
    }
  })

  it('applies the four corrections of the handoff (7.3)', () => {
    expect(byId('accelerated-execution-profile').outputKind).toBe('Draft document')
    expect(byId('deployment-playbook').outputKind).toBe('Evidence organiser')
    expect(byId('crypto-api-refactor-audit').outputKind).toBe('Design worksheet')
    expect(byId('crqc-scenario').outputKind).toBe('Scenario model')
  })

  it('counts the kinds as the measured inventory does, with the owner’s Design worksheet', () => {
    const counts: Record<string, number> = {}
    for (const t of BUSINESS_TOOLS) counts[t.outputKind] = (counts[t.outputKind] ?? 0) + 1
    expect(counts).toEqual({
      Worksheet: 10,
      'Evidence organiser': 9,
      'Draft document': 6,
      'Design worksheet': 7,
      'Scenario model': 5,
    })
  })

  it('has the eight archetypes in the counts of the handoff (6, 7, 4, 6, 4, 6, 2, 2)', () => {
    const count = (a: string) => BUSINESS_TOOLS.filter((t) => t.archetype === a).length
    expect(BUSINESS_TOOLS).toHaveLength(37)
    expect({
      scenarioModel: count('scenarioModel'),
      register: count('register'),
      matrix: count('matrix'),
      checklist: count('checklist'),
      guidedPlanner: count('guidedPlanner'),
      documentDrafter: count('documentDrafter'),
      timeline: count('timeline'),
      scorecard: count('scorecard'),
    }).toEqual({
      scenarioModel: 6,
      register: 7,
      matrix: 4,
      checklist: 6,
      guidedPlanner: 4,
      documentDrafter: 6,
      timeline: 2,
      scorecard: 2,
    })
    for (const tool of BUSINESS_TOOLS) expect(ARCHETYPE_SLOTS[tool.archetype]).toBeDefined()
  })
})
