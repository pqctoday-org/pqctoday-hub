// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Info } from 'lucide-react'
import { getStandard } from '@/data/standardsRegistry'
import { InlineCitationBadge } from '@/components/PKILearning/common/SourcedSection'
import { SOURCE_CLAIMS, type SourceClaimId } from '../data/sourceClaims'
import { TagChip } from '@/components/grammar'

/** A sentence the lesson makes about a named document, with the document edition and place it rests on. */
export const ClaimLine: React.FC<{ id: SourceClaimId; chip?: string; ruled?: boolean }> = ({
  id,
  chip,
  ruled = true,
}) => {
  // eslint-disable-next-line security/detect-object-injection
  const claim = SOURCE_CLAIMS[id]
  const std = getStandard(claim.sourceId)
  return (
    <div className={ruled ? 'border-t border-border pt-3' : undefined} data-claim={id}>
      {chip ? (
        <TagChip className="inline-block px-2 py-0.5 rounded border mb-1 bg-primary/10 text-primary border-primary/30">
          {chip}
        </TagChip>
      ) : null}
      <p className="type-body leading-relaxed text-foreground">
        <span>{claim.text}</span>{' '}
        <InlineCitationBadge
          sourceId={claim.sourceId}
          edition={claim.edition}
          locator={claim.locator}
          deepLink={std.deepLink}
        />
      </p>
    </div>
  )
}

/** Wording that is the lesson's own analysis, authority assumption, or scope framing, not a verbatim source quote. */
export const ReadingNote: React.FC<{ title?: string; children: React.ReactNode }> = ({
  title = 'Authority assumptions & framing',
  children,
}) => (
  <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
    <h3 className="type-block-title flex items-center gap-2">
      <Info size={16} aria-hidden="true" /> {title}
    </h3>
    <div className="text-sm text-muted-foreground space-y-2">{children}</div>
  </div>
)
