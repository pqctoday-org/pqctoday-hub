// SPDX-License-Identifier: AGPL-3.0-only
import { Expander } from '@/components/grammar'
import { cn } from '@/lib/utils'
import type { AssistantOverview } from '@/services/assistant/contract'
import { COPY } from './copy'

export interface OverviewCardProps {
  overview: AssistantOverview
  className?: string
}

/**
 * Compact, scannable grounded overview card for broad and date-scoped questions (Hub 4.236).
 * Matches EntityProfileCard's visual grammar (folded to one line until opened, semantic theme
 * tokens only) and cites only active Hub records.
 */
export function OverviewCard({ overview, className }: OverviewCardProps) {
  if (!overview.items.length) return null
  const sourceCount = new Set(overview.items.map((item) => item.tag)).size

  return (
    <section aria-label={COPY.profileCardAria(overview.heading)} className={cn(className)}>
      <Expander compact title={COPY.profileCardAria(overview.heading)}>
        <div className="space-y-2 pt-1">
          <div className="space-y-0.5">
            <h3 className="type-card-title text-heading">{overview.heading}</h3>
            {overview.subtitle.trim() && (
              <p className="text-xs text-muted-foreground">{overview.subtitle}</p>
            )}
          </div>

          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-foreground/90">
            {overview.items.map((item) => (
              <li key={item.tag}>
                <span className="font-semibold text-heading">{item.title}</span>
                {item.meta ? <span className="text-muted-foreground"> ({item.meta})</span> : null}
                <span> — {item.detail}</span>
              </li>
            ))}
          </ul>

          {sourceCount > 0 && (
            <p className="text-xs text-muted-foreground">{COPY.profileGroundedIn(sourceCount)}</p>
          )}
        </div>
      </Expander>
    </section>
  )
}
