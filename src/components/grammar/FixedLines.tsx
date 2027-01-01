// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The fixed lines of the UX grammar (handoff 2.5): provenance line, notice line, empty state,
 * expander and data-source line. Each has one form; a page never writes its own.
 */
import * as React from 'react'
import { ChevronDown, X } from 'lucide-react'
import { Link, useInRouterContext } from 'react-router'
import { cn } from '@/lib/utils'
import { formatDataSourceLine, formatDate, type DateInput } from '@/lib/format'
import { RoleButton } from './RoleButton'
import { verbLabel } from './verbs'

/* ---------------------------------------------------------------- Provenance line */

export interface ProvenanceLineProps {
  /** A person at PQC Today has reviewed the record. */
  reviewed: boolean
  /** The text was drafted before review. The line then reads "Reviewed by PQC Today"
   *  and does not say how the draft was made (owner decision). */
  draftedByAi?: boolean
  /** When the record was last verified. Without it the line reads "Not yet reviewed" (unless `dateless`). */
  verified?: DateInput | null
  /** A text reviewed as a whole, with no date kept for it: the line reads "✓ Reviewed by PQC Today"
   *  (or "✓ Reviewed") without "verified <date>". A `verified` date, when given, still shows. */
  dateless?: boolean
  /** Where the record comes from. */
  sourceHref?: string
  className?: string
}

/** "✓ Reviewed · verified 11 Aug 2026 · Source ›"; drafted text: "✓ Reviewed by PQC Today · verified …" */
export function provenanceText(
  p: Pick<ProvenanceLineProps, 'reviewed' | 'draftedByAi' | 'verified' | 'dateless'>
): string {
  if (!p.reviewed) return 'Not yet reviewed'
  const lead = p.draftedByAi ? '✓ Reviewed by PQC Today' : '✓ Reviewed'
  if (p.verified === null || p.verified === undefined) {
    return p.dateless ? lead : 'Not yet reviewed'
  }
  return [lead, `verified ${formatDate(p.verified, 'day')}`].join(' · ')
}

export function ProvenanceLine({ className, sourceHref, ...p }: ProvenanceLineProps) {
  return (
    <p data-fixed-line="provenance" className={cn('type-small text-muted-foreground', className)}>
      {provenanceText(p)}
      {sourceHref && (
        <>
          {' · '}
          <a href={sourceHref} className="underline underline-offset-2 text-primary-legible">
            {verbLabel('source')}
          </a>
        </>
      )}
    </p>
  )
}

/* ---------------------------------------------------------------- Notice line (part B) */

export interface NoticeLineProps {
  /** What the content could be mistaken for: "legal advice", "a certification". Left out when `text` is given. */
  notA?: string
  /** A page's own one-line notice, in place of the fixed "About this content" sentence (a page that is not educational content: an outside-your-path note). */
  text?: React.ReactNode
  /** The word of the control after the line (default "More ›"). */
  moreLabel?: string
  /** Opens the longer explanation. */
  onMore?: () => void
  moreHref?: string
  /**
   * The longer explanation, kept in the page: More › opens it under the band and closes it again.
   * A page with a banner of its own (the Algorithms and Compliance banners) folds its text here, so
   * nothing is lost and the first screen stays one slim line.
   */
  more?: React.ReactNode
  /** The folded explanation is open on arrival. */
  defaultOpen?: boolean
  /** What this page's content is, in a few words, before the "not": "a fast-track report from 6 of 13 answers". */
  about?: string
  /** One action after the line ("Start assessment"); a Hub address is a link. */
  action?: { label: string; href?: string; onClick?: () => void }
  /** With `onMore`: whether what More opens is showing now (written as `aria-expanded` on More). */
  expanded?: boolean
  /** R-Header: compact one-line text notice without the thick pill banner. */
  compact?: boolean
  /** Whether the reader can dismiss the notice to reclaim vertical space (default true). Remembered per page; a notice with no key (JSX text without `dismissKey` or `notA`) is not dismissible. */
  dismissible?: boolean
  /** Explicit persistence key in localStorage (defaults to a deterministic key derived from notA / text). */
  dismissKey?: string
  /** Called after the reader dismisses the notice (a notice that also records what was read). */
  onDismiss?: () => void
  className?: string
  /** More controls after the line (for example two quiet buttons). */
  actions?: React.ReactNode
}

