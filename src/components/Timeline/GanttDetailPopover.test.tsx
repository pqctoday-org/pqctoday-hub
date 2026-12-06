// SPDX-License-Identifier: AGPL-3.0-only
// A chart bar opens its record in the one record viewer. These rows are the chart's own (not in the
// Timeline data), so the viewer draws them from the event itself.
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { GanttDetailPopover } from './GanttDetailPopover'
import type { TimelinePhase } from '../../types/timeline'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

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

const second = {
  ...mockPhase.events[0],
  eventId: 'TL-SECOND',
  title: 'Second Event In Row',
  description: 'The event a link actually named',
  startYear: 2027,
  endYear: 2027,
}
const grouped: TimelinePhase = { ...mockPhase, events: [mockPhase.events[0], second] }

function show(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}
const viewerNamed = (name: string) => screen.getByRole('complementary', { name: `Record: ${name}` })

describe('GanttDetailPopover: the bar’s record in the record viewer', () => {
  const onClose = vi.fn()
  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
  })
  afterEach(() => vi.clearAllMocks())

  it('shows the record when open, nothing when closed or without a row', () => {
    const { rerender } = show(<GanttDetailPopover isOpen onClose={onClose} phase={mockPhase} />)
    const viewer = viewerNamed('Quantum-Safe Discovery')
    expect(within(viewer).getByRole('heading', { name: 'Quantum-Safe Discovery' })).toBeVisible()
    expect(viewer).toHaveTextContent('Initial assessment')
    expect(viewer).toHaveTextContent('Test Agency')
    rerender(
      <MemoryRouter>
        <GanttDetailPopover isOpen={false} onClose={onClose} phase={mockPhase} />
      </MemoryRouter>
    )
    expect(screen.queryByRole('complementary')).toBeNull()
    rerender(
      <MemoryRouter>
        <GanttDetailPopover isOpen onClose={onClose} phase={null} />
      </MemoryRouter>
    )
    expect(screen.queryByRole('complementary')).toBeNull()
  })

  it('links the source and shows its publication month', () => {
    show(<GanttDetailPopover isOpen onClose={onClose} phase={mockPhase} />)
    const viewer = viewerNamed('Quantum-Safe Discovery')
    expect(within(viewer).getByRole('link', { name: /^Source/ })).toHaveAttribute(
      'href',
      'https://example.com/source'
    )
    expect(screen.getByTestId('timeline-source-evidence')).toHaveTextContent(/Published.*2024/)
  })

  it('gives the start and end years and the phase as key facts', () => {
    show(<GanttDetailPopover isOpen onClose={onClose} phase={mockPhase} />)
    const viewer = viewerNamed('Quantum-Safe Discovery')
    expect(viewer).toHaveTextContent('Start2024')
    expect(viewer).toHaveTextContent('End2026')
    expect(viewer).toHaveTextContent('PhaseDiscovery')
  })

  it('closes on Escape', async () => {
    show(<GanttDetailPopover isOpen onClose={onClose} phase={mockPhase} />)
    const viewer = viewerNamed('Quantum-Safe Discovery')
    await waitFor(() => expect(viewer).toHaveFocus())
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Copy link copies the record’s Timeline address', async () => {
    show(<GanttDetailPopover isOpen onClose={onClose} phase={grouped} focusEvent={second} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    await waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        `${window.location.origin}/timeline?country=Test%20Country&event=TL-SECOND`
      )
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it('shows the focused event of a grouped row instead of the row’s first', () => {
    show(<GanttDetailPopover isOpen onClose={onClose} phase={grouped} focusEvent={second} />)
    const viewer = viewerNamed('Second Event In Row')
    expect(viewer).toHaveTextContent('The event a link actually named')
    expect(
      screen.queryByRole('complementary', { name: 'Record: Quantum-Safe Discovery' })
    ).toBeNull()
  })

  it('lists a grouped row’s records in date order and switches to the one picked', () => {
    show(<GanttDetailPopover isOpen onClose={onClose} phase={grouped} />)
    const list = screen.getByTestId('gantt-row-events')
    expect(list).toHaveTextContent('2 records in this row')
    const items = within(list).getAllByRole('button')
    expect(items.map((b) => b.textContent)).toEqual([
      expect.stringContaining('Quantum-Safe Discovery'),
      expect.stringContaining('Second Event In Row'),
    ])
    expect(items[0]).toHaveAttribute('aria-current', 'true')
    fireEvent.click(items[1]!)
    expect(viewerNamed('Second Event In Row')).toBeInTheDocument()
  })

  it('tells the parent which record was picked when it holds the choice', () => {
    const onFocusEvent = vi.fn()
    show(
      <GanttDetailPopover isOpen onClose={onClose} phase={grouped} onFocusEvent={onFocusEvent} />
    )
    fireEvent.click(
      within(screen.getByTestId('gantt-row-events')).getByRole('button', {
        name: /Second Event In Row/,
      })
    )
    expect(onFocusEvent).toHaveBeenCalledWith(second)
  })

  it('a row with no source records shows its own summary', () => {
    const aggregate: TimelinePhase = { ...mockPhase, title: 'Aggregate phase', events: [] }
    show(<GanttDetailPopover isOpen onClose={onClose} phase={aggregate} />)
    const viewer = viewerNamed('Aggregate phase')
    expect(viewer).toHaveTextContent('Initial assessment of quantum threats')
    expect(viewer).toHaveTextContent('PhaseDiscovery')
  })

  it('marks a record that is new in this release', () => {
    const fresh: TimelinePhase = {
      ...mockPhase,
      events: [{ ...mockPhase.events[0], status: 'New' }],
    }
    show(<GanttDetailPopover isOpen onClose={onClose} phase={fresh} />)
    expect(within(viewerNamed('Quantum-Safe Discovery')).getByText('New')).toBeInTheDocument()
  })

  it('a Deadline row whose country label is unconfirmed reads "label pending"', () => {
    const deadline: TimelinePhase = {
      ...mockPhase,
      phase: 'Deadline',
      events: [{ ...mockPhase.events[0], phase: 'Deadline', mandateType: 'DRAFT' }],
    }
    show(<GanttDetailPopover isOpen onClose={onClose} phase={deadline} />)
    expect(screen.getByTestId('mandate-type')).toHaveTextContent('label pending')
  })
})
