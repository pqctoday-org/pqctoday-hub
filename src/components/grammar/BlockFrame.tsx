// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The four states every block has (UX grammar v2.1, section 3.3): Loading, Empty, Error and
 * Partial data. A block wraps its content in a BlockFrame; the heading stays in every state.
 */
import * as React from 'react'
import { Link, useInRouterContext } from 'react-router'
import { cn } from '@/lib/utils'
import { EmptyState, type EmptyReason } from './FixedLines'
import { Heading, HeadingLevelBelow, useHeadingLevel } from './headingLevel'
import { RoleButton } from './RoleButton'
import { verbLabel } from './verbs'

export type BlockStatus = 'ready' | 'loading' | 'empty' | 'error' | 'partial'

export interface BlockStateProps {
  /** Defaults to ready. */
  status?: BlockStatus
  /** Empty: what is missing, plural: "records" gives "No records match these filters." */
  emptyThing?: string
  /** Empty: the active filter in words: "Severity: High". */
  activeFilter?: string
  /** Empty with a filter on: shows Clear filters. */
  onClearFilters?: () => void
  /** Empty with nothing recorded: shows Suggest a record. */
  onSuggest?: () => void
  /** Error: shows Try again. */
  onRetry?: () => void
  /** Error: shows Report a problem. */
  onReport?: () => void
  /** Partial: the note shown above the content ("2 of 9 titles are taken from the summary"). */
  partialNote?: string
  /** Loading: a skeleton in the block's own shape; the default is three bars. */
  skeleton?: React.ReactNode
  /** Error: the thing that did not load, in words ("documents"): "We couldn't load documents." Defaults to the block's title. */
  errorThing?: string
  /** Empty: a second sentence after the first ("Nothing has been recorded here yet."), in place of the active-filter line. */
  emptyNote?: string
  /**
   * Empty, for a block with no filters on: why nothing shows. The block then draws the fixed empty
   * state ("No [thing] yet." and one line on why) instead of the filter sentence.
   */
  emptyReason?: EmptyReason
  /**
   * Empty, a block that has nothing yet (not nothing that matches): the first sentence, in place of
   * "No [thing] match these filters." ("No backlog yet.").
   */
  emptyTitle?: string
  /** Empty: one action after the sentence. A `href` is a link (a Hub address is a router link); otherwise a button. */
  /** Additional real start controls inside the empty message. */
  emptyActions?: React.ReactNode
  emptyAction?: { label: string; onClick?: () => void; href?: string }
}

export interface BlockFrameProps extends BlockStateProps {
  /** The block's heading (block-title style; its level follows the heading contract in headingLevel.tsx). It stays in every state and names the block for assistive technology. */
  title: string
  /** Hides the heading visually but keeps it for assistive technology. */
  hideTitle?: boolean
  /** Small text at the right of the heading line ("standards and documents", "most linked first", "loading…"). Shown in every state. */
  aside?: React.ReactNode
  className?: string
  /** One line under the heading that says what the block holds (Small style). Shown in every state. */
  description?: React.ReactNode
  /**
   * A short explanation behind an ⓘ beside the heading (decision 115: no paragraph above the
   * content); opened and closed in place, kept in the page.
   */
  info?: React.ReactNode
  /** Data attributes on the block's section (a guided cue's or a jump link's marker). */
  dataAttrs?: Record<`data-${string}`, string>
  children?: React.ReactNode
}

/** Bars in the block's own shape: `rows` bars (the last one shorter) of `height` px. */
export function BlockSkeleton({ rows = 4, height = 38 }: { rows?: number; height?: number }) {
  return (
    <div className="flex flex-col gap-3" data-skeleton>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          style={{ height }}
          className={cn(
            'rounded-[6px] bg-muted motion-safe:animate-pulse',
            i === rows - 1 && rows > 1 && 'w-4/5'
          )}
        />
      ))}
    </div>
  )
}

/** The link of an empty block ("Finish the assessment"): a router link inside a router. */
function EmptyLink({ href, children }: { href: string; children: React.ReactNode }) {
  const inRouter = useInRouterContext()
  const cls = 'type-body font-semibold text-primary-legible underline underline-offset-4'
  return inRouter && /^\//.test(href) ? (
    <Link to={href} className={cls}>
      {children}
    </Link>
  ) : (
    <a href={href} className={cls}>
      {children}
    </a>
  )
}

