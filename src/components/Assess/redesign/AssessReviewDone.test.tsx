// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AssessReview } from './AssessReview'
import { AssessDone } from './AssessDone'
import { summarizeAnswer, type AssessReviewState } from './reviewModel'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { useAssessmentFormStore } from '@/store/useAssessmentFormStore'
import { useAssessmentResultStore } from '../../../store/useAssessmentResultStore'
import type { AssessmentResult } from '../../../hooks/assessmentTypes'

// Minimal-but-real shape twoTrackFromAssess/buildTwoTrackPlan actually read —
// mirrors the mock in assessBridge.test.ts.
const MOCK_ASSESS_RESULT = {
  recommendedActions: [
    {
      priority: 1,
      action: 'Migrate TLS key exchange to ML-KEM',
      category: 'immediate',
      relatedModule: '/migrate',
      cswp39Step: 'inventory',
    },
  ],
  migrationEffort: [],
  hndlRiskWindow: { isAtRisk: true },
  tnflRiskWindow: { isAtRisk: false },
} as unknown as AssessmentResult

const blank = (): AssessReviewState => ({
  industry: '',
  country: '',
  currentCryptoCategories: [],
  cryptoUnknown: false,
  dataSensitivity: [],
  sensitivityUnknown: false,
  complianceRequirements: [],
  complianceUnknown: false,
  cryptoUseCases: [],
  useCasesUnknown: false,
  dataRetention: [],
  retentionUnknown: false,
  credentialLifetime: [],
  credentialLifetimeUnknown: false,
  migrationStatus: '',
  migrationUnknown: false,
  systemCount: '',
  teamSize: '',
  scaleUnknown: false,
  cryptoAgility: '',
  agilityUnknown: false,
  infrastructure: [],
  infrastructureUnknown: false,
  timelinePressure: '',
  timelineUnknown: false,
})

describe('summarizeAnswer', () => {
  it('shows the value and flags smart-default answers', () => {
    expect(summarizeAnswer('industry', { ...blank(), industry: 'Healthcare' })).toEqual({
      text: 'Healthcare',
      isDefault: false,
    })
    const mig = summarizeAnswer('migration', { ...blank(), migrationUnknown: true })
    expect(mig.isDefault).toBe(true)
    expect(mig.text).toMatch(/recommended/i)
    // freely-optional with nothing chosen → "Skipped"
    expect(summarizeAnswer('compliance', blank()).text).toBe('Skipped')
  })

  it('shows the question label for industry retention periods, not the stripped id', () => {
    const text = summarizeAnswer('retention', {
      ...blank(),
      dataRetention: ['2y-pci', '6y-ferpa'],
    }).text
    expect(text).toContain('2 years (sample retention period)')
    expect(text).toContain('6 years (institutional policy example)')
    expect(text).not.toMatch(/2y Pci|6y Ferpa/)
    expect(summarizeAnswer('retention', { ...blank(), dataRetention: ['1-5y'] }).text).toBe(
      '1-5 years'
    )
  })

  it('keeps a readable fallback for a retention id that has no data row', () => {
    expect(
      summarizeAnswer('retention', { ...blank(), dataRetention: ['custom-period'] }).text
    ).toBe('Custom Period')
  })

  it('reads credential lifetime, scale and timeline answers as the questions word them', () => {
    expect(
      summarizeAnswer('credential-lifetime', {
        ...blank(),
        credentialLifetime: ['1-3y', '25-plus'],
      }).text
    ).toBe('1–3 years, 25+ years')
    expect(
      summarizeAnswer('scale', { ...blank(), systemCount: '11-50', teamSize: '200-plus' }).text
    ).toBe('11-50 systems · 200+ engineers')
    expect(summarizeAnswer('timeline', { ...blank(), timelinePressure: 'within-2-3y' }).text).toBe(
      'Regulatory Deadline Within 2-3 Years'
    )
    expect(
      summarizeAnswer('timeline', { ...blank(), timelinePressure: 'internal-deadline' }).text
    ).toBe('Own Target or Distant Deadline')
  })
})

