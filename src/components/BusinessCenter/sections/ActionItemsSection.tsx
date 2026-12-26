// SPDX-License-Identifier: AGPL-3.0-only
//
// The next steps of the page (UX grammar block 6): one card per step, ordered by priority, with
// what it is for, the profile facts that put it here, and one Open action.
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { CheckCircle2 } from 'lucide-react'
import { CardGrid, Chip, RoleButton, type GridCard } from '@/components/grammar'
import type { BusinessMetrics } from '../hooks/useBusinessMetrics'

export interface ActionItemsSectionProps {
  metrics: BusinessMetrics
  /** Max items to show above the fold. Driven by density from the parent
   *  (basic=3, intermediate=4, advanced=5). When unset, all items render. */
  cap?: number
}

export function ActionItemsSection({ metrics, cap }: ActionItemsSectionProps) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const allItems = metrics.actionItems
  const isCapped = cap !== undefined && !expanded && allItems.length > cap
  const visibleItems = isCapped ? allItems.slice(0, cap) : allItems
  const hiddenCount = allItems.length - visibleItems.length

  if (allItems.length === 0) {
    return (
      <div data-testid="action-items-hero" className="flex flex-col gap-2">
        <h2 className="type-section-title">Next steps</h2>
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-3 py-2.5">
          <CheckCircle2 size={20} aria-hidden="true" className="text-chip-ok-fg" />
          <p className="type-body">
            <b>You&apos;re on track!</b>{' '}
            <span className="text-muted-foreground">All key activities are underway.</span>
          </p>
        </div>
      </div>
    )
  }

  const cards: GridCard[] = visibleItems.map((item, i) => ({
    id: `next-step-${i}`,
    title: item.title,
    chips:
      (item.drivers ?? []).length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {(item.drivers ?? []).map((d) => (
            <Chip key={d} family="category" word={d} title="Based on your assessment profile" />
          ))}
        </div>
      ) : undefined,
    body: item.description,
    action: {
      label: `${item.action.label} ›`,
      ariaLabel: `${item.action.label}: ${item.title}`,
      onClick: () => navigate(item.action.path),
    },
  }))

  return (
    <div data-testid="action-items-hero" className="flex flex-col gap-2">
      <CardGrid
        title="Next steps"
        hideTitle={false}
        aside="Personalized to your industry, persona, and assessment so far."
        cards={cards}
      />
      {(hiddenCount > 0 || (expanded && cap !== undefined && allItems.length > cap)) && (
        <div>
          <RoleButton emphasis="quiet" dense onClick={() => setExpanded((v) => !v)}>
            {expanded
              ? 'Show fewer next steps'
              : `Show ${hiddenCount} more next step${hiddenCount === 1 ? '' : 's'}`}
          </RoleButton>
        </div>
      )}
    </div>
  )
}
