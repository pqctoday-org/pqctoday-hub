// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { QRASection } from './QRASection'
import { useReportOwnershipStore } from '../../../store/useReportOwnershipStore'
import { ROLE_CROSSWALK } from '../../../data/roleCrosswalk'
import type { AssessmentInput, AssessmentResult } from '../../../hooks/assessmentTypes'

// framer-motion is pulled in transitively via CollapsibleSection's tree; mock it
// so the section mounts deterministically in jsdom.
vi.mock(
  'framer-motion',
  async () => (await import('../../../test/mocks/framer-motion')).framerMotionMock
)

const input: AssessmentInput = {
  industry: 'Technology',
  currentCrypto: ['RSA-2048'],
  dataSensitivity: ['high'],
  complianceRequirements: ['FIPS 140-3', 'PCI DSS'],
  migrationStatus: 'not-started',
  country: 'United States',
}

const result: AssessmentResult = {
  riskScore: 72,
  riskLevel: 'high',
  algorithmMigrations: [],
  complianceImpacts: [
    {
      framework: 'FIPS 140-3',
      requiresPQC: true,
      deadline: '2030 (NIST deprecation target)',
      notes: 'CMVP validation will require PQC.',
    },
    {
      framework: 'PCI DSS',
      requiresPQC: false,
      deadline: 'No explicit PQC timeline yet',
      notes: 'Will follow NIST guidance.',
    },
  ],
  recommendedActions: [
    {
      priority: 1,
      action: 'Build a cryptographic inventory and CBOM.',
      category: 'immediate',
      relatedModule: '/migrate',
    },
    {
      priority: 2,
      action: 'Pilot ML-KEM in internet-facing TLS.',
      category: 'short-term',
      relatedModule: '/migrate',
    },
  ],
  narrative: 'High quantum risk.',
  generatedAt: '2026-06-13T00:00:00.000Z',
  categoryScores: {
    quantumExposure: 80,
    migrationComplexity: 60,
    regulatoryPressure: 70,
    organizationalReadiness: 30,
  },
  assessmentProfile: { mode: 'comprehensive' } as AssessmentResult['assessmentProfile'],
}

const renderQRA = (overrides?: Partial<AssessmentResult>) =>
  render(
    <MemoryRouter>
      <QRASection input={input} result={{ ...result, ...overrides }} />
    </MemoryRouter>
  )

describe('QRASection', () => {
  beforeEach(() => {
    useReportOwnershipStore.setState({
      programOwner: '',
      budgetOwner: '',
      accountableExecutive: '',
    })
  })

  it('renders the five framework section headings', () => {
    renderQRA()
    expect(screen.getByRole('heading', { name: /Executive Summary/i })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Answer-derived attention map' })
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Prioritized Backlog' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Requirements to verify' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Selected source mapping' })).toBeInTheDocument()
  })

  it('shows the exec-summary headline numbers', () => {
    renderQRA()
    expect(screen.getByText('72 / 100')).toBeInTheDocument()
    expect(screen.getAllByText(/Tier 2/).length).toBeGreaterThanOrEqual(1)
  })

  it('renders the estate heatmap domains', () => {
    renderQRA()
    expect(screen.getByText('Quantum Exposure')).toBeInTheDocument()
    expect(screen.getByText('Organizational Readiness')).toBeInTheDocument()
  })

  it('renders the prioritised backlog with owner selects', () => {
    renderQRA()
    expect(
      screen.getAllByText('Build a cryptographic inventory and CBOM.').length
    ).toBeGreaterThanOrEqual(1)
    // One owner dropdown per backlog item, each with its own accessible name.
    const owners = screen.getAllByRole('button', { name: /Owner for action/i })
    expect(owners).toHaveLength(2)
  })

  it('allows re-assigning a backlog item owner', () => {
    renderQRA()
    const trigger = screen.getByRole('button', { name: 'Owner for action 1' })
    fireEvent.click(trigger)
    const option = screen
      .getAllByRole('option')
      .find((o) => o.textContent === ROLE_CROSSWALK.qrpm.label)
    expect(option, 'qrpm option not offered').toBeTruthy()
    fireEvent.click(option!)
    expect(trigger).toHaveTextContent(ROLE_CROSSWALK.qrpm.label)
  })

  it('renders the program ownership block distinct from per-item owners', () => {
    renderQRA()
    expect(screen.getByText('Program Ownership')).toBeInTheDocument()
    expect(screen.getByLabelText('Program Owner')).toBeInTheDocument()
    expect(screen.getByLabelText('Budget Owner')).toBeInTheDocument()
    expect(screen.getByLabelText('Accountable Executive')).toBeInTheDocument()
  })

  it('persists program ownership input across re-renders (survives store, not just local state)', () => {
    const { unmount } = renderQRA()
    fireEvent.change(screen.getByLabelText('Program Owner'), {
      target: { value: 'Jane Doe, CISO' },
    })
    expect(useReportOwnershipStore.getState().programOwner).toBe('Jane Doe, CISO')
    unmount()
    renderQRA()
    expect(screen.getByLabelText('Program Owner')).toHaveValue('Jane Doe, CISO')
  })

  it('lists regulatory gaps for PQC-required frameworks only', () => {
    renderQRA()
    // The source states a requirement; the self-assessment cannot prove a control gap.
    expect(screen.getByText(/1 selected framework/i)).toBeInTheDocument()
    expect(screen.getByText(/not proven compliance gaps/i)).toBeInTheDocument()
  })

  it('maps all compliance frameworks with obligation badges', () => {
    renderQRA()
    expect(screen.getAllByText('Source states PQC required').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('No PQC mandate yet').length).toBeGreaterThanOrEqual(1)
  })

  it('keeps the heatmap locked on a quick assessment even though coarse scores exist', () => {
    renderQRA({ assessmentProfile: { mode: 'quick' } as AssessmentResult['assessmentProfile'] })
    expect(screen.queryByText('Quantum Exposure')).not.toBeInTheDocument()
    expect(
      screen.getByText(/Estate heatmap needs the comprehensive assessment/i)
    ).toBeInTheDocument()
  })

  it('degrades gracefully when category scores are absent (quick mode)', () => {
    renderQRA({ categoryScores: undefined })
    expect(
      screen.getByText(/Estate heatmap needs the comprehensive assessment/i)
    ).toBeInTheDocument()
  })
})
