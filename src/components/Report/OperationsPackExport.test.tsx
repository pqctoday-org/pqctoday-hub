// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AssessmentResult } from '@/hooks/assessmentTypes'
import { buildOperationsPackData, buildOperationsPackMarkdown } from './operationsPackExportBuilder'
import { OperationsPackExport } from './OperationsPackExport'
import { ReportView } from './ReportView'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import * as exportBundle from '@/services/exportBundle'
import * as analytics from '@/utils/analytics'

const SAMPLE_RESULT: AssessmentResult = {
  riskScore: 74,
  riskLevel: 'high',
  algorithmMigrations: [
    {
      classical: 'RSA-2048',
      quantumVulnerable: true,
      replacement: 'ML-KEM-768 / ML-DSA-65',
      urgency: 'immediate',
      notes: 'Vulnerable to Shor.',
    },
    {
      classical: 'AES-256',
      quantumVulnerable: false,
      replacement: 'Retain AES-256',
      urgency: 'long-term',
      notes: 'Quantum-resistant.',
    },
  ],
  complianceImpacts: [
    {
      framework: 'CNSA 2.0',
      requiresPQC: true,
      deadline: '2030',
      notes: 'NSA guidance for NSS.',
    },
  ],
  recommendedActions: [
    {
      priority: 1,
      action: 'Inventory HSM firmware and TLS endpoints',
      category: 'immediate',
      relatedModule: '/migrate',
    },
  ],
  executiveSummary: 'High quantum exposure.',
  narrative: '',
  generatedAt: '2026-12-13T00:00:00.000Z',
  assessmentProfile: {
    industry: 'Finance & Banking',
    country: 'United States',
    mode: 'quick',
    infrastructure: ['HSM / Hardware'],
  } as unknown as AssessmentResult['assessmentProfile'],
}

describe('Task 3: Operations Pack export & partial-assess resume banner', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    vi.restoreAllMocks()
  })

  it('builds structured JSON and Markdown Operations Pack with HSM, PKI, TLS checklists and timeline', () => {
    const data = buildOperationsPackData(SAMPLE_RESULT, '2026-12-13T12:00:00.000Z')
    expect(data.assessmentSummary.riskScore).toBe(74)
    expect(data.assessmentSummary.vulnerableAlgorithmCount).toBe(1)
    expect(data.checklists.hsm.length).toBeGreaterThanOrEqual(3)
    expect(data.checklists.pki.length).toBeGreaterThanOrEqual(3)
    expect(data.checklists.tls.length).toBeGreaterThanOrEqual(3)
    expect(data.timelineSummary.complianceMilestones[0].framework).toBe('CNSA 2.0')

    const md = buildOperationsPackMarkdown(SAMPLE_RESULT, '2026-12-13T12:00:00.000Z')
    expect(md).toContain('## HSM Operational Checklist')
    expect(md).toContain('## PKI Operational Checklist')
    expect(md).toContain('## TLS & Network Operational Checklist')
    expect(md).toContain('## Timeline & Compliance Summary')
    expect(md).toContain('CNSA 2.0')
    expect(md).toContain('RSA-2048')
  })

  it('triggers Markdown and JSON downloads from OperationsPackExport buttons and logs kind directly', () => {
    const downloadSpy = vi.spyOn(exportBundle, 'downloadBlob').mockImplementation(() => {})
    const logSpy = vi.spyOn(analytics, 'logEvent').mockImplementation(() => {})
    render(<OperationsPackExport result={SAMPLE_RESULT} />)

    fireEvent.click(screen.getByTestId('report-ops-pack-md'))
    expect(downloadSpy).toHaveBeenCalledTimes(1)
    expect(downloadSpy.mock.calls[0][1]).toMatch(/^pqc-operations-pack-\d{4}-\d{2}-\d{2}\.md$/)
    expect(logSpy).toHaveBeenCalledWith('Report', 'Operations Pack Exported', 'md')

    fireEvent.click(screen.getByTestId('report-ops-pack-json'))
    expect(downloadSpy).toHaveBeenCalledTimes(2)
    expect(downloadSpy.mock.calls[1][1]).toMatch(/^pqc-operations-pack-\d{4}-\d{2}-\d{2}\.json$/)
    expect(logSpy).toHaveBeenCalledWith('Report', 'Operations Pack Exported', 'json')
  })

  it('escapes pipe characters in Markdown table cells', () => {
    const pipeResult: AssessmentResult = {
      ...SAMPLE_RESULT,
      complianceImpacts: [
        {
          framework: 'NIST | CNSA',
          requiresPQC: true,
          deadline: '2030 | 2033',
          notes: 'Notes | with pipe',
        },
      ],
      algorithmMigrations: [
        {
          classical: 'RSA|2048',
          quantumVulnerable: true,
          replacement: 'ML-KEM|ML-DSA',
          urgency: 'immediate',
          notes: 'Pipe test',
        },
      ],
    }
    const md = buildOperationsPackMarkdown(pipeResult, '2026-12-13T12:00:00.000Z')
    expect(md).toContain('| NIST \\| CNSA | 2030 \\| 2033 | Yes | Notes \\| with pipe |')
    expect(md).toContain('| RSA\\|2048 | ML-KEM\\|ML-DSA | Yes | immediate |')
  })

  it('shows Resume assessment CTA on /report when in-progress with partial answers (before score)', () => {
    useAssessmentStore.setState({
      assessmentStatus: 'in-progress',
      industry: 'Finance & Banking',
      country: 'United States',
    })
    render(
      <MemoryRouter initialEntries={['/report']}>
        <ReportView />
      </MemoryRouter>
    )
    const links = screen.getAllByRole('link', { name: /Resume assessment/i })
    expect(links.length).toBeGreaterThan(0)
    expect(links[0]).toHaveAttribute('href', '/assess')
  })

  it('shows Resume assessment banner alongside a partial report when in-progress with enough answers', async () => {
    const store = useAssessmentStore.getState()
    store.setAssessmentMode('quick')
    store.setIndustry('Finance & Banking')
    store.setCountry('United States')
    store.toggleCryptoCategory('Key Exchange')
    store.toggleDataSensitivity('high')
    store.setMigrationStatus('planning')
    // Keep status in-progress (not completed yet)
    useAssessmentStore.setState({ assessmentStatus: 'in-progress' })

    render(
      <MemoryRouter initialEntries={['/report']}>
        <ReportView />
      </MemoryRouter>
    )
    const banner = await screen.findByTestId('report-partial-resume-banner')
    expect(banner).toHaveTextContent(/partial report reflects your current answers/i)
    const resumeLink = screen.getByRole('link', { name: /Resume assessment/i })
    expect(resumeLink).toHaveAttribute('href', '/assess')
  })
})
