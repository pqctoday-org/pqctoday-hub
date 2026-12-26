// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { ShieldCheck } from 'lucide-react'
import { Expander, renderInlineCode } from '@/components/grammar'
import { getBusinessCapabilityChecklist } from '@/data/businessCapabilityChecklists'

export interface BusinessCapabilityFooterProps {
  toolId: string
  defaultOpen?: boolean
  /** Only the content, with no disclosure of its own: a page that wraps it in a named closed section. */
  bare?: boolean
}

export const BusinessCapabilityFooter: React.FC<BusinessCapabilityFooterProps> = ({
  toolId,
  defaultOpen = false,
  bare = false,
}) => {
  const spec = getBusinessCapabilityChecklist(toolId)
  if (!spec) return null

  if (bare) return <div data-testid="business-capability-footer">{body(spec, true)}</div>

  return (
    <div
      data-testid="business-capability-footer"
      aria-label="Production Tool Capabilities and Evaluation Criteria"
      className="mt-2 rounded-lg border border-primary/25 bg-card/80 px-3 py-1 text-sm"
    >
      <Expander
        defaultOpen={defaultOpen}
        title={
          <span className="flex items-center gap-2 font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>Production Tool Capabilities to Evaluate ({spec.productionToolCategory})</span>
          </span>
        }
        className="border-b-0"
      >
        {body(spec)}
      </Expander>
    </div>
  )
}

/** The checklist content, shared by the disclosure and the bare form. */
function body(spec: NonNullable<ReturnType<typeof getBusinessCapabilityChecklist>>, bare = false) {
  return (
    <div
      className={
        bare
          ? 'space-y-2.5 text-muted-foreground'
          : 'mt-3 space-y-2.5 border-t border-border/60 pt-3 text-muted-foreground'
      }
    >
      <div>
        <p className="text-xs sm:text-sm font-semibold text-foreground">
          Capabilities to require in your enterprise tooling:
        </p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-xs sm:text-sm">
          {spec.requiredCapabilities.map((cap, idx) => (
            <li key={idx}>{renderInlineCode(cap)}</li>
          ))}
        </ul>
      </div>
      <p className="text-xs sm:text-sm leading-relaxed">
        <span className="font-semibold text-foreground">How to evaluate in production:</span>{' '}
        {renderInlineCode(spec.evaluationCriteria)}
      </p>

      <p className="text-xs italic text-muted-foreground">
        {renderInlineCode(spec.sampleVsProductionBoundary)}
      </p>
    </div>
  )
}
