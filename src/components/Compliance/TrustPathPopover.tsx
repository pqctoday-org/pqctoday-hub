// SPDX-License-Identifier: AGPL-3.0-only
import { Expander } from '@/components/grammar'
import type { TrustPath } from '@/utils/applicabilityEngine'

interface TrustPathPopoverProps {
  path: TrustPath
  standardLabel: string
}

/**
 * "Why shown?" for derived compliance standards, as an inline expander (R-Depth: a short reason
 * opens in place, not in a pop-up). It shows the IR 8477 trust path: source standard,
 * relationship type, derived standard, with the evidence quote, reviewer attribution and
 * confidence score. The export keeps its old name so the pages that use it do not change.
 */
export function TrustPathPopover({ path, standardLabel }: TrustPathPopoverProps) {
  const confColor =
    path.derivedConfidence >= 70
      ? 'text-status-success'
      : path.derivedConfidence >= 40
        ? 'text-status-warning'
        : 'text-status-error'

  return (
    <Expander compact title="Why shown?">
      <div className="flex flex-col gap-2 type-small" data-trust-path>
        <p className="type-eyebrow">Related via Trust Path</p>

        <div className="space-y-0.5">
          <p className="text-primary font-medium">{path.sourceStandardLabel}</p>
          <p className="text-muted-foreground ml-3">
            {'└── '}
            <span className="font-mono text-accent">{path.relationshipType}</span>
            {' → '}
            <span className="text-foreground">{standardLabel}</span>
          </p>
        </div>

        {path.edgeEvidence && (
          <p className="text-muted-foreground italic leading-tight">
            &ldquo;{path.edgeEvidence}&rdquo;
          </p>
        )}

        <div className="flex items-center justify-between text-muted-foreground pt-0.5 border-t border-border">
          <span>
            Reviewed by {path.reviewerDisplay}
            {path.reviewedDate ? ` · ${path.reviewedDate}` : ''}
          </span>
          <span className={confColor}>{path.derivedConfidence} / 100</span>
        </div>

        {path.hop === 2 && <p className="text-muted-foreground">2-hop derivation</p>}
      </div>
    </Expander>
  )
}
