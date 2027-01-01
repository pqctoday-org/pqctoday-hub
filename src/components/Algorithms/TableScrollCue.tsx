// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The visible sign that a table is wider than its box. A table that scrolls sideways hides its last
 * columns without a mark (most systems show no scroll bar until the reader scrolls), so a column cut
 * at the edge reads as missing. Placed above or beside a table, this line finds the scrolling box of
 * the nearest table and, only while the table is wider than the box, says so and gives two buttons
 * that move it, so it works by mouse, touch and keyboard. A table that fits shows nothing.
 */
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** The sideways-scrolling box around a table: its nearest ancestor that scrolls. */
function scrollBoxOf(table: Element): HTMLElement | null {
  for (let el = table.parentElement; el; el = el.parentElement) {
    const overflow = getComputedStyle(el).overflowX
    if (overflow === 'auto' || overflow === 'scroll') return el
    if (el.tagName === 'MAIN') return null
  }
  return null
}

/**
 * The scrolling box of the table nearest to the cue: in the closest ancestor of the cue that holds
 * one, the first table after the cue (a page may have smaller tables before it), otherwise the first.
 */
function findBox(from: HTMLElement): HTMLElement | null {
  for (let el = from.parentElement; el && el.tagName !== 'MAIN'; el = el.parentElement) {
    const tables = [...el.querySelectorAll('table')]
    const table =
      tables.find((t) => from.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) ??
      tables[0]
    if (table) return scrollBoxOf(table)
  }
  return null
}

export function TableScrollCue({ className = '' }: { className?: string }) {
  const anchor = useRef<HTMLDivElement>(null)
  const [state, setState] = useState({ wide: false, left: false, right: false })

  // Set up again after every render: a table leaves the page when no row matches, and a new one returns.
  useEffect(() => {
    const el = anchor.current ? findBox(anchor.current) : null
    const update = () => {
      const hidden = el ? el.scrollWidth - el.clientWidth : 0
      const next = {
        wide: hidden > 1,
        left: hidden > 1 && !!el && el.scrollLeft > 1,
        right: hidden > 1 && !!el && el.scrollLeft < hidden - 1,
      }
      // Marks the box the cue speaks for, so a check can tell a cued table from a silent one.
      if (el && next.wide) el.dataset.scrollCue = 'shown'
      else if (el) delete el.dataset.scrollCue
      setState((prev) =>
        prev.wide === next.wide && prev.left === next.left && prev.right === next.right
          ? prev
          : next
      )
    }
    update()
    if (!el) return
    el.addEventListener('scroll', update, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(el)
    const table = el.querySelector('table')
    if (table) observer?.observe(table)
    return () => {
      el.removeEventListener('scroll', update)
      observer?.disconnect()
      delete el.dataset.scrollCue
    }
  })

  const move = (direction: 1 | -1) => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const el = anchor.current ? findBox(anchor.current) : null
    el?.scrollBy({
      left: direction * Math.max(160, el.clientWidth * 0.7),
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <div ref={anchor} className={className}>
      {state.wide && (
        <div
          data-testid="table-scroll-cue"
          className="flex flex-wrap items-center gap-2 py-1 type-small font-semibold text-foreground"
        >
          <span>
            {state.right
              ? 'More columns to the right. Scroll the table sideways.'
              : 'Last column shown. Scroll back for the first columns.'}
          </span>
          <span className="inline-flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 max-md:h-touch max-md:w-touch"
              aria-label="Show the columns to the left"
              disabled={!state.left}
              onClick={() => move(-1)}
            >
              <ArrowLeft size={14} aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 max-md:h-touch max-md:w-touch"
              aria-label="Show the columns to the right"
              disabled={!state.right}
              onClick={() => move(1)}
            >
              <ArrowRight size={14} aria-hidden="true" />
            </Button>
          </span>
        </div>
      )}
    </div>
  )
}
