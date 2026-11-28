// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The pages a framework record points at: the library documents it cites, its timeline entries,
 * the certificate records of a certification body, and the algorithm validation records of a
 * FIPS 203 / 204 / 205 row. Pure: the framework viewer lists them in its detail slot.
 */
import type { ComplianceFramework } from '@/data/complianceData'
import { eventLinkKey, timelineEventPageUrl } from '@/data/timelineData'
import { resolveTimelineRef, type ResolvedTimelineRef } from '@/utils/timelineResolver'
import { certRecordSourceFor, certRecordsHref } from './certRecordLinks'

/**
 * FIPS 203/204/205 landscape rows to the ACVP algorithm-family token used in the Product Records
 * `pqc` filter (substring match). A reader of "FIPS 203 (ML-KEM)" jumps straight to the algorithm
 * validation records instead of filtering by hand.
 */
export const FIPS_ROW_TO_PQC_ALGORITHM: Record<string, string> = {
  'FIPS-203': 'ML-KEM',
  'FIPS-204': 'ML-DSA',
  'FIPS-205': 'SLH-DSA',
}

/**
 * Where a `country:org` timeline ref points: the event itself when the ref resolves to exactly
 * one, else that country's timeline (several events: no single one to pick), else /timeline.
 */
export function timelineRefHref(resolved: ResolvedTimelineRef): string {
  if (!resolved.country) return '/timeline'
  const only = resolved.events.length === 1 ? resolved.events[0] : null
  return timelineEventPageUrl(resolved.country, only ? eventLinkKey(only) : null)
}

export interface FrameworkTimelineEntry {
  ref: string
  /** The country page of the ref. */
  href: string
  /** "France — ANSSI", or the ref itself when it names no country. */
  label: string
  eventCount: number
  span: string | null
  events: { title: string; years: string; href: string }[]
  /** Events beyond the three listed. */
  more: number
}

/** The timeline entries a framework cites, each with its first three events. */
export function frameworkTimelineEntries(fw: ComplianceFramework): FrameworkTimelineEntry[] {
  return fw.timelineRefs.map((ref) => {
    const resolved = resolveTimelineRef(ref)
    const top = resolved.events.slice(0, 3)
    return {
      ref,
      href: resolved.country
        ? `/timeline?country=${encodeURIComponent(resolved.country)}`
        : '/timeline',
      label: resolved.country ? `${resolved.country} — ${resolved.org}` : ref.replace(':', ' — '),
      eventCount: resolved.events.length,
      span: resolved.events.length > 0 ? `${resolved.earliestYear}–${resolved.latestYear}` : null,
      events: top.map((e) => ({
        title: e.title,
        years: `${e.startYear}${e.endYear !== e.startYear ? `–${e.endYear}` : ''}`,
        href: timelineEventPageUrl(resolved.country, eventLinkKey(e)),
      })),
      more: resolved.events.length - top.length,
    }
  })
}

export interface FrameworkLink {
  key: string
  label: string
  href: string
  title?: string
  external?: boolean
}

/** The links of a framework to other pages (not to a record viewer): site, library, timeline, certificate records. */
export function frameworkPageLinks(fw: ComplianceFramework): FrameworkLink[] {
  const links: FrameworkLink[] = []
  if (fw.website)
    links.push({
      key: 'site',
      label: 'Site',
      href: fw.website,
      title: `Official site: ${fw.website}`,
      external: true,
    })
  if (fw.libraryRefs.length > 0)
    links.push({
      key: 'library',
      label: `${fw.libraryRefs.length} ref${fw.libraryRefs.length > 1 ? 's' : ''}`,
      href: `/library?ref=${encodeURIComponent(fw.libraryRefs[0])}`,
      title:
        fw.libraryRefs.length > 1
          ? `Open ${fw.libraryRefs[0]} in Library (all ${fw.libraryRefs.length}: ${fw.libraryRefs.join(', ')})`
          : `Open ${fw.libraryRefs[0]} in Library`,
    })
  if (fw.timelineRefs.length > 0) {
    const first = resolveTimelineRef(fw.timelineRefs[0])
    links.push({
      key: 'timeline',
      label: 'Timeline',
      href: timelineRefHref(first),
      title:
        first.events.length > 0
          ? `${first.country} — ${first.org}: ${first.events.length} event${first.events.length > 1 ? 's' : ''} (${first.earliestYear}-${first.latestYear})`
          : `Timeline: ${fw.timelineRefs.join(', ')}`,
    })
  }
  if (fw.bodyType === 'certification_body' && certRecordsHref(fw.id))
    links.push({
      key: 'certs',
      label: 'Certs',
      href: certRecordsHref(fw.id) as string,
      title: `Cert records from ${certRecordSourceFor(fw.id)}`,
    })
  const algorithm = FIPS_ROW_TO_PQC_ALGORITHM[fw.id]
  if (algorithm)
    links.push({
      key: 'algorithm-records',
      label: 'Algorithm validation records',
      href: `/compliance?tab=products&rtab=acvp&pqc=${encodeURIComponent(algorithm)}`,
      title: `CAVP algorithm validation records for ${algorithm}; not CMVP module certificates`,
    })
  return links
}
