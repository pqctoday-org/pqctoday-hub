// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Framed panels for an application frame (UX grammar v2.1, decisions 92 to 95): a tool or lesson
 * that keeps a list, one working area and a side panel together.
 *
 *   FramePanel     a titled panel: ink outline, 24 px corners, an eyebrow label on top
 *   FramePanels    start | main | end in one row; stacks as the container narrows
 *   ChoiceRows     one choice among a short list of long labels, one row each (lessons)
 *   MonoBox        a muted box for a command or any fixed-width text
 *   OutputPane     the "Output" label and a MonoBox that holds what a command printed
 *
 * Every word on screen is the caller's own; nothing here writes prose.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { StickerCard } from '@/components/storybook'

/* ------------------------------------------------------------------ FramePanel */

export interface FramePanelProps {
  /** The eyebrow label ("Lessons", "Command", "Side panel"). It also names the panel for assistive technology. */
  label?: string
  children: React.ReactNode
  className?: string
  /** `div` (the default) is a group named by the label; `section` makes it a landmark. */
  as?: 'section' | 'div'
  /** Data attributes on the panel (a test's or a cue's marker). */
  dataAttrs?: Record<`data-${string}`, string>
}

/** A panel with the sticker outline (thin, no offset edge) and an optional eyebrow label. */
export function FramePanel({ label, children, className, as = 'div', dataAttrs }: FramePanelProps) {
  return (
    <StickerCard
      as={as}
      aria-label={label}
      role={as === 'div' && label ? 'group' : undefined}
      data-frame-panel={label ?? ''}
      padding="none"
      className={cn(
        'flex min-w-0 flex-col gap-2 border border-border px-3 py-3 shadow-none md:px-3.5',
        className
      )}
      {...dataAttrs}
    >
      {label && <p className="type-eyebrow">{label}</p>}
      {children}
    </StickerCard>
  )
}

/* ------------------------------------------------------------------ FramePanels */

export interface FramePanelsProps {
  /** The list at the left (260 px). Left out, the main area and the side panel share the row. */
  start?: React.ReactNode
  /** The working area (the rest of the width). */
  main: React.ReactNode
  /** The side panel at the right (about 200 px). Left out, the main area takes its width. */
  end?: React.ReactNode
  className?: string
}

/**
 * Three panels in a row from 880 px of the container's own width, two (list and main, the side panel
 * below) from 600 px, one column under that. A container rule, so an open Assistant that narrows the
 * page stacks the panels sooner.
 */
export function FramePanels({ start, main, end, className }: FramePanelsProps) {
  const cols = start
    ? end
      ? '@[600px]:grid-cols-[minmax(200px,260px)_minmax(0,1fr)] @[880px]:grid-cols-[260px_minmax(0,1fr)_220px]'
      : '@[600px]:grid-cols-[minmax(200px,260px)_minmax(0,1fr)]'
    : end
      ? '@[880px]:grid-cols-[minmax(0,1fr)_220px]'
      : ''
  const endSpan = start ? '@[600px]:col-span-2 @[880px]:col-span-1' : ''
  return (
    <div className={cn('@container', className)} data-frame-panels>
      <div className={cn('grid grid-cols-1 gap-3', cols)}>
        {start && (
          <div className="flex min-w-0 flex-col [&>*]:flex-1" data-frame-slot="start">
            {start}
          </div>
        )}
        <div className="flex min-w-0 flex-col [&>*]:flex-1" data-frame-slot="main">
          {main}
        </div>
        {end && (
          <div className={cn('flex min-w-0 flex-col [&>*]:flex-1', endSpan)} data-frame-slot="end">
            {end}
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ ChoiceRows */

export interface ChoiceRowOption {
  value: string
  label: React.ReactNode
  /** What the row is called for assistive technology, when the label is not plain text. */
  ariaLabel?: string
  title?: string
  /** `data-testid` of this row. */
  testId?: string
}

export interface ChoiceRowsProps {
  options: ChoiceRowOption[]
  /** The chosen option's value. */
  value: string
  onChange: (value: string) => void
  /** The name of the list for assistive technology. */
  label: string
  className?: string
}

/**
 * One choice among a few long labels, one row each: buttons with `aria-current` on the chosen row
 * (it navigates a list, it does not set a value), 44 px high on phones, a violet outline and tint
 * on the chosen row. The labels wrap; nothing is cut.
 */
export function ChoiceRows({ options, value, onChange, label, className }: ChoiceRowsProps) {
  return (
    <ul
      aria-label={label}
      className={cn('flex flex-col border-t border-border', className)}
      data-choice-rows
    >
      {options.map((o) => {
        const chosen = o.value === value
        return (
          <li key={o.value}>
            {/* eslint-disable-next-line no-restricted-syntax -- a list row is not a pill Button: the whole row is the control and its label wraps */}
            <button
              type="button"
              aria-current={chosen ? 'true' : undefined}
              aria-label={o.ariaLabel}
              title={o.title}
              data-testid={o.testId}
              onClick={() => onChange(o.value)}
              className={cn(
                'flex min-h-[38px] w-full items-center gap-2 rounded-none border-0 border-b border-border px-3 py-2 text-left type-small text-foreground transition-colors duration-120 max-md:min-h-touch',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                chosen
                  ? 'border-l-[3px] border-l-highlight-border bg-highlight font-semibold'
                  : 'border-l-[3px] border-l-transparent bg-transparent font-normal hover:bg-muted/50'
              )}
            >
              {o.label}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/* ------------------------------------------------------------------ MonoBox, OutputPane */

export interface MonoBoxProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'pre' | 'p'
}

/** A muted, rounded box in the code style: a command, a path, what a program printed. */
export function MonoBox({ as = 'div', className, children, ...props }: MonoBoxProps) {
  return React.createElement(
    as,
    {
      className: cn(
        'type-code whitespace-pre-wrap break-words rounded-[6px] border border-border/60 bg-muted px-3 py-2.5 text-foreground',
        className
      ),
      ...props,
    },
    children
  )
}

export interface OutputPaneProps {
  /** The label above the box. Default "Output". */
  label?: string
  /** What the box says before anything has run. */
  emptyLine: string
  /** What the command printed; without it the empty line shows. */
  children?: React.ReactNode
  className?: string
  /** Minimum height of the box in px (a lesson keeps the pane steady while output arrives). */
  minHeight?: number
}

/** The output of a run: the eyebrow label, then a MonoBox that is a polite live region. */
export function OutputPane({
  label = 'Output',
  emptyLine,
  children,
  className,
  minHeight,
}: OutputPaneProps) {
  const id = React.useId()
  const has = children !== undefined && children !== null && children !== false
  return (
    <section aria-labelledby={id} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <p id={id} className="type-eyebrow">
        {label}
      </p>
      <MonoBox
        role="log"
        aria-live="polite"
        data-output-pane={has ? 'filled' : 'empty'}
        style={minHeight ? { minHeight } : undefined}
        className={cn(!has && 'text-muted-foreground')}
      >
        {has ? children : emptyLine}
      </MonoBox>
    </section>
  )
}
