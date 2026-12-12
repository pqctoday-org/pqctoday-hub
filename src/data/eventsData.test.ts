// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  EVENTS,
  EVENT_FORMATS,
  EVENT_TYPES,
  PQC_FOCUS,
  eventYears,
  formatEventDates,
  toEvent,
} from './eventsData'

const raw = {
  event_id: 'pkic-pqc-conference-2026',
  series_id: 'pkic-pqc-conference',
  edition: '5th',
  event_name: 'Post-Quantum Cryptography Conference',
  organiser: 'PKI Consortium',
  start_date: '2026-12-01',
  end_date: '2026-12-03',
  city: 'Amsterdam',
  country: 'NL',
  venue: 'Meervaart',
  event_format: 'hybrid',
  event_type: 'conference',
  pqc_focus: 'core',
  url: 'https://pkic.org/events/2026/pqc-conference-amsterdam-nl/',
  short_description: '',
  trusted_source_id: '',
  local_file: '',
  last_verified: '2026-12-11',
  status: 'active',
  deprecated_at: '',
  deprecated_reason: '',
}

describe('eventsData', () => {
  it('loads the active editions from the latest events CSV', () => {
    expect(EVENTS.length).toBeGreaterThanOrEqual(12)
    expect(EVENTS.every((e) => e.status === 'active')).toBe(true)
  })

  it('keeps every row inside its vocabularies, with an organiser page and ordered dates', () => {
    const ids = new Set<string>()
    for (const e of EVENTS) {
      expect(ids.has(e.eventId)).toBe(false)
      ids.add(e.eventId)
      expect(EVENT_FORMATS).toContain(e.format)
      expect(EVENT_TYPES).toContain(e.type)
      expect(PQC_FOCUS).toContain(e.focus)
      expect(e.url.startsWith('https://')).toBe(true)
      expect(e.country).toMatch(/^[A-Z]{2}$/)
      expect(e.endDate >= e.startDate).toBe(true)
      expect(e.name && e.organiser && e.city).toBeTruthy()
    }
  })

  it('lists editions newest first and years newest first', () => {
    const starts = EVENTS.map((e) => e.startDate)
    expect([...starts].sort().reverse()).toEqual(starts)
    expect(eventYears()).toContain('2026')
  })

  it('drops a row whose date or vocabulary is wrong', () => {
    expect(toEvent(raw)?.eventId).toBe('pkic-pqc-conference-2026')
    expect(toEvent({ ...raw, start_date: '2026-12' })).toBeNull()
    expect(toEvent({ ...raw, event_format: 'online' })).toBeNull()
    expect(toEvent({ ...raw, pqc_focus: 'some' })).toBeNull()
    expect(toEvent({ ...raw, end_date: '' })?.endDate).toBe('2026-12-01')
  })

  it('writes date ranges the short way', () => {
    expect(formatEventDates('2026-12-01', '2026-12-03')).toBe('1–3 Dec 2026')
    expect(formatEventDates('2026-02-28', '2026-03-02')).toBe('28 Feb–2 Mar 2026')
    expect(formatEventDates('2026-04-14', '2026-04-14')).toBe('14 Apr 2026')
    expect(formatEventDates('2026-12-30', '2027-01-02')).toBe('30 Dec 2026–2 Jan 2027')
  })
})
