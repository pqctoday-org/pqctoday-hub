// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The contents rail of a long reading page (page mockup: the Learn reader). A bordered box headed
 * "Contents" that lists the page's numbered sections, the current one marked; a click jumps to it.
 * The page keeps every section in the document; the rail only moves the reader between them.
 */
import * as React from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ContentsItem {
  id: string
  label: string
}

export interface ContentsRailProps {
  items: ContentsItem[]
  /** The id of the section the reader is in. */
  currentId: string | null
  onSelect: (id: string) => void
  /** Sections the reader has finished: a tick after the title. */
  doneIds?: string[]
  /** The rail's heading (default "Contents"). */
  title?: string
  /** Accessible name of the navigation (default "Contents"). */
  label?: string
  className?: string
  /** Extra data attributes on the navigation. */
  dataAttrs?: Record<`data-${string}`, string>
}

export function ContentsRail({
  items,
  currentId,
  onSelect,
  doneIds = [],
  title = 'Contents',
  label = 'Contents',
  className,
  dataAttrs,
}: ContentsRailProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const listId = React.useId()

  return (
    <div
      data-contents-rail
      {...dataAttrs}
      className={cn('rounded-[6px] border border-border bg-card px-3 py-3', className)}
    >
      <p className="type-eyebrow mb-2 hidden px-1 lg:block">{title}</p>
      {/* eslint-disable-next-line no-restricted-syntax -- collapsible phone outline header matches rail row styling */}
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls={listId}
        onClick={() => setMobileOpen((o) => !o)}
        className="flex min-h-touch w-full items-center justify-between gap-2 rounded-[6px] px-2 py-1 text-left lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <span className="type-eyebrow">
          {title} ({items.length} {items.length === 1 ? 'section' : 'sections'})
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn('shrink-0 transition-transform', mobileOpen && 'rotate-180')}
        />
      </button>
      <nav
        id={listId}
        aria-label={label}
        className={cn(
          'max-lg:mt-2 max-lg:max-h-[50vh] max-lg:overflow-y-auto',
          !mobileOpen && 'max-lg:hidden'
        )}
      >
        <ol className="flex flex-col gap-0.5">
          {items.map((it, i) => {
            const current = it.id === currentId
            const done = doneIds.includes(it.id)
            return (
              <li key={it.id}>
                {/* eslint-disable-next-line no-restricted-syntax -- a rail entry is a text row, which Button's pill shape cannot be */}
                <button
                  type="button"
                  aria-current={current ? 'location' : undefined}
                  onClick={() => {
                    onSelect(it.id)
                    setMobileOpen(false)
                  }}
                  className={cn(
                    'flex min-h-[32px] max-md:min-h-touch w-full items-center gap-1.5 rounded-[4px] px-2 py-1 text-left type-small focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                    current
                      ? 'border-l-2 border-l-highlight-border bg-highlight font-semibold text-foreground'
                      : 'border-l-2 border-l-transparent text-card-foreground hover:bg-muted/60'
                  )}
                >
                  <span className="min-w-0 flex-1">
                    {i + 1}. {it.label}
                  </span>
                  {done && (
                    <>
                      <Check size={12} aria-hidden="true" className="shrink-0" />
                      <span className="sr-only">(read)</span>
                    </>
                  )}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    </div>
  )
}
