// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { computeAssessment } from './orchestrator'
import { splitComplianceRequirements } from './complianceFilter'
import { getMaxRetentionYears } from './scoring'
import { useAssessmentFormStore } from '@/store/useAssessmentFormStore'
import { industryComplianceConfigs } from '@/data/industryAssessConfig'
import type { AssessmentInput } from '../assessmentTypes'

const QUICK: AssessmentInput = {
  industry: 'Finance & Banking',
  country: 'United States',
  currentCrypto: ['RSA-2048'],
  dataSensitivity: ['high'],
  complianceRequirements: [],
  migrationStatus: 'not-started',
}

describe('additional jurisdictions', () => {
  beforeEach(() => useAssessmentFormStore.getState().reset())

  it('keeps a framework of an additional jurisdiction', () => {
    // Any framework the config lists for the European Union but not for the United States.
    const eu = industryComplianceConfigs.find(
      (f) =>
        f.countries.includes('European Union') &&
        !f.countries.includes('Global') &&
        !f.countries.includes('United States') &&
        splitComplianceRequirements([f.label], QUICK.industry, 'European Union').kept.length === 1
    )!
    const kept = (extra?: string[]) =>
      splitComplianceRequirements([eu.label], QUICK.industry, 'United States', extra).kept
    expect(kept()).toEqual([])
    expect(kept(['European Union'])).toEqual([eu.label])
  })

  it('leaves the main country an exact name, so its horizon is still found', () => {
    const store = useAssessmentFormStore.getState()
    store.setCountry('United States')
    store.toggleAdditionalCountry('European Union')
    expect(useAssessmentFormStore.getState().country).toBe('United States')
    const one = computeAssessment(QUICK)
    const two = computeAssessment({ ...QUICK, additionalCountries: ['European Union'] })
    expect(two.riskScore).toBe(one.riskScore)
    expect(two.assessmentProfile?.country).toBe('United States')
    expect(two.assessmentProfile?.additionalCountries).toEqual(['European Union'])
  })

  it('drops an additional jurisdiction once it becomes the main one', () => {
    useAssessmentFormStore.getState().toggleAdditionalCountry('Canada')
    useAssessmentFormStore.getState().setCountry('Canada')
    expect(useAssessmentFormStore.getState().additionalCountries).toEqual([])
  })
})

describe('the optional shelf-life answer on the fast track', () => {
  it.each(['1-5y', '5-10y', '10-25y', '25-plus'])('%s is a period the scoring knows', (id) => {
    expect(getMaxRetentionYears([id])).toBeGreaterThan(0)
  })

  it('adds the exposure window without turning the run into a full assessment', () => {
    expect(computeAssessment(QUICK).hndlRiskWindow).toBeUndefined()
    const answered = computeAssessment({ ...QUICK, dataRetention: ['25-plus'] })
    expect(answered.hndlRiskWindow?.dataRetentionYears).toBe(30)
    expect(answered.assessmentProfile?.mode).toBe('quick')
  })
})
