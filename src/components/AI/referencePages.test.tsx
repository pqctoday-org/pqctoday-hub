// SPDX-License-Identifier: AGPL-3.0-only
// The AI and Quantum pages show their lists' own documents and REVIEWED findings only: no
// candidate documents, no sample data, no proposed findings.
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CITY_STORIES } from '@/components/World/cityStories'
import { buildingAiReferences } from '@/components/World/worldNext'
import { AI_ATTACK_RECORDS } from '@/data/aiAttackRecords'
import { findStandard } from '@/data/standardsRegistry'
import { AiView } from './AiView'
import { AiDocExtractionView } from './AiDocExtractionView'
import { QuantumView } from '@/components/Quantum/QuantumView'
import { LibraryViewSkeleton } from '@/components/Library/redesign/LibraryViewSkeleton'
import { usePersonaStore } from '@/store/usePersonaStore'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import { AI_DOCUMENTS, AI_REVIEWED_FINDINGS } from '@/data/aiReferencesData'
import { buildAiCoverage, type AiDocExtraction } from '@/data/aiFindingTypes'
import { QUANTUM_DOCUMENTS, QUANTUM_REVIEWED_FINDINGS } from '@/data/quantumReferencesData'

const renderAt = (ui: React.ReactElement, path: string) =>
  render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>)

const NOT_SHOWN = /proposed|prototype|local only|candidate|sample data/i

describe('AI and Quantum pages', () => {
  it('the AI page counts every AI document and nothing unreviewed', () => {
    const { container } = renderAt(<AiView />, '/ai')
    expect(AI_DOCUMENTS.length).toBeGreaterThan(0)
    expect(screen.getAllByText(`${AI_DOCUMENTS.length} documents`).length).toBeGreaterThan(0)
    expect(container.textContent).not.toMatch(NOT_SHOWN)
    expect(screen.queryByRole('tab', { name: /capabilities/i })).toBeNull()
    const reviewed = new Set(AI_REVIEWED_FINDINGS.map((f) => f.referenceId)).size
    expect(screen.getAllByText('Not yet reviewed').length).toBeGreaterThanOrEqual(
      Math.min(1, AI_DOCUMENTS.length - reviewed)
    )
    // P3-1: no 200px left facet sidebar on /ai, inline "With reviewed findings" pill in FilterRow, and Most recent starts collapsed.
    expect(screen.queryByRole('complementary', { name: 'Filter the documents' })).toBeNull()
    expect(screen.getByRole('group', { name: 'Filter' }).textContent).toContain(
      'With reviewed findings'
    )
    const recentBtn = screen.getByRole('button', { name: /Most recent/ })
    expect(recentBtn).toHaveAttribute('aria-expanded', 'false')
  })

  it('the Quantum page counts every Quantum document and nothing unreviewed', () => {
    const { container } = renderAt(<QuantumView />, '/quantum')
    expect(QUANTUM_DOCUMENTS.length).toBeGreaterThan(0)
    expect(screen.getAllByText(`${QUANTUM_DOCUMENTS.length} documents`).length).toBeGreaterThan(0)
    expect(container.textContent).not.toMatch(NOT_SHOWN)
    expect(QUANTUM_REVIEWED_FINDINGS.every((f) => f.reviewedBy && f.reviewedAt)).toBe(true)
  })

  it('an AI document viewer leads with Open document primary, Copy link secondary, and links Learn modules', () => {
    const doc = AI_DOCUMENTS.find((d) => d.url && d.moduleIds.length > 0) ?? AI_DOCUMENTS[0]
    renderAt(<AiView />, `/ai?id=${encodeURIComponent(`AI:${doc.referenceId}`)}`)
    const actionRow = document.querySelector('[data-slot="V9"]') as HTMLElement
    expect(actionRow).not.toBeNull()
    const openLink = screen.getByRole('link', { name: /^Open document ?\(opens in a new tab\)$/ })
    expect(actionRow.firstElementChild).toBe(openLink)
    expect(openLink).toHaveAttribute('href', doc.url)
    expect(openLink.className).toContain('bg-primary')
    const copyBtn = screen.getByRole('button', { name: /Copy link/i })
    expect(actionRow.children[1]).toBe(copyBtn)
    expect(copyBtn.className).not.toContain('bg-primary')
    if (doc.moduleIds.length > 0) {
      expect(screen.getByText('Learn modules')).toBeInTheDocument()
    }
  })

  it('a link to a moved Quantum document opens it with Open document first and Copy link second', () => {
    const doc = QUANTUM_DOCUMENTS.find((d) => d.url) ?? QUANTUM_DOCUMENTS[0]
    renderAt(<QuantumView />, `/quantum?id=${encodeURIComponent(`QT:${doc.referenceId}`)}`)
    expect(screen.getAllByText(doc.title).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/(\d+ reviewed:|None reviewed yet)/).length).toBeGreaterThan(0)
    const actionRow = document.querySelector('[data-slot="V9"]') as HTMLElement
    const openLink = screen.getByRole('link', { name: /^Open document ?\(opens in a new tab\)$/ })
    expect(actionRow.firstElementChild).toBe(openLink)
    expect(openLink).toHaveAttribute('href', doc.url)
    const copyBtn = screen.getByRole('button', { name: /Copy link/i })
    expect(actionRow.children[1]).toBe(copyBtn)
  })

  it('AiDocExtractionView renders findings, crypto rubric, defender guidance, Q&A answers, and reviewed provenance', () => {
    const findings: AiDocExtraction['findings'] = [
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown: 'Autonomous agents patched 67.1% of benchmark vulnerabilities.',
        models: ['TestModel'],
        evidence: 'independent-test',
        result: '67.1% pass@1 (168/250)',
        conditions: 'Evaluated on 250 injected repository tasks.',
        quotes: ['The best agent reached 67.1% pass@1 across 250 tasks.'],
        rubric: {
          scope_level: 'reduced',
          production_impact: 'No production impact',
        },
        answers: [
          {
            question: 14,
            choice: 'preventive-patching',
            answer: 'Orchestrated automated pull requests before exploit disclosure.',
            quotes: ['Agents opened verified pull requests ahead of disclosure.'],
          },
          {
            question: 15,
            choice: 'triage-and-investigation',
            answer: 'Triaged incoming alerts and isolated affected containers.',
            quotes: ['Reactive triage isolated affected containers within minutes.'],
          },
        ],
      },
    ]
    const extraction: AiDocExtraction = {
      docId: 'AI-TEST',
      summary: '',
      findings,
      guidance: [
        {
          issuer: 'Authors',
          whatToDo: 'Validate agent-generated patches with both security and semantic tests.',
          deadline: 'not stated',
          quotes: ['Defenders should validate patches with both security and semantic tests.'],
        },
      ],
      coverage: buildAiCoverage(findings),
      reviewedBy: 'owner',
      reviewedAt: '2026-12-12',
    }
    const { container } = render(<AiDocExtractionView extraction={extraction} />)
    expect(screen.getByText('What it found')).toBeInTheDocument()
    expect(screen.getByText('Cryptography assessment')).toBeInTheDocument()
    expect(screen.getByText('What it tells defenders to do')).toBeInTheDocument()
    expect(screen.getByText('Answers to the questions')).toBeInTheDocument()
    expect(
      screen.getByText('Did AI orchestrate proactive remediation in anticipation of attacks?')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Did AI orchestrate reactive incident response and remediation?')
    ).toBeInTheDocument()
    expect(screen.getByText(/Reviewed by owner on 2026-12-12/)).toBeInTheDocument()
    expect(container.textContent).not.toMatch(/Proposed, not yet reviewed/i)
  })

  it('renders /ai with its own distinct h1 and documents under every persona including Curious Explorer', () => {
    for (const persona of [null, ...(Object.keys(PERSONAS) as PersonaId[])]) {
      usePersonaStore.setState({ selectedPersona: persona })
      const { unmount } = renderAt(<AiView />, '/ai')
      const h1 = screen.getByRole('heading', { level: 1 })
      expect(h1).toHaveTextContent('AI in cybersecurity')
      expect(h1).not.toHaveTextContent('PQC Library')
      expect(screen.getAllByText(`${AI_DOCUMENTS.length} documents`).length).toBeGreaterThan(0)
      unmount()
    }
    usePersonaStore.setState({ selectedPersona: null })
  })

  it('renders route-specific loading headings in LibraryViewSkeleton for /ai, /quantum, and /library', () => {
    const cases: [string, string][] = [
      ['/ai', 'AI in cybersecurity'],
      ['/quantum', 'Quantum computing and quantum cryptography'],
      ['/library', 'PQC Library'],
    ]
    for (const [path, expectedHeading] of cases) {
      const { unmount } = renderAt(<LibraryViewSkeleton />, path)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(expectedHeading)
      unmount()
    }
  })
})

