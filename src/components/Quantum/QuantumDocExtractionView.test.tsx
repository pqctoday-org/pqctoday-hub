// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { buildQuantumCoverage, type QuantumDocExtraction } from '@/data/quantumFindingTypes'
import { normalizeQuantumArea, QUANTUM_DOCUMENTS } from '@/data/quantumReferencesData'
import { libraryEnrichments } from '@/data/libraryEnrichmentData'
import { QuantumDocExtractionView } from './QuantumDocExtractionView'
import { QuantumRecordViewer } from './QuantumRecordViewer'
import { QuantumView } from './QuantumView'

const SAMPLE_EXTRACTION: QuantumDocExtraction = (() => {
  const findings: QuantumDocExtraction['findings'] = [
    {
      topic: 'scalability',
      side: 'threat',
      direction: 'progress',
      shown: 'Demonstrated 1,121 superconducting physical qubits.',
      when: '2026-11',
      organisation: 'Example Quantum Lab',
      status: 'demonstrated',
      claimSource: 'own work',
      physicalQubits: '1,121 qubits',
      logicalQubits: '48 logical qubits',
      errorRate: '0.1% per round',
      algorithmThreatened: 'RSA-2048',
      resourcesNeeded: '<1M noisy qubits, <1 week',
      crqcExpected: '2033-2038',
      quotes: ['The processor has 1,121 superconducting qubits.'],
      answers: [
        {
          question: 3,
          choice: '',
          answer: '1,121 physical qubits.',
          quotes: ['The processor has 1,121 superconducting qubits.'],
        },
      ],
      reviewedBy: 'owner',
      reviewedAt: '2026-12-12',
    },
    {
      topic: 'scalability',
      side: 'protection',
      direction: 'limitation',
      technology: normalizeQuantumArea('quantum-network'),
      shown: 'Quantum network link required trusted nodes beyond 100 km.',
      when: '2026-10',
      organisation: 'Network Lab',
      status: 'assessment',
      claimSource: 'own work',
      quotes: ['Trusted nodes were required beyond 100 km.'],
      answers: [],
      reviewedBy: 'owner',
      reviewedAt: '2026-12-12',
    },
  ]
  return {
    docId: 'TEST-DOC',
    summary: 'Summary.',
    date: '2026-11',
    topics: ['scalability'],
    findings,
    standard: {
      specifies: 'Key delivery API for QKD networks.',
      version: 'V2.1.1',
      status: 'published',
      quotes: ['Specifies an API between a QKD key manager and applications.'],
    },
    guidance: [
      {
        issuer: 'National Agency',
        whatToDo: 'Prioritize PQC migration over QKD for general internet traffic.',
        deadline: '2030',
        quotes: ['Prioritize PQC migration over QKD.'],
      },
    ],
    coverage: buildQuantumCoverage(findings),
  }
})()

describe('QuantumDocExtractionView', () => {
  it('renders standard, findings with milestone figures, guidance, derived Q&A, and reviewed provenance', () => {
    const { container } = render(<QuantumDocExtractionView extraction={SAMPLE_EXTRACTION} />)
    expect(screen.getByText('What it specifies')).toBeTruthy()
    expect(screen.getByText('Key delivery API for QKD networks.')).toBeTruthy()
    expect(screen.getByText('Threat to cryptography: progress')).toBeTruthy()
    expect(screen.getByText('Protection: limitations')).toBeTruthy()
    expect(screen.getByText('1,121 qubits')).toBeTruthy()
    expect(screen.getByText('48 logical qubits')).toBeTruthy()
    expect(screen.getByText('RSA-2048')).toBeTruthy()
    expect(screen.getByText(/Quantum networks/)).toBeTruthy()
    expect(screen.getByText('What it tells defenders to do')).toBeTruthy()
    expect(screen.getByText('Answers to the questions')).toBeTruthy()
    expect(screen.getByText('How many physical qubits?')).toBeTruthy()
    expect(screen.getByText(/Reviewed by owner \(2026-12-12\)/)).toBeTruthy()
    expect(container.textContent).not.toMatch(/proposed|not yet reviewed/i)
  })

  it('normalizes quantum-network to network', () => {
    expect(normalizeQuantumArea('quantum-network')).toBe('network')
    expect(normalizeQuantumArea('qkd')).toBe('qkd')
    expect(normalizeQuantumArea('unknown')).toBeUndefined()
  })
})

describe('QuantumRecordViewer', () => {
  it('shows existing Library DocumentAnalysis, Learn modules, Trust Score, and primary Open document action', () => {
    const enrichedDoc = QUANTUM_DOCUMENTS.find((d) => Boolean(libraryEnrichments[d.referenceId]))
    expect(enrichedDoc).toBeDefined()
    render(
      <MemoryRouter>
        <QuantumRecordViewer
          doc={enrichedDoc!}
          topics={enrichedDoc!.topics}
          extraction={undefined}
          onClose={() => undefined}
          onAskAssistant={() => undefined}
          onOpenTag={() => undefined}
        />
      </MemoryRouter>
    )
    expect(screen.getByTestId('quantum-viewer-analysis')).toBeTruthy()
    expect(screen.getByTestId('quantum-viewer-trust')).toBeTruthy()
    if (enrichedDoc!.moduleIds.length > 0) {
      expect(screen.getByTestId('quantum-viewer-learn-modules')).toBeTruthy()
    }
    expect(screen.getByText('Open document')).toBeTruthy()
    expect(screen.queryByText('Kept in')).toBeNull()
  })

  it('renders reviewed Quantum findings above existing Library DocumentAnalysis when both exist', () => {
    const enrichedDoc = QUANTUM_DOCUMENTS.find((d) => Boolean(libraryEnrichments[d.referenceId]))
    expect(enrichedDoc).toBeDefined()
    render(
      <MemoryRouter>
        <QuantumRecordViewer
          doc={enrichedDoc!}
          topics={enrichedDoc!.topics}
          extraction={SAMPLE_EXTRACTION}
          onClose={() => undefined}
          onAskAssistant={() => undefined}
          onOpenTag={() => undefined}
        />
      </MemoryRouter>
    )
    const extractionEl = screen.getByTestId('quantum-extraction-view')
    const analysisEl = screen.getByTestId('quantum-viewer-analysis')
    // Reviewed Quantum findings appear before DocumentAnalysis in DOM order
    expect(
      extractionEl.compareDocumentPosition(analysisEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('initializes QuantumView filters from URL query params (?side=protection&area=qkd)', () => {
    render(
      <MemoryRouter initialEntries={['/quantum?side=protection&area=qkd']}>
        <QuantumView />
      </MemoryRouter>
    )
    expect(screen.getAllByText('Protection').length).toBeGreaterThan(0)
    expect(screen.getAllByText('QKD').length).toBeGreaterThan(0)
  })
})
