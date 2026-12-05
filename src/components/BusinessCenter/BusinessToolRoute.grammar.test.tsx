// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { businessToolEvidence } from '@/data/businessToolEvidence'
import { getBusinessCapabilityChecklist } from '@/data/businessCapabilityChecklists'

describe('Business Tools visual grammar coverage (Wave 2 Batch 1)', () => {
  it('provides real decision, takeaway, evidence, and production-tool capability for all 37 Business Tools', () => {
    expect(BUSINESS_TOOLS.length).toBeGreaterThanOrEqual(37)
    for (const tool of BUSINESS_TOOLS) {
      expect(tool.description.trim().length, `${tool.id} description`).toBeGreaterThan(15)
      expect(tool.goodAnswer.trim().length, `${tool.id} goodAnswer`).toBeGreaterThan(15)
      const ev = businessToolEvidence(tool.id)
      expect(ev, `${tool.id} evidence`).toBeDefined()
      expect(ev?.proves.trim().length, `${tool.id} proves`).toBeGreaterThan(15)
      expect(ev?.doesNotProve.trim().length, `${tool.id} doesNotProve`).toBeGreaterThan(15)
      const cap = getBusinessCapabilityChecklist(tool.id)
      expect(cap, `${tool.id} capability checklist`).toBeDefined()
      expect(
        cap?.evaluationCriteria.trim().length,
        `${tool.id} evaluationCriteria`
      ).toBeGreaterThan(15)
    }
  })
})
