// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ReportContent } from './ReportContent'
import '@testing-library/jest-dom'
import type { AssessmentResult } from '../../hooks/assessmentTypes'
import { usePersonaStore } from '../../store/usePersonaStore'
import { PERSONA_IDS, pathModuleCount } from '../../data/learningPersonas'
import { REFERENCE_ESTATES } from '../../data/assessmentScenarios'

// Mock framer-motion
vi.mock(
  'framer-motion',
  async () => (await import('../../test/mocks/framer-motion')).framerMotionMock
)

// Mock collapsible-section children (always mounted in DOM for print support)
vi.mock('./ReportTimelineStrip', () => ({
  ReportTimelineStrip: () => <div data-testid="report-timeline-strip" />,
}))

vi.mock('./ReportThreatsAppendix', () => ({
  ReportThreatsAppendix: () => <div data-testid="report-threats-appendix" />,
  ASSESS_TO_THREATS_INDUSTRY: { Technology: ['IT Industry / Software'] },
}))

vi.mock('./MigrationToolkit', () => ({
  MigrationToolkit: () => <div data-testid="migration-toolkit" />,
}))

const mockNavigate = vi.fn()
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router')
  return { ...actual, useNavigate: () => mockNavigate }
})

const mockStore = {
  reset: vi.fn(),
  editFromStep: vi.fn(),
  getInput: vi.fn(() => ({
    industry: 'Technology',
    currentCrypto: ['RSA-2048'],
    dataSensitivity: ['high'],
    complianceRequirements: ['FIPS 140-3'],
    migrationStatus: 'not-started' as const,
  })),
  previousRiskScore: null as number | null,
  lastModifiedAt: null as string | null,
  industry: 'Technology',
  country: 'United States',
  dataSensitivity: ['high'],
  currentCrypto: ['RSA-2048'],
  cryptoUnknown: false,
  infrastructure: [] as string[],
  hiddenThreats: [] as string[],
  hideThreat: vi.fn(),
  restoreAllThreats: vi.fn(),
}

vi.mock('../../store/useAssessmentStore', () => ({
  useAssessmentStore: Object.assign(
    (selector?: (s: typeof mockStore) => unknown) => (selector ? selector(mockStore) : mockStore),
    { getState: () => mockStore }
  ),
}))

// Mock URL methods for CSV export
URL.createObjectURL = vi.fn().mockReturnValue('blob:mock-url')
URL.revokeObjectURL = vi.fn() as typeof URL.revokeObjectURL

const baseResult: AssessmentResult = {
  riskScore: 65,
  riskLevel: 'high',
  algorithmMigrations: [
    {
      classical: 'RSA-2048',
      quantumVulnerable: true,
      replacement: 'ML-KEM-768 / ML-DSA-65',
      urgency: 'immediate',
      notes: "Broken by Shor's algorithm.",
    },
    {
      classical: 'AES-256',
      quantumVulnerable: false,
      replacement: 'No change needed',
      urgency: 'long-term',
      notes: 'Quantum-safe.',
    },
  ],
  complianceImpacts: [
    {
      framework: 'FIPS 140-3',
      requiresPQC: true,
      deadline: '2030 (NIST deprecation target)',
      notes: 'CMVP validation will require PQC algorithm support.',
    },
    {
      framework: 'PCI DSS',
      requiresPQC: false,
      deadline: 'No explicit PQC timeline yet',
      notes: 'Payment card industry will follow NIST guidance.',
    },
  ],
  recommendedActions: [
    {
      priority: 1,
      action: 'Migrate 1 quantum-vulnerable algorithm to PQC equivalents.',
      category: 'immediate',
      relatedModule: '/algorithms',
    },
    {
      priority: 2,
      action:
        'Evaluate post-quantum protection for data-at-rest in your highest-sensitivity stores. It cannot undo exposure of data that was already captured, so establish whether that has happened.',
      category: 'short-term',
      relatedModule: '/threats',
    },
    {
      priority: 3,
      action: 'Build PQC awareness across teams.',
      category: 'long-term',
      relatedModule: '/learn',
    },
  ],
  narrative:
    'Your answers for the Technology sector produce an educational priority index of 65/100 (high).',
  generatedAt: '2026-02-16T00:00:00.000Z',
}

const renderReport = (result = baseResult) =>
  render(
    <MemoryRouter>
      <ReportContent result={result} />
    </MemoryRouter>
  )

