// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A person named in another record (the Library's Document Analysis): the person opens in the one
 * record viewer, with the same facts, links and source limits as on the Community page. It used to
 * be its own pop-up dialog.
 */
import { useCallback } from 'react'
import { createPortal } from 'react-dom'
import type { Leader } from '../../data/leadersData'
import { KnowledgeRecordViewer } from '@/components/grammar'
import { leaderTag, leaderViewerExtra } from './leadersPageParts'

interface LeaderDetailPopoverProps {
  isOpen: boolean
  onClose: () => void
  leader: Leader | null
}

export const LeaderDetailPopover = ({ isOpen, onClose, leader }: LeaderDetailPopoverProps) => {
  const extra = useCallback(() => (leader ? leaderViewerExtra(leader) : undefined), [leader])
  // On the page body, as the pop-up was: the viewer it is opened from does not hold it.
  return createPortal(
    <KnowledgeRecordViewer
      tag={isOpen && leader ? leaderTag(leader) : null}
      onClose={onClose}
      extra={extra}
      feedbackCategory="leader-endorsement"
      pagePath="/leaders"
    />,
    document.body
  )
}
