// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A table row opened: its record in the one record viewer (it used to be its own pop-up).
 */
import { findTimelineEvent, timelineData } from '../../data/timelineData'
import type { TimelineEvent } from '../../types/timeline'
import { TimelineEventViewer } from './TimelineEventViewer'

export interface TimelineDocumentRow {
  countryName: string
  org: string
  phase: string
  type: string
  title: string
  /** CSV event_id — the key revisions.jsonl's record_ids actually use for domain="timeline". Falls back to title when absent (older rows). */
  eventId?: string
  startYear: number
  endYear: number
  /** Source states no end year (see TimelineEvent.openEnded). */
  openEnded?: boolean
  description: string
  sourceUrl?: string
  sourceDate?: string
  status?: string
  // Trust / evidence fields (FR-T-02)
  peerReviewed?: 'yes' | 'no' | 'partial'
  vettingBody?: string[]
  sourceUrlQuality?: string
  trustedSourceId?: string
  trustedSourceIdStatus?: string
  sourceClass?: 'primary' | 'secondary'
  localFile?: string
  confidenceScore?: number
  dataQualityNotes?: string
  complianceRefs?: string[]
  mandateType?: 'HARD' | 'SOFT' | 'DRAFT'
  bindingForce?: TimelineEvent['bindingForce']
  /** The CSV's editorial Status (Validated / Completed / Active …). */
  reviewStatus?: string
  libraryRefs?: string[]
}

interface TimelineDocumentDetailPopoverProps {
  isOpen: boolean
  onClose: () => void
  row: TimelineDocumentRow | null
}

/** The timeline event a row was built from; a row the data no longer holds keeps its own fields. */
function eventOf(row: TimelineDocumentRow): TimelineEvent {
  const found =
    row.type === 'Phase summary'
      ? null
      : findTimelineEvent(timelineData ?? [], row.eventId || row.title)
  if (found) return found
  return {
    ...row,
    orgName: row.org,
    orgFullName: row.org,
    orgLogoUrl: '',
    status: row.status === 'New' || row.status === 'Updated' ? row.status : undefined,
  } as unknown as TimelineEvent
}

export const TimelineDocumentDetailPopover = ({
  isOpen,
  onClose,
  row,
}: TimelineDocumentDetailPopoverProps) => {
  if (!isOpen || !row) return null
  return (
    <TimelineEventViewer
      event={eventOf(row)}
      onClose={onClose}
      summaryRow={row.type === 'Phase summary'}
    />
  )
}
