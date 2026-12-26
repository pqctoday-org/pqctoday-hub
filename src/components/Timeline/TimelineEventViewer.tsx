// SPDX-License-Identifier: AGPL-3.0-only
/**
 * One timeline record opened from a chart bar or a table row: the one record viewer, with what the
 * Timeline page shows (description, years, phase, evidence, reading notes) and the record's curated
 * facts and review history. A record the knowledge file does not hold is drawn from the event itself.
 */
import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'
import { KnowledgeRecordViewer, RecordViewer, type ViewerRecord } from '@/components/grammar'
import type { ViewerExtra } from '@/components/grammar/KnowledgeRecordViewer'
import {
  eventLinkKey,
  findTimelineEvent,
  timelineData,
  timelineEventPageUrl,
} from '@/data/timelineData'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import type { TimelineEvent } from '@/types/timeline'
import { timelineEventExtra } from './timelineViewerExtra'
import { TIMELINE_COUNTRY_DEADLINE_MANDATE_BY_NAME } from '@/data/timelineFacts.generated'
import { MandatePill, TimelineRecordFacts } from './TimelineRecordFacts'
import { TimelineEvidenceBadge } from './TimelineEvidenceBadge'
import { DocumentAnalysis } from '../common/DocumentAnalysis'
import { getTimelineEnrichment, hasSubstantiveEnrichment } from '@/data/timelineEnrichmentData'
import { timelineEventAssistantQuestion } from './timelineAssistantQuestions'

export interface TimelineEventViewerProps {
  event: TimelineEvent
  onClose: () => void
  /** Shown first in the detail panel (a chart row's list of its records). */
  leading?: React.ReactNode
  /** A summary row of a phase (not one source record): no record facts and no study notes. */
  summaryRow?: boolean
}

/** The source's evidence as the record's own pop-ups showed it: tier, confidence, review and the
 *  data-quality note, with the source link. */
function sourceEvidence(event: TimelineEvent): React.ReactNode {
  const badge = (
    <TimelineEvidenceBadge
      confidenceScore={event.confidenceScore}
      trustedSourceIdStatus={event.trustedSourceIdStatus}
      sourceClass={event.sourceClass}
      sourceUrl={event.sourceUrl}
      publishedDate={event.sourceDate}
      compact={false}
    />
  )
  const hasReview = Boolean(event.peerReviewed)
  if (
    event.confidenceScore === undefined &&
    !event.trustedSourceIdStatus &&
    !event.sourceDate &&
    !event.dataQualityNotes &&
    !hasReview
  )
    return null
  return (
    <div className="flex flex-col gap-2" data-testid="timeline-source-evidence">
      {badge}
      {hasReview && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 type-small">
          <dt className="text-muted-foreground">Peer reviewed</dt>
          <dd className="capitalize">{event.peerReviewed}</dd>
          {event.vettingBody && event.vettingBody.length > 0 && (
            <>
              <dt className="text-muted-foreground">Vetting body</dt>
              <dd>{event.vettingBody.join(' / ')}</dd>
            </>
          )}
          {event.sourceUrlQuality && (
            <>
              <dt className="text-muted-foreground">Source quality</dt>
              <dd>{event.sourceUrlQuality.replace(/_/g, ' ')}</dd>
            </>
          )}
        </dl>
      )}
      {event.dataQualityNotes && (
        <p className="type-small italic text-muted-foreground">{event.dataQualityNotes}</p>
      )}
    </div>
  )
}

