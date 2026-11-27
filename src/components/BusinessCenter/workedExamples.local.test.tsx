// SPDX-License-Identifier: AGPL-3.0-only
/**
 * B8: the numbers a worked example quotes equal the live calculation for the sample. The KPI
 * dashboard's example fills its scores from the same functions the dashboard uses, and this test
 * compares them with what the real dashboard shows after "Load sample baseline".
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { KPIDashboardBuilder } from '@/components/PKILearning/modules/PQCGovernance/components/KPIDashboardBuilder'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { hasWorkedExampleTokens, resolveWorkedExample } from '@/data/workedExamples'
import { OVERALL_SCORE_MIN_COVERAGE } from '@/components/PKILearning/common/executive/scorecardCoverage'

const addExecutiveDocument = vi.fn()
const pushRiskScoreSnapshot = vi.fn()
const storeState = {
  addExecutiveDocument,
  pushRiskScoreSnapshot,
  kpiHistory: { riskScore: [] },
  artifacts: { executiveDocuments: [] },
}
vi.mock('@/store/useModuleStore', () => ({
  useModuleStore: (selector?: (s: typeof storeState) => unknown) =>
    selector ? selector(storeState) : storeState,
}))

const data: ExecutiveModuleData = {
  threatsByIndustry: new Map(),
  criticalThreatCount: 1,
  totalThreatCount: 4,
  industryThreats: [],
  vendorsByDomain: new Map(),
  fipsValidatedCount: 2,
  pqcReadyCount: 5,
  vendorReadinessWeighted: 0.7,
  vendorReadinessByDomain: new Map(),
  totalProducts: 10,
  frameworks: [],
  frameworksByIndustry: [],
  countryDeadlines: [],
  userCountryData: null,
  assessmentResult: null,
  riskScore: null,
  industry: '',
  country: '',
  complianceSelections: [],
  preBoostScore: null,
  boosts: [],
  hndlRiskWindow: null,
  tnflRiskWindow: null,
  categoryScores: null,
  categoryDrivers: null,
  migrationEffort: [],
  algorithmMigrations: [],
  keyFindings: [],
  assessmentProfile: null,
  myFrameworks: [],
  myProductIds: [],
  myProducts: [],
  myThreatIds: [],
  myThreats: [],
  myTimelineCountries: [],
  myTimelineCountryData: [],
  isAssessmentComplete: false,
  migrationDeadlineYear: null,
}
vi.mock('@/hooks/useExecutiveModuleData', () => ({
  useExecutiveModuleData: () => data,
}))
let persona: string | null = 'executive'
vi.mock('@/store/usePersonaStore', () => ({
  usePersonaStore: (selector: (s: { selectedPersona: string | null }) => unknown) =>
    selector({ selectedPersona: persona }),
}))

const example = (id: string) => BUSINESS_TOOLS.find((t) => t.id === id)!.workedExample!

describe('worked-example numbers come from the live calculation (B8)', () => {
  beforeEach(() => {
    persona = 'executive'
  })

  it('keeps the KPI numbers as tokens in the registry, never as typed digits', () => {
    for (const id of ['kpi-dashboard', 'kpi-tracker']) {
      expect(hasWorkedExampleTokens(example(id)), id).toBe(true)
      expect(example(id), id).not.toMatch(/\b\d+\/100\b/)
    }
  })

  it('quotes the score the dashboard shows for each lens after Load sample baseline', () => {
    const resolved = resolveWorkedExample(example('kpi-dashboard'), data)
    const quoted = [...resolved.matchAll(/(\d+)\/100/g)].map((m) => m[1])
    expect(quoted).toHaveLength(2)

    render(<KPIDashboardBuilder />)
    fireEvent.click(screen.getByRole('button', { name: 'Load sample baseline' }))
    const shown = () =>
      screen
        .getByRole('heading', { name: /Overall Score/ })
        .parentElement!.textContent!.match(/Overall Score(\d+)\/100/)?.[1]
    expect(shown()).toBe(quoted[0])
    fireEvent.click(screen.getByTestId('persona-tab-architect'))
    expect(shown()).toBe(quoted[1])
    // The two lenses weigh the same values differently, so the example is not quoting one number twice.
    expect(quoted[0]).not.toBe(quoted[1])
  })

  it('quotes the coverage a combined score needs from the one constant the scorecards use', () => {
    const resolved = resolveWorkedExample(example('kpi-dashboard'), data)
    expect(resolved).toContain(
      `${Math.round(OVERALL_SCORE_MIN_COVERAGE * 100)}% scored-value coverage`
    )
    expect(resolved).not.toMatch(/\{\{|\}\}/)
  })
})
