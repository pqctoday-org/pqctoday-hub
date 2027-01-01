// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The four page shapes (owner decisions 113 to 116). Every Hub page is one of them, with one fixed
 * order; a page fills named slots and never adds a block of its own between them.
 *
 *   ListPage     header · notice · tabs · filters (+ active filters) · tiles · [facets | main] · sections · viewer
 *   ToolPage     header · notice · seeded · brief · engine · tabs · [setup · run · output · checks · check · next · record | panel] · sections
 *   StepPage     header · notice · tabs · progress · step · sections · viewer
 *   ReadingPage  header · notice · [contents | body · stepBar] · sections · related
 *
 * Decision 114 (the first screen) is the order up to the main block: nothing else sits above it.
 * Decision 115 (everything else) is `facets` (the left column), `sections` (named closed sections
 * after the main block), `viewer` (the one record viewer) and the notice band's More.
 *
 * In development each shape checks its first-screen slots after it draws (`checkFirstScreen`): a
 * slot that holds something which is not the grammar part named for it logs a warning naming the
 * page and the slot. The same check runs in the shapes' tests and can run in any page test.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { ClosedSection, LADDER_ORDER, type ClosedSectionProps } from './ClosedSection'
import { FacetPill } from './FacetPill'
import { RoleButton } from './RoleButton'
import { ToolFrame, type ToolArchetype, type ToolFrameSlots } from './tool/ToolFrame'
import { withRoleNarrowing, type RoleNarrowing } from './roleNarrowing'

/* ------------------------------------------------------------------ the first-screen check */

/** What each first-screen slot may hold: a CSS selector of the grammar part (or parts) named for it. */
export const SLOT_PARTS: Record<string, string> = {
  header: '[data-page-part="A"]',
  notice: '[data-fixed-line="notice"], [data-notice]',
  tabs: '[data-page-part="C"]',
  filters: '[data-page-part="D"], [data-page-part="E"], [data-filter-part]',
  activeFilters: '[data-active-filters]',
  tiles: '[data-stat-tile]',
  progress: '[data-block="12"], [data-progress-line], [data-page-part="C"]',
  brief: '[data-tool-brief], [data-fixed-line]',
}

/** The slots of each shape that make up its first screen, in order. */
export const FIRST_SCREEN_SLOTS = {
  list: ['header', 'notice', 'tabs', 'filters', 'activeFilters', 'tiles'],
  tool: ['header', 'notice', 'brief', 'tabs'],
  step: ['header', 'notice', 'tabs', 'progress'],
  reading: ['header', 'notice'],
} as const

export type PageShape = keyof typeof FIRST_SCREEN_SLOTS

/**
 * The first-screen rule as a function: for each first-screen slot of the shape, every element the
 * slot holds must be (or hold) the grammar part named for that slot. Returns one sentence per
 * breach; an empty list is a page that keeps decision 114.
 */
export function checkFirstScreen(
  root: Element,
  shape: PageShape,
  opts?: { requireDecision?: boolean }
): string[] {
  const out: string[] = []
  for (const name of FIRST_SCREEN_SLOTS[shape]) {
    const slot = root.querySelector(`:scope > [data-shape-slot="${name}"]`)
    if (!slot) continue
    // eslint-disable-next-line security/detect-object-injection -- name is one of the shape's slot names
    const selector = SLOT_PARTS[name]
    for (const child of Array.from(slot.children)) {
      if (child.matches(selector) || child.querySelector(selector)) continue
      const what =
        child.getAttribute('data-testid') ??
        child.getAttribute('aria-label') ??
        child.tagName.toLowerCase()
      out.push(`${shape} page: the "${name}" slot holds "${what}", which is not its grammar part`)
    }
  }
  if (opts?.requireDecision) {
    const header = root.querySelector(':scope > [data-shape-slot="header"]')
    if (!header?.querySelector('[data-page-part="decision"]')) {
      out.push(`${shape} page: header is missing a decision line (R-Header)`)
    }
    if (!header?.querySelector('[data-page-part="takeaway"]')) {
      out.push(`${shape} page: header is missing a takeaway line (R-Header)`)
    }
  }
  return out
}

function useFirstScreenCheck(ref: React.RefObject<HTMLElement | null>, shape: PageShape) {
  React.useEffect(() => {
    if (!import.meta.env.DEV || !ref.current) return
    for (const breach of checkFirstScreen(ref.current, shape)) console.warn(`[grammar] ${breach}`)
  })
}