function withRecordFacts(
  extra: ViewerExtra,
  event: TimelineEvent,
  leading?: React.ReactNode,
  summaryRow?: boolean
): ViewerExtra {
  const org =
    event.orgFullName && event.orgFullName !== event.orgName
      ? `${event.orgFullName} (${event.orgName})`
      : event.orgName || event.orgFullName
  // The event's own mandate label; a Deadline row without one takes its country's (one row per
  // country carries the simulation deadline).
  const countryMandate =
    event.phase === 'Deadline'
      ? TIMELINE_COUNTRY_DEADLINE_MANDATE_BY_NAME[event.countryName]
      : undefined
  // A country whose deadline label is not confirmed reads "label pending", as before.
  const mandate = event.mandateType ?? (countryMandate === 'NONE' ? 'DRAFT' : countryMandate)
  const enrichment = summaryRow
    ? undefined
    : getTimelineEnrichment(event.eventId, event.countryName, event.orgName, event.title)
  const change = event.status === 'New' || event.status === 'Updated' ? event.status : undefined
  return {
    ...extra,
    chips: change ? [...(extra.chips ?? []), { family: 'freshness', word: change }] : extra.chips,
    summary: summaryRow ? event.description : extra.summary,
    sourceAndTrust: sourceEvidence(event) ?? extra.sourceAndTrust,
    // Who issued it and where, under the identity line.
    identityNote: [org, event.countryName].filter(Boolean).join(' · ') || undefined,
    detail: (
      <div className="flex flex-col gap-4">
        {leading}
        {mandate && (
          <div>
            <MandatePill value={mandate} />
          </div>
        )}
        {summaryRow ? null : extra.detail}
        {enrichment && hasSubstantiveEnrichment(enrichment) && (
          <DocumentAnalysis enrichment={enrichment} />
        )}
        {!summaryRow && <TimelineRecordFacts event={event} />}
      </div>
    ),
  }
}

export function TimelineEventViewer({
  event,
  onClose,
  leading,
  summaryRow,
}: TimelineEventViewerProps) {
  const key = eventLinkKey(event)
  const tag = `TL:${key}`
  const [notFound, setNotFound] = useState<string | null>(null)
  const ask = useAskAssistant()
  const extra = useCallback(
    () => withRecordFacts(timelineEventExtra(event), event, leading, summaryRow),
    [event, leading, summaryRow]
  )

  let viewer: React.ReactNode
  // Only a record of the Timeline's own data is in the knowledge file; any other (a chart's own
  // rows) is drawn from the event at once.
  const known = !summaryRow && findTimelineEvent(timelineData ?? [], key) !== null
  if (known && notFound !== tag) {
    viewer = (
      <KnowledgeRecordViewer
        tag={tag}
        onClose={onClose}
        extra={extra}
        feedbackCategory="timeline-endorsement"
        pagePath="/timeline"
        onNotFound={setNotFound}
      />
    )
  } else {
    const x = extra()
    const pageUrl = timelineEventPageUrl(event.countryName, key)
    const record: ViewerRecord = {
      tag,
      typeLabel: 'Timeline record',
      title: event.title,
      identityNote: x.identityNote,
      status: x.status,
      chips: x.chips,
      summary: x.summary,
      provenance: { reviewed: false, sourceHref: x.sourceHref },
      facts: x.facts,
      detail: x.detail,
      sourceAndTrust: x.sourceAndTrust,
      related: [],
      href: pageUrl,
    }
    const open = (url?: string) => () => {
      if (url) window.open(url, '_blank', 'noopener,noreferrer')
    }
    viewer = (
      <RecordViewer
        record={record}
        openSource={x.openSource}
        onClose={onClose}
        onAskAssistant={() => ask(x.assistantQuestion ?? timelineEventAssistantQuestion(event))}
        onCopyLink={() => {
          navigator.clipboard
            ?.writeText(`${window.location.origin}${pageUrl}`)
            .then(() => toast.success('Link copied'))
            .catch(() => toast.error('Could not copy the link'))
        }}
        onOpenRelated={() => {}}
        onEndorse={open(x.endorseUrl)}
        onFlag={open(x.flagUrl)}
      />
    )
  }
  // On the page body: the chart or table it opens from does not hold it.
  return createPortal(viewer, document.body)
}
