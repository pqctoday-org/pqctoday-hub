// SPDX-License-Identifier: AGPL-3.0-only
/**
 * PQC events: public conferences, workshops and standards meetings, one row per edition, newest
 * first, chosen by year. A section of the Timeline page, kept apart from its milestones (owner,
 * 11 Dec 2026). `?ev=<event_id>` opens the section at that edition.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, ExternalLink, MapPin } from 'lucide-react'
import { ChoiceChips } from '@/components/grammar'
import {
  EVENTS,
  EVENT_TYPE_LABELS,
  PQC_FOCUS_LABELS,
  eventYears,
  formatEventDates,
  type PqcEvent,
} from '@/data/eventsData'
import { cn } from '@/lib/utils'

const FORMAT_LABELS: Record<PqcEvent['format'], string> = {
  'in-person': 'In person',
  hybrid: 'In person and online',
  virtual: 'Online',
}

export interface CommunityEventsProps {
  events?: PqcEvent[]
  /** The edition to show and mark (from `?ev=`). */
  focusId?: string | null
}

export function CommunityEvents({ events = EVENTS, focusId = null }: CommunityEventsProps) {
  const years = useMemo(() => eventYears(events), [events])
  const focused = focusId ? events.find((e) => e.eventId === focusId) : undefined
  const [year, setYear] = useState<string>(() => focused?.startDate.slice(0, 4) ?? years[0] ?? '')
  const shown = useMemo(
    () =>
      events
        .filter((e) => e.startDate.startsWith(year))
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [events, year]
  )
  const focusRef = useRef<HTMLLIElement>(null)
  useEffect(() => {
    focusRef.current?.scrollIntoView?.({ block: 'center' })
  }, [focusId])

  if (events.length === 0)
    return <p className="type-body text-muted-foreground">No events are recorded yet.</p>

  return (
    <div className="flex flex-col gap-3">
      <p className="type-body text-muted-foreground">
        Public conferences, workshops and standards meetings where the post-quantum transition is
        worked on. Each one links to its organiser&apos;s page, where the dates were checked.
      </p>
      {years.length > 1 && (
        <ChoiceChips
          label="Year"
          value={year}
          onChange={setYear}
          options={years.map((y) => ({ value: y, label: y }))}
        />
      )}
      <ol className="flex flex-col divide-y divide-border" aria-label={`PQC events in ${year}`}>
        {shown.map((e) => {
          const isFocus = e.eventId === focusId
          const place = [e.venue, e.city, e.country].filter(Boolean).join(', ')
          return (
            <li
              key={e.eventId}
              id={`event-${e.eventId}`}
              ref={isFocus ? focusRef : undefined}
              data-event-id={e.eventId}
              className={cn(
                'flex flex-col gap-1 py-3 sm:flex-row sm:gap-4',
                isFocus && 'rounded-md bg-muted px-2'
              )}
            >
              <div className="flex shrink-0 items-start gap-1.5 type-body font-medium text-foreground sm:w-40">
                <CalendarDays size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <span>{formatEventDates(e.startDate, e.endDate)}</span>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <a
                  href={e.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  {e.name}
                  {e.edition && !e.name.includes(e.edition) ? ` (${e.edition} edition)` : ''}
                  <ExternalLink size={12} className="ml-1 inline align-baseline" aria-hidden />
                  <span className="sr-only">(opens the organiser&apos;s page)</span>
                </a>
                <p className="type-body text-muted-foreground">
                  <MapPin size={12} className="mr-1 inline" aria-hidden />
                  {place} · {FORMAT_LABELS[e.format]} · {e.organiser}
                </p>
                {e.summary && <p className="type-body text-foreground">{e.summary}</p>}
                <p className="type-small text-muted-foreground">
                  {EVENT_TYPE_LABELS[e.type]} · {PQC_FOCUS_LABELS[e.focus]}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
