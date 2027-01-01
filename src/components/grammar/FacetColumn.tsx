// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { ChevronDown, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FacetPill } from './FacetPill'

export interface FacetColumnItem {
  id: string
  label: string
  /** How many records it would show. */
  count?: number
  pressed: boolean
  onToggle: (next: boolean) => void
  /** A hover note (why a row is lifted for the reader's role). */
  title?: string
  /** Cannot be chosen now: it would show nothing. A chosen row can always be turned off. */
  disabled?: boolean
  /** A small mark before the label (a dot for "has new or updated"). */
  mark?: React.ReactNode
  /** Put forward for the reader's role: a star before the label, always visible, with its note as the hover text. */
  emphasis?: boolean
  /** Small muted lines under the row (what a region holds). Optional; a row without it looks as before. */
  detail?: React.ReactNode
}

export interface FacetColumnGroup {
  id: string
  /** The group's heading ("Quick views", "Categories"). */
  title: string
  /** Rows of facet pills, each a toggle with its count. */
  items?: FacetColumnItem[]
  /** Anything else the group holds (a dropdown): shown after the rows. */
  children?: React.ReactNode
  /** Open at first (default true); a collapsed group still shows its heading and opens on click. */
  defaultOpen?: boolean
  /** The group opens by itself while something in it is chosen. */
  active?: boolean
}

export interface FacetColumnProps {
  groups: FacetColumnGroup[]
  /** Names the column for assistive technology. */
  label?: string
  className?: string
}

function Group({ group }: { group: FacetColumnGroup }) {
  const [open, setOpen] = React.useState(group.active ? true : (group.defaultOpen ?? true))
  const [wasActive, setWasActive] = React.useState(!!group.active)
  // A choice made elsewhere (a link, Back) opens its group; closing it again stays the reader's.
  if (!!group.active !== wasActive) {
    setWasActive(!!group.active)
    if (group.active) setOpen(true)
  }
  const bodyId = React.useId()
  return (
    <section data-facet-group={group.id} className="flex flex-col gap-1.5">
      {/* eslint-disable-next-line no-restricted-syntax -- the group heading is a disclosure button, not a role button */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((o) => !o)}
        className="type-eyebrow flex min-h-[32px] max-md:min-h-touch w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        {group.title}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={cn('shrink-0 transition-transform', open && 'rotate-180')}
        />
      </button>
      <div id={bodyId} hidden={!open} className="flex flex-col gap-1.5">
        {group.items?.map((it) => (
          <div key={it.id} className="flex flex-col gap-0.5" data-facet-item={it.id}>
            <FacetPill
              block
              label={it.label}
              count={it.count}
              icon={
                it.mark || it.emphasis ? (
                  <>
                    {it.emphasis && (
                      <span data-facet-emphasis>
                        <Star size={12} aria-hidden="true" className="fill-primary text-primary" />
                        <span className="sr-only">For your role</span>
                      </span>
                    )}
                    {it.mark}
                  </>
                ) : undefined
              }
              title={it.title}
              disabled={it.disabled && !it.pressed}
              pressed={it.pressed}
              onToggle={it.onToggle}
            />
            {it.detail && <div className="type-small px-3 text-muted-foreground">{it.detail}</div>}
          </div>
        ))}
        {group.children}
      </div>
    </section>
  )
}

/**
 * Part E, the slim column of facet groups beside a list (UX grammar, 4.229 design round): each
 * group has a heading that opens and closes it, and rows that are facet pills with their counts.
 * A group may also hold a control of its own (a dropdown). On a phone the same groups sit in the
 * Filters sheet.
 */
export function FacetColumn({ groups, label = 'Filters', className }: FacetColumnProps) {
  return (
    <div
      data-page-part="E"
      role="group"
      aria-label={label}
      className={cn('flex flex-col gap-3', className)}
    >
      {groups.map((g) => (
        <Group key={g.id} group={g} />
      ))}
    </div>
  )
}
