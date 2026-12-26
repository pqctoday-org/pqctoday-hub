// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { GanttDetailPopover } from './GanttDetailPopover'
import type { TimelineEvent, TimelinePhase } from '@/types/timeline'
const first: TimelineEvent = {
  title: 'First sample event',
  description: 'First source description',
  startYear: 2016,
  endYear: 2016,
  phase: 'Guidance',
  type: 'Milestone',
  countryName: 'Australia',
  flagCode: 'AU',
  orgName: 'Sample body',
  orgFullName: 'Sample body',
  entityType: 'government',
  eventId: 'sample-first',
  sourceUrl: 'https://example.test/first',
  sourceDate: '2016-01-01',
}
const later: TimelineEvent = {
  ...first,
  title: 'Later sample event',
  description: 'Later source description',
  eventId: 'sample-later',
  startYear: 2024,
  endYear: 2024,
  sourceUrl: 'https://example.test/later',
  sourceDate: '2024-01-01',
  status: 'Updated',
}
const phase: TimelinePhase = {
  title: 'Aggregate sample summary',
  description: 'Aggregate description',
  startYear: 2016,
  endYear: 2035,
  openEnded: true,
  phase: 'Guidance',
  type: 'Phase',
  status: 'New',
  events: [first, later],
}
/** The open record viewer (it replaced the earlier dialog). */
const viewer = (title: string) => screen.getByRole('complementary', { name: `Record: ${title}` })
/** The value the viewer's Key facts give for one label (exactly one such fact). */
const fact = (v: HTMLElement, label: string): string | null =>
  within(v).getByText(label, { selector: 'dt' }).nextElementSibling?.textContent ?? null

describe('Gantt details preserve source-event scope', () => {
  it('shows the first source event own period, description, link and status instead of aggregate fields', () => {
    render(
      <MemoryRouter>
        <GanttDetailPopover isOpen phase={phase} onClose={vi.fn()} />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: first.title })).toBeInTheDocument()
    // The event's own period (Start and End facts), not the row's 2016–2035 onward.
    const v = viewer(first.title)
    expect(fact(v, 'Start')).toBe('2016')
    expect(fact(v, 'End')).toBe('Same year')
    expect(within(v).getByText(first.description)).toBeInTheDocument()
    expect(within(v).getByRole('link', { name: /^Source/ })).toHaveAttribute(
      'href',
      first.sourceUrl
    )
    expect(
      within(v).queryByText(/Not stated by source|no end date stated/i)
    ).not.toBeInTheDocument()
    expect(within(v).queryByText('New', { exact: true })).not.toBeInTheDocument()
    expect(within(v).queryByText(/2035/)).not.toBeInTheDocument()
    expect(within(v).queryByText(phase.description)).not.toBeInTheDocument()
  })
  it('keeps a focused later event own fields and status', () => {
    render(
      <MemoryRouter>
        <GanttDetailPopover isOpen phase={phase} focusEvent={later} onClose={vi.fn()} />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: later.title })).toBeInTheDocument()
    const v = viewer(later.title)
    expect(fact(v, 'Start')).toBe('2024')
    expect(fact(v, 'End')).toBe('Same year')
    expect(within(v).getByText(later.description)).toBeInTheDocument()
    expect(within(v).getByRole('link', { name: /^Source/ })).toHaveAttribute(
      'href',
      later.sourceUrl
    )
    expect(within(v).getByText('Updated', { exact: true })).toBeInTheDocument()
    expect(within(v).queryByText('New', { exact: true })).not.toBeInTheDocument()
    expect(within(v).queryByText(phase.description)).not.toBeInTheDocument()
    expect(within(v).queryByText(/2035/)).not.toBeInTheDocument()
  })
  it('uses aggregate dates and description only when there is no source event', () => {
    render(
      <GanttDetailPopover
        isOpen
        phase={{ ...phase, events: [], openEnded: false }}
        onClose={vi.fn()}
      />
    )
    expect(screen.getByRole('heading', { name: phase.title })).toBeInTheDocument()
    const v = viewer(phase.title)
    expect(within(v).getByText(phase.description)).toBeInTheDocument()
    expect(fact(v, 'Period')).toBe('2016–2035')
    expect(within(v).getByText('New', { exact: true })).toBeInTheDocument()
    expect(within(v).queryByRole('link', { name: /^Source/ })).not.toBeInTheDocument()
  })
})
