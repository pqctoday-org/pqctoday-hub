// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { GanttDetailPopover } from './GanttDetailPopover'
import type { TimelinePhase } from '../../types/timeline'

vi.mock('react-dom', async () => {
  const actual = await vi.importActual('react-dom')
  return {
    ...actual,
    createPortal: (node: React.ReactNode) => node,
  }
})

interface BuildPhaseOptions {
  confidenceScore?: number
  trustedSourceIdStatus?: string
  sourceDate?: string
}

function buildPhase(opts: BuildPhaseOptions): TimelinePhase {
  return {
    startYear: 2024,
    endYear: 2026,
    phase: 'Discovery',
    type: 'Phase',
    title: 'Quantum-Safe Discovery',
    description: 'Initial assessment',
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
        sourceDate: opts.sourceDate,
        confidenceScore: opts.confidenceScore,
        trustedSourceIdStatus: opts.trustedSourceIdStatus,
        entityType: 'government',
      },
    ],
  }
}

// The record viewer's evidence, as on the Timeline page: the source link on the provenance line, and
// the source's confidence and publication month under "Source & trust".
describe('GanttDetailPopover — evidence', () => {
  const onClose = vi.fn()
  const show = (phase: TimelinePhase) =>
    render(
      <MemoryRouter>
        <GanttDetailPopover isOpen={true} onClose={onClose} phase={phase} />
      </MemoryRouter>
    )

  it('links the source and shows its confidence and publication month', () => {
    show(
      buildPhase({
        confidenceScore: 80,
        trustedSourceIdStatus: 'registered',
        sourceDate: '2025-06-01',
      })
    )
    const viewer = screen.getByRole('complementary', { name: /^Record:/ })
    expect(within(viewer).getByRole('link', { name: /^Source/ })).toHaveAttribute(
      'href',
      'https://example.com/source'
    )
    const trust = within(viewer).getByRole('heading', { name: /Source & trust/ }).parentElement!
    expect(trust).toHaveTextContent(/Confidence/)
    expect(trust).toHaveTextContent(/80/)
    expect(trust).toHaveTextContent(/Published Jun 2025/)
  })

  it('shows a low confidence score as it is', () => {
    show(buildPhase({ confidenceScore: 55, trustedSourceIdStatus: 'proposed' }))
    const viewer = screen.getByRole('complementary', { name: /^Record:/ })
    const trust = within(viewer).getByRole('heading', { name: /Source & trust/ }).parentElement!
    expect(trust).toHaveTextContent(/55/)
  })

  it('has no Source & trust block when the event carries no evidence metadata', () => {
    show(buildPhase({}))
    expect(screen.queryByRole('heading', { name: /Source & trust/ })).toBeNull()
  })
})
