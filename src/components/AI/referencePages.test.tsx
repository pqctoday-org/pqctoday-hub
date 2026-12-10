// SPDX-License-Identifier: AGPL-3.0-only
// The AI and Quantum pages show their lists' own documents and REVIEWED findings only: no
// candidate documents, no sample data, no proposed findings.
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AiView } from './AiView'
import { QuantumView } from '@/components/Quantum/QuantumView'
import { AI_DOCUMENTS, AI_REVIEWED_FINDINGS } from '@/data/aiReferencesData'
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
  })

  it('the Quantum page counts every Quantum document and nothing unreviewed', () => {
    const { container } = renderAt(<QuantumView />, '/quantum')
    expect(QUANTUM_DOCUMENTS.length).toBeGreaterThan(0)
    expect(screen.getAllByText(`${QUANTUM_DOCUMENTS.length} documents`).length).toBeGreaterThan(0)
    expect(container.textContent).not.toMatch(NOT_SHOWN)
    expect(QUANTUM_REVIEWED_FINDINGS.every((f) => f.reviewedBy && f.reviewedAt)).toBe(true)
  })

  it('a link to a moved document opens it', () => {
    const id = QUANTUM_DOCUMENTS[0].referenceId
    renderAt(<QuantumView />, `/quantum?id=${encodeURIComponent(`QT:${id}`)}`)
    expect(screen.getAllByText(QUANTUM_DOCUMENTS[0].title).length).toBeGreaterThan(0)
    expect(screen.getAllByText('None reviewed yet').length).toBeGreaterThan(0)
  })
})
