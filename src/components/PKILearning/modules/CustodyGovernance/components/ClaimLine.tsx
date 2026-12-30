// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Info, ShieldAlert } from 'lucide-react'
import { getStandard } from '@/data/standardsRegistry'
import { InlineCitationBadge } from '@/components/PKILearning/common/SourcedSection'
import {
  ANALYSIS_CLAIMS,
  SOURCE_CLAIMS,
  type AnalysisClaimId,
  type SourceClaimId,
} from '../data/sourceClaims'
import { TagChip } from '@/components/grammar'

const FORCE_LABELS: Record<(typeof SOURCE_CLAIMS)[SourceClaimId]['force'], string> = {
  'binding-statute': 'Binding Statute / Rule',
  'binding-rts': 'Binding Technical Standard (RTS)',
  'supervisory-guidance': 'Supervisory Guidance',
  'staff-advisory': 'Staff Advisory (Not a Rule)',
  'accounting-context': 'Accounting Context (Not Key Control)',
  'permissibility-context': 'Permissibility Context (Not Key Control)',
  'international-policy': 'International Policy Recommendation',
  'industry-standard': 'Industry Standard (Not Regulation)',
  'assurance-standard': 'Assurance Standard',
  'market-practice-broker': 'Market Practice (Insurer / Broker)',
  'technical-research': 'Technical Research',
  'proposed-rule': 'Proposed Rule (Not in Force)',
  'enacted-change': 'Enacted Change (Check the Start Date)',
}

/** A sourced statement bound to a single Library document with edition and locator. */
export const ClaimLine: React.FC<{ id: SourceClaimId; chip?: string; ruled?: boolean }> = ({
  id,
  chip,
  ruled = true,
}) => {
  // eslint-disable-next-line security/detect-object-injection
  const claim = SOURCE_CLAIMS[id]
  const std = getStandard(claim.sourceId)
  const forceLabel = FORCE_LABELS[claim.force]
  return (
    <div className={ruled ? 'border-t border-border pt-3' : undefined} data-claim={id}>
      <div className="flex flex-wrap items-center gap-1.5 mb-1">
        {chip ? (
          <TagChip className="inline-block px-2 py-0.5 rounded border bg-primary/10 text-primary border-primary/30">
            {chip}
          </TagChip>
        ) : null}
        <TagChip className="inline-block px-2 py-0.5 rounded border bg-muted text-muted-foreground border-border">
          {forceLabel}
        </TagChip>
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

/** Names the documents behind a conclusion, so readers never see internal claim ids. */
const premiseSources = (ids: readonly string[]): string[] => [
  ...new Set(
    ids.map((id) =>
      // eslint-disable-next-line security/detect-object-injection
      id in SOURCE_CLAIMS ? SOURCE_CLAIMS[id as SourceClaimId].edition : id
    )
  ),
]

/** An ANALYSIS or NEGATIVE conclusion carrying premise IDs, authority assumptions, and as-of date. */
export const AnalysisLine: React.FC<{ id: AnalysisClaimId; title?: string }> = ({ id, title }) => {
  // eslint-disable-next-line security/detect-object-injection
  const entry = ANALYSIS_CLAIMS[id]
  return (
    <div
      className="p-3 rounded-lg bg-status-info/10 border border-status-info/30 space-y-1.5"
      data-analysis-claim={id}
    >
      <div className="flex flex-wrap items-center gap-2">
        <TagChip className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-chip-info-bg text-chip-info-fg border-chip-info-border">
          <ShieldAlert size={11} aria-hidden="true" /> {entry.kind} · as of {entry.asOfDate}
        </TagChip>
        {title ? <span className="text-xs font-semibold text-foreground">{title}</span> : null}
      </div>
      <p className="text-sm text-foreground">{entry.text}</p>
      <p className="text-xs text-muted-foreground">
        <strong className="text-foreground">Authority check:</strong> {entry.g1Authorities}
      </p>
      <p className="type-small text-muted-foreground">
        Based on: {premiseSources(entry.premiseIds).join('; ')}
      </p>
    </div>
  )
}

/** Wording that is the lesson's own framing, educational boundary, or scope note. */
export const ReadingNote: React.FC<{ title?: string; children: React.ReactNode }> = ({
  title = 'Educational scope & authority framing',
  children,
}) => (
  <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30 space-y-2">
    <h3 className="type-block-title flex items-center gap-2">
      <Info size={16} aria-hidden="true" /> {title}
    </h3>
    <div className="text-sm text-muted-foreground space-y-2">{children}</div>
  </div>
)
