// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { GanttDetailPopover } from './GanttDetailPopover'
import type { TimelinePhase } from '../../types/timeline'

// A chart bar opens its record in the one record viewer, with the Timeline page's Reading notes
// (closed items, as on the page). The enrichment lookup is mocked so this doesn't depend on real
// doc-enrichment markdown.
vi.mock('react-dom', async () => {
  const actual = await vi.importActual('react-dom')
  return {
    ...actual,
    createPortal: (node: React.ReactNode) => node,
  }
})

const { mockEnrichment, ENRICHMENT_KEY } = vi.hoisted(() => {
  const key = 'Test Country:Test Agency — Quantum-Safe Discovery'
  const enrichment = {
    mainTopic: 'Quantum-safe migration overview',
    pqcAlgorithms: [],
    quantumThreats: [],
    migrationTimeline: null,
    regionsAndBodies: null,
    leadersContributions: [],
    pqcProducts: [],
    protocols: [],
    infrastructureLayers: [],
    standardizationBodies: [],
    complianceFrameworks: [],
    classicalAlgorithms: [],
    keyTakeaways: [],
    securityLevels: [],
    hybridApproaches: [],
    performanceConsiderations: [],
    targetAudience: [],
    implementationPrereqs: [],
    relevantFeatures: [],
    implementationAttackSurface: [],
    cryptoDiscovery: [],
    testingValidation: [],
    qkdProtocols: [],
    qrngEntropy: [],
    constrainedDeviceIoT: [],
    supplyChainRisk: [],
    deploymentComplexity: [],
    financialBusinessImpact: [],
    organizationalReadiness: [],
    // timeline-specific dimensions — what TimelineAnalysisPanel renders
    phaseClassification:
      'Classified as Discovery because the country published an initial assessment.',
    mandateLevel: 'Mandatory',
    sectorApplicability: ['Finance', 'Government'],
    migrationUrgency: 'Critical',
    phaseTransition: null,
    historicalSignificance: null,
    implementationDates: [] as string[],
    successorDependencies: null,
  }
  return { mockEnrichment: enrichment, ENRICHMENT_KEY: key }
})

vi.mock('../../data/timelineEnrichmentData', () => ({
  timelineEnrichments: { [ENRICHMENT_KEY]: mockEnrichment },
  hasSubstantiveEnrichment: (e: { mainTopic?: string; mandateLevel?: string | null } | undefined) =>
    !!(e && (e.mainTopic || e.mandateLevel)),
  getTimelineEnrichmentKey: (countryName: string, org: string, title: string) =>
    `${countryName}:${org} — ${title}`,
  getTimelineEnrichment: (
    _id: string | undefined,
    countryName: string,
    org: string,
    title: string
  ) => ({ [ENRICHMENT_KEY]: mockEnrichment })[`${countryName}:${org} — ${title}`],
  timelineLibraryLinks: () => [],
}))

describe('GanttDetailPopover — reading notes', () => {
  const mockPhase: TimelinePhase = {
    startYear: 2024,
    endYear: 2026,
    phase: 'Discovery',
    type: 'Phase',
    title: 'Quantum-Safe Discovery',
    description: 'Initial assessment of quantum threats',
    events: [
      {
        startYear: 2024,
        endYear: 2026,
        phase: 'Discovery',
        type: 'Phase',
        title: 'Quantum-Safe Discovery',
        description: 'Initial assessment',
        orgName: 'Test Agency',
        orgFullName: 'Test Agency',
        countryName: 'Test Country',
        flagCode: 'tc',
        sourceUrl: 'https://example.com/source',
        sourceDate: '2024-01-15',
        entityType: 'government',
      },
    ],
  }

  const onClose = vi.fn()

  it('offers the study notes as the Timeline page does: closed Reading notes with their caveat', () => {
    render(
      <MemoryRouter>
        <GanttDetailPopover isOpen={true} onClose={onClose} phase={mockPhase} />
      </MemoryRouter>
    )
    const viewer = screen.getByRole('complementary', { name: 'Record: Quantum-Safe Discovery' })
    expect(within(viewer).getByText('Reading notes')).toBeInTheDocument()
    expect(viewer).toHaveTextContent(/reading aids, not legal applicability findings/i)
    // Each note is one closed item; opening it shows the note's text.
    fireEvent.click(within(viewer).getByRole('button', { name: /Phase rationale/ }))
    expect(
      within(viewer).getByText(
        'Classified as Discovery because the country published an initial assessment.'
      )
    ).toBeVisible()
    fireEvent.click(
      within(viewer).getByRole('button', { name: /Reported mandate characterization/ })
    )
    expect(within(viewer).getByText('Mandatory')).toBeVisible()
  })
})
