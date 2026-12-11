// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { CommunityEvents } from './CommunityEvents'
import type { PqcEvent } from '@/data/eventsData'

const ev = (id: string, start: string, over: Partial<PqcEvent> = {}): PqcEvent => ({
  eventId: id,
  seriesId: id.replace(/-\d{4}$/, ''),
  edition: '',
  name: `Event ${id}`,
  organiser: 'Org',
  startDate: start,
  endDate: start,
  city: 'Ottawa',
  country: 'CA',
  venue: '',
  format: 'in-person',
  type: 'conference',
  focus: 'core',
  url: `https://example.org/${id}`,
  summary: '',
  lastVerified: '2026-12-11',
  status: 'active',
  deprecatedAt: '',
  deprecatedReason: '',
  ...over,
})

const events = [
  ev('a-2026', '2026-06-16', { name: 'Quantum Safe Conference', format: 'hybrid' }),
  ev('b-2026', '2026-03-07'),
  ev('a-2025', '2025-06-10'),
]

describe('CommunityEvents', () => {
  it('shows the newest year by default, in date order, with the organiser link', () => {
    render(<CommunityEvents events={events} />)
    const list = screen.getByRole('list', { name: 'PQC events in 2026' })
    const items = within(list).getAllByRole('listitem')
    expect(items.map((li) => li.getAttribute('data-event-id'))).toEqual(['b-2026', 'a-2026'])
    const link = within(items[1]).getByRole('link', { name: /Quantum Safe Conference/ })
    expect(link).toHaveAttribute('href', 'https://example.org/a-2026')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(items[1]).toHaveTextContent('In person and online')
  })

  it('switches year with the year chips', () => {
    render(<CommunityEvents events={events} />)
    fireEvent.click(screen.getByRole('radio', { name: '2025' }))
    const list = screen.getByRole('list', { name: 'PQC events in 2025' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
  })

  it('opens at the edition named in the address and marks it', () => {
    render(<CommunityEvents events={events} focusId="a-2025" />)
    const row = screen
      .getByRole('list', { name: 'PQC events in 2025' })
      .querySelector('[data-event-id="a-2025"]')
    expect(row?.className).toMatch(/bg-muted/)
  })

  it('says so when nothing is recorded', () => {
    render(<CommunityEvents events={[]} />)
    expect(screen.getByText('No events are recorded yet.')).toBeInTheDocument()
  })
})
