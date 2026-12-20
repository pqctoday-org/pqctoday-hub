// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The segmented control of the Playground-Tools board (owner decision 42): one joined group, a
 * 1.5 px ink outline, 12 px corners, 12.5 px bold labels, 34 px high (44 px on a phone). The chosen
 * segment is the highlight fill with ink text and a 3 px violet underline inside the segment.
 * `PickerField` draws a few-option choice with it, and a part that needs the same look for a view
 * switch (Heatmap / Detailed, Products / Certificates) uses it directly.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'

export interface SegmentedOption {
  value: string
  label: string
  /** A chip or mark after the label. */
  marker?: React.ReactNode
  /** A hover note. */
  title?: string
  disabled?: boolean
}

export interface SegmentedControlProps {
  options: SegmentedOption[]
  /** The chosen option's value; empty or unknown means none is chosen. */
  value: string
  onChange: (value: string) => void
  /** The accessible name when no visible label names the group. */
  ariaLabel?: string
  /** The id of the visible label that names the group. */
  labelledBy?: string
  disabled?: boolean
  /** `choice` (default): a setting, ink outline. `tool`: a view tool beside a list heading (ViewTools.tsx). */
  look?: 'choice' | 'tool'
  className?: string
}

/** One choice among few: `role="radiogroup"`, arrows move and choose, one tab stop. */
export function SegmentedControl({
  options,
  value,
  onChange,
  ariaLabel,
  labelledBy,
  disabled,
  look = 'choice',
  className,
}: SegmentedControlProps) {
  const tool = look === 'tool'
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const checkedIndex = options.findIndex((o) => o.value === value)
  const move = (from: number, step: 1 | -1) => {
    for (let n = 1; n <= options.length; n++) {
      const i = (from + step * n + options.length * n) % options.length
      if (!options[i].disabled) {
        onChange(options[i].value)
        refs.current[i]?.focus()
        return
      }
    }
  }
  return (
    <div
      role="radiogroup"
      aria-label={labelledBy ? undefined : ariaLabel}
      aria-labelledby={labelledBy}
      data-segmented
      className={cn(
        'inline-flex max-w-full flex-wrap self-start overflow-hidden rounded-[6px] border border-border',
        tool ? 'bg-muted' : 'bg-card',
        className
      )}
    >
      {options.map((o, i) => {
        const checked = i === checkedIndex
        return (
          // eslint-disable-next-line no-restricted-syntax -- a segment of a joined group: Button's pill shape cannot be one
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            title={o.title}
            tabIndex={checked || (checkedIndex === -1 && i === 0) ? 0 : -1}
            disabled={disabled || o.disabled}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') move(i, 1)
              else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') move(i, -1)
              else return
              e.preventDefault()
            }}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 font-semibold transition-colors duration-120 max-md:min-h-touch disabled:cursor-not-allowed disabled:opacity-50',
              tool
                ? 'min-h-[32px] border-r border-border px-3 py-1 text-[12px] last:border-r-0'
                : 'min-h-[36px] border-r border-border px-3 py-1.5 text-[13px] last:border-r-0',
              'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:-outline-offset-2',
              checked && !tool && 'bg-primary text-primary-foreground font-bold',
              checked &&
                tool &&
                'bg-card text-foreground font-bold shadow-[inset_0_-2px_0_hsl(var(--highlight-border))]',
              !checked &&
                (tool
                  ? 'text-muted-foreground hover:bg-card/60 hover:text-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground')
            )}
          >
            {o.label}
            {o.marker}
          </button>
        )
      })}
    </div>
  )
}