describe('AssessReview', () => {
  beforeEach(() => useAssessmentStore.getState().reset())

  it('lists answers, flags recommended defaults, and generates', async () => {
    const user = userEvent.setup()
    const store = useAssessmentStore.getState()
    store.setIndustry('Finance & Banking')
    store.setCountry('United States')
    store.setMigrationUnknown(true)
    store.setCryptoUnknown(true)
    store.setSensitivityUnknown(true)
    store.setRetentionUnknown(true)
    store.setCredentialLifetimeUnknown(true)
    store.setScaleUnknown(true)
    store.setAgilityUnknown(true)
    store.setTimelineUnknown(true)

    const onGenerate = vi.fn()
    render(
      <AssessReview
        mode="comprehensive"
        onEdit={vi.fn()}
        onBack={vi.fn()}
        onGenerate={onGenerate}
      />
    )

    expect(screen.getByText('Review your answers')).toBeInTheDocument()
    // The table and its phone cards both hold the row (the stylesheet shows one of them).
    expect(screen.getAllByText('What industry are you in?').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Finance & Banking').length).toBeGreaterThan(0)
    // migration answered via "I'm not sure" → Recommended pill
    expect(screen.getAllByText('Recommended').length).toBeGreaterThanOrEqual(1)

    await user.click(screen.getByRole('button', { name: /generate my report/i }))
    expect(onGenerate).toHaveBeenCalled()
  })

  it('will not generate while required questions are blank, and jumps to the first one', async () => {
    const user = userEvent.setup()
    const store = useAssessmentStore.getState()
    // A finished fast-track set moved to the full track: retention and the
    // credential question (and the rest of the readiness block) are still empty.
    store.setIndustry('Finance & Banking')
    store.setCountry('United States')
    store.setCryptoUnknown(true)
    store.setSensitivityUnknown(true)
    store.setMigrationUnknown(true)

    const onGenerate = vi.fn()
    const onEdit = vi.fn()
    render(
      <AssessReview mode="comprehensive" onEdit={onEdit} onBack={vi.fn()} onGenerate={onGenerate} />
    )

    expect(screen.getByRole('status')).toHaveTextContent('5 questions still need an answer')
    const generate = screen.getByRole('button', { name: /generate my report/i })
    expect(generate).toBeDisabled()
    await user.click(generate)
    expect(onGenerate).not.toHaveBeenCalled()

    // Render order puts retention first among the blanks (use-cases is optional).
    await user.click(screen.getByRole('button', { name: /^Answer Data retention/i }))
    expect(onEdit).toHaveBeenCalledWith('retention')
  })

  it('offers no jump and no warning once every required question is answered', () => {
    const store = useAssessmentStore.getState()
    store.setIndustry('Healthcare')
    store.setCountry('United States')
    store.setCryptoUnknown(true)
    store.setSensitivityUnknown(true)
    store.setMigrationUnknown(true)
    render(<AssessReview mode="quick" onEdit={vi.fn()} onBack={vi.fn()} onGenerate={vi.fn()} />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Answer /i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generate my report/i })).toBeEnabled()
  })

  it('edits a specific step', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    render(<AssessReview mode="quick" onEdit={onEdit} onBack={vi.fn()} onGenerate={vi.fn()} />)
    await user.click(screen.getAllByRole('button', { name: /^Edit / })[0])
    expect(onEdit).toHaveBeenCalledWith('industry')
  })

  it('gives every Edit button a question-specific accessible name', () => {
    render(<AssessReview mode="quick" onEdit={vi.fn()} onBack={vi.fn()} onGenerate={vi.fn()} />)
    expect(screen.getAllByRole('button', { name: 'Edit Industry' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('button', { name: 'Edit Jurisdiction' }).length).toBeGreaterThan(0)
  })
})