const Slot = ({ name, children }: { name: string; children: React.ReactNode }) =>
  children === undefined || children === null || children === false ? null : (
    <div data-shape-slot={name} className="flex min-w-0 flex-col gap-2">
      {children}
    </div>
  )

/* ------------------------------------------------------------------ closed sections */

/** A closed section in a shape's `sections` list: the section's own props and its content. */
export type ShapeSection = Omit<ClosedSectionProps, 'children'> & { content: React.ReactNode }

/** The named closed sections after the main block; sections carrying a ladder `level` sort in ladder order (stable). */
export function ShapeSections({ sections }: { sections?: ShapeSection[] }) {
  if (!sections || sections.length === 0) return null
  const ordered = sections.some((s) => s.level !== undefined)
    ? [...sections].sort((a, b) => {
        const la = a.level ? LADDER_ORDER[a.level] : 99
        const lb = b.level ? LADDER_ORDER[b.level] : 99
        return la - lb
      })
    : sections
  return (
    <div data-shape-slot="sections" className="flex flex-col gap-3">
      {ordered.map(({ content, ...props }) => (
        <ClosedSection key={props.id} {...props}>
          {content}
        </ClosedSection>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ active filters */

export interface ActiveFilter {
  id: string
  targetId?: string
  /** "Type: Standard" */
  label: string
  onClear: () => void
}

export interface ActiveFiltersProps {
  filters: ActiveFilter[]
  onClearAll: () => void
}

/** The filters in force as removable pills, then Clear filters. Nothing when no filter is on. */
export function ActiveFilters({ filters, onClearAll }: ActiveFiltersProps) {
  if (filters.length === 0) return null
  return (
    <div
      role="group"
      aria-label="Active filters"
      data-active-filters
      className="flex flex-wrap items-center gap-2"
    >
      {filters.map((f) => (
        <FacetPill key={f.id} label={f.label} targetId={f.targetId} pressed onToggle={f.onClear} />
      ))}
      <RoleButton emphasis="quiet" dense onClick={onClearAll}>
        Clear filters
      </RoleButton>
    </div>
  )
}

/* ------------------------------------------------------------------ List */

export interface ListPageProps {
  /** `PageHeader`: eyebrow, title, one-line summary, count chip, one For-you line. */
  header: React.ReactNode
  /** `NoticeLine` (the band, its More holds short explanations); a deep-link or changed-since note. */
  notice?: React.ReactNode
  /** R-Frame: light `LearningFrame` under the notice on catalogue pages. */
  learningFrame?: React.ReactNode
  /** `PageTabBar`, for a list page with tabs (at most six). */
  tabs?: React.ReactNode
  /** Connect the active tab to its filters, records and disclosure sections. */
  tabPanel?: { id: string; labelledBy: string }
  /**
   * The ONE filter row: `LensBar` and `FilterRow` (type pills and search) on a desktop; on a phone the
   * Filters sheet button and the search. A page's own control here carries `data-filter-part`.
   */
  filters?: React.ReactNode
  /** The filters in force, as removable pills with Clear filters (drawn under the filter row). */
  activeFilters?: ActiveFiltersProps
  /**
   * The reader's role narrowing while it is in force (null or left out: none). On a phone, where the
   * lens sits in the Filters sheet, it is the first of the filters in force, "Role: <role>"
   * (`withRoleNarrowing`); on a desktop the lens's Role pill shows it.
   */
  roleNarrowing?: RoleNarrowing | null
  /** `StatTiles` titled "At a glance": the doors, each filtering the list. */
  tiles?: React.ReactNode
  /** `FacetColumn`: the left column on a desktop (pass nothing on a phone; its groups go in the Filters sheet). */
  facets?: React.ReactNode
  /** The facet column's name (default "Filter the list"). */
  facetsLabel?: string
  /** Keep the facet column in view beside a long list; it scrolls on its own when it is taller than the window. */
  stickyFacets?: boolean
  /** Put the Split Preview button at the top right of the main column, beside the intro, instead of on a line of its own. */
  inlinePreviewToggle?: boolean
  /** A keyboard link to the main block, shown on focus: the filters before it can be fifty stops. */
  skipToMain?: string
  /** From 1,280 px, make room for the open record at the right, so it never covers the filters or the list. */
  reserveViewer?: boolean
  /** The main block: `RecordList`, `DataTable`, `CardGrid` or a chart and its list. Its tools sit in its heading's `aside`. */
  main: React.ReactNode
  /** R-Next (ladder level 3): `NextAction` following the main answer. */
  nextAction?: React.ReactNode
  /** Everything else, as named closed sections after the main block. */
  sections?: ShapeSection[]
  /** The one record viewer (`RecordViewer` or a filler of it). */
  viewer?: React.ReactNode
  className?: string
}

/**
 * How far the open record reaches over the page, in px (0 with none open, or below 1,024 px where it
 * covers the list on purpose). Measured: the page is centred, so it depends on the window and the menu.
 */
function useViewerRoom(ref: React.RefObject<HTMLElement | null>, on: boolean): number {
  const [room, setRoom] = React.useState(0)
  React.useEffect(() => {
    const root = ref.current
    if (!on || !root || typeof ResizeObserver === 'undefined') {
      setRoom(0)
      return
    }
    const measure = () => {
      const viewer = root.querySelector<HTMLElement>(':scope > [data-record-viewer]')
      const over =
        viewer && window.innerWidth >= 1024
          ? root.getBoundingClientRect().right - viewer.getBoundingClientRect().left + 16
          : 0
      setRoom(Math.max(0, Math.round(over)))
    }
    const children = new MutationObserver(measure)
    children.observe(root, { childList: true })
    // The side menu narrows when a record opens, which moves the page without resizing it.
    const sizes = new ResizeObserver(measure)
    sizes.observe(root)
    if (root.parentElement) sizes.observe(root.parentElement)
    window.addEventListener('resize', measure)
    document.addEventListener('transitionend', measure)
    measure()
    return () => {
      children.disconnect()
      sizes.disconnect()
      window.removeEventListener('resize', measure)
      document.removeEventListener('transitionend', measure)
    }
  }, [ref, on])
  return room
}

export function ListPage({
  header,
  notice,
  learningFrame,
  tabs,
  tabPanel,
  filters,
  activeFilters,
  roleNarrowing,
  tiles,
  facets,
  facetsLabel = 'Filter the list',
  stickyFacets = false,
  inlinePreviewToggle = false,
  skipToMain,
  reserveViewer = false,
  main,
  nextAction,
  sections,
  viewer,
  className,
}: ListPageProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  useFirstScreenCheck(ref, 'list')
  const phone = useIsMobileShell()
  const [splitPreview, setSplitPreview] = React.useState(false)
  const mainRef = React.useRef<HTMLDivElement>(null)
  const roomForViewer = useViewerRoom(ref, reserveViewer && !splitPreview && !phone)
  const inForce = phone ? withRoleNarrowing(activeFilters, roleNarrowing) : activeFilters
  const previewToggle =
    viewer !== undefined && !phone ? (
      <div
        className={cn(
          'hidden xl:flex justify-end',
          inlinePreviewToggle && 'xl:absolute xl:right-0 xl:top-0'
        )}
      >
        {/* eslint-disable-next-line no-restricted-syntax -- compact 28px grammar view-layout toggle pill */}
        <button
          type="button"
          data-split-preview-toggle
          aria-pressed={splitPreview}
          onClick={() => setSplitPreview((v) => !v)}
          className={cn(
            'inline-flex h-7 items-center gap-1.5 rounded-[4px] border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
            splitPreview
              ? 'border-highlight-border bg-highlight text-foreground'
              : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          <span>Open records beside the list</span>
        </button>
      </div>
    ) : null
  const skipLink = skipToMain ? (
    // eslint-disable-next-line no-restricted-syntax -- an in-page anchor would change the address the page reads its filters from
    <button
      type="button"
      data-skip-to-main
      className="sr-only focus:not-sr-only focus:self-start focus:rounded-[4px] focus:border focus:border-border focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
      onClick={() => mainRef.current?.focus()}
    >
      {skipToMain}
    </button>
  ) : null
  const content = (
    <>
      {skipLink}
      <Slot name="filters">{filters}</Slot>
      <Slot name="activeFilters">
        {inForce && inForce.filters.length > 0 ? <ActiveFilters {...inForce} /> : null}
      </Slot>
      <Slot name="tiles">{tiles}</Slot>
      {!inlinePreviewToggle && previewToggle}
      <div
        data-shape-slot="main"
        data-split-preview={splitPreview && Boolean(viewer) ? 'true' : undefined}
        className={cn(
          'grid gap-5',
          facets && roomForViewer > 0
            ? // Below 1,280 px the open record takes the place of the filters, not of the list.
              'xl:grid-cols-[200px_minmax(0,1fr)]'
            : facets && splitPreview && viewer
              ? 'lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_420px]'
              : facets
                ? 'lg:grid-cols-[200px_minmax(0,1fr)]'
                : splitPreview && viewer
                  ? 'xl:grid-cols-[minmax(0,1fr)_420px]'
                  : ''
        )}
      >
        {facets && (
          <aside
            aria-label={facetsLabel}
            data-shape-slot="facets"
            className={cn(
              'lg:border-r lg:border-border lg:pr-4',
              roomForViewer > 0 && 'lg:max-xl:hidden',
              stickyFacets &&
                'lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto'
            )}
          >
            {facets}
          </aside>
        )}
        <div
          ref={mainRef}
          tabIndex={skipToMain ? -1 : undefined}
          className={cn(
            'flex min-w-0 flex-col gap-2',
            skipToMain && 'scroll-mt-20 focus:outline-none',
            inlinePreviewToggle && 'xl:relative'
          )}
        >
          {inlinePreviewToggle && previewToggle}
          {main}
        </div>
        {splitPreview && viewer && (
          <div className="hidden xl:block xl:border-l xl:border-border xl:pl-5 [&_[data-record-viewer]]:xl:static [&_[data-record-viewer]]:xl:w-full [&_[data-record-viewer]]:xl:border-0 [&_[data-record-viewer]]:xl:max-h-[calc(100dvh-9rem)]">
            {viewer}
          </div>
        )}
      </div>
      {nextAction && <div data-shape-slot="nextAction">{nextAction}</div>}
      <ShapeSections sections={sections} />
    </>
  )
  return (
    <div
      ref={ref}
      style={roomForViewer > 0 ? { paddingRight: roomForViewer } : undefined}
      data-page-shape="list"
      className={cn('flex flex-col gap-2 max-md:gap-1.5', className)}
    >
      <Slot name="header">{header}</Slot>
      <Slot name="notice">{notice}</Slot>
      {learningFrame && <div data-shape-slot="learningFrame">{learningFrame}</div>}
      <Slot name="tabs">{tabs}</Slot>
      {tabPanel ? (
        <div
          id={tabPanel.id}
          role="tabpanel"
          aria-labelledby={tabPanel.labelledBy}
          className="flex min-w-0 flex-col gap-2 max-md:gap-1.5"
        >
          {content}
        </div>
      ) : (
        content
      )}
      {splitPreview && viewer ? <div className="xl:hidden">{viewer}</div> : viewer}
    </div>
  )
}

/* ------------------------------------------------------------------ Tool */

export interface ToolPageProps {
  archetype: ToolArchetype
  /** T1: breadcrumb, H1, the tool-type chip (`PageHeader` with `titleAside`), provenance. */
  header: React.ReactNode
  /** B: the notice band (Business tools and sandbox pages). */
  notice?: React.ReactNode
  /** S: the seeded-from line (Business tools). */
  seeded?: React.ReactNode
  /** T2: the brief (`ToolBriefCard`): what you will do, worked example, More. */
  brief?: React.ReactNode
  /** T3: the engine bar. */
  engine?: React.ReactNode
  /** T4: tool tabs or lens. */
  tabs?: React.ReactNode
  /** T5: setup and inputs (`PickerField`, `PairedSlider`, `SwitchField`; `SetupSheet` on a phone). */
  setup?: React.ReactNode
  /** T6: the run bar (`OperationBar`, `WizardFooter`). */
  run?: React.ReactNode
  /** T7: the output (`ToolOutput`). */
  output?: React.ReactNode
  /** T8: checks (`KnownAnswerTable`, `TamperTest`). */
  checks?: React.ReactNode
  /** T9: the PKCS#11 panel, beside the main column. */
  panel?: React.ReactNode
  /** T10: Check yourself. */
  checkYourself?: React.ReactNode
  /** T11: next and related (`NextCards`). */
  next?: React.ReactNode
  /** T12: record and export (`RecordExportBar`). */
  record?: React.ReactNode
  /** Everything else, as named closed sections after the tool (decision 101: About this tool). */
  sections?: ShapeSection[]
  className?: string
}

/**
 * The tool shape: the tool frame's slots by name (T1 to T12, B and S, handoff 7.1), in the frame's
 * fixed order, then the closed sections. An archetype that does not use a slot fails in development.
 */
export function ToolPage({
  archetype,
  header,
  notice,
  seeded,
  brief,
  engine,
  tabs,
  setup,
  run,
  output,
  checks,
  panel,
  checkYourself,
  next,
  record,
  sections,
  className,
}: ToolPageProps) {
  const slots: ToolFrameSlots = {
    T1: header,
    B: notice,
    S: seeded,
    T2: brief,
    T3: engine,
    T4: tabs,
    T5: setup,
    T6: run,
    T7: output,
    T8: checks,
    T9: panel,
    T10: checkYourself,
    T11: next,
    T12: record,
  }
  return (
    <div data-page-shape="tool" className={cn('flex flex-col gap-4', className)}>
      <ToolFrame archetype={archetype} slots={slots} />
      <ShapeSections sections={sections} />
    </div>
  )
}

/* ------------------------------------------------------------------ Step */

export interface StepPageProps {
  /** `PageHeader` (from step 2, its title line only: decision 25). */
  header: React.ReactNode
  notice?: React.ReactNode
  /** `PageTabBar` (Fast track / Full track). */
  tabs?: React.ReactNode
  /** Where the reader is: `StepStrip` or `ProgressLine` ("Step n of N"). */
  progress?: React.ReactNode
  /** The one step: `WizardStep` (one question, Back and Continue). */
  step: React.ReactNode
  /** R-Next (ladder level 3): `NextAction` following the step. */
  nextAction?: React.ReactNode
  /** Everything else (Why we ask, the sample estate), as named closed sections after the step. */
  sections?: ShapeSection[]
  viewer?: React.ReactNode
  className?: string
}

export function StepPage({
  header,
  notice,
  tabs,
  progress,
  step,
  nextAction,
  sections,
  viewer,
  className,
}: StepPageProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  useFirstScreenCheck(ref, 'step')
  return (
    <div ref={ref} data-page-shape="step" className={cn('flex flex-col gap-3', className)}>
      <Slot name="header">{header}</Slot>
      <Slot name="notice">{notice}</Slot>
      <Slot name="tabs">{tabs}</Slot>
      <Slot name="progress">{progress}</Slot>
      <div data-shape-slot="main" className="flex min-w-0 flex-col gap-2">
        {step}
      </div>
      {nextAction && <div data-shape-slot="nextAction">{nextAction}</div>}
      <ShapeSections sections={sections} />
      {viewer}
    </div>
  )
}

/* ------------------------------------------------------------------ Reading */

export interface ReadingPageProps {
  /** `PageHeader` (a policy page puts its version and effective date in `caption`). */
  header: React.ReactNode
  notice?: React.ReactNode
  /** `ContentsRail` (or `ProseBlock`'s own rail): beside the text from 1,024 px, a Contents sheet on a phone. */
  contents?: React.ReactNode
  /** The text: `ProseBlock`, `NumberedProse` or a lesson's sections. */
  body: React.ReactNode
  /** `SectionStepBar` at the end of the section the reader is in. */
  stepBar?: React.ReactNode
  /** R-Next (ladder level 3): `NextAction` following the reading body. */
  nextAction?: React.ReactNode
  /** Everything else (About this lesson, references), as named closed sections after the text. */
  sections?: ShapeSection[]
  /** `RelatedPanel` at the foot. */
  related?: React.ReactNode
  viewer?: React.ReactNode
  className?: string
}

export function ReadingPage({
  header,
  notice,
  contents,
  body,
  stepBar,
  nextAction,
  sections,
  related,
  viewer,
  className,
}: ReadingPageProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  useFirstScreenCheck(ref, 'reading')
  return (
    <div ref={ref} data-page-shape="reading" className={cn('flex flex-col gap-3', className)}>
      <Slot name="header">{header}</Slot>
      <Slot name="notice">{notice}</Slot>
      <div
        data-shape-slot="main"
        className={cn('grid gap-6', contents ? 'lg:grid-cols-[240px_minmax(0,1fr)]' : '')}
      >
        {contents && <div data-shape-slot="contents">{contents}</div>}
        <div className="flex min-w-0 flex-col gap-4">
          {body}
          {stepBar}
        </div>
      </div>
      {nextAction && <div data-shape-slot="nextAction">{nextAction}</div>}
      <ShapeSections sections={sections} />
      {related}
      {viewer}
    </div>
  )
}
