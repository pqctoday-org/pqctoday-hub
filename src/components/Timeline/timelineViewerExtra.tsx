// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the Timeline page adds to the one record viewer for a timeline record: the full description,
 * the start and end years, the phase, the frameworks that cite it, the mandate and review chips,
 * the evidence row, the documents it points to (Library, AI or Quantum list), the closed
 * "Reading notes" from the record's study notes, and the Endorse and
 * Flag addresses that carry the record's own title.
 */
import * as React from 'react'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import type { ViewerExtra } from '@/components/grammar/KnowledgeRecordViewer'
import { AccordionGroup, Chip, type AccordionItem, type ChipProps } from '@/components/grammar'
import { resolveLibrarySourceAction } from '@/components/Library/librarySourceAction'
import { eventLinkKey, findTimelineEvent, timelineData } from '@/data/timelineData'
import {
  getTimelineEnrichment,
  hasSubstantiveEnrichment,
  timelineLibraryLinks,
} from '@/data/timelineEnrichmentData'
import {
  BINDING_FORCE_SPEC,
  MANDATE_SPEC,
  TimelineComplianceLinks,
  TimelineDocumentLinks,
  TimelineSuccessionLinks,
  hasTimelineSuccession,
  TimelineLearnModuleLinks,
  TimelineRevisionAccess,
} from './TimelineRecordFacts'
import type { LibraryEnrichment } from '@/data/timelineEnrichmentData'
import { formatDate } from '@/lib/format'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import type { TimelineEvent } from '@/types/timeline'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { globeCountryName } from '@/components/World/worldCoverage'
import { worldGlobeCountryHref } from '@/components/World/worldHref'

