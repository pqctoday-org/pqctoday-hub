// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { cn } from '@/lib/utils'
import { BlockFrame, type BlockStateProps } from './BlockFrame'
import { RoleButton } from './RoleButton'
import { verbLabel } from './verbs'

export interface StripRecord {
  /** The record's tag; kept as `data-strip-tag` so focus can return to its card. */
  tag: string
  /** The small first line (a status word and a date: "New · 20 Nov 2026"). */
  eyebrow?: React.ReactNode
  /** The record's ID line, in the code style ("FIPS 203"). */
  id?: string
  title: string
}

export interface RecordStripProps extends BlockStateProps {
  title: string
  records: StripRecord[]
  onOpen: (tag: string) => void
  /** The count shown beside the heading ("145 docs"): the true total, not the cards drawn. */
  count?: string
  /** "See all": the page's own list of what the strip holds. */
  onSeeAll?: () => void
  /** Inside a closed section, whose row is the visible heading: the title stays for a screen reader. */
  hideTitle?: boolean
  className?: string
}

/**
 * A strip of compact record cards that scrolls sideways (the page mockups' "Recently changed"):
 * a status line, the ID, a one-line title. Each card opens the record. It is a block, so it has
 * the four states and keeps its heading.
 */
export function RecordStrip({
  title,
  records,
  onOpen,
  count,
  onSeeAll,
  hideTitle,
  className,
  ...frame
}: RecordStripProps) {
  return (
    <BlockFrame
      title={title}
      hideTitle={hideTitle}
      className={className}
      aside={
        <>
          {count && <span>{count}</span>}
          {onSeeAll && (
            <RoleButton emphasis="quiet" dense onClick={onSeeAll}>
              See all
            </RoleButton>
          )}
        </>
      }
      {...frame}
      status={frame.status ?? (records.length === 0 ? 'empty' : 'ready')}
    >
      <ul
        data-record-strip
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1"
        // A scrolling area a keyboard can reach: it holds buttons, which are tab stops themselves.
      >
        {records.map((r) => (
          <li key={r.tag} className="shrink-0 snap-start">
            {/* eslint-disable-next-line no-restricted-syntax -- the whole compact card is the control */}
            <button
              type="button"
              data-strip-tag={r.tag}
              aria-label={`${verbLabel('open')} ${r.title}`}
              onClick={() => onOpen(r.tag)}
              className={cn(
                'flex h-full min-h-touch w-[215px] flex-col items-start gap-1 rounded-[6px] border border-border bg-card p-2.5 text-left',
                'hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid'
              )}
            >
              {r.eyebrow && (
                <span className="text-[10.5px] font-extrabold uppercase tracking-wide text-primary-legible">
                  {r.eyebrow}
                </span>
              )}
              {r.id && (
                <span className="w-full truncate font-mono text-[11px] font-semibold text-heading">
                  {r.id}
                </span>
              )}
              <span className="line-clamp-1 w-full text-xs font-semibold text-card-foreground">
                {r.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </BlockFrame>
  )
}
