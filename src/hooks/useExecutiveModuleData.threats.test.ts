// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'
import { matchesIndustry } from '@/data/industryMatch'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { useExecutiveModuleData } from './useExecutiveModuleData'

describe('threat counts of the business tools', () => {
  it('count attack scenarios only', () => {
    const industry = 'Finance & Banking'
    useAssessmentStore.setState({ industry })
    const { result } = renderHook(() => useExecutiveModuleData())
    const scenarios = threatsData.filter(isThreatScenario)
    expect(scenarios.length).toBeLessThan(threatsData.length)
    expect(result.current.totalThreatCount).toBe(scenarios.length)
    expect(result.current.criticalThreatCount).toBe(
      scenarios.filter((t) => t.criticality === 'Critical' || t.criticality === 'High').length
    )
    expect(result.current.industryThreats).toEqual(
      scenarios.filter((t) => matchesIndustry(t.industry, industry))
    )
    expect([...result.current.threatsByIndustry.values()].flat()).toHaveLength(scenarios.length)
  })
})
