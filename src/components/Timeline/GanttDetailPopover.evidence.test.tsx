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

// The record viewer's "Source & trust" keeps what the pop-up showed: the tier, the confidence, the
// publication date and the source link (a new tab).
describe('GanttDetailPopover — evidence', () => {
  const onClose = vi.fn()
  const show = (phase: TimelinePhase) =>
    render(
      <MemoryRouter>
        <GanttDetailPopover isOpen={true} onClose={onClose} phase={phase} />
      </MemoryRouter>
    )
  const evidence = () => screen.getByTestId('timeline-source-evidence')

  it('shows the evidence with a source link that opens in a new tab', () => {
    show(
      buildPhase({
        confidenceScore: 80,
        trustedSourceIdStatus: 'registered',
        sourceDate: '2025-06-01',
      })
    )
    const link = within(evidence()).getByRole('link', { name: /view source/i })
    expect(link).toHaveAttribute('href', 'https://example.com/source')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveAttribute('target', '_blank')
    expect(evidence()).toHaveTextContent(/80/)
  })

  it('shows the tier even with a low-confidence, proposed source', () => {
    show(buildPhase({ confidenceScore: 55, trustedSourceIdStatus: 'proposed' }))
    expect(within(evidence()).getByText('Tier 2')).toBeInTheDocument()
  })

  it('has no evidence block when the event carries no evidence metadata', () => {
    show(buildPhase({}))
    expect(screen.queryByTestId('timeline-source-evidence')).toBeNull()
  })
})
