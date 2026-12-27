// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Page parts A to G (UX grammar v2.1, section 4.1). A page may leave a part out; it may never
 * replace a part with its own version. Parts H (record viewer) and I (related panel) are in
 * RecordViewer.tsx and RelatedPanel.tsx.
 *
 *   A PageHeader   B NoticeLine (FixedLines)   C PageTabBar   D LensBar
 *   E FilterRow    F RecordRow                 G ListFooter
 */
import * as React from 'react'
import { ChevronRight, Search } from 'lucide-react'
import { Link, useInRouterContext } from 'react-router'
import { cn } from '@/lib/utils'
import { renderInlineCode } from './InlineCodeText'
import { formatDate, type DateInput } from '@/lib/format'
import { StoryRow } from '@/components/storybook'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { FacetPill } from './FacetPill'
import { ToneDot, TONE_CLASS } from './Chip'
import type { ChipTone } from './chipRegistry'
import { RoleButton } from './RoleButton'
import { ViewSwitch } from './ViewTools'
import { verbLabel } from './verbs'

/* ------------------------------------------------------------------ A Header */

export interface Crumb {
  label: string
  href?: string
  /** Moves inside the app without a page load; `href` stays the address a new tab or a copy gets. */
  onNavigate?: () => void
}

export interface ForYouLineProps {
  /** The reader's role, as the page names it ("Security Architect"). */
  roleName: string
  content: React.ReactNode
  className?: string
}