/** The study notes of one record, as closed items; a field the record does not hold is left out. */
export function readingNoteItems(enrichment: LibraryEnrichment): AccordionItem[] {
  const text = (id: string, title: string, body: string | null | undefined): AccordionItem[] =>
    body ? [{ id, title, content: <p className="type-body">{body}</p> }] : []
  const list = (id: string, title: string, items: string[] | null | undefined): AccordionItem[] =>
    items && items.length > 0
      ? [
          {
            id,
            title,
            content: (
              <ul className="flex flex-col gap-1">
                {items.map((i) => (
                  <li key={i} className="type-body">
                    {i}
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : []
  const mandate = enrichment.mandateLevel
  const urgency = enrichment.migrationUrgency
  return [
    ...text('phase-rationale', 'Phase rationale', enrichment.phaseClassification),
    ...(mandate
      ? [
          {
            id: 'mandate',
            title: 'Reported mandate characterization',
            content: <p className="type-body">{mandate}</p>,
          },
        ]
      : []),
    ...(urgency
      ? [
          {
            id: 'urgency',
            title: 'Reported migration urgency',
            content: <p className="type-body">{urgency}</p>,
          },
        ]
      : []),
    ...list('sectors', 'Possible sector relevance', enrichment.sectorApplicability),
    ...text('phase-transition', 'Phase transition', enrichment.phaseTransition),
    ...text('historical', 'Historical significance', enrichment.historicalSignificance),
    ...list('dates', 'Dates mentioned in the source', enrichment.implementationDates),
    ...text('successors', 'Dependencies and successors', enrichment.successorDependencies),
  ]
}

/** The viewer's Reading notes: closed, with the note that the labels are reading aids. */
function readingNotes(enrichment: LibraryEnrichment): React.ReactNode {
  const items = readingNoteItems(enrichment)
  if (items.length === 0) return null
  return (
    <AccordionGroup
      title="Reading notes"
      description="These fields summarize the linked material to support learning. Treat mandate, urgency, sector and date labels as reading aids, not legal applicability findings, and verify them in the official source."
      items={items}
    />
  )
}

/** The evidence row: the source class, the source's confidence score and the date it was published. */
function evidenceRow(e: TimelineEvent, includeRevisions = false): React.ReactNode {
  const chips: ChipProps[] = []
  if (e.sourceClass === 'primary') chips.push({ family: 'source', word: 'Authoritative source' })
  if (e.confidenceScore != null)
    chips.push({ family: 'source', word: 'Confidence', value: e.confidenceScore })
  if (e.sourceDate)
    chips.push({
      family: 'category',
      word: `Published ${formatDate(e.sourceDate, 'month', { relative: false })}`,
    })
  if (chips.length === 0 && !includeRevisions) return null
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-evidence>
      {chips.map((c, i) => (
        <Chip key={i} {...c} />
      ))}
      {includeRevisions && <TimelineRevisionAccess event={e} />}
    </div>
  )
}

/** The viewer extra for one timeline record (the knowledge record's id is `TL:<key>`). */
export function timelineViewerExtra(rec: KnowledgeRecord): ViewerExtra | undefined {
  const key = rec.id.startsWith('TL:') ? rec.id.slice(3) : rec.id
  const e = findTimelineEvent(timelineData ?? [], key)
  if (!e) return undefined
  const extra = timelineEventExtra(e)
  // The binding/mandate chips, revision access, documents, Learn modules, and Compliance framework
  // links the record points to, as the chart and table pop-ups show them (those add them through
  // TimelineRecordFacts, so timelineEventExtra itself leaves them out).
  const viewerChips: ChipProps[] = []
  if (e.bindingForce) {
    const bf = BINDING_FORCE_SPEC[e.bindingForce]
    if (bf) viewerChips.push({ family: 'category', word: bf.label, tone: bf.tone })
  }
  if (e.mandateType) {
    const ms = MANDATE_SPEC[e.mandateType]
    if (ms) viewerChips.push({ family: 'category', word: ms.label, tone: ms.tone })
  }
  const hasLinks =
    hasTimelineSuccession(e) ||
    timelineLibraryLinks(e).length > 0 ||
    (e.moduleIds?.length ?? 0) > 0 ||
    (e.complianceRefs?.length ?? 0) > 0
  return {
    ...extra,
    chips: viewerChips.length > 0 ? viewerChips : extra.chips,
    sourceAndTrust: evidenceRow(e, true) ?? undefined,
    detail: hasLinks ? (
      <div className="flex flex-col gap-4">
        <TimelineSuccessionLinks event={e} />
        <TimelineDocumentLinks event={e} />
        <TimelineLearnModuleLinks event={e} />
        <TimelineComplianceLinks event={e} />
        {extra.detail}
      </div>
    ) : (
      extra.detail
    ),
  }
}

/** The viewer extra built from the event itself (a chart or a table that holds the event). */
export function timelineEventExtra(e: TimelineEvent): ViewerExtra {
  const enrichment = getTimelineEnrichment(e.eventId, e.countryName, e.orgName, e.title)
  const notes = enrichment && hasSubstantiveEnrichment(enrichment) ? readingNotes(enrichment) : null
  const chips: ChipProps[] = []
  if (e.mandateType === 'HARD') chips.push({ family: 'category', word: 'Mandatory in scope' })
  const endorse = buildEndorsementUrl({
    category: 'timeline-endorsement',
    title: `Endorse: ${e.title}`,
    resourceType: 'Timeline record',
    resourceId: eventLinkKey(e),
    resourceDetails: `**Record:** ${e.title}`,
    pageUrl: '/timeline',
  })
  const flag = buildFlagUrl({
    category: 'timeline-endorsement',
    title: `Flag: ${e.title}`,
    resourceType: 'Timeline record',
    resourceId: eventLinkKey(e),
    resourceDetails: `**Record:** ${e.title}`,
    pageUrl: '/timeline',
  })
  const sourceUrl = e.sourceUrl?.trim() || undefined
  const sourceAction = resolveLibrarySourceAction({ downloadUrl: sourceUrl ?? '' })
  const openSource = sourceAction.href
    ? { href: sourceAction.href, label: sourceAction.label }
    : undefined
  const globeCountry = globeCountryName(e.countryName)
  const worldLink = globeCountry ? (
    <div>
      <WorldLinkPill
        to={worldGlobeCountryHref(globeCountry)}
        label={`See ${globeCountry} in the World`}
        title={`Open ${globeCountry} on the World Globe`}
        testId="timeline-world-link"
      />
    </div>
  ) : null
  const detail =
    worldLink && notes ? (
      <div className="flex flex-col gap-4">
        {worldLink}
        {notes}
      </div>
    ) : (
      (worldLink ?? notes ?? undefined)
    )
  return {
    summary: e.description,
    status: e.reviewStatus ? { family: 'category', word: e.reviewStatus } : undefined,
    chips: chips.length > 0 ? chips : undefined,
    sourceHref: sourceUrl,
    openSource,
    omitFacts: ['EndYear', 'Type'],
    facts: [
      { key: 'start', label: 'Start', value: String(e.startYear) },
      {
        key: 'end',
        label: 'End',
        value: e.openEnded
          ? 'No end date stated by source'
          : e.endYear !== e.startYear
            ? String(e.endYear)
            : 'Same year',
      },
      { key: 'phase', label: 'Phase', value: e.phase },
      ...(e.industries && e.industries.length > 0
        ? [{ key: 'industries', label: 'Industries', value: e.industries.join(', ') }]
        : []),
    ],
    detail,
    sourceAndTrust: evidenceRow(e) ?? undefined,
    endorseUrl: endorse,
    flagUrl: flag,
  }
}
