// SPDX-License-Identifier: AGPL-3.0-only
import { cn } from '@/lib/utils'
import { FacetPill } from './FacetPill'

export interface FacetStripItem {
  id: string
  label: string
  count?: number
  pressed: boolean
  onToggle: (next: boolean) => void
}

export interface FacetStripProps {
  items: FacetStripItem[]
  /** Names the row for assistive technology. */
  label: string
  className?: string
}

/** One row of facet pills that scrolls sideways and never wraps (the phone's quick views). */
export function FacetStrip({ items, label, className }: FacetStripProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-page-part="E"
      className={cn(
        '-mx-1 flex shrink-0 flex-nowrap gap-1.5 overflow-x-auto px-1 pb-2',
        className
      )}
    >
      {items.map((it) => (
        <FacetPill
          key={it.id}
          label={it.label}
          count={it.count}
          pressed={it.pressed}
          onToggle={it.onToggle}
          className="shrink-0"
        />
      ))}
    </div>
  )
}