describe('AssessDone', () => {
  beforeEach(() => {
    useAssessmentResultStore.setState({ lastResult: null })
  })

  // WP5.6 — diagnostic preview (two-track sequencing + indicative maturity).
  it('diagnostics start collapsed and expand on click', async () => {
    const user = userEvent.setup()
    render(
      <AssessDone
        mode="comprehensive"
        onViewReport={vi.fn()}
        onRetake={vi.fn()}
        onContinueToFull={vi.fn()}
        onPlaySimulation={vi.fn()}
      />
    )
    expect(screen.queryByText(/Indicative program maturity/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Diagnostic preview/i }))
    expect(screen.getByText(/Indicative program maturity/i)).toBeInTheDocument()
  })

  it('shows Level 1 Aware (never higher) once an assessment exists, and links to the simulation', async () => {
    const user = userEvent.setup()
    useAssessmentResultStore.setState({ lastResult: MOCK_ASSESS_RESULT })
    const onPlaySimulation = vi.fn()
    render(
      <AssessDone
        mode="comprehensive"
        onViewReport={vi.fn()}
        onRetake={vi.fn()}
        onContinueToFull={vi.fn()}
        onPlaySimulation={onPlaySimulation}
      />
    )
    await user.click(screen.getByRole('button', { name: /Diagnostic preview/i }))
    expect(screen.getByText(/Level 1 — Aware/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /PQC migration simulation/i }))
    expect(onPlaySimulation).toHaveBeenCalled()
  })

  it('shows Level 0 (no assessment) and no two-track section when nothing has been assessed', async () => {
    const user = userEvent.setup()
    render(
      <AssessDone
        mode="comprehensive"
        onViewReport={vi.fn()}
        onRetake={vi.fn()}
        onContinueToFull={vi.fn()}
        onPlaySimulation={vi.fn()}
      />
    )
    await user.click(screen.getByRole('button', { name: /Diagnostic preview/i }))
    expect(screen.getByText(/Level 0 — Unaware/)).toBeInTheDocument()
    expect(screen.queryByText(/Two-track sequencing/i)).not.toBeInTheDocument()
  })

  it('renders the Track A / Track B split from the assessment', async () => {
    const user = userEvent.setup()
    useAssessmentFormStore.setState({
      industry: 'Finance & Banking',
      country: 'United States',
      dataSensitivity: ['high'],
      migrationStatus: 'planning',
      assessmentStatus: 'complete',
    })
    useAssessmentResultStore.setState({
      lastResult: MOCK_ASSESS_RESULT,
      sourceInputKey: JSON.stringify(useAssessmentFormStore.getState().getInput()),
    })
    render(
      <AssessDone
        mode="comprehensive"
        onViewReport={vi.fn()}
        onRetake={vi.fn()}
        onContinueToFull={vi.fn()}
        onPlaySimulation={vi.fn()}
      />
    )
    await user.click(screen.getByRole('button', { name: /Diagnostic preview/i }))
    expect(screen.getByText(/Two-track sequencing/i)).toBeInTheDocument()
    expect(screen.getByText(/Track A — Confidentiality/)).toBeInTheDocument()
    expect(screen.getByText(/Track B — Integrity/)).toBeInTheDocument()
    // HNDL is at risk, TNFL is not → Track A leads.
    expect(screen.getAllByText('Lead')).toHaveLength(1)
  })

  it("does not show a previous run's sequencing while this run is still being computed", async () => {
    const user = userEvent.setup()
    useAssessmentFormStore.setState({
      industry: 'Finance & Banking',
      country: 'United States',
      dataSensitivity: ['high'],
      migrationStatus: 'planning',
      assessmentStatus: 'complete',
    })
    // lastResult belongs to different answers (the previous run)
    useAssessmentResultStore.setState({
      lastResult: MOCK_ASSESS_RESULT,
      sourceInputKey: '{"old":1}',
    })
    render(
      <AssessDone
        mode="comprehensive"
        onViewReport={vi.fn()}
        onRetake={vi.fn()}
        onContinueToFull={vi.fn()}
        onPlaySimulation={vi.fn()}
      />
    )
    await user.click(screen.getByRole('button', { name: /Diagnostic preview/i }))
    expect(screen.queryByText(/Two-track sequencing/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Level 0/)).not.toBeInTheDocument()
  })

  it('fast track foreshadows the locked sections and wires the buttons', async () => {
    const user = userEvent.setup()
    const onViewReport = vi.fn()
    const onContinueToFull = vi.fn()
    render(
      <AssessDone
        mode="quick"
        onViewReport={onViewReport}
        onRetake={vi.fn()}
        onContinueToFull={onContinueToFull}
        onPlaySimulation={vi.fn()}
      />
    )
    expect(screen.getByText(/report sections are still locked/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /continue/i }))
    expect(onContinueToFull).toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: /view my risk report/i }))
    expect(onViewReport).toHaveBeenCalled()
  })

  it('full track shows no lock upsell', () => {
    render(
      <AssessDone
        mode="comprehensive"
        onViewReport={vi.fn()}
        onRetake={vi.fn()}
        onContinueToFull={vi.fn()}
        onPlaySimulation={vi.fn()}
      />
    )
    expect(screen.queryByText(/still locked/i)).not.toBeInTheDocument()
  })
})
