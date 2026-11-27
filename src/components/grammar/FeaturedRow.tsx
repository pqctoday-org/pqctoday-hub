// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Heading } from './headingLevel'
import { verbLabel } from './verbs'

export interface FeaturedCard {
  tag: string
  title: string
  /** The ID line in the code style ("FIPS 203"). */
  id?: string
  /** Chips at the right of the ID line (the lifecycle chip). */
  chips?: React.ReactNode
  /** One or two lines on why the record is put forward. */
  body?: React.ReactNode
}

export interface FeaturedRowProps {
  /** The row's heading ("Start here — picked for Architect"). */
  title: string
  cards: FeaturedCard[]
  onOpen: (tag: string) => void
  /** Inside a closed section, whose row is the visible heading: the title stays for a screen reader. */
  hideTitle?: boolean
  className?: string
}

/**
 * A highlighted row of up to three rich record cards the page puts forward ("Start here"):
 * the highlight sticker with a star, cards three across (two on a tablet, one on a phone).
 * Each card opens the record.
 */
export function FeaturedRow({ title, cards, onOpen, hideTitle, className }: FeaturedRowProps) {
  if (cards.length === 0) return null
  return (
    <section
      aria-label={title}
      data-featured-row
      className={cn(
        'rounded-3xl border-2 border-highlight-border bg-highlight p-3.5 shadow-[0_6px_0_hsl(var(--edge))]',
        className
      )}
    >
      <div className={cn('mb-2.5 flex items-center gap-1.5', hideTitle && 'sr-only')}>
        <Star size={15} aria-hidden="true" className="text-primary" />
        <Heading className="type-block-title">{title}</Heading>
      </div>
      <ul className="grid min-w-0 gap-2 md:grid-cols-2 xl:grid-cols-3">
        {cards.slice(0, 3).map((c) => (
          <li key={c.tag} className="min-w-0">
            {/* eslint-disable-next-line no-restricted-syntax -- the whole card is the control */}
            <button
              type="button"
              data-featured-tag={c.tag}
              aria-label={`${verbLabel('open')} ${c.title}`}
              onClick={() => onOpen(c.tag)}
              className="flex h-full min-h-[44px] w-full min-w-0 flex-col items-start gap-1.5 rounded-2xl border border-border bg-card p-3 text-left hover:bg-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              <span className="flex w-full min-w-0 items-start gap-1.5">
                {c.id && (
                  <span className="min-w-0 break-all font-mono text-[11px] font-semibold text-heading">
                    {c.id}
                  </span>
                )}
                {c.chips && (
                  <span className="ml-auto flex shrink-0 items-center gap-1">{c.chips}</span>
                )}
              </span>
              <span className="line-clamp-2 text-[12.5px] font-bold text-card-foreground">
                {c.title}
              </span>
              {c.body && (
                <span className="line-clamp-3 text-[11.5px] leading-snug text-muted-foreground">
                  {c.body}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
