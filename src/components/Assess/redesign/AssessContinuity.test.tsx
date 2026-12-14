// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { AssessViewRedesign } from './AssessViewRedesign'
import { LibraryCBOMBuilder } from '@/components/PKILearning/modules/CryptoMgmtModernization/workshop/LibraryCBOMBuilder'
import { useBusinessMetrics } from '@/components/BusinessCenter/hooks/useBusinessMetrics'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { usePersonaStore } from '@/store/usePersonaStore'

describe('Task 2: Assess → Command Center score sync & 0-answer Full Track guard', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().setPersona('architect')
  })

  it('does not flag Command Center as in-progress when viewing Full Track with 0 answers', () => {
    render(
      <MemoryRouter initialEntries={['/assess']}>
        <AssessViewRedesign />
      </MemoryRouter>
    )
    const fullTrackTab = screen.getByRole('tab', { name: /Full track/i })
    fireEvent.click(fullTrackTab)

    expect(useAssessmentStore.getState().assessmentMode).toBe('comprehensive')
    expect(useAssessmentStore.getState().assessmentStatus).toBe('not-started')

    const { result } = renderHook(() => useBusinessMetrics())
    expect(result.current.assessmentStatus).toBe('not-started')
    expect(result.current.riskScore).toBeNull()
  })

  it('transitions to in-progress once the user answers Step 1 on Full Track', () => {
    render(
      <MemoryRouter initialEntries={['/assess']}>
        <AssessViewRedesign />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('tab', { name: /Full track/i }))
    expect(useAssessmentStore.getState().assessmentStatus).toBe('not-started')

    // Answer Step 1 (Industry)
    const financeOption = screen.getByRole('radio', { name: /Finance & Banking/i })
    fireEvent.click(financeOption)

    expect(useAssessmentStore.getState().assessmentStatus).toBe('in-progress')
  })

  it('updates Command Center risk score immediately after completing Fast Track', async () => {
    const store = useAssessmentStore.getState()
    store.setAssessmentMode('quick')
    store.setIndustry('Finance & Banking')
    store.setCountry('United States')
    store.toggleCryptoCategory('Key Exchange')
    store.toggleCrypto('RSA-2048')
    store.toggleDataSensitivity('high')
    store.setMigrationStatus('not-started')
    await store.markComplete()

    const { result } = renderHook(() => useBusinessMetrics())
    expect(result.current.assessmentStatus).toBe('complete')
    expect(result.current.riskScore).not.toBeNull()
    expect(typeof result.current.riskScore).toBe('number')
    expect(result.current.riskLevel).not.toBeNull()
  })

  it('falls back to lastResult on Command Center when complete even if form input is incomplete', () => {
    useAssessmentStore.setState({
      assessmentStatus: 'complete',
      lastResult: {
        riskScore: 68,
        riskLevel: 'high',
        algorithmMigrations: [],
        complianceImpacts: [],
        recommendedActions: [],
        executiveSummary: 'Sample',
        narrative: '',
        generatedAt: '2026-12-13T00:00:00.000Z',
      },
    })

    const { result } = renderHook(() => useBusinessMetrics())
    expect(result.current.assessmentStatus).toBe('complete')
    expect(result.current.riskScore).toBe(68)
    expect(result.current.riskLevel).toBe('high')
  })

  it('lands a fresh user on the Crypto step of AssessViewRedesign when handoff comes from CBOM Builder', () => {
    render(
      <MemoryRouter initialEntries={['/business/tools/crypto-cbom-builder']}>
        <Routes>
          <Route path="/business/tools/crypto-cbom-builder" element={<LibraryCBOMBuilder />} />
          <Route path="/assess" element={<AssessViewRedesign />} />
        </Routes>
      </MemoryRouter>
    )
    fireEvent.click(screen.getByTestId('cbom-use-in-assess'))

    expect(screen.getByTestId('cbom-seeded-banner')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /What kinds of cryptography do you use\?/i })
    ).toBeInTheDocument()
  })

  it('separates track pill label and metadata with spaces so textContent does not concatenate', () => {
    render(
      <MemoryRouter initialEntries={['/assess']}>
        <AssessViewRedesign />
      </MemoryRouter>
    )
    const fastTab = screen.getByRole('tab', { name: /Fast track/i })
    const fullTab = screen.getByRole('tab', { name: /Full track/i })
    expect(fastTab.textContent).toBe('Fast track · 6 Q · ~3 min')
    expect(fullTab.textContent).toBe('Full track · 13 Q · ~5 min · Recommended for you')
  })
})
