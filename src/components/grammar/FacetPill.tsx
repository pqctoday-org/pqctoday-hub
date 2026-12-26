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
  /** Full width, the label at the left and the count at the right: a row of a facet column. */
  block?: boolean
  /** On a phone only the icon shows; the label stays as the accessible name. */
  iconOnlyOnPhone?: boolean
  /** Optional `data-testid` for automated tests. */
  testId?: string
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
  block,
  iconOnlyOnPhone,
  testId,
}: FacetPillProps) {
  return (
    <ToggleChip
      pressed={pressed}
      onClick={() => onToggle(!pressed)}
      className={cn(
        'max-md:min-h-touch',
        block &&
          'w-full justify-between rounded-none border-0 border-b border-border/70 bg-transparent px-2 py-1.5 text-left hover:bg-muted/60 aria-pressed:border-b-border aria-pressed:border-l-2 aria-pressed:border-l-highlight-border aria-pressed:bg-highlight',
        disabled && 'opacity-60',
        className
      )}
      title={title}
      data-workshop-target={targetId}
      data-testid={testId}
      {...(disabled ? ({ disabled: true } as object) : {})}
    >
      {iconOnlyOnPhone ? (
        <>
          {icon}
          <span className="max-md:sr-only">{label}</span>
        </>
      ) : block ? (
        <span className="flex min-w-0 items-center gap-1.5">
          {icon}
          {label}
        </span>
      ) : (
        <>
          {icon}
          {label}
        </>
      )}
      {count !== undefined && (
        <span className="font-semibold text-muted-foreground" data-facet-count>
          {count}
        </span>
      )}
    </ToggleChip>
  )
}