const DISMISSED_NOTICES_STORAGE_KEY = 'pqc-dismissed-notices'

function readDismissedNotices(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = window.localStorage.getItem(DISMISSED_NOTICES_STORAGE_KEY)
    if (!raw) return new Set()
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((v): v is string => typeof v === 'string'))
    }
  } catch {
    // localStorage unavailable or corrupted
  }
  return new Set()
}

function persistDismissedNotice(key: string): void {
  if (typeof window === 'undefined') return
  try {
    const current = readDismissedNotices()
    current.add(key)
    window.localStorage.setItem(DISMISSED_NOTICES_STORAGE_KEY, JSON.stringify([...current]))
  } catch {
    // localStorage unavailable or quota exceeded
  }
}

/** Reset persisted notice dismissals (for tests and troubleshooting). */
export function clearDismissedNotices(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(DISMISSED_NOTICES_STORAGE_KEY)
  } catch {
    // localStorage unavailable
  }
}

function resolveNoticeDismissKey(
  dismissKey: string | undefined,
  notA: string | undefined,
  about: string | undefined,
  text: React.ReactNode
): string | null {
  const page = typeof window === 'undefined' ? '' : window.location.pathname
  if (dismissKey) return `${page}|${dismissKey}`
  if (typeof text === 'string' && text.trim()) return `${page}|text:${text.trim()}`
  if (notA) return `${page}|notA:${about ? `${about}:` : ''}${notA}`
  return null
}

function NoticeActionLink({
  href,
  onClick,
  children,
}: {
  href: string
  onClick?: () => void
  children: React.ReactNode
}) {
  const inRouter = useInRouterContext()
  const cls = 'ml-2 underline underline-offset-2 font-semibold text-primary-legible'
  return inRouter && /^\//.test(href) ? (
    <Link to={href} onClick={onClick} className={cls}>
      {children}
    </Link>
  ) : (
    <a href={href} onClick={onClick} className={cls}>
      {children}
    </a>
  )
}

const MORE_CLASS =
  'type-small shrink-0 rounded-[4px] px-1 font-semibold text-primary-legible hover:text-heading max-md:min-h-touch max-md:px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid'

/**
 * Part B, the notice band: a slim row with an ⓘ mark, "About this content: educational — not [what
 * it could be mistaken for]." and More ›, in a pill with the 2 px ink outline. More › is a link
 * (`moreHref`), a callback (`onMore`) or the opener of a folded explanation (`more`).
 * `text` replaces the fixed sentence, `moreLabel` renames More ›, `actions` adds controls after the
 * line (a page's own notices use these; the band's look stays the same).
 */
