// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The one trust line of a threat record: what was checked and when, and what is not checked yet.
 *
 * Two checks are easy to take for one. Ours is of THIS record against its source. The Library keeps
 * its own summary of the same document, reviewed apart: a new document shows "Unverified" there. The
 * line names both, so a reader who follows the Library link never meets a contradiction.
 */
import { formatDate } from '@/lib/format'
import { findLibraryItemByRef, type LibraryItem } from './libraryData'
import { getThreatLineage, type ThreatLineage } from './threatClaimStatus'
import { threatSourceRecord } from './threatSourceRecord'
import type { ThreatItem } from './threatsData'

const day = (d: string) => formatDate(d, 'day', { relative: false })

/** True when `published` (YYYY, YYYY-MM or YYYY-MM-DD) is after the day `checked`. */
export function publishedAfter(published: string | undefined, checked: string): boolean {
  if (!published || !/^\d{4}(-\d{2}){0,2}$/.test(published)) return false
  return published > checked.slice(0, published.length)
}

/** The Library's own entry for the document is not reviewed yet: no summary, or no known status. */
export const librarySummaryUnreviewed = (
  item: Pick<LibraryItem, 'shortDescription' | 'lifecycleLabel'> | undefined
): boolean => !!item && (!item.shortDescription?.trim() || item.lifecycleLabel === 'Unverified')

export interface TrustFacts {
  lastVerified?: string
  lineage: ThreatLineage
  /** When the cited document came out, as its Library row says. */
  published?: string
  libraryUnreviewed: boolean
  /** The source is accepted, and we look for a stronger one. */
  sourceMayChange: boolean
}

export function trustLineFor(f: TrustFacts): string {
  const out: string[] = []
  if (!f.lastVerified) out.push('Not yet checked against its source.')
  else if (publishedAfter(f.published, f.lastVerified))
    out.push(
      `Last checked on ${day(f.lastVerified)}, before this version of the source came out: a new check is due.`
    )
  else if (f.lineage.unconfirmed > 0)
    out.push(
      `Checked against its source on ${day(f.lastVerified)}: the source does not state every point, and the rest is our own analysis.`
    )
  else out.push(`Checked against its source on ${day(f.lastVerified)}.`)
  if (f.libraryUnreviewed)
    out.push('Not reviewed yet: the summary of the source document in our Library.')
  if (f.sourceMayChange) out.push('We are looking for a stronger source for this record.')
  return out.join(' ')
}

/** The trust line of a published record, from its own data. */
export function threatTrustLine(threat: ThreatItem): string {
  const source = threatSourceRecord(threat)
  return trustLineFor({
    lastVerified: threat.lastVerified,
    lineage: getThreatLineage(threat.threatId),
    published: source && source.matchedBy !== 'newer' ? source.record.published : undefined,
    libraryUnreviewed: librarySummaryUnreviewed(
      source ? findLibraryItemByRef(source.record.id) : undefined
    ),
    sourceMayChange: threat.sourceUrlQuality === 'url_needs_review',
  })
}
