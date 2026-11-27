// SPDX-License-Identifier: AGPL-3.0-only
import type * as React from 'react'
import { Chip as ToggleChip } from '@/components/storybook'
import { cn } from '@/lib/utils'

export interface FacetPillProps {
  label: string
  /** Whether this facet is on. A facet pill is always a toggle: it is never a plain button. */
  pressed: boolean
  onToggle: (next: boolean) => void
  /** How many records it would show, written after the label: "High 12". */
  count?: number
  /** A small mark before the label (a warning glyph for a quantum-vulnerable algorithm). The label still carries the meaning. */
  icon?: React.ReactNode
  className?: string
  /** A hover note (for example the size a choice adds). */
  title?: string
  /** Not changeable now. */
  disabled?: boolean
  /** `data-workshop-target`, for the guided cues that point at the pill. */
  targetId?: string
}

/**
 * A filter facet (handoff 2.2): a toggle button with `aria-pressed`, never a Button. It reuses the
 * shared interactive chip (2 px ink outline, selected fill) and grows to 44 px on phones.
 */
export function FacetPill({
  label,
  pressed,
  onToggle,
  count,
  icon,
  className,
  title,
  disabled,
  targetId,
}: FacetPillProps) {
  return (
    <ToggleChip
      pressed={pressed}
      onClick={() => onToggle(!pressed)}
      className={cn('max-md:min-h-[44px]', disabled && 'opacity-60', className)}
      title={title}
      data-workshop-target={targetId}
      {...(disabled ? ({ disabled: true } as object) : {})}
    >
      {icon}
      {label}
      {count !== undefined && (
        <span className="font-semibold text-muted-foreground" data-facet-count>
          {count}
        </span>
      )}
    </ToggleChip>
  )
}
