// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { BUSINESS_TOOLS } from '../businessToolsRegistry'
import { outputKindOf } from './outputKind'

describe('Output kind of each Business tool', () => {
  it('names a kind for every one of the 37 tools', () => {
    expect(BUSINESS_TOOLS).toHaveLength(37)
    for (const tool of BUSINESS_TOOLS) expect(outputKindOf(tool.id), tool.id).toBeDefined()
  })

  it('applies the four corrections of handoff 7.3 and the Design worksheet of O12', () => {
    expect(outputKindOf('accelerated-execution-profile')).toBe('Draft document')
    expect(outputKindOf('deployment-playbook')).toBe('Evidence organiser')
    expect(outputKindOf('crypto-api-refactor-audit')).toBe('Design worksheet')
    expect(outputKindOf('crqc-scenario')).toBe('Scenario model')
  })

  it('counts the kinds as the measured inventory does, with the owner’s Design worksheet', () => {
    const counts: Record<string, number> = {}
    for (const t of BUSINESS_TOOLS) {
      const k = outputKindOf(t.id) ?? 'none'
      counts[k] = (counts[k] ?? 0) + 1
    }
    expect(counts).toEqual({
      Worksheet: 10,
      'Evidence organiser': 9,
      'Draft document': 6,
      'Design worksheet': 7,
      'Scenario model': 5,
    })
  })
})
