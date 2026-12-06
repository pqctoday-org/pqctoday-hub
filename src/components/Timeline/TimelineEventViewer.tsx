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

export interface TimelineEventViewerProps {
  event: TimelineEvent
  onClose: () => void
  /** Shown first in the detail panel (a chart row's list of its records). */
  leading?: React.ReactNode
}

function withRecordFacts(
  extra: ViewerExtra,
  event: TimelineEvent,
  leading?: React.ReactNode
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
  const mandate = event.mandateType ?? (countryMandate === 'NONE' ? undefined : countryMandate)
  return {
    ...extra,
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
        {extra.detail}
        <TimelineRecordFacts event={event} />
      </div>
    ),
  }
}

export function TimelineEventViewer({ event, onClose, leading }: TimelineEventViewerProps) {
  const key = eventLinkKey(event)
  const tag = `TL:${key}`
  const [notFound, setNotFound] = useState<string | null>(null)
  const ask = useAskAssistant()
  const extra = useCallback(
    () => withRecordFacts(timelineEventExtra(event), event, leading),
    [event, leading]
  )

  let viewer: React.ReactNode
  // Only a record of the Timeline's own data is in the knowledge file; any other (a chart's own
  // rows) is drawn from the event at once.
  const known = findTimelineEvent(timelineData ?? [], key) !== null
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
        onClose={onClose}
        onAskAssistant={() => ask(x.assistantQuestion ?? event.title)}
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
