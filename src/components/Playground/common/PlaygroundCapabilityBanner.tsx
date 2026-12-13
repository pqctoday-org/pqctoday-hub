// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { ShieldCheck } from 'lucide-react'
import { Expander, renderInlineCode } from '@/components/grammar'
import { getPlaygroundCapabilityChecklist } from '@/data/playgroundCapabilityChecklists'

export interface PlaygroundCapabilityBannerProps {
  toolId: string
  defaultOpen?: boolean
  /** Only the text, for a closed section that already names it. */
  bare?: boolean
}

export const PlaygroundCapabilityBanner: React.FC<PlaygroundCapabilityBannerProps> = ({
  toolId,
  defaultOpen = false,
  bare = false,
}) => {
  const spec = getPlaygroundCapabilityChecklist(toolId)
  if (bare) {
    return (
      <div
        data-testid="playground-capability-banner"
        className="space-y-2.5 text-sm text-muted-foreground"
      >
        <p className="text-xs leading-relaxed sm:text-sm">
          <span className="font-semibold text-foreground">What this sample check establishes:</span>{' '}
          {renderInlineCode(spec.whatCheckEstablishes)}
        </p>
        <p className="text-xs leading-relaxed sm:text-sm">
          <span className="font-semibold text-foreground">
            Browser sandbox limitation (non-certification boundary):
          </span>{' '}
          {renderInlineCode(spec.sandboxLimitation)}
        </p>
        <div>
          <p className="text-xs font-semibold text-foreground sm:text-sm">
            What to require and test in your production tools:
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs sm:text-sm">
            {spec.productionToolRequirements.map((req, idx) => (
              <li key={idx}>{renderInlineCode(req)}</li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  return (
    <div
      data-testid="playground-capability-banner"
      aria-label="Production Tool Capabilities and Sandbox Boundary"
      className="rounded-lg border border-primary/25 bg-card/80 px-3 text-sm"
    >
      <Expander
        defaultOpen={defaultOpen}
        className="border-b-0"
        title={
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>Production Tool Capabilities &amp; Verification Requirements</span>
          </span>
        }
      >
        <div className="space-y-2.5 border-t border-border/60 pt-3 text-muted-foreground">
          <p className="text-xs sm:text-sm leading-relaxed">
            <span className="font-semibold text-foreground">
              What this sample check establishes:
            </span>{' '}
            {renderInlineCode(spec.whatCheckEstablishes)}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed">
            <span className="font-semibold text-foreground">
              Browser sandbox limitation (non-certification boundary):
            </span>{' '}
            {renderInlineCode(spec.sandboxLimitation)}
          </p>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-foreground">
              What to require and test in your production tools:
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-xs sm:text-sm">
              {spec.productionToolRequirements.map((req, idx) => (
                <li key={idx}>{renderInlineCode(req)}</li>
              ))}
            </ul>
          </div>
        </div>
      </Expander>
    </div>
  )
}
