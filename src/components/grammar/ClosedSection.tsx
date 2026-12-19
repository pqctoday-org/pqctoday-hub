// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A named closed section (owner decision 115): everything a page holds beyond its first screen sits
 * after the main block in one of these. One look everywhere: the title, a one-line summary and a
 * count on one framed row, the site's expander icon at the right; the row opens the content in
 * place (decision 43: open row tinted). `#<id>` in the address opens it and scrolls to it.
 *
 * The content mounts the first time the section opens and then stays (a closed section costs
 * nothing on arrival; a section that was opened keeps its state). A block inside it should pass
 * `hideTitle`: the section's row is its visible heading, the block keeps its name for a screen reader.
 */
import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Heading, HeadingLevelBelow, useHeadingLevel } from './headingLevel'

export type LadderLevel = 'evidence' | 'limits' | 'related' | 'details'

export const LADDER_ORDER: Record<LadderLevel, number> = {
  evidence: 4,
  limits: 5,
  related: 6,
  details: 7,
}

export const LADDER_LABELS: Record<LadderLevel, string> = {
  evidence: 'Evidence',
  limits: 'Limits',
  related: 'Related',
  details: 'Details',
}

export interface ClosedSectionProps {
  /** The address anchor (`#<id>`) and the section's marker. */
  id: string
  /** R-Ladder level tag; ShapeSections sorts tagged sections in ladder order. */
  level?: LadderLevel
  workshopTarget?: string
  title: string
  /** One line on what the section holds ("Exposure clocks for each sector"). */
  summary?: React.ReactNode
  /** The count shown at the right of the row: a number or a short text ("145 docs"). */
  count?: number | string
  /** Open on arrival (decision 112: Library's Recently changed and Start here follow the list, open). */
  defaultOpen?: boolean
  /** Controlled: the section is open. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The content is always in the page: hidden on screen while closed, printed open. */
  printOpen?: boolean
  className?: string
  children: React.ReactNode
}

/** The site's expander icon at the right of an opening row; it turns over when open (decision 43). */
export function ExpanderIcon({ open }: { open: boolean }) {
  return (
    <ChevronDown
      size={18}
      aria-hidden="true"
      className={cn(
        'shrink-0 text-primary-legible transition-transform motion-reduce:transition-none',
        open && 'rotate-180'
      )}
    />
  )
}

function useHashOpens(id: string): boolean {
  const [hit] = React.useState(() =>
    typeof window === 'undefined' ? false : window.location.hash === `#${id}`
  )
  return hit
}

export function ClosedSection({
  id,
  level: ladderLevel,
  workshopTarget,
  title,
  summary,
  count,
  defaultOpen = false,
  open: controlled,
  onOpenChange,
  printOpen,
  className,
  children,
}: ClosedSectionProps) {
  const byHash = useHashOpens(id)
  const level = useHeadingLevel()
  const [own, setOwn] = React.useState(defaultOpen || byHash)
  const open = controlled ?? own
  const [mounted, setMounted] = React.useState(open || Boolean(printOpen))
  if ((open || printOpen) && !mounted) setMounted(true)
  const panelId = `${id}-panel`
  const rowRef = React.useRef<HTMLDivElement>(null)
  // `#<id>` opens the section also when the page holds its open state itself (a controlled
  // section): the page hears it through `onOpenChange(true)`, once, on arrival.
  const askedByHash = React.useRef(false)
  React.useEffect(() => {
    if (!byHash || askedByHash.current) return
    askedByHash.current = true
    if (controlled === false) onOpenChange?.(true)
    rowRef.current?.scrollIntoView?.({ block: 'start' })
  }, [byHash, controlled, onOpenChange])
  const toggle = () => {
    setOwn(!open)
    onOpenChange?.(!open)
  }
  return (
    <div
      id={id}
      ref={rowRef}
      data-closed-section={id}
      data-ladder-level={ladderLevel}
      data-open={open ? 'true' : 'false'}
      className={cn('scroll-mt-20 rounded-[6px] border border-border bg-card', className)}
    >
      <Heading className="m-0">
        {/* eslint-disable-next-line no-restricted-syntax -- the whole row is the control */}
        <button
          type="button"
          data-workshop-target={workshopTarget}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className={cn(
            'flex min-h-touch w-full items-center gap-3 rounded-[6px] px-4 py-2.5 text-left transition-colors hover:bg-muted-strong/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
            open && 'rounded-b-none bg-highlight'
          )}
        >
          {ladderLevel && (
            <span
              aria-hidden="true"
              className="type-eyebrow shrink-0 rounded-full border border-border px-2 py-0.5 text-heading"
            >
              {/* eslint-disable-next-line security/detect-object-injection -- ladderLevel is a typed union */}
              {LADDER_LABELS[ladderLevel]}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="type-block-title text-heading">{title}</span>
            {summary && (
              <span className="type-small font-normal text-muted-foreground">{summary}</span>
            )}
          </span>
          {count !== undefined && (
            <span
              data-closed-count
              className="type-chip shrink-0 whitespace-nowrap rounded-full border-[1.5px] border-chip-info-border bg-chip-info-bg px-2.5 py-0.5 text-chip-info-fg"
            >
              {typeof count === 'number' ? count.toLocaleString('en-GB') : count}
            </span>
          )}
          <ExpanderIcon open={open} />
        </button>
      </Heading>
      <div
        id={panelId}
        hidden={!open}
        data-print-open={printOpen ? 'flex' : undefined}
        className="flex flex-col gap-3 px-4 pb-4 pt-3"
      >
        {mounted && <HeadingLevelBelow level={level}>{children}</HeadingLevelBelow>}
      </div>
    </div>
  )
}
