// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A person named in another record (the Library's Document Analysis): the person opens in the one
 * record viewer, with the same facts, links and source limits as on the Community page. It used to
 * be its own pop-up dialog. A person the knowledge file does not hold is drawn from the row itself.
 */
import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'
import type { Leader } from '../../data/leadersData'
import { KnowledgeRecordViewer, RecordViewer } from '@/components/grammar'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { leaderTag, leaderViewerExtra } from './leadersPageParts'

interface LeaderDetailPopoverProps {
  isOpen: boolean
  onClose: () => void
  leader: Leader | null
}

export const LeaderDetailPopover = ({ isOpen, onClose, leader }: LeaderDetailPopoverProps) => {
  const extra = useCallback(() => (leader ? leaderViewerExtra(leader) : undefined), [leader])
  const [notFound, setNotFound] = useState<string | null>(null)
  const ask = useAskAssistant()
  if (!isOpen || !leader) return null

  const tag = leaderTag(leader)
  const known = Boolean(leader.leaderId) && notFound !== tag
  let viewer: React.ReactNode
  if (known) {
    viewer = (
      <KnowledgeRecordViewer
        tag={tag}
        onClose={onClose}
        extra={extra}
        onNotFound={setNotFound}
        feedbackCategory="leader-endorsement"
        pagePath="/leaders"
      />
    )
  } else {
    const x = leaderViewerExtra(leader)
    const path = `/leaders?leader=${encodeURIComponent(leader.leaderId || leader.name)}`
    const details = [
      `**Name:** ${leader.name}`,
      `**Title:** ${leader.title}`,
      `**Organization(s):** ${leader.organizations.join(', ')}`,
      `**Country:** ${leader.country}`,
      `**Sector:** ${leader.type}`,
    ].join('\n')
    const feedback = (kind: 'endorse' | 'flag') => () => {
      const params = {
        category: 'leader-endorsement' as const,
        title: `${kind === 'endorse' ? 'Endorse' : 'Flag'}: ${leader.name}`,
        resourceType: 'Leader',
        resourceId: leader.name,
        resourceDetails: details,
        pageUrl: path,
      }
      window.open(
        kind === 'endorse' ? buildEndorsementUrl(params) : buildFlagUrl(params),
        '_blank',
        'noopener,noreferrer'
      )
    }
    viewer = (
      <RecordViewer
        record={{
          tag,
          typeLabel: 'Person',
          title: leader.name,
          summary: leader.bio || undefined,
          identityNote: [leader.title, leader.organizations.join(', '), leader.country]
            .filter(Boolean)
            .join(' · '),
          chips: x.chips,
          facts: x.facts,
          detail: x.detail,
          sourceAndTrust: x.sourceAndTrust,
          provenance: { reviewed: false, sourceHref: x.sourceHref },
          related: [],
          href: path,
        }}
        onClose={onClose}
        onAskAssistant={() => ask(x.assistantQuestion ?? leader.name)}
        openSource={
          x.sourceHref?.trim() ? { href: x.sourceHref.trim(), label: 'Open source' } : undefined
        }
        onCopyLink={() => {
          navigator.clipboard
            ?.writeText(`${window.location.origin}${path}`)
            .then(() => toast.success('Link copied'))
            .catch(() => toast.error('Could not copy the link'))
        }}
        onOpenRelated={() => {}}
        onEndorse={feedback('endorse')}
        onFlag={feedback('flag')}
      />
    )
  }
  // On the page body, as the pop-up was: the viewer it is opened from does not hold it.
  return createPortal(viewer, document.body)
}
