// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Events: public PQC conferences, workshops and standards meetings (owner, 11 Dec 2026).
 *
 * events_MMDDYYYY.csv holds one row per edition; editions of one event share a series id, so an
 * event's history builds up year by year. A dated, self-contained CSV with the status columns,
 * read through filterActive. Shown as a section of the Timeline page, apart from its milestones.
 */
import { loadLatestCSV } from './csvUtils'
import { filterActive } from './loaderUtils'

export const EVENT_FORMATS = ['in-person', 'hybrid', 'virtual'] as const
export type EventFormat = (typeof EVENT_FORMATS)[number]
export const EVENT_TYPES = [
  'conference',
  'workshop',
  'standards-meeting',
  'forum',
  'trade-show',
] as const
export type EventType = (typeof EVENT_TYPES)[number]
/** core: about PQC · track: PQC is a main theme · related: a venue where PQC work is presented. */
export const PQC_FOCUS = ['core', 'track', 'related'] as const
export type PqcFocus = (typeof PQC_FOCUS)[number]

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  conference: 'Conference',
  workshop: 'Workshop',
  'standards-meeting': 'Standards meeting',
  forum: 'Forum',
  'trade-show': 'Trade show',
}
export const PQC_FOCUS_LABELS: Record<PqcFocus, string> = {
  core: 'About PQC',
  track: 'PQC is a main theme',
  related: 'PQC work presented',
}

const oneOf =
  <T extends string>(list: readonly T[]) =>
  (v: string): v is T =>
    (list as readonly string[]).includes(v)
const isFormat = oneOf(EVENT_FORMATS)
const isType = oneOf(EVENT_TYPES)
const isFocus = oneOf(PQC_FOCUS)

export interface PqcEvent {
  eventId: string
  seriesId: string
  edition: string
  name: string
  organiser: string
  /** YYYY-MM-DD */
  startDate: string
  /** YYYY-MM-DD */
  endDate: string
  city: string
  /** Two-letter ISO country code. */
  country: string
  venue: string
  format: EventFormat
  type: EventType
  focus: PqcFocus
  /** The organiser's own page the details were read from. */
  url: string
  summary: string
  lastVerified: string
  status: string
  deprecatedAt: string
  deprecatedReason: string
}

interface RawEvent {
  event_id: string
  series_id: string
  edition: string
  event_name: string
  organiser: string
  start_date: string
  end_date: string
  city: string
  country: string
  venue: string
  event_format: string
  event_type: string
  pqc_focus: string
  url: string
  short_description: string
  trusted_source_id: string
  local_file: string
  last_verified: string
  status: string
  deprecated_at: string
  deprecated_reason: string
}

const HEADERS: (keyof RawEvent)[] = [
  'event_id',
  'series_id',
  'edition',
  'event_name',
  'organiser',
  'start_date',
  'end_date',
  'city',
  'country',
  'venue',
  'event_format',
  'event_type',
  'pqc_focus',
  'url',
  'short_description',
  'trusted_source_id',
  'local_file',
  'last_verified',
  'status',
  'deprecated_at',
  'deprecated_reason',
]

const DAY = /^\d{4}-\d{2}-\d{2}$/

export function toEvent(r: RawEvent): PqcEvent | null {
  const eventId = r.event_id?.trim()
  const startDate = r.start_date?.trim() ?? ''
  const format = r.event_format?.trim() ?? ''
  const type = r.event_type?.trim() ?? ''
  const focus = r.pqc_focus?.trim() ?? ''
  if (!eventId || !DAY.test(startDate) || !isFormat(format) || !isType(type) || !isFocus(focus))
    return null
  const end = r.end_date?.trim() ?? ''
  return {
    eventId,
    seriesId: r.series_id?.trim() ?? '',
    edition: r.edition?.trim() ?? '',
    name: r.event_name?.trim() ?? '',
    organiser: r.organiser?.trim() ?? '',
    startDate,
    endDate: DAY.test(end) ? end : startDate,
    city: r.city?.trim() ?? '',
    country: r.country?.trim() ?? '',
    venue: r.venue?.trim() ?? '',
    format,
    type,
    focus,
    url: r.url?.trim() ?? '',
    summary: r.short_description?.trim() ?? '',
    lastVerified: r.last_verified?.trim() ?? '',
    status: r.status?.trim() || 'active',
    deprecatedAt: r.deprecated_at?.trim() ?? '',
    deprecatedReason: r.deprecated_reason?.trim() ?? '',
  }
}

const modules = import.meta.glob('./events_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const loaded = loadLatestCSV<RawEvent, PqcEvent>(
  modules,
  /events_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  toEvent,
  false,
  HEADERS
)

/** Active editions, newest first. */
export const EVENTS: PqcEvent[] = filterActive(loaded.data).sort((a, b) =>
  b.startDate.localeCompare(a.startDate)
)

/** The years that have at least one edition, newest first. */
export function eventYears(events: PqcEvent[] = EVENTS): string[] {
  return [...new Set(events.map((e) => e.startDate.slice(0, 4)))].sort().reverse()
}

/** "1–3 Dec 2026", "28 Feb–2 Mar 2026", "14 Apr 2026". */
export function formatEventDates(start: string, end: string): string {
  const fmt = (d: string, opts: Intl.DateTimeFormatOptions) =>
    new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...opts })
  const full = { day: 'numeric', month: 'short', year: 'numeric' } as const
  if (!end || end === start) return fmt(start, full)
  if (start.slice(0, 7) === end.slice(0, 7)) return `${Number(start.slice(8))}–${fmt(end, full)}`
  if (start.slice(0, 4) === end.slice(0, 4))
    return `${fmt(start, { day: 'numeric', month: 'short' })}–${fmt(end, full)}`
  return `${fmt(start, full)}–${fmt(end, full)}`
}

export const EVENTS_METADATA = loaded.metadata
