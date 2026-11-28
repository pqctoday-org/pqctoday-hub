// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Endorse and Flag for the record viewer's menu. Same behaviour as the EndorseButton and
 * FlagButton: the first time it logs and opens the discussion form, afterwards it opens the
 * discussion search for the record.
 */
import { useCallback } from 'react'
import toast from 'react-hot-toast'
import { goPath } from '@/components/grammar'
import { useEndorsementStore } from '@/store/useEndorsementStore'
import { buildDiscussionSearchUrl, logEndorsement, logFlag } from '@/utils/endorsement'

export function useViewerFeedback(opts: {
  resourceType: string
  resourceLabel: string
  endorseUrl: string
  flagUrl: string
}) {
  const { resourceType, resourceLabel, endorseUrl, flagUrl } = opts
  const isEndorsed = useEndorsementStore((s) => s.isEndorsed)
  const markEndorsed = useEndorsementStore((s) => s.markEndorsed)
  const isFlagged = useEndorsementStore((s) => s.isFlagged)
  const markFlagged = useEndorsementStore((s) => s.markFlagged)

  const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')
  const onEndorse = useCallback(() => {
    if (isEndorsed(resourceType, resourceLabel))
      return open(buildDiscussionSearchUrl(resourceLabel))
    logEndorsement(resourceType, resourceLabel)
    markEndorsed(resourceType, resourceLabel)
    open(endorseUrl)
  }, [isEndorsed, markEndorsed, resourceType, resourceLabel, endorseUrl])
  const onFlag = useCallback(() => {
    if (isFlagged(resourceType, resourceLabel)) return open(buildDiscussionSearchUrl(resourceLabel))
    logFlag(resourceType, resourceLabel)
    markFlagged(resourceType, resourceLabel)
    open(flagUrl)
  }, [isFlagged, markFlagged, resourceType, resourceLabel, flagUrl])
  return { onEndorse, onFlag }
}

/** Copy link: an address of this site, with a toast for the result. */
export function copyAddress(path: string) {
  const url = `${window.location.origin}${path}`
  navigator.clipboard
    ?.writeText(url)
    .then(() => toast.success('Link copied'))
    .catch(() => toast.error('Could not copy the link'))
}

/** Copy link for a record: its `/go/<tag>` address. */
export const copyRecordLink = (tag: string) => copyAddress(goPath(tag))
