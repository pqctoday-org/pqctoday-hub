// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Timeline page's pure presentation: the rows of its dated chart, the order of its list, the
 * year window, the region detail and the relative-year words. No stores, no URL reads, no JSX, so
 * each rule can be tested on its own.
 */
import type { LaneRow } from '@/components/grammar'
import {
  eventLinkKey,
  getCountryLastVerified,
  TIMELINE_PHASE_LANES,
  timelineLaneOfPhase,
} from '@/data/timelineData'
import { timelineRegionOfLane } from '@/data/timelineRegionCountries'
import { formatDate } from '@/lib/format'
import { emphasisRankFor } from '@/data/emphasisPersonas'
import type { CountryData, GanttCountryData, TimelineEvent } from '@/types/timeline'

/** The tag of a timeline record, as the record viewer and the deep links read it. */
export const timelineTag = (e: Pick<TimelineEvent, 'eventId' | 'title'>) => `TL:${eventLinkKey(e)}`

/** The list's sort: newest first (default when untagged), role relevance when tagged, oldest first, or by country or organisation. */
export const TIMELINE_SORTS = [
  'roleRelevance',
  'newest',
  'oldest',
  'country',
  'organization',
] as const
export type TimelineSort = (typeof TIMELINE_SORTS)[number]

export const TIMELINE_SORT_LABELS: Record<TimelineSort, string> = {
  roleRelevance: 'Most relevant to role, then newest',
  newest: 'Newest first',
  oldest: 'Oldest first',
  country: 'Country A to Z',
  organization: 'Organization A to Z',
}

/** The first and last year on the chart's axis: the data's own span, with two years to spare. */
export function yearWindow(events: readonly TimelineEvent[]): { from: number; to: number } {
  if (events.length === 0) return { from: 2020, to: 2030 }
  const from = Math.min(...events.map((e) => e.startYear))
  const to = Math.max(...events.map((e) => Math.max(e.endYear, e.startYear)))
  return { from, to: to + 2 }
}

/** The date as a fractional year (late November 2026 is about 2026.9). */
export function fractionalYear(now: Date = new Date()): number {
  const start = Date.UTC(now.getUTCFullYear(), 0, 1)
  const day =
    (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - start) / 86400000
  return now.getUTCFullYear() + day / 365
}

/** What a year means from today: "This year", "In 4 years", "Passed". */
export function relativeYear(year: number, nowYear: number): string {
  if (year === nowYear) return 'This year'
  if (year > nowYear) return year - nowYear === 1 ? 'In 1 year' : `In ${year - nowYear} years`
  return 'Passed'
}

/** The events of one country row, by kind: milestones are dots, phases are bars. */
function rowFor(
  id: string,
  label: string,
  sub: string | undefined,
  events: readonly TimelineEvent[]
): LaneRow {
  const marks = events
    .filter((e) => e.type === 'Milestone')
    .map((e, i) => ({
      id: `${id}:m${i}`,
      year: e.startYear,
      label: e.title,
      tag: timelineTag(e),
    }))
  const bars = events
    .filter((e) => e.type === 'Phase')
    .map((e, i) => ({
      id: `${id}:p${i}`,
      start: e.startYear,
      end: Math.max(e.endYear, e.startYear),
      label: e.title,
      tag: timelineTag(e),
      openEnded: e.openEnded,
    }))
  return { id, label, sub, count: events.length, marks, bars }
}

/** The "Sources checked" line of a country, as a date. */
export function sourcesChecked(country: CountryData | undefined): string | undefined {
  const iso = country ? getCountryLastVerified(country) : undefined
  return iso ? `Sources checked ${formatDate(iso, 'day', { relative: false })}` : undefined
}

/**
 * One row per country or international body in view, the most events first (then A to Z). Each
 * row's events are the events in view, so a filter changes the chart as it changes the list.
 */
export function countryRows(
  view: readonly GanttCountryData[],
  eventsOf: (lane: GanttCountryData) => TimelineEvent[],
  countryData: (name: string) => CountryData | undefined
): LaneRow[] {
  return view
    .map((lane) => {
      const name = lane.country.countryName
      const own = eventsOf(lane)
      // The issuing bodies of the row, in first-seen order: the Gantt's organisation column as a sub-line.
      const orgs = [...new Set(own.map((e) => e.orgName).filter(Boolean))]
      const orgLine =
        orgs.length > 3 ? `${orgs.slice(0, 3).join(', ')} +${orgs.length - 3}` : orgs.join(', ')
      const sub = [sourcesChecked(countryData(name)), orgLine].filter(Boolean).join(' · ')
      return rowFor(name, name, sub || undefined, own)
    })
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

/** One row per phase lane (eight, decision 16) that has events in view, in the lanes' order. */
export function laneRows(events: readonly TimelineEvent[]): LaneRow[] {
  return TIMELINE_PHASE_LANES.map((lane) => {
    const own = events.filter((e) => timelineLaneOfPhase(e.phase)?.id === lane.id)
    return rowFor(`lane:${lane.id}`, lane.label, undefined, own)
  }).filter((r) => r.count > 0)
}

/** The events in the list's order. Ties keep the data's own order (a stable sort). */
export function sortEvents(
  events: readonly TimelineEvent[],
  sort: TimelineSort,
  personaId?: string | null
): TimelineEvent[] {
  const copy = [...events]
  switch (sort) {
    case 'roleRelevance':
      return copy.sort((a, b) => {
        const aRank = emphasisRankFor(a.emphasisPersonas, personaId) ?? Number.MAX_SAFE_INTEGER
        const bRank = emphasisRankFor(b.emphasisPersonas, personaId) ?? Number.MAX_SAFE_INTEGER
        if (aRank !== bRank) return aRank - bRank
        return b.startYear - a.startYear || a.title.localeCompare(b.title)
      })
    case 'oldest':
      return copy.sort((a, b) => a.startYear - b.startYear || a.title.localeCompare(b.title))
    case 'country':
      return copy.sort(
        (a, b) => a.countryName.localeCompare(b.countryName) || b.startYear - a.startYear
      )
    case 'organization':
      return copy.sort((a, b) => a.orgName.localeCompare(b.orgName) || b.startYear - a.startYear)
    case 'newest':
    default:
      return copy.sort((a, b) => b.startYear - a.startYear || a.title.localeCompare(b.title))
  }
}

/** What a region holds: its countries and bodies, the latest sources check, and how many carry migration or standardization records. */
export function regionDetail(
  region: string,
  lanes: readonly GanttCountryData[],
  countryData: (name: string) => CountryData | undefined,
  eventsOf: (lane: GanttCountryData) => TimelineEvent[]
): { lanes: number; events: number; latest: string | null; migration: number } {
  const inRegion = lanes.filter((l) => timelineRegionOfLane(l.country.countryName) === region)
  let latest: string | null = null
  let migration = 0
  let events = 0
  for (const lane of inRegion) {
    const own = eventsOf(lane)
    events += own.length
    if (own.some((e) => e.phase === 'Migration' || e.phase === 'Standardization')) migration += 1
    const data = countryData(lane.country.countryName)
    const iso = data ? getCountryLastVerified(data) : undefined
    if (iso && (latest === null || iso > latest)) latest = iso
  }
  return { lanes: inRegion.length, events, latest, migration }
}
