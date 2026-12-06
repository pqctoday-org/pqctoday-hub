// SPDX-License-Identifier: AGPL-3.0-only
// The shared timeline record shows the event's binding force, mandate and review status, and
// its revision history is looked up by the event id.
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  TimelineDocumentDetailPopover,
  type TimelineDocumentRow,
} from './TimelineDocumentDetailPopover'

const captured = vi.hoisted(() => ({ props: [] as Array<Record<string, unknown>> }))

vi.mock('@/components/ui/RevisionDrilldownPanel', () => ({
  RevisionDrilldownPanel: (props: Record<string, unknown>) => {
    captured.props.push(props)
    return null
  },
}))

vi.mock('@/hooks/useRevisions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/useRevisions')>()
  const revisions = [
    { domain: 'timeline', record_ids: ['EVT-EU-2026-001'], pr_number: 1 },
    { domain: 'timeline', record_ids: ['EVT-OTHER'], pr_number: 2 },
    { domain: 'compliance', record_ids: ['EVT-EU-2026-001'], pr_number: 3 },
  ]
  return {
    ...actual,
    useRevisions: () => ({ revisions, isLoading: false }),
  }
})

const row: TimelineDocumentRow = {
  countryName: 'European Union',
  org: 'ENISA',
  phase: 'Migration',
  type: 'Milestone',
  title: 'Migration milestone',
  eventId: 'EVT-EU-2026-001',
  startYear: 2026,
  endYear: 2026,
  description: 'A dated milestone.',
  confidenceScore: 80,
  bindingForce: 'binding',
  mandateType: 'HARD',
  reviewStatus: 'Reviewed',
}

describe('timeline record: binding force, status and revision history', () => {
  it('shows the binding force, mandate and review status', () => {
    render(
      <MemoryRouter>
        <TimelineDocumentDetailPopover isOpen row={row} onClose={vi.fn()} />
      </MemoryRouter>
    )
    const dialog = screen.getByRole('complementary', { name: /^Record:/ })
    // The shared record facts render the binding force as a plain-language pill,
    // the mandate as its own pill and the review status as "Status: …".
    expect(within(dialog).getByText('Binding')).toBeInTheDocument()
    expect(within(dialog).getByTestId('mandate-type')).toHaveTextContent('binding mandate')
    expect(within(dialog).getByText(/^Status:/)).toHaveTextContent('Status: Reviewed')
  })

  it('opens the revision history for the event id', () => {
    captured.props.length = 0
    render(
      <MemoryRouter>
        <TimelineDocumentDetailPopover isOpen row={row} onClose={vi.fn()} />
      </MemoryRouter>
    )
    // The Reviewed badge opens the event's revision history.
    fireEvent.click(screen.getByTitle(/^Reviewed by/))
    const last = captured.props[captured.props.length - 1]
    expect(last).toBeDefined()
    expect(last.domain).toBe('timeline')
    expect(last.entityId).toBe('EVT-EU-2026-001')
    // Only this event's timeline revision, not another event's or a compliance row's.
    expect((last.revisions as unknown[]).length).toBe(1)
    expect((last.revisions as Array<Record<string, unknown>>)[0]).toMatchObject({
      domain: 'timeline',
      pr_number: 1,
    })
  })

  it('offers no revision history for a row without an event id', () => {
    render(
      <MemoryRouter>
        <TimelineDocumentDetailPopover
          isOpen
          row={{ ...row, eventId: undefined }}
          onClose={vi.fn()}
        />
      </MemoryRouter>
    )
    // Without an event id no revision matches, so no Reviewed badge opens a history.
    expect(screen.queryByTitle(/^Reviewed by/)).not.toBeInTheDocument()
  })

  it('a phase summary row shows its summary without one record’s facts', () => {
    render(
      <MemoryRouter>
        <TimelineDocumentDetailPopover
          isOpen
          onClose={vi.fn()}
          row={{ ...row, type: 'Phase summary', description: 'Three records in this phase.' }}
        />
      </MemoryRouter>
    )
    const viewer = screen.getByRole('complementary', { name: /^Record:/ })
    expect(viewer).toHaveTextContent('Three records in this phase.')
    expect(within(viewer).queryByTestId('timeline-record-facts')).toBeNull()
  })
})
