// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Info } from 'lucide-react'
import { getStandard } from '@/data/standardsRegistry'
import { InlineCitationBadge } from '@/components/PKILearning/common/SourcedSection'
import {
  SOURCE_CLAIMS,
  type ClaimMaturity,
  type SourceClaim,
  type SourceClaimId,
} from '../data/sourceClaims'
import { TagChip } from '@/components/grammar'

const MATURITY_BADGE: Record<ClaimMaturity, { label: string; className: string }> = {
  standard: {
    label: 'Standard',
    className: 'bg-chip-ok-bg text-chip-ok-fg border-chip-ok-border',
  },
  published: {
    label: 'Published spec',
    className: 'bg-chip-info-bg text-chip-info-fg border-chip-info-border',
  },
  guidance: {
    label: 'Guidance',
    className: 'bg-chip-info-bg text-chip-info-fg border-chip-info-border',
  },
  draft: { label: 'Draft', className: 'bg-chip-warn-bg text-chip-warn-fg border-chip-warn-border' },
  research: {
    label: 'Research',
    className: 'bg-primary/15 text-primary border-primary/40',
  },
  'vendor-shipped': {
    label: 'Vendor shipped',
    className: 'bg-chip-info-bg text-chip-info-fg border-chip-info-border',
  },
  'vendor-announced': {
    label: 'Vendor announced',
    className: 'bg-chip-warn-bg text-chip-warn-fg border-chip-warn-border',
  },
  prototype: {
    label: 'Prototype',
    className: 'bg-chip-critical-bg text-chip-critical-fg border-chip-critical-border',
  },
}

/** A claim anchored to one Library document, with maturity label, edition, and locator. */
export const ClaimLine: React.FC<{ id: SourceClaimId; chip?: string; ruled?: boolean }> = ({
  id,
  chip,
  ruled = true,
}) => {
  // eslint-disable-next-line security/detect-object-injection
  const claim: SourceClaim = SOURCE_CLAIMS[id]
  const std = getStandard(claim.sourceId)
  const maturity = MATURITY_BADGE[claim.maturity]

  return (
    <div className={ruled ? 'border-t border-border pt-3' : undefined} data-claim={id}>
      <div className="flex flex-wrap items-center gap-1.5 mb-1">
        {chip ? (
          <TagChip className="inline-block px-2 py-0.5 rounded border bg-primary/10 text-primary border-primary/30">
            {chip}
          </TagChip>
        ) : null}
        <TagChip className={`inline-block px-2 py-0.5 rounded border ${maturity.className}`}>
          {maturity.label}
        </TagChip>
        {claim.asOfDate ? (
          <TagChip className="inline-block px-2 py-0.5 rounded border border-border bg-background/60 text-muted-foreground">
            As of {claim.asOfDate}
          </TagChip>
        ) : null}
      </div>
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

/** Lesson analysis, authority assumptions, or negative-claim framing. */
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