describe('ReportContent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      writable: true,
      configurable: true,
    })
  })

  describe('header', () => {
    it('renders the methodology info button', () => {
      renderReport()
      expect(screen.getByRole('button', { name: /How this report works/i })).toBeInTheDocument()
    })

    it('renders the generated date from result', () => {
      renderReport()
      expect(screen.getByText(/Generated on.*2026/)).toBeInTheDocument()
    })
  })

  describe('risk gauge', () => {
    it('renders SVG gauge with accessible label', () => {
      renderReport()
      expect(
        screen.getByRole('img', { name: /Risk score: 65 out of 100.*High Risk/ })
      ).toBeInTheDocument()
    })

    it('displays the risk level label', () => {
      renderReport()
      expect(screen.getByText(/High Risk/)).toBeInTheDocument()
    })

    it('displays the narrative', () => {
      renderReport()
      expect(screen.getByText(/Technology sector.*65\/100/)).toBeInTheDocument()
    })

    it('with a persona selected: verdict shows personaNarrative, risk score shows the neutral narrative — never the same text twice', () => {
      usePersonaStore.getState().setPersona('architect')
      try {
        renderReport({
          ...baseResult,
          personaNarrative: 'Architect-specific take on this exact result.',
        })
        expect(
          screen.getByText('Architect-specific take on this exact result.')
        ).toBeInTheDocument()
        expect(screen.getByText(/Technology sector.*65\/100/)).toBeInTheDocument()
        expect(screen.queryAllByText('Architect-specific take on this exact result.')).toHaveLength(
          1
        )
      } finally {
        usePersonaStore.getState().setPersona(null)
      }
    })

    it('renders correct label for low risk', () => {
      renderReport({ ...baseResult, riskScore: 10, riskLevel: 'low' })
      expect(screen.getByText(/Low Risk/)).toBeInTheDocument()
    })

    it('renders correct label for critical risk', () => {
      renderReport({ ...baseResult, riskScore: 95, riskLevel: 'critical' })
      expect(screen.getByText(/Critical Risk/)).toBeInTheDocument()
    })

    it('renders correct label for medium risk', () => {
      renderReport({ ...baseResult, riskScore: 45, riskLevel: 'medium' })
      expect(screen.getByText(/Medium Risk/)).toBeInTheDocument()
    })
  })

  describe('algorithm migration table', () => {
    it('renders the section heading', () => {
      renderReport()
      expect(screen.getAllByText('Candidate Algorithm Transitions').length).toBeGreaterThanOrEqual(
        1
      )
    })

    it('shows algorithm names', () => {
      renderReport()
      expect(screen.getByText('RSA-2048')).toBeInTheDocument()
      expect(screen.getByText('AES-256')).toBeInTheDocument()
    })

    it('shows PQC replacement', () => {
      renderReport()
      expect(screen.getByText('ML-KEM-768 / ML-DSA-65')).toBeInTheDocument()
    })

    it('marks vulnerable algorithms with Yes', () => {
      renderReport()
      expect(screen.getAllByText('Yes')).toHaveLength(1)
    })

    it('marks safe algorithms with No', () => {
      renderReport()
      expect(screen.getAllByText('No')).toHaveLength(1)
    })

    it('hides section when no algorithm migrations', () => {
      renderReport({ ...baseResult, algorithmMigrations: [] })
      expect(screen.queryByText('Algorithm Migration Priority')).not.toBeInTheDocument()
    })
  })

  describe('compliance impact', () => {
    it('renders the section heading', () => {
      renderReport()
      expect(screen.getAllByText('Compliance Impact').length).toBeGreaterThanOrEqual(1)
    })

    it('shows framework names', () => {
      renderReport()
      // FIPS 140-3 may also appear in the applicability panel for Technology/US
      // and in the QRA compliance-mapping table, so allow ≥1 occurrence; PCI DSS
      // appears in both the Compliance Impact section and the QRA table.
      expect(screen.getAllByText('FIPS 140-3').length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText('PCI DSS').length).toBeGreaterThanOrEqual(1)
    })

    it('shows PQC Required badge for required frameworks', () => {
      renderReport()
      // Rendered in both the Compliance Impact section and the QRA compliance map.
      expect(screen.getAllByText('Source states PQC required').length).toBeGreaterThanOrEqual(1)
    })

    it('shows No PQC mandate badge for non-required frameworks', () => {
      renderReport()
      // Rendered in both the Compliance Impact section and the QRA compliance map.
      expect(screen.getAllByText('No PQC mandate yet').length).toBeGreaterThanOrEqual(1)
    })

    it('shows deadline information', () => {
      renderReport()
      expect(screen.getAllByText(/2030/).length).toBeGreaterThanOrEqual(1)
    })

    it('hides section when no compliance impacts', () => {
      renderReport({ ...baseResult, complianceImpacts: [] })
      expect(screen.queryByText('Compliance Impact')).not.toBeInTheDocument()
    })

    it('names the frameworks that were left out', () => {
      renderReport({
        ...baseResult,
        omittedCompliance: ['DORA (EU Digital Operational Resilience)'],
      })
      expect(screen.getByTestId('compliance-omitted')).toHaveTextContent(
        'DORA (EU Digital Operational Resilience)'
      )
    })

    it('shows no left-out line when nothing was left out', () => {
      renderReport()
      expect(screen.queryByTestId('compliance-omitted')).not.toBeInTheDocument()
    })

    it('still shows the section, with the left-out line, when every selected framework was left out', () => {
      renderReport({
        ...baseResult,
        complianceImpacts: [],
        omittedCompliance: ['DORA (EU Digital Operational Resilience)'],
      })
      expect(screen.getAllByText('Compliance Impact').length).toBeGreaterThanOrEqual(1)
      expect(screen.getByTestId('compliance-omitted')).toBeInTheDocument()
    })
  })

  describe('recommended actions', () => {
    it('renders the section heading', () => {
      renderReport()
      expect(screen.getAllByText('Recommended Actions').length).toBeGreaterThanOrEqual(1)
    })

    it('renders all actions', () => {
      renderReport()
      expect(screen.getAllByText(/quantum-vulnerable/).length).toBeGreaterThanOrEqual(1)
      expect(
        screen.getAllByText(/Evaluate post-quantum protection for data-at-rest/).length
      ).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText(/awareness/).length).toBeGreaterThanOrEqual(1)
    })

    it('displays action category labels', () => {
      renderReport()
      expect(screen.getByText('immediate')).toBeInTheDocument()
      expect(screen.getByText('short-term')).toBeInTheDocument()
      expect(screen.getByText('long-term')).toBeInTheDocument()
    })

    it('renders Explore links for each action', () => {
      renderReport()
      const links = screen.getAllByText('Explore')
      expect(links).toHaveLength(3)
    })

    it('goes to each top action\u2019s own route from its Open button', () => {
      renderReport()
      const hero = screen.getByRole('heading', { name: 'Do this first' }).closest('section')!
      const buttons = within(hero).getAllByRole('button', { name: /^Open / })
      expect(buttons).toHaveLength(3)
      fireEvent.click(buttons[0])
      expect(mockNavigate).toHaveBeenCalledWith('/algorithms')
    })

    it('falls back to the recommended actions section when an action names no route', () => {
      renderReport({
        ...baseResult,
        recommendedActions: [{ ...baseResult.recommendedActions[0], relatedModule: '' }],
      })
      const scroll = vi.fn()
      Element.prototype.scrollIntoView = scroll
      const hero = screen.getByRole('heading', { name: 'Do this first' }).closest('section')!
      fireEvent.click(within(hero).getByRole('button', { name: /^Open / }))
      expect(scroll).toHaveBeenCalled()
    })
  })

  describe('action buttons', () => {
    // Share is no longer one of these — it lives ONLY in the global top bar
    // (2026-08-27 remediation). Its exact-result encoding is covered by
    // ReportView.share.test.tsx, which tests the surviving mechanism
    // (ReportView's usePageActionsStore registration) directly.
    it('renders all four action buttons', () => {
      renderReport()
      expect(screen.getByText('Print / Save as PDF')).toBeInTheDocument()
      expect(screen.getByText('Export CSV')).toBeInTheDocument()
      expect(screen.queryByText('Engineering migration plan (ZIP)')).not.toBeInTheDocument()
      expect(screen.getByText('Edit Answers')).toBeInTheDocument()
      expect(screen.getByText('Start Over')).toBeInTheDocument()
    })

    it.each(['developer', 'ops'] as const)(
      'offers %s the PDF and CSV, not the executive brief or board pack',
      (persona) => {
        usePersonaStore.getState().setPersona(persona)
        try {
          renderReport()
          expect(screen.getByText('Download report (PDF)')).toBeInTheDocument()
          expect(screen.getByText('Export CSV')).toBeInTheDocument()
          expect(screen.queryByText('Print Executive Brief')).not.toBeInTheDocument()
          expect(screen.queryByText(/Board Pack/)).not.toBeInTheDocument()
          expect(screen.getByText('Engineering migration plan (ZIP)')).toBeInTheDocument()
        } finally {
          usePersonaStore.getState().setPersona(null)
        }
      }
    )

    it('offers a researcher the PDF and CSV only: no executive brief, board pack or engineering plan', () => {
      usePersonaStore.getState().setPersona('researcher')
      try {
        renderReport()
        expect(screen.getByText('Download report (PDF)')).toBeInTheDocument()
        expect(screen.getByText('Export CSV')).toBeInTheDocument()
        expect(screen.queryByText('Print Executive Brief')).not.toBeInTheDocument()
        expect(screen.queryByText(/Board Pack/)).not.toBeInTheDocument()
        expect(screen.queryByText('Engineering migration plan (ZIP)')).not.toBeInTheDocument()
      } finally {
        usePersonaStore.getState().setPersona(null)
      }
    })

    it.each(PERSONA_IDS)('states the %s learning path in the shared module count', (persona) => {
      usePersonaStore.getState().setPersona(persona)
      try {
        renderReport()
        expect(
          screen.getByText(new RegExp(`learning path — ${pathModuleCount(persona)} modules,`))
        ).toBeInTheDocument()
      } finally {
        usePersonaStore.getState().setPersona(null)
      }
    })

    it('calls window.print when Print / Save as PDF is clicked', () => {
      const printMock = vi.fn()
      vi.spyOn(window, 'print').mockImplementation(printMock)
      renderReport()
      fireEvent.click(screen.getByText('Print / Save as PDF'))
      expect(printMock).toHaveBeenCalledOnce()
      vi.restoreAllMocks()
    })

    it('triggers CSV download when Export CSV is clicked', () => {
      renderReport()
      fireEvent.click(screen.getByText('Export CSV'))
      expect(URL.createObjectURL).toHaveBeenCalledOnce()
      expect(URL.revokeObjectURL).toHaveBeenCalledOnce()
    })

    it('calls editFromStep(0) and navigates to /assess when Edit Answers is clicked', () => {
      renderReport()
      fireEvent.click(screen.getByText('Edit Answers'))
      expect(mockStore.editFromStep).toHaveBeenCalledWith(0)
      expect(mockNavigate).toHaveBeenCalledWith('/assess')
    })

    it('calls reset and navigates to /assess when Start Over is clicked', () => {
      renderReport()
      fireEvent.click(screen.getByText('Start Over'))
      expect(mockStore.reset).toHaveBeenCalledOnce()
      expect(mockNavigate).toHaveBeenCalledWith('/assess')
    })
  })

  describe('reference-estate banner', () => {
    const estate = REFERENCE_ESTATES[0]
    const withProfile = (scenarioEstateId?: string): AssessmentResult => ({
      ...baseResult,
      assessmentProfile: {
        industry: 'Technology',
        algorithmsSelected: [],
        algorithmUnknown: false,
        sensitivityLevels: ['high'],
        sensitivityUnknown: false,
        complianceFrameworks: [],
        complianceUnknown: false,
        migrationStatus: 'planning',
        migrationUnknown: false,
        mode: 'quick',
        useCasesUnknown: false,
        retentionUnknown: false,
        credentialLifetimeUnknown: false,
        infrastructureUnknown: false,
        agilityUnknown: false,
        vendorUnknown: false,
        scaleUnknown: false,
        timelineUnknown: false,
        ...(scenarioEstateId ? { scenarioEstateId } : {}),
      },
    })
    const live = mockStore as unknown as { scenarioEstateId?: string | null }

    it('comes from the result itself, so a reload or another tab keeps it', () => {
      live.scenarioEstateId = null
      renderReport(withProfile(estate.id))
      expect(screen.getByText(`Reference estate: ${estate.label}`)).toBeInTheDocument()
    })

    it('comes from a shared link too, whatever the recipient has loaded', () => {
      live.scenarioEstateId = null
      render(
        <MemoryRouter>
          <ReportContent result={withProfile(estate.id)} sharedView={{ persona: null }} />
        </MemoryRouter>
      )
      expect(screen.getByText(`Reference estate: ${estate.label}`)).toBeInTheDocument()
    })

    it('falls back to the live estate for a result computed before profiles carried it', () => {
      live.scenarioEstateId = estate.id
      try {
        renderReport(withProfile())
        expect(screen.getByText(`Reference estate: ${estate.label}`)).toBeInTheDocument()
      } finally {
        live.scenarioEstateId = null
      }
    })

    it('never labels a recipient’s shared report from the recipient’s own estate', () => {
      live.scenarioEstateId = estate.id
      try {
        render(
          <MemoryRouter>
            <ReportContent result={withProfile()} sharedView={{ persona: null }} />
          </MemoryRouter>
        )
        expect(screen.queryByText(/Reference estate:/)).not.toBeInTheDocument()
      } finally {
        live.scenarioEstateId = null
      }
    })
  })
})