export function NoticeLine({
  notA,
  text,
  moreLabel,
  onMore,
  moreHref,
  more,
  defaultOpen = false,
  about,
  action,
  className,
  actions,
  expanded,
  compact = false,
  dismissible = true,
  dismissKey,
  onDismiss,
}: NoticeLineProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const resolvedDismissKey = resolveNoticeDismissKey(dismissKey, notA, about, text)
  const [dismissed, setDismissed] = React.useState(
    () =>
      dismissible && resolvedDismissKey !== null && readDismissedNotices().has(resolvedDismissKey)
  )
  React.useEffect(() => {
    if (!dismissible) {
      setDismissed(false)
      return
    }
    setDismissed(resolvedDismissKey !== null && readDismissedNotices().has(resolvedDismissKey))
  }, [dismissible, resolvedDismissKey])

  const foldId = React.useId()
  const label = moreLabel ?? 'More ›'

  const canDismiss = dismissible && resolvedDismissKey !== null
  if (canDismiss && dismissed) return null

  const handleDismiss = () => {
    if (resolvedDismissKey !== null) {
      persistDismissedNotice(resolvedDismissKey)
    }
    // The focused button is about to unmount: hand focus to the main content, not to <body>.
    const main = typeof document === 'undefined' ? null : document.getElementById('main-content')
    if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
      main.focus({ preventScroll: true })
    }
    setDismissed(true)
    onDismiss?.()
  }

  return (
    <div data-fixed-line="notice" className={cn('flex flex-col gap-2', className)}>
      <div
        className={cn(
          'flex items-center gap-2 max-md:flex-wrap',
          compact
            ? 'min-h-[24px] py-0.5'
            : 'min-h-[28px] border-l-2 border-border bg-transparent pl-3 py-0.5 max-md:min-h-[40px]'
        )}
      >
        <span aria-hidden="true" className="type-small shrink-0 font-bold text-warning-legible">
          ⓘ
        </span>
        <p className="type-small min-w-0 flex-1 leading-snug text-fg2 max-md:min-w-[12rem]">
          {text ?? (
            <>
              About this content: educational — {about ? `${about}, ` : ''}not {notA}.
            </>
          )}
        </p>
        {moreHref ? (
          <a href={moreHref} className={cn(MORE_CLASS, 'inline-flex items-center')}>
            {label}
          </a>
        ) : onMore || more ? (
          // eslint-disable-next-line no-restricted-syntax -- a slim band holds a text control, which Button's 36 px pill cannot be
          <button
            type="button"
            className={MORE_CLASS}
            aria-expanded={expanded ?? (more ? open : undefined)}
            aria-controls={more ? foldId : undefined}
            onClick={() => {
              if (more) setOpen((v) => !v)
              onMore?.()
            }}
          >
            {label}
          </button>
        ) : null}
        {action &&
          (action.href ? (
            <NoticeActionLink href={action.href} onClick={action.onClick}>
              {action.label}
            </NoticeActionLink>
          ) : (
            // eslint-disable-next-line no-restricted-syntax -- a slim band holds a text control, which Button's 36 px pill cannot be
            <button type="button" className={MORE_CLASS} onClick={action.onClick}>
              {action.label}
            </button>
          ))}
        {actions}
        {canDismiss && (
          // eslint-disable-next-line no-restricted-syntax -- a slim band holds an inline dismiss icon button, which Button's 36 px pill cannot be
          <button
            type="button"
            aria-label="Hide notice"
            onClick={handleDismiss}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] text-muted-foreground hover:bg-background/60 hover:text-foreground max-md:min-h-touch max-md:min-w-touch md:h-6 md:w-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      {more && (
        <div
          id={foldId}
          hidden={!open}
          data-notice-more
          className="type-small rounded-[6px] border border-border bg-card p-3 leading-relaxed text-fg2"
        >
          {more}
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- Empty state */

/** Why a thing is missing: not recorded, not reviewed, or it does not apply. */
export type EmptyReason = 'not-recorded' | 'not-reviewed' | 'does-not-apply'

const EMPTY_REASON_TEXT: Record<EmptyReason, string> = {
  'not-recorded': 'Nothing has been recorded for this yet.',
  'not-reviewed': 'It has not been reviewed yet, so it is not shown.',
  'does-not-apply': 'It does not apply here.',
}

export interface EmptyStateProps {
  /** What is missing, plural or singular: "linked records", "threats". */
  thing: string
  reason: EmptyReason
  /** One action: Clear filters, Suggest a record, Add <thing>. */
  action?: { label: string; onClick: () => void }
  className?: string
}

/** "No [thing] yet." + one line on why + one action: the board's dashed tile, on one row. */
export function EmptyState({ thing, reason, action, className }: EmptyStateProps) {
  return (
    <div
      data-fixed-line="empty"
      className={cn(
        'flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[6px] border border-dashed border-border bg-card px-3 py-2.5',
        className
      )}
    >
      <p className="type-body font-bold">No {thing} yet.</p>
      <p className="type-body text-muted-foreground">{EMPTY_REASON_TEXT[reason]}</p>
      {action && (
        <RoleButton emphasis="quiet" onClick={action.onClick}>
          {action.label}
        </RoleButton>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- Expander */

export interface ExpanderProps {
  title: React.ReactNode
  children: React.ReactNode
  /** Closed by default; open by default only in the Learn reader. */
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * One small inline link ("Why we ask ▸") under a question instead of the full-width row: the
   * text opens under it. Still 44 px to touch on a phone.
   */
  compact?: boolean
  /** With `compact`: the link is also a heading of this level, for a section that opens under it. */
  headingLevel?: 3 | 4
  /** Printed open: the closed text is in the page already (hidden on screen) and shows on paper. */
  printOpen?: boolean
  /**
   * Attributes for the panel the toggle controls: give it the id, role and name a page already
   * uses (a named log region, an id other code links to), so `aria-controls` points at that
   * element rather than at a wrapper around it.
   */
  panelProps?: ExpanderPanelProps
  className?: string
}

export interface ExpanderPanelProps {
  id?: string
  role?: React.AriaRole
  'aria-label'?: string
  className?: string
}

/** A chevron-down on the right and the whole row clickable (`compact`: one inline "Title ▸" link). */
export function Expander({
  title,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  compact,
  headingLevel,
  printOpen,
  panelProps,
  className,
}: ExpanderProps) {
  const [inner, setInner] = React.useState(defaultOpen)
  const isOpen = open ?? inner
  const autoId = React.useId()
  const id = panelProps?.id ?? autoId
  const panelAttrs = { role: panelProps?.role, 'aria-label': panelProps?.['aria-label'] }
  const toggle = () => {
    const next = !isOpen
    if (open === undefined) setInner(next)
    onOpenChange?.(next)
  }
  if (compact) {
    const toggleLink = (
      // eslint-disable-next-line no-restricted-syntax -- an inline text control
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        aria-label={typeof title === 'string' && title.trim() ? title : 'Toggle details'}
        onClick={toggle}
        className="inline-flex min-h-[28px] items-center gap-1 self-start type-small font-semibold text-primary-legible underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid max-md:min-h-[36px]"
      >
        {title}
        <span
          aria-hidden="true"
          className={cn(
            'inline-block transition-transform motion-reduce:transition-none',
            isOpen && 'rotate-90'
          )}
        >
          ▸
        </span>
      </button>
    )
    const HeadingTag = headingLevel && (`h${headingLevel}` as 'h3' | 'h4')
    return (
      <div data-fixed-line="expander" data-compact className={cn('flex flex-col gap-1', className)}>
        {HeadingTag ? (
          <HeadingTag className="flex type-small">{toggleLink}</HeadingTag>
        ) : (
          toggleLink
        )}
        <div
          {...panelAttrs}
          id={id}
          hidden={!isOpen}
          data-print-open={printOpen ? '' : undefined}
          className={cn('type-small text-fg2', panelProps?.className)}
        >
          {children}
        </div>
      </div>
    )
  }
  return (
    <div data-fixed-line="expander" className={cn('border-b border-border', className)}>
      {/* eslint-disable-next-line no-restricted-syntax -- the whole row is the control, which Button's pill shape cannot be */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={toggle}
        className="flex w-full min-h-touch items-center justify-between gap-3 py-2 text-left type-body font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <span>{title}</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={cn(
            'shrink-0 transition-transform motion-reduce:transition-none',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <div
        {...panelAttrs}
        id={id}
        hidden={!isOpen}
        data-print-open={printOpen ? '' : undefined}
        className={cn('pb-3', panelProps?.className)}
      >
        {children}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Data source line */

export interface DataSourceLineProps {
  name: string
  updated: DateInput | null | undefined
  className?: string
}

/** "Data source: <name> · updated 22 Nov 2026" */
export function DataSourceLine({ name, updated, className }: DataSourceLineProps) {
  return (
    <p data-fixed-line="data-source" className={cn('type-small text-muted-foreground', className)}>
      Data source: {formatDataSourceLine(name, updated)}
    </p>
  )
}