export function BlockFrame({
  title,
  hideTitle,
  aside,
  status = 'ready',
  emptyThing = 'records',
  activeFilter,
  onClearFilters,
  onSuggest,
  onRetry,
  onReport,
  partialNote,
  skeleton,
  emptyReason,
  emptyTitle,
  emptyAction,
  emptyActions,
  errorThing,
  emptyNote,
  className,
  description,
  info,
  dataAttrs,
  children,
}: BlockFrameProps) {
  const headingId = React.useId()
  const infoId = React.useId()
  const [infoOpen, setInfoOpen] = React.useState(false)
  const level = useHeadingLevel()
  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === 'loading' ? true : undefined}
      data-block-status={status}
      className={cn('flex flex-col gap-2', className)}
      {...dataAttrs}
    >
      {hideTitle ? (
        <>
          <Heading id={headingId} className="type-block-title sr-only">
            {title}
          </Heading>
          {aside && status !== 'loading' && (
            <div className="type-small flex flex-wrap items-center justify-end gap-2 text-muted-foreground">
              {aside}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Heading id={headingId} className="type-section-title flex-auto text-heading">
            {title}
            {info && (
              // eslint-disable-next-line no-restricted-syntax -- a small mark inside the heading line
              <button
                type="button"
                aria-expanded={infoOpen}
                aria-controls={infoId}
                aria-label={`About ${title}`}
                onClick={() => setInfoOpen((v) => !v)}
                data-block-info
                className="ml-1.5 inline-flex h-6 w-6 items-center justify-center rounded-[4px] align-middle text-[14px] font-bold text-primary-legible hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid max-md:h-touch max-md:w-touch"
              >
                <span aria-hidden="true">ⓘ</span>
              </button>
            )}
          </Heading>
          {(status === 'loading' ? 'loading…' : aside) && (
            <div className="type-small flex flex-wrap items-center gap-2 text-muted-foreground max-md:max-w-full max-md:flex-nowrap max-md:overflow-x-auto">
              {status === 'loading' ? 'loading…' : aside}
            </div>
          )}
        </div>
      )}
      {info && (
        <div
          id={infoId}
          hidden={!infoOpen}
          data-block-info-text
          className="type-small rounded-[6px] border border-border bg-card px-3 py-2 text-fg2"
        >
          {info}
        </div>
      )}
      {description && <div className="type-small text-muted-foreground">{description}</div>}
      {status === 'loading' && (
        <div role="status" aria-label={`Loading ${title}`}>
          {skeleton ?? <BlockSkeleton />}
        </div>
      )}
      {status === 'empty' && emptyReason && <EmptyState thing={emptyThing} reason={emptyReason} />}
      {status === 'empty' && !emptyReason && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[6px] border border-dashed border-border bg-card px-3 py-2.5">
          <p className="type-body font-bold">
            {emptyTitle ?? `No ${emptyThing} match these filters.`}
          </p>
          {(emptyNote ?? activeFilter) && (
            <p className="type-body text-muted-foreground">{emptyNote ?? activeFilter}</p>
          )}
          {emptyAction ? (
            emptyAction.href ? (
              <EmptyLink href={emptyAction.href}>{emptyAction.label}</EmptyLink>
            ) : (
              <RoleButton emphasis="secondary" onClick={emptyAction.onClick}>
                {emptyAction.label}
              </RoleButton>
            )
          ) : onClearFilters ? (
            <RoleButton emphasis={emptyNote ? 'quiet' : 'secondary'} onClick={onClearFilters}>
              {verbLabel('clearFilters')}
            </RoleButton>
          ) : onSuggest ? (
            <RoleButton emphasis={emptyNote ? 'quiet' : 'secondary'} onClick={onSuggest}>
              {verbLabel('suggestRecord')}
            </RoleButton>
          ) : null}
          {emptyActions && <div className="w-full">{emptyActions}</div>}
        </div>
      )}
      {status === 'error' && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[6px] border-2 border-chip-critical-border bg-card px-3 py-2.5"
        >
          <p className="type-body">
            <b>We couldn&rsquo;t load {errorThing ?? title}.</b>{' '}
            <span className="text-muted-foreground">
              The rest of the page still works. Nothing you chose was lost.
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {onRetry && <RoleButton onClick={onRetry}>{verbLabel('tryAgain')}</RoleButton>}
            {onReport && (
              <RoleButton emphasis="quiet" onClick={onReport}>
                {verbLabel('reportProblem')}
              </RoleButton>
            )}
          </div>
        </div>
      )}
      {status === 'partial' && partialNote && (
        <p data-partial-note className="type-small text-muted-foreground">
          {partialNote}
        </p>
      )}
      {(status === 'ready' || status === 'partial') && (
        <HeadingLevelBelow level={level}>{children}</HeadingLevelBelow>
      )}
    </section>
  )
}