/** "For you, <role>: what this means ▸" and the note it opens (accessible button disclosure). */
export function ForYouLine({ roleName, content, className }: ForYouLineProps) {
  const [open, setOpen] = React.useState(false)
  const panelId = React.useId()
  return (
    <div className={cn('type-small', className)} data-for-you>
      {/* eslint-disable-next-line no-restricted-syntax -- compact inline disclosure toggle */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-[24px] max-w-full cursor-pointer items-center gap-1 truncate text-left text-muted-foreground max-md:min-h-touch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <span className="truncate">
          For you, {roleName}:{' '}
          <b className="text-primary">
            what this means <span aria-hidden="true">{open ? '▾' : '▸'}</span>
          </b>
        </span>
      </button>
      <div id={panelId} hidden={!open} className="max-w-[70ch] pt-1.5">
        {content}
      </div>
    </div>
  )
}

export interface PageHeaderProps {
  breadcrumb?: Crumb[]
  /** The one H1 of the page (Page title style; that class is owned by another branch). */
  title: string
  /** One line under the title (text, or text with a link). */
  summary?: React.ReactNode
  /**
   * The count with its unit, from the knowledge file: "137 algorithms". `title` is the chip's hover
   * note (the Library's "1670 active · 325 deprecated"), so no caption line sits under the header.
   */
  count?: { value: number; unit: string; title?: string }
  /** "For you, <role>: what this means ▸" */
  forYou?: { role: string; content: React.ReactNode }
  /** Extra class for the title, so the page keeps the shared Page title style. */
  titleClassName?: string
  /** A small label above the title ("Library"), in the Eyebrow style. */
  eyebrow?: string
  /** A picture above the eyebrow (a page's brand mark on its first screen). Decorative: the title names the page. */
  mark?: React.ReactNode

  /** 1 (the default) is the page's H1; 2 is for a page shown inside a drawer, where the drawer holds the H1. */
  headingLevel?: 1 | 2
  /** What sits right under the title: a chip row, a provenance line, a back link (tool pages). */
  meta?: React.ReactNode
  /** A chip that sits beside the title (a tool page's "How it runs" word); wraps under it on a phone. */
  titleAside?: React.ReactNode
  /** Page actions (a button or two) at the right end of the summary line, for a page whose one action is not a tab. */
  actions?: React.ReactNode
  /** R-Header: the decision this role is making ("Your decision: …"), always visible on desktop and phone. */
  decision?: React.ReactNode
  /** R-Header: one-line takeaway with a 3 px heading-colour bar on the left, always visible on desktop and phone. */
  takeaway?: React.ReactNode
  /** Optional single focal italic serif question or takeaway ("Where should we start?"). */
  editorialQuestion?: React.ReactNode
  className?: string
  /** The id of the title, for a section that names itself by it (`aria-labelledby`). */
  headingId?: string
  /**
   * `compact` (a canvas page, see `CANVAS_STAGE`): on a phone the eyebrow and the summary are not
   * drawn, so the stage below gets the height; the title, count chip and For-you line stay. Put
   * the summary's words where the page explains itself (its About panel). Default `full`.
   */
  phone?: 'full' | 'compact'
}

/**
 * The stage of a canvas page (a 3D graph, a scene): it fills the height under the header and never
 * drops below 70 % of the screen (and 18 rem), so a short or landscape phone still gets a usable
 * canvas; the page scrolls to reach it. The stage is `relative`: pin the canvas host inside it with
 * `absolute inset-0` (a percentage height cannot resolve against a min-height). Pair it with
 * `PageHeader phone="compact"`, inside `CANVAS_PAGE_COLUMN`.
 */
export const CANVAS_STAGE = 'relative min-h-[max(70dvh,18rem)] flex-1'

/**
 * The column of a canvas page: the header, then `CANVAS_STAGE`. It scrolls itself rather than
 * overflowing into the site's scroll area: its box ends above the phone's fixed bottom bar, so
 * controls pinned to the bottom of the stage can always be scrolled into view (overflow out of a
 * full-height page cannot be scrolled clear of that bar).
 */
export const CANVAS_PAGE_COLUMN = 'flex h-full w-full flex-col overflow-y-auto'

export function PageHeader({
  breadcrumb,
  title,
  summary,
  count,
  forYou,
  titleClassName,
  eyebrow,
  mark,
  headingLevel = 1,
  meta,
  titleAside,
  actions,
  decision,
  takeaway,
  editorialQuestion,
  className,
  headingId,
  phone = 'full',
}: PageHeaderProps) {
  const Title = headingLevel === 2 ? 'h2' : 'h1'
  const phoneHidden = phone === 'compact' ? 'max-md:hidden' : undefined
  const inRouter = useInRouterContext()
  return (
    <header
      data-page-part="A"
      className={cn(
        'flex flex-col gap-1.5 border-b-[1.5px] border-foreground/20 pb-2.5',
        className
      )}
    >
      {breadcrumb && breadcrumb.length > 0 && (
        <nav aria-label="Breadcrumb" className="type-small text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1">
            {breadcrumb.map((c, i) => (
              <li key={`${c.label}:${i}`} className="flex items-center gap-1">
                {i > 0 && <ChevronRight size={12} aria-hidden="true" />}
                {c.href ? (
                  c.onNavigate ? (
                    <a
                      href={c.href}
                      className="underline underline-offset-2"
                      onClick={
                        c.onNavigate
                          ? (e) => {
                              // A plain click moves in the app; a modified click keeps the browser's own behaviour.
                              if (
                                e.metaKey ||
                                e.ctrlKey ||
                                e.shiftKey ||
                                e.altKey ||
                                e.button !== 0
                              )
                                return
                              e.preventDefault()
                              c.onNavigate?.()
                            }
                          : undefined
                      }
                    >
                      {c.label}
                    </a>
                  ) : // A path inside the Hub moves within the app, so a tool keeps its session.
                  inRouter && c.href.startsWith('/') && !c.href.startsWith('//') ? (
                    <Link to={c.href} className="underline underline-offset-2">
                      {c.label}
                    </Link>
                  ) : (
                    <a href={c.href} className="underline underline-offset-2">
                      {c.label}
                    </a>
                  )
                ) : (
                  <span aria-current="page">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {mark && <div className="mb-1">{mark}</div>}
      {eyebrow && <p className={cn('type-eyebrow -mb-0.5', phoneHidden)}>{eyebrow}</p>}
      {count || titleAside ? (
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <Title id={headingId} className={titleClassName}>
              {title}
            </Title>
            {titleAside}
          </div>
          {count && (
            <span
              data-count
              data-chip-count
              title={count.title}
              className="font-mono text-xs mb-1 shrink-0 whitespace-nowrap tabular-nums text-muted-foreground"
            >
              {count.value.toLocaleString('en-GB')} {count.unit}
            </span>
          )}
        </div>
      ) : (
        <Title id={headingId} className={titleClassName}>
          {title}
        </Title>
      )}
      {editorialQuestion && (
        <p data-page-part="editorial" className="type-editorial text-foreground">
          {editorialQuestion}
        </p>
      )}
      {meta}
      {decision && (
        <p
          data-page-part="decision"
          className="type-body max-w-[70ch] font-semibold text-foreground"
        >
          {typeof decision === 'string' ? renderInlineCode(decision) : decision}
        </p>
      )}
      {takeaway && (
        <p
          data-page-part="takeaway"
          className="type-body max-w-[70ch] border-l-2 border-primary pl-3 text-muted-foreground"
        >
          {typeof takeaway === 'string' ? renderInlineCode(takeaway) : takeaway}
        </p>
      )}
      {summary && actions ? (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className={cn('type-body max-w-[70ch] text-muted-foreground', phoneHidden)}>
            {typeof summary === 'string' ? renderInlineCode(summary) : summary}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">{actions}</div>
        </div>
      ) : summary ? (
        <p className={cn('type-body max-w-[70ch] text-muted-foreground', phoneHidden)}>
          {typeof summary === 'string' ? renderInlineCode(summary) : summary}
        </p>
      ) : actions ? (
        <div className="flex flex-wrap items-center gap-1.5">{actions}</div>
      ) : null}
      {forYou && <ForYouLine roleName={forYou.role} content={forYou.content} />}
    </header>
  )
}

/* ------------------------------------------------------------------ C Tab bar */

export interface PageTab {
  /** The slug of the visible label (?tab=<slug>). */
  slug: string
  label: string
  /** Hidden when there is nothing to show; the others never reorder. */
  hidden?: boolean
  count?: number
  /** A short muted note after the label ("6 Q · ~3 min"), part of the tab's name. */
  note?: string
  /** Written as `data-workshop-target` on the tab, so a workshop cue can point at it. */
  workshopTarget?: string
  /** A small mark that the tab holds work in progress; the tab's description says "In progress". */
  dot?: boolean
}

export interface PageTabBarProps {
  tabs: PageTab[]
  /** The slug of the active tab. */
  value: string
  onChange: (slug: string) => void
  label: string
  className?: string
  /** The id of a tab, when the page needs its own (two bars on one page, or a panel that names its tab). Default `tab-<slug>`. */
  tabId?: (slug: string) => string
  /** The id of the panel a tab controls. The selected tab then carries `aria-controls`; without it none is set. */
  panelId?: (slug: string) => string
}

/**
 * A keyboard move to another tab, until the bar showing that tab has taken focus. A page that draws
 * its tab bar inside each tab's own shape (Learn) puts a new bar on the screen when the tab changes;
 * the new bar finds the move here and focuses its selected tab, so the arrows keep working.
 */
let pendingTabFocus: { label: string; slug: string } | null = null
function rememberTabMove(move: { label: string; slug: string } | null) {
  pendingTabFocus = move
}
/** True (once) when the last keyboard move went to `slug` of the bar named `label`. */
function takeTabMove(label: string, slug: string): boolean {
  if (!pendingTabFocus || pendingTabFocus.label !== label || pendingTabFocus.slug !== slug)
    return false
  pendingTabFocus = null
  return true
}

/** At most 7 tabs (7 only for a lesson with Q&A). `role="tablist"`: arrows, Home and End move; scrolls sideways on phones. */
export function PageTabBar({
  tabs,
  value,
  onChange,
  label,
  className,
  tabId,
  panelId,
}: PageTabBarProps) {
  const visible = tabs.filter((t) => !t.hidden)
  if (import.meta.env.DEV && visible.length > 7) throw new Error('A page has at most 7 tabs')
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({})
  const listRef = React.useRef<HTMLDivElement>(null)
  const [canScrollRight, setCanScrollRight] = React.useState(false)
  const updateScrollCue = React.useCallback(() => {
    const el = listRef.current
    if (!el) return
    setCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 2)
  }, [])
  React.useEffect(() => {
    const el = listRef.current
    if (!el) return
    updateScrollCue()
    el.addEventListener('scroll', updateScrollCue, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollCue) : null
    ro?.observe(el)
    return () => {
      el.removeEventListener('scroll', updateScrollCue)
      ro?.disconnect()
    }
  }, [updateScrollCue, visible.length])
  // Labels, counts and late fonts change scrollWidth without resizing the bar.
  const tabsSignature = visible.map((t) => `${t.label}|${t.count ?? ''}|${t.note ?? ''}`).join('\n')
  React.useEffect(() => {
    updateScrollCue()
  }, [tabsSignature, updateScrollCue])
  const move = (to: number) => {
    const t = visible[(to + visible.length) % visible.length]
    rememberTabMove({ label, slug: t.slug })
    onChange(t.slug)
    refs.current[t.slug]?.focus()
  }
  // Focus follows a keyboard move, also when the move put a new bar on the screen (see above).
  React.useLayoutEffect(() => {
    const el = refs.current[value]
    if (el && takeTabMove(label, value) && document.activeElement !== el) el.focus()
  })
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    // Alt+Left, Cmd+Left and the like are the browser's Back and Forward, not tab keys.
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowRight') move(index + 1)
    else if (e.key === 'ArrowLeft') move(index - 1)
    else if (e.key === 'Home') move(0)
    else if (e.key === 'End') move(visible.length - 1)
    else return
    e.preventDefault()
  }
  React.useEffect(() => {
    // refs is a ref object read at effect time, not render time

    refs.current[value]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    updateScrollCue()
  }, [value, updateScrollCue])
  return (
    <div className={cn('relative', className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        data-page-part="C"
        className="flex gap-5 overflow-x-auto border-b border-border"
      >
        {visible.map((t, i) => {
          const selected = t.slug === value
          return (
            // eslint-disable-next-line no-restricted-syntax -- a tab is not a Button: the tablist pattern needs role="tab" on the raw element
            <button
              key={t.slug}
              ref={(el) => {
                refs.current[t.slug] = el
              }}
              role="tab"
              type="button"
              id={tabId ? tabId(t.slug) : `tab-${t.slug}`}
              aria-selected={selected}
              aria-controls={selected && panelId ? panelId(t.slug) : undefined}
              title={t.dot ? 'In progress' : undefined}
              data-workshop-target={t.workshopTarget ?? `tab-${t.slug}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                rememberTabMove(null)
                onChange(t.slug)
              }}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                'min-h-[40px] shrink-0 whitespace-nowrap px-0.5 py-2.5 font-sans text-[14px] leading-tight transition-colors duration-120 max-md:min-h-touch border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                selected
                  ? 'border-highlight-border font-bold text-foreground'
                  : 'border-transparent font-medium text-muted-foreground hover:text-foreground'
              )}
            >
              {t.label}
              {t.count !== undefined && <span className="ml-1 font-semibold">{t.count}</span>}
              {t.note && (
                <span className="ml-1.5 font-semibold text-muted-foreground">{t.note}</span>
              )}
              {t.dot && (
                <span
                  aria-hidden="true"
                  data-tab-dot
                  className="ml-1.5 inline-block size-1.5 rounded-full bg-primary align-middle"
                />
              )}
            </button>
          )
        })}
      </div>
      {canScrollRight && (
        <span
          aria-hidden="true"
          data-tab-scroll-fade
          className="pointer-events-none absolute top-0 bottom-px right-0 w-8 bg-gradient-to-l from-background via-background/80 to-transparent"
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ D Lens bar */

/** The five dimensions, in this order (I3). */
export const LENS_DIMENSIONS = [
  'NICE area',
  'Role',
  'Industry',
  'Geography',
  'Proficiency',
] as const
export type LensDimension = (typeof LENS_DIMENSIONS)[number]

export interface LensDimensionState {
  dimension: LensDimension
  options: string[]
  value: string | null
  /** The share of the page's records with no value for this dimension (0 to 100). Shown as "Not mapped (n%)". */
  notMappedPercent?: number
  /** Whether the page's records have this dimension at all. Without it the dimension shows only as Not mapped. */
  available: boolean
  /** A control the page already has for this dimension (a multi-select), drawn in place of the single-choice dropdown. With `pills` it should draw itself as a lens pill. */
  control?: React.ReactNode
}

export interface LensBarProps {
  dimensions: LensDimensionState[]
  onChange: (dimension: LensDimension, value: string | null) => void
  className?: string
  /** The word before the pills (default "Lens"). */
  pillsLabel?: string
  /** The order of the pills, when a page draws them in another order than the five-dimension default. Dimensions left out follow in the default order. */
  order?: readonly LensDimension[]
  /** One dashed pill, "Not mapped: Industry, Geography", for every dimension the page has no values for (legacy opt-in; hidden by default under R-Ladder Level 7). */
  groupNotMapped?: boolean
  /** Explicitly show unmapped dimensions in the bar (default false — Level 7 metadata stays out of the top filter row). */
  showNotMapped?: boolean
}

/**
 * The lens row: the word "Lens", then one pill per mapped/available dimension ("Role ▾").
 * Unmapped dimensions are hidden from the top filter row by default (R-Ladder Level 7) so they
 * never crowd the primary filters or clip the search box. When no dimension is available, the
 * bar renders nothing.
 */
export function LensBar({
  dimensions,
  onChange,
  className,
  pillsLabel = 'Lens',
  order,
  groupNotMapped,
  showNotMapped = false,
}: LensBarProps) {
  // The pills follow `order`; the dimensions it leaves out keep the default order after it.
  const sequence = [...(order ?? []), ...LENS_DIMENSIONS.filter((d) => !order?.includes(d))]
  const all = sequence
    .map((d) => dimensions.find((x) => x.dimension === d))
    .filter((x): x is LensDimensionState => x !== undefined)
  const ordered = all.filter((d) => d.control || d.available)
  const notMapped = showNotMapped ? all.filter((d) => !d.control && !d.available) : []
  if (ordered.length === 0 && notMapped.length === 0) return null
  return (
    <div
      data-page-part="D"
      role="group"
      aria-label="Lens"
      className={cn('flex flex-wrap items-center gap-1.5', className)}
    >
      <span className="type-eyebrow text-muted-foreground mr-1">{pillsLabel}</span>
      {ordered.map((d) =>
        d.control ? (
          <React.Fragment key={d.dimension}>{d.control}</React.Fragment>
        ) : d.available ? (
          <React.Fragment key={d.dimension}>
            <FilterDropdown
              pill={d.dimension}
              items={d.options}
              selectedId={d.value ?? ''}
              onSelect={(id) => onChange(d.dimension, id || null)}
              defaultLabel="All"
            />
            {d.notMappedPercent ? (
              <span className="rounded-full border-[1.5px] border-dashed border-chip-mute-border px-2 py-0.5 type-chip text-chip-mute-fg">
                Not mapped ({d.notMappedPercent}%)
              </span>
            ) : null}
          </React.Fragment>
        ) : null
      )}
      {!groupNotMapped && notMapped.length > 0 && (
        <span className="inline-flex items-center gap-2 rounded-[4px] border border-dashed border-border px-3 py-1 type-chip text-foreground">
          Not mapped:{' '}
          {notMapped
            .map(
              (d) =>
                `${d.dimension}${d.notMappedPercent !== undefined ? ` (${d.notMappedPercent}%)` : ''}`
            )
            .join(', ')}
        </span>
      )}
      {groupNotMapped && notMapped.length > 0 && (
        <span
          data-lens-not-mapped
          className="inline-flex items-center gap-2 rounded-[4px] border border-dashed border-border px-3 py-1 type-small font-semibold"
        >
          Not mapped: {notMapped.map((d) => d.dimension).join(', ')}
        </span>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ E Filter row */

export interface FacetOption {
  slug: string
  label: string
  count?: number
  /** A kind's colour, shown as a dot before the label (a release's change type); the label stays the name. */
  tone?: ChipTone
}

export interface FilterRowProps {
  /** The page's one fixed facet key, for assistive technology and tests: "severity". */
  facetKey: string
  facets: FacetOption[]
  /** The active facet slug, or null for all. */
  value: string | null
  onFacetChange: (slug: string | null) => void
  search?: {
    value: string
    onChange: (v: string) => void
    label: string
    /** The hint inside the box when it differs from the label ("Search tools or keywords…"); a wider box when given. */
    placeholder?: string
    /** Data attributes on the input (a catalogue's search marker, where focus returns when no result is open). */
    dataAttrs?: Record<`data-${string}`, string>
    /** Raise this number to move focus to the search box (after Clear filters). */
    focusToken?: number
  }
  /** The cards/table switch every catalog has (a view tool, not a filter). */
  view?: { value: 'cards' | 'table'; onChange: (v: 'cards' | 'table') => void }
  /** The `LensBar`, drawn first in the same row (decision 114: one filter row: lens, type pills, search). */
  lens?: React.ReactNode
  className?: string
  /** The word before the pills (the page mockups' "Type"). */
  label?: string
  /** The word on the first pill, on when no facet is chosen (default "All"). */
  allLabel?: string
  /** Pills that sit with the facets but filter by another key ("New & updated"); drawn after the facet pills. */
  extra?: React.ReactNode
  /** One row of pills that scrolls sideways instead of wrapping (a page with many topics: FAQ). */
  scroll?: boolean
  /**
   * A page with many values (regions): show this many pills (and always the chosen one), and keep the
   * rest behind a "More" pill that opens them in the same row. Default: every pill shows.
   */
  maxVisible?: number
}

export function FilterRow({
  facetKey,
  facets,
  value,
  onFacetChange,
  search,
  view,
  className,
  label,
  allLabel = 'All',
  extra,
  scroll,
  maxVisible,
  lens,
}: FilterRowProps) {
  const searchBox = React.useRef<HTMLInputElement>(null)
  const row = React.useRef<HTMLDivElement>(null)
  const [more, setMore] = React.useState(false)
  // With the lens in the row (decision 114: ONE filter row), the type pills that do not fit on the
  // one line go behind More filters, so the search keeps its place at the right end of the row.
  const [fit, setFit] = React.useState(facets.length)
  const autoFit = !!lens && maxVisible === undefined && !more
  const limit = maxVisible ?? (autoFit ? fit : facets.length)
  const capped = facets.length > limit
  const shownFacets =
    capped && !more ? facets.filter((f, i) => i < limit || f.slug === value) : facets
  React.useLayoutEffect(() => {
    if (!autoFit || !row.current) return
    const el = row.current
    const wrapped = () => {
      const items = Array.from(
        el.querySelectorAll<HTMLElement>(
          '[data-page-part="D"], [aria-label="Filter"] > *, [data-fit-item]'
        )
      )
      if (items.length < 2) return false
      const top = items[0].getBoundingClientRect().top
      return items.some((i) => i.getBoundingClientRect().top > top + 4)
    }
    if (wrapped() && fit > 0) setFit((n) => Math.max(0, n - 1))
  })
  React.useEffect(() => {
    if (!autoFit || !row.current || typeof ResizeObserver === 'undefined') return
    let width = row.current.clientWidth
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      // Wider: start again from every pill and let the layout effect take off what does not fit.
      if (w > width + 1) setFit(facets.length)
      width = w
    })
    ro.observe(row.current)
    return () => ro.disconnect()
  }, [autoFit, facets.length])
  const focusToken = search?.focusToken
  React.useEffect(() => {
    if (focusToken) searchBox.current?.focus()
  }, [focusToken])
  return (
    <div
      ref={row}
      data-page-part="E"
      data-facet-key={facetKey}
      className={cn('flex flex-wrap items-center gap-1.5', className)}
    >
      {lens && (
        <div className="contents" data-filter-lens>
          {lens}
          <span
            aria-hidden="true"
            className="mx-1 hidden h-5 w-px bg-border max-md:hidden [[data-page-part=D]+&]:inline-block"
          />
        </div>
      )}
      {label && <span className="type-eyebrow text-muted-foreground mr-1">{label}</span>}
      {facets.length > 0 && (
        <div
          role="group"
          aria-label="Filter"
          className={cn(
            'flex items-center gap-1.5',
            scroll ? 'min-w-0 flex-1 basis-full overflow-x-auto pb-1' : 'flex-wrap'
          )}
        >
          <FacetPill
            label={allLabel}
            pressed={value === null}
            onToggle={() => onFacetChange(null)}
            className={scroll ? 'shrink-0 whitespace-nowrap' : undefined}
          />
          {shownFacets.map((f) => (
            <FacetPill
              key={f.slug}
              className={scroll ? 'shrink-0 whitespace-nowrap' : undefined}
              label={f.label}
              count={f.count}
              icon={f.tone ? <ToneDot tone={f.tone} /> : undefined}
              pressed={value === f.slug}
              onToggle={(next) => onFacetChange(next ? f.slug : null)}
            />
          ))}
          {capped && (
            <RoleButton
              emphasis="quiet"
              dense
              aria-expanded={more}
              onClick={() => setMore((m) => !m)}
            >
              {more ? 'Fewer filters' : `More filters (${facets.length - shownFacets.length})`}
            </RoleButton>
          )}
          {extra}
        </div>
      )}
      {search && !lens && <span className="flex-1" aria-hidden="true" />}
      {search && (
        <div
          data-fit-item
          className={cn(
            'relative max-md:w-full',
            // In the one filter row the search takes what is left at the right, never less than 180 px.
            lens && 'ml-auto min-w-[180px] max-w-[260px] flex-1 [&>input]:w-full'
          )}
        >
          <Search
            size={13}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={searchBox}
            type="search"
            aria-label={search.label}
            placeholder={search.placeholder ?? search.label}
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            {...search.dataAttrs}
            className={cn(
              search.placeholder ? 'w-[220px]' : 'w-[160px]',
              'min-h-[32px] max-md:min-h-touch max-md:w-full max-md:text-base rounded-[6px] border border-transparent bg-muted focus:bg-card focus:border-border pl-8 pr-3 type-small font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid'
            )}
          />
        </div>
      )}
      {view && (
        <div className="ml-auto">
          <ViewSwitch
            options={[
              { value: 'cards', label: 'Cards' },
              { value: 'table', label: 'Table' },
            ]}
            value={view.value}
            onChange={view.onChange}
          />
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ F Record row */

function metaHasElement(fields: readonly React.ReactNode[]) {
  return fields.some((field) => typeof field !== 'string')
}

function recordMetaLine(fields: readonly React.ReactNode[]) {
  if (fields.every((field) => typeof field === 'string')) return fields.join(' · ')
  return fields.map((field, i) => (
    <React.Fragment key={i}>
      {i > 0 && ' · '}
      {field}
    </React.Fragment>
  ))
}

export interface RecordRowProps {
  /** The full row a guided workshop scrolls into view. */
  workshopTarget?: string
  /** The record's tag: the single ID. */
  tag: string
  title: string
  /** Shown when the title was taken from the summary (D2): "title taken from the summary". */
  titleFromSummary?: boolean
  /** The two-field meta line: ["Issued by NIST", "Published 2024"]. */
  meta?: React.ReactNode[]
  /** The status chip(s) at the end of the row. */
  chips?: React.ReactNode
  /** A chip before the title (the record's type: "Standard"). */
  before?: React.ReactNode
  /** Progress bars shown in a column beside the chips (a module's Learn and Workshop completion). */
  progress?: { label: string; pct: number; done?: boolean }[]
  /** More than two meta fields ("NIST · 13 Aug 2024 · 2.5 MB"): how many to show (default 2). */
  metaLimit?: number
  /** One line of what the record is: it follows the meta on the row's second line, clamped to one line (decision 118). */
  summary?: string
  /** More about the record (Trust, review status, size, source process), behind the row's expand ▸ (decision 118). */
  details?: React.ReactNode
  /** Topic labels, as tag chips behind the row's expand ▸ (decision 118). */
  topics?: string[]
  /**
   * Controls that belong to the row but not to the whole-row button (a bookmark, an Open source
   * link, a review badge), drawn at the right inside the row's own box. A row that has them takes
   * its box from the row, not from the button, so a control is never inside another control.
   */
  actions?: React.ReactNode
  /** Show the whole title, wrapping onto more lines, instead of one line cut with an ellipsis (a title the reader must see in full). */
  wrap?: boolean
  /** Opens the viewer. The whole row is the control. */
  onOpen: (tag: string) => void
  /** Marks the row whose record is open. */
  selected?: boolean
  className?: string
  /** A control that belongs to the row but not to the whole-row button (a pick box), shown before it. */
  leading?: React.ReactNode
  /** Data attributes on the row (a deep link's marker). */
  dataAttrs?: Record<`data-${string}`, string>
  /** A control that belongs to the row but not to the whole-row button (a trust-path pop-up), shown after it. */
  trailing?: React.ReactNode
  /** A hover note on the row: why the record is listed. */
  hint?: string
  /** R-Order: title + status on line 1, summary on line 2, muted metadata on line 3. */
  ladderOrder?: boolean
}

export interface TagChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** A tone for a word the registry does not hold (a difficulty, "Relevant"); neutral by default. */
  tone?: ChipTone
  /** The word shown, when it is not given as children. */
  word?: React.ReactNode
}

/** A free word (a topic) in the one chip shape: neutral tone unless given one, no glyph. Registry words use `Chip`. */
export function TagChip({ children, className, tone = 'neutral', word, ...rest }: TagChipProps) {
  return (
    <span
      {...rest}
      data-chip-tone={tone === 'neutral' ? undefined : tone}
      className={cn(
        'type-chip inline-flex items-center gap-1 rounded-[6px] border-[1.5px] px-2.5 py-1 whitespace-nowrap',
        TONE_CLASS[tone],
        className
      )}
    >
      {word ?? children}
    </span>
  )
}

/**
 * The rich row (decision 118): two lines plus details on demand. Line 1: the type chip (`before`),
 * the title, the status chips, the row's own controls. Line 2: the meta fields and the one-line
 * summary, clamped to one line. Topics and `details` sit behind the expand ▸ and in the viewer.
 * The whole row opens the viewer: Enter or click. Rows keep `data-record-tag` so focus can return to them.
 */
export function RecordRow({
  workshopTarget,
  tag,
  title,
  titleFromSummary,
  meta,
  chips,
  before,
  wrap,
  metaLimit = 2,
  summary,
  details,
  topics,
  actions,
  onOpen,
  selected,
  className,
  leading,
  dataAttrs,
  trailing,
  hint,
  progress,
  ladderOrder = false,
}: RecordRowProps) {
  const [expanded, setExpanded] = React.useState(false)
  const panelId = React.useId()
  const hasMore = (topics && topics.length > 0) || !!details
  const own = !!actions || hasMore
  const line2 = [...(meta ?? []).slice(0, metaLimit), ...(summary ? [summary] : [])]
  return (
    <li
      data-workshop-target={workshopTarget}
      className={cn(
        (leading || trailing) && 'flex items-center gap-2',
        own &&
          cn(
            'flex flex-wrap items-center rounded-[6px] border bg-card text-card-foreground md:flex-nowrap',
            hasMore && 'md:flex-wrap',
            selected ? 'border-2 border-highlight-border bg-highlight' : 'border-border'
          )
      )}
    >
      {leading}
      <StoryRow
        as="div"
        data-page-part="F"
        data-record-tag={tag}
        {...dataAttrs}
        role="button"
        tabIndex={0}
        aria-label={`${verbLabel('open')} ${title}`}
        aria-current={selected ? 'true' : undefined}
        title={hint}
        onClick={() => onOpen(tag)}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            onOpen(tag)
          }
        }}
        tone={selected && !own ? 'highlight' : 'default'}
        padding="none"
        className={cn(
          'flex min-h-touch cursor-pointer items-center gap-2.5 px-3 py-2',
          !!progress?.length && 'max-sm:flex-wrap',
          selected && !own && 'border-l-[3px] border-l-highlight-border',
          own && 'min-w-0 flex-1 border-0 bg-transparent',
          (leading || trailing) && 'min-w-0 flex-1',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
          className
        )}
      >
        {/* On a phone the type chip leads line 2 instead (two lines, decision 118). Under R-Order (`ladderOrder`), type moves to metadata line 3. */}
        {!ladderOrder && before && (
          <div className="shrink-0 self-start pt-0.5 max-md:hidden">{before}</div>
        )}
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              'text-[14px] font-semibold leading-[1.25] text-foreground',
              wrap ? 'break-words' : 'line-clamp-1 max-md:line-clamp-2'
            )}
          >
            {title}
            {titleFromSummary && (
              <span className="type-small font-normal text-muted-foreground">
                {' '}
                (title from the summary)
              </span>
            )}
          </p>
          {ladderOrder ? (
            <>
              {summary && (
                <p
                  className="mt-0.5 line-clamp-2 text-[13px] leading-[1.35] text-foreground"
                  data-row-summary
                >
                  {summary}
                </p>
              )}
              {(before || (meta && meta.length > 0)) && (
                <div
                  className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 text-xs leading-[1.3] text-muted-foreground"
                  data-row-metadata
                >
                  {before && <span className="shrink-0">{before}</span>}
                  {meta &&
                    meta.length > 0 &&
                    (() => {
                      const shown = meta.slice(0, metaLimit)
                      return (
                        <span
                          className={
                            metaHasElement(shown) ? 'min-w-0 break-words' : 'min-w-0 truncate'
                          }
                        >
                          {recordMetaLine(shown)}
                        </span>
                      )
                    })()}
                </div>
              )}
            </>
          ) : (
            <>
              {line2.length > 0 && (
                <p
                  className="line-clamp-1 text-xs leading-[1.3] text-muted-foreground max-md:hidden"
                  data-row-line2
                >
                  {recordMetaLine(line2)}
                </p>
              )}
              {(before || (meta && meta.length > 0)) && (
                // Phone line 2: the type chip, then the last two meta fields (publisher, date).
                <div
                  className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs leading-[1.3] text-muted-foreground md:hidden"
                  data-row-line2-phone
                >
                  {before && <span className="shrink-0">{before}</span>}
                  {(() => {
                    const shown = (meta ?? []).slice(0, metaLimit).slice(-2)
                    return (
                      <span
                        className={
                          metaHasElement(shown) ? 'min-w-0 break-words' : 'min-w-0 truncate'
                        }
                      >
                        {recordMetaLine(shown)}
                      </span>
                    )
                  })()}
                </div>
              )}
            </>
          )}
        </div>
        {progress && progress.length > 0 && (
          <div
            className="flex w-24 shrink-0 flex-col gap-1.5 max-sm:order-last max-sm:w-full max-sm:flex-row max-sm:gap-3 max-sm:[&>div]:flex-1"
            data-row-progress
          >
            {progress.map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-[10px] leading-none text-muted-foreground">
                  <span className={cn('font-semibold', bar.done && 'text-status-success')}>
                    {bar.label}
                  </span>
                  <span className={cn(bar.done && 'font-semibold text-status-success')}>
                    {bar.pct}%
                  </span>
                </div>
                <div
                  className="mt-0.5 h-1 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label={`${bar.label} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={bar.pct}
                >
                  <div
                    className={cn(
                      'h-full rounded-full',
                      bar.done ? 'bg-status-success' : 'bg-primary'
                    )}
                    style={{ width: `${bar.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        {chips && (
          <div className="flex shrink-0 items-center gap-1.5 self-start max-md:pt-0.5 md:self-center">
            {chips}
          </div>
        )}
        {!own && (
          <ChevronRight
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0 text-primary"
          />
        )}
      </StoryRow>
      {own && (
        <div className="flex shrink-0 items-center gap-1 pr-2">
          {/* With details to open, a phone keeps the row's own controls behind the expand. */}
          {actions && <span className={cn('contents', hasMore && 'max-md:hidden')}>{actions}</span>}
          {hasMore && (
            // eslint-disable-next-line no-restricted-syntax -- a small text control inside the row box
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              aria-label={`${expanded ? 'Hide' : 'Show'} details of ${title}`}
              onClick={() => setExpanded((v) => !v)}
              data-row-expand
              className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-[4px] text-primary-legible hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid max-md:min-h-touch max-md:min-w-touch"
            >
              <ChevronRight
                size={16}
                strokeWidth={3}
                aria-hidden="true"
                className={cn(
                  'transition-transform motion-reduce:transition-none',
                  expanded && 'rotate-90'
                )}
              />
            </button>
          )}
          {!hasMore && (
            <ChevronRight
              size={16}
              strokeWidth={3}
              aria-hidden="true"
              className="shrink-0 text-primary max-md:hidden"
            />
          )}
        </div>
      )}
      {hasMore && (
        <div
          id={panelId}
          hidden={!expanded}
          data-row-details
          className="flex basis-full flex-col gap-1.5 border-t border-border px-3 pb-2 pt-2"
        >
          {actions && (
            <div className="flex flex-wrap items-center gap-1 md:hidden" data-row-phone-actions>
              {actions}
            </div>
          )}
          {topics && topics.length > 0 && (
            <ul className="flex flex-wrap gap-1" aria-label="Topics">
              {topics.map((t) => (
                <li key={t}>
                  <TagChip>{t}</TagChip>
                </li>
              ))}
            </ul>
          )}
          {details}
        </div>
      )}
      {trailing}
    </li>
  )
}

/* ------------------------------------------------------------------ G List footer */

export interface ListFooterProps {
  /** How many are showing. */
  shown: number
  /** The true total (never the visible count). */
  total: number
  onShowMore?: () => void
  className?: string
}

/** "Showing 1–25 of <true total>" and Show 25 more. */
export function ListFooter({ shown, total, onShowMore, className }: ListFooterProps) {
  const first = total === 0 ? 0 : 1
  return (
    <div data-page-part="G" className={cn('flex flex-wrap items-center gap-2.5', className)}>
      <p className="text-[12.5px] text-muted-foreground" aria-live="polite">
        Showing {first.toLocaleString('en-GB')}–{Math.min(shown, total).toLocaleString('en-GB')} of{' '}
        {total.toLocaleString('en-GB')}
      </p>
      {shown < total && onShowMore && (
        <RoleButton onClick={onShowMore}>{verbLabel('showMore')}</RoleButton>
      )}
    </div>
  )
}

/** A date for a row meta line, in the shared form. */
export const metaDate = (label: string, d: DateInput | null | undefined) =>
  d === null || d === undefined ? `${label} not recorded` : `${label} ${formatDate(d, 'day')}`
