// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { Chip as ToggleChip } from '@/components/storybook'
import { cn } from '@/lib/utils'

export interface ChoiceChipOption {
  value: string
  label: string
  /** A hover note on the chip. */
  title?: string
  /** A small icon before the label (decorative; the label names the chip). */
  icon?: React.ReactNode
  /** A chip or word after the label (for example how the option runs). */
  marker?: React.ReactNode
  /** `data-testid` of this chip, for a page's own checks. */
  testId?: string
  /** A small muted word after the label (a phase: "P3"). Part of the chip's name. */
  suffix?: string
}

export interface ChoiceChipsProps {
  options: ChoiceChipOption[]
  /** The chosen option's value. An empty or unknown value leaves every chip unchecked. */
  value: string
  onChange: (value: string) => void
  /** The name of the group for assistive technology. Give this or `labelledBy`. */
  label?: string
  /** The id of the visible element that names the group. */
  labelledBy?: string
  disabled?: boolean
  className?: string
  /** `data-testid` of the group. */
  testId?: string
  /** An arrow between the chips, for choices that are steps in a path. The chips stay one single choice. */
  arrows?: boolean
}

/**
 * Single-choice chips that wrap (UX grammar, decision 17). One choice among any number of options
 * shown at once: a `radiogroup` of chips with `aria-checked`, a roving tab stop, the arrow keys
 * (and Home and End) to move and choose, and 44 px high on phones. The line breaks where it must
 * instead of scrolling sideways. The picker rule chooses it for a visible single choice over
 * five options (`PickerField` with `visibleOptions`).
 */
export function ChoiceChips({
  options,
  value,
  onChange,
  label,
  labelledBy,
  disabled,
  className,
  testId,
  arrows,
}: ChoiceChipsProps) {
  const groupRef = React.useRef<HTMLDivElement>(null)
  const checkedIndex = options.findIndex((o) => o.value === value)
  const move = (to: number) => {
    const i = (to + options.length) % options.length
    onChange(options[i].value)
    groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]')[i]?.focus()
  }
  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      data-field="choice-chips"
      data-testid={testId}
      className={cn('flex flex-wrap gap-2', arrows && 'items-center gap-x-1.5 gap-y-2', className)}
    >
      {options.map((o, i) => {
        const checked = i === checkedIndex
        return (
          <React.Fragment key={o.value}>
            {arrows && i > 0 && (
              <span aria-hidden="true" className="font-extrabold text-muted-foreground">
                →
              </span>
            )}
            <ToggleChip
              role="radio"
              aria-checked={checked}
              tabIndex={checked || (checkedIndex === -1 && i === 0) ? 0 : -1}
              title={o.title}
              data-testid={o.testId}
              className={cn(
                'max-md:min-h-[44px] aria-checked:border-highlight-border aria-checked:bg-highlight aria-checked:text-heading',
                disabled && 'opacity-60'
              )}
              onClick={() => onChange(o.value)}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') move(i + 1)
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') move(i - 1)
                else if (e.key === 'Home') move(0)
                else if (e.key === 'End') move(options.length - 1)
                else return
                e.preventDefault()
              }}
              {...(disabled ? ({ disabled: true } as object) : {})}
            >
              {o.icon && (
                <span aria-hidden="true" className="mr-1.5 inline-flex align-middle">
                  {o.icon}
                </span>
              )}
              {o.label}
              {o.suffix && (
                <>
                  {' '}
                  <span className="font-semibold text-muted-foreground">{o.suffix}</span>
                </>
              )}
              {o.marker}
            </ToggleChip>
          </React.Fragment>
        )
      })}
    </div>
  )
}