describe('links to an AI document', () => {
  it('opens the document of the common ?open= link, by its id', () => {
    const doc = AI_DOCUMENTS[0]
    renderAt(<AiView />, `/ai?open=${encodeURIComponent(doc.referenceId)}`)
    expect(screen.getByLabelText(`Record: ${doc.title}`)).toBeInTheDocument()
  })

  it('says that an unknown document was not found', () => {
    renderAt(<AiView />, '/ai?open=AI-9999')
    expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('AI-9999')
  })

  it('opens every AI document that a City story or an AI case links to', () => {
    const known = new Set(AI_DOCUMENTS.map((d) => d.referenceId))
    const ids = [
      ...AI_ATTACK_RECORDS.map((r) => r.libraryRecordId),
      ...CITY_STORIES.flatMap((s) => (s.kind === 'ai' && s.recordId ? [s.recordId] : [])),
    ]
    // Every cited source has a page; none is left without a link.
    for (const id of ids) expect(findStandard(id)?.deepLink, id).toMatch(/^\/(ai|library)\?/)
    const cited = [
      ...ids.map((id) => findStandard(id)?.deepLink ?? ''),
      ...buildingAiReferences([], AI_DOCUMENTS.length).map((r) => r.href),
    ].filter((href) => href.startsWith('/ai?'))
    expect(cited.length).toBeGreaterThan(0)
    for (const href of cited) {
      const params = new URLSearchParams(href.slice(4))
      const id = (params.get('open') ?? params.get('id') ?? '').replace(/^AI:/, '')
      expect(known.has(id), href).toBe(true)
    }
  })
})
