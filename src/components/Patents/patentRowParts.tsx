// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a patent shows in a shared Record row (Explore rows and Search results): the type chip, the
 * title, the impact and FIPS chips, the number, assignee and date, one line of the summary, and,
 * behind the row's expand, the algorithms, domain and agility. One place, so a patent reads the same
 * in both lists.
 */
import { ExternalLink } from 'lucide-react'
import { Chip, type RecordRowProps } from '@/components/grammar'
import type { PatentItem } from '@/types/PatentTypes'
import { AGILITY_LABELS } from '@/data/patentAgilityLabels'
import { PUBLICATION_KIND_LABELS, publicationDateVerb } from '@/data/patentFilters'
import { formatDate } from '@/lib/format'

/** The tag is `PAT:` and the bare number (the knowledge file has no `US` prefix). */
export const tagOfNumber = (n: string) => `PAT:${n.replace(/^US/i, '')}`
export const patentTag = (p: PatentItem) => tagOfNumber(p.patentNumber)
export const numberOfTag = (tag: string | null) => (tag?.startsWith('PAT:') ? tag.slice(4) : null)

const RELEVANCE_LABELS: Record<string, string> = {
  core_invention: 'Core invention',
  dependent_claim_only: 'Dependent claim',
  background_only: 'Background only',
  none: 'None',
}

/** True when a patent maps to one of FIPS 203, 204 or 205. */
export const mapsToFips = (p: PatentItem): boolean =>
  p.nistRoundStatus.some((n) => n.status.startsWith('fips_'))

/** The date line of a patent: "granted 7 Jul 2026" or "published 1 Jul 2026". */
export function patentDateText(p: PatentItem): string {
  return p.issueDate
    ? `${publicationDateVerb(p)} ${formatDate(p.issueDate, 'day', { relative: false })}`
    : ''
}

/** The link to the patent's page on Google Patents, in the row's own controls. */
export function PatentRowActions({ patent }: { patent: PatentItem }) {
  return (
    <a
      href={`https://patents.google.com/patent/${patent.patentNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      title="Open on Google Patents"
      aria-label="Open on Google Patents"
      className="inline-flex items-center rounded-md px-1.5 py-1 text-primary-legible hover:underline max-md:min-h-[44px] max-md:min-w-[44px] max-md:justify-center"
    >
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  )
}

/** The rich Record-row props of one patent (without `onOpen` and `selected`). */
export function patentRichRow(
  p: PatentItem,
  extra?: { hint?: string; details?: React.ReactNode }
): Omit<RecordRowProps, 'onOpen' | 'selected'> {
  return {
    tag: patentTag(p),
    title: p.title,
    before: (
      <Chip
        family="category"
        word={PUBLICATION_KIND_LABELS[p.publicationKind] ?? p.publicationKind}
      />
    ),
    meta: [p.patentNumber, p.assignee, patentDateText(p)].filter(Boolean),
    metaLimit: 3,
    summary: p.summary || undefined,
    chips: (
      <>
        {mapsToFips(p) && <Chip family="category" word="FIPS 203/4/5" />}
        <Chip family="severity" word={p.impactLevel} />
      </>
    ),
    topics: [...p.pqcAlgorithms.slice(0, 4), ...p.applicationDomain.slice(0, 3)],
    details: (
      <>
        <p className="type-small">
          <span className="font-semibold">Crypto agility: </span>
          {AGILITY_LABELS[p.cryptoAgilityMode] ?? p.cryptoAgilityMode}
          {' · '}
          <span className="font-semibold">Quantum relevance: </span>
          {RELEVANCE_LABELS[p.quantumRelevance] ?? p.quantumRelevance}
          {p.priorityDate && (
            <>
              {' · '}
              <span className="font-semibold">Priority: </span>
              {formatDate(p.priorityDate, 'day', { relative: false })}
            </>
          )}
        </p>
        {extra?.details}
      </>
    ),
    actions: <PatentRowActions patent={p} />,
    hint: extra?.hint,
    dataAttrs: { 'data-deeplink-id': p.patentNumber },
  }
}
