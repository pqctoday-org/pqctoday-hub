// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The 12 section blocks (UX grammar v2.1, section 4.2). A tab is an ordered stack of these; a
 * page never gets a block of its own. Every block is wrapped in a BlockFrame, so it has the four
 * states (loading, empty, error, partial) and keeps its heading.
 *
 *  1 RecordList   2 DataTable     3 CompareBlock   4 StatTiles    5 ChartPanel   6 CardGrid
 *  7 AccordionGroup  8 TimelineLanes  9 WizardStep  10 Workbench   11 ProseBlock  12 StepStrip
 */
import * as React from 'react'
import { ArrowRight, Bookmark, Check, ExternalLink, SkipForward } from 'lucide-react'
import { Link, useInRouterContext, useLocation } from 'react-router'
import { useIsBelowMdViewport } from '@/hooks/useIsBelowMdViewport'
import { cn } from '@/lib/utils'
import { formatNumberOrMissing } from '@/lib/format'
import { StickerCard } from '@/components/storybook'
import { BlockFrame, BlockSkeleton, type BlockFrameProps, type BlockStateProps } from './BlockFrame'
import { Chip } from './Chip'
import { FacetPill } from './FacetPill'
import type { ChipWord } from './chipRegistry'
import { Heading } from './headingLevel'
import { ExpanderIcon } from './ClosedSection'
import { RecordRow, ListFooter, type RecordRowProps } from './parts'
import { RoleButton, roleButtonClass } from './RoleButton'
import { verbLabel } from './verbs'

export type BlockBase = BlockStateProps &
  Pick<
    BlockFrameProps,
    'title' | 'hideTitle' | 'aside' | 'className' | 'description' | 'info' | 'dataAttrs'
  >

/* ------------------------------------------------------------------ 1 Record list */

export interface RecordListProps<T> extends BlockBase {
  rows: T[]
  /** The true total of records, not the rows loaded. Defaults to rows.length. */
  total?: number
  /** Maps a row to its Record row (F) props, without onOpen. */
  toRow: (row: T) => Omit<RecordRowProps, 'onOpen' | 'selected'>
  onOpen: (tag: string) => void
  /** The open record's tag, to mark its row. */
  openTag?: string | null
  /** 25 at a time. */
  pageSize?: number
  /** How many rows show first, when that is not a whole page (a short list that opens with 12). */
  initialSize?: number
  /** Label consecutive records when the list is sorted by this group. */
  groupBy?: (row: T) => string
}

export function RecordList<T>({
  rows,
  total,
  toRow,
  onOpen,
  openTag,
  pageSize = 25,
  initialSize,
  groupBy,
  ...frame
}: RecordListProps<T>) {
  const [shown, setShown] = React.useState(initialSize ?? pageSize)
  // The open record's row is on the page, and stays there when the viewer closes.
  const openAt = openTag ? rows.findIndex((r) => toRow(r).tag === openTag) : -1
  if (openAt >= shown) setShown(Math.ceil((openAt + 1) / pageSize) * pageSize)
  const visible = rows.slice(0, shown)
  const counts = new Map<string, number>()
  if (groupBy) {
    for (const row of rows) {
      const label = groupBy(row)
      counts.set(label, (counts.get(label) ?? 0) + 1)
    }
  }
  return (
    <BlockFrame {...frame} status={frame.status ?? (rows.length === 0 ? 'empty' : 'ready')}>
      <ul className="flex flex-col border-t border-border">
        {visible.map((r, index) => {
          const p = toRow(r)
          const label = groupBy?.(r)
          return (
            <React.Fragment key={p.tag}>
              {label && (index === 0 || label !== groupBy?.(visible[index - 1])) && (
                <li>
                  <Heading className="type-block-title">
                    {label} ({counts.get(label)})
                  </Heading>
                </li>
              )}
              <RecordRow {...p} onOpen={onOpen} selected={openTag === p.tag} />
            </React.Fragment>
          )
        })}
      </ul>
      <ListFooter
        shown={visible.length}
        total={total ?? rows.length}
        onShowMore={() => setShown((n) => n + pageSize)}
      />
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 2 Data table */

export interface DataColumn<T> {
  key: string
  header: string
  /** Cell content; defaults to String(row[key]). */
  render?: (row: T) => React.ReactNode
  /** Numeric columns: missing data shows one of the four labels and sorts last. */
  numeric?: boolean
  /** On a phone the row becomes a card: `title`, then two `meta` fields, then the `status` chip. */
  phone?: 'title' | 'meta' | 'status'
  /** The header becomes a button that sorts by this column (needs `sort` and `onSort` on the table). */
  sortable?: boolean
  /** The text a `title` or `meta` column shows on a phone, when `render` returns more than text. */
  phoneText?: (row: T) => string
  /** Rich content for a phone metadata field, with the column name kept alongside it. */
  phoneMeta?: (row: T) => React.ReactNode
  /** Classes of the header and cells (a minimum width for a column that holds chips). */
  className?: string
  /** A hover note on the header (a caveat that belongs to the whole column). */
  headerTitle?: string
}

/** A pick column (rows chosen for a comparison): a check box before the first column, and beside the row on a phone. */
export interface DataSelect<T> {
  checked: (row: T) => boolean
  /** Rows that cannot be picked now show a disabled box; rows with no box at all return true here. */
  hidden?: (row: T) => boolean
  disabled?: (row: T) => boolean
  onToggle: (row: T) => void
  /** The accessible name of a row's box: "Add to comparison: ML-KEM-768". */
  label: (row: T) => string
  /** Why a disabled box is disabled (a hover note). */
  title?: (row: T) => string | undefined
  /** The sr-only name of the column. */
  header?: string
}

/** What a reader opened in a table: the rows with their children shown, and how many rows are listed. */
export interface TableLayout {
  open: readonly string[]
  shown: number
}

export interface DataTableProps<T> extends BlockBase {
  /** Start with this layout (a page that brings the reader back to the table they left). */
  restore?: TableLayout
  /** Called with the layout whenever it changes, so the page can keep it. */
  onLayoutChange?: (layout: TableLayout) => void
  columns: DataColumn<T>[]
  rows: T[]
  getTag: (row: T) => string
  /** Opens a row's record. Left out, the table is read-only: its rows are not controls and a phone card is a plain card (a field table). */
  onOpen?: (tag: string) => void
  openTag?: string | null
  /** The sorted column and its direction; the page sorts the rows. */
  sort?: { key: string; dir: 'asc' | 'desc' }
  /** A sortable header was chosen. */
  onSort?: (key: string) => void
  /** Show this many rows at a time with the list footer (G): "Showing 1–25 of <true total>" and Show 25 more. Without it every row shows. */
  pageSize?: number
  /** The true total of records when `rows` is only the loaded part. Defaults to rows.length. */
  total?: number
  /** For a table that is part of a printed page: no height cap or inner scroll when printing, so every row prints. */
  printAll?: boolean
  /** The table's caption for a screen reader. */
  caption?: string
  /** Data attributes on a row (`data-deeplink-id`, so a link can scroll to it); the phone card carries them too. */
  rowAttrs?: (row: T) => Record<`data-${string}`, string> | undefined
  /** Rows the page has marked (a deep link, a pick): tinted with the highlight tone. */
  rowMarked?: (row: T) => boolean
  /** Pick rows with a check box (see DataSelect). */
  select?: DataSelect<T>
  /** The cells hold their own links or buttons: a click or Enter on one does not open the row. */
  cellControls?: boolean
  /**
   * A row's own children (the documents that build on it): a row that has some gets a toggle in its
   * first cell and shows them, indented, under it. Children are rows of the same shape; they open
   * the same viewer. Phones keep the flat record cards.
   */
  getChildren?: (row: T) => T[]
  /** The accessible name of a row's toggle ("Show the documents that build on <title>"). */
  childrenLabel?: (row: T, open: boolean, count: number) => string
  /** The table runs with the page: no inner scroll box (default: a 70vh box that scrolls). */
  flowing?: boolean
  /** On a phone a card's meta line wraps instead of ending in an ellipsis. */
  phoneWrapMeta?: boolean
  /** A row whose children must show (a link or a search reached one of them): open while this is true. */
  expandWhen?: (row: T) => boolean
}

const cell = <T,>(col: DataColumn<T>, row: T): React.ReactNode => {
  if (col.render) return col.render(row)
  const v = (row as Record<string, unknown>)[col.key]
  return col.numeric ? formatNumberOrMissing(v) : v === null || v === undefined ? '' : String(v)
}

/** A click or key that began on a link, button or field inside a cell belongs to that control, not to the row. */
const ownControl = (target: EventTarget): boolean =>
  target instanceof Element && target.closest('a,button,input,select,textarea,label') !== null

/** The check box of a pick column. */
function PickBox<T>({ select, row }: { select: DataSelect<T>; row: T }) {
  if (select.hidden?.(row)) return <span className="inline-block h-4 w-4" aria-hidden="true" />
  const checked = select.checked(row)
  const disabled = select.disabled?.(row) ?? false
  return (
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled && !checked}
      onChange={() => select.onToggle(row)}
      title={select.title?.(row)}
      aria-label={select.label(row)}
      className="h-6 w-6 shrink-0 cursor-pointer rounded border-border accent-primary disabled:cursor-not-allowed disabled:opacity-40 md:h-4 md:w-4"
    />
  )
}

const phoneText = <T,>(col: DataColumn<T>, row: T): string =>
  col.phoneText ? col.phoneText(row) : String(cell(col, row) ?? '')

/** Sticky header; every row focusable and opens the viewer; below 768 px the rows are record cards. */
export function DataTable<T>({
  columns,
  rows: allRows,
  getTag,
  onOpen,
  openTag,
  sort,
  onSort,
  pageSize,
  total,
  printAll,
  caption,
  rowAttrs,
  rowMarked,
  select,
  cellControls,
  getChildren,
  childrenLabel,
  flowing = false,
  phoneWrapMeta = false,
  expandWhen,
  restore,
  onLayoutChange,
  ...frame
}: DataTableProps<T>) {
  const [shown, setShown] = React.useState(restore?.shown ?? pageSize ?? Number.POSITIVE_INFINITY)
  const [openRows, setOpenRows] = React.useState<ReadonlySet<string>>(new Set(restore?.open))
  React.useEffect(() => {
    onLayoutChange?.({ open: [...openRows], shown })
  }, [onLayoutChange, openRows, shown])
  // A marked row (a link, a highlight) or a row whose children a link opens is always on the page,
  // even past the 25 shown: the list grows to reach the last one.
  const lastMarked = allRows.reduce(
    (last, r, i) => (rowMarked?.(r) || expandWhen?.(r) ? i : last),
    -1
  )
  // The open record's row is on the page too, and stays there when the viewer closes, so focus and
  // scrolling have a row to go back to.
  const openAt = openTag ? allRows.findIndex((r) => getTag(r) === openTag) : -1
  if (pageSize && openAt >= shown) setShown(Math.ceil((openAt + 1) / pageSize) * pageSize)
  const visible = allRows.slice(0, Math.max(shown, lastMarked + 1))
  const phone = (role: 'title' | 'meta' | 'status') => columns.filter((c) => c.phone === role)
  const toggleRow = (tag: string) =>
    setOpenRows((prev) => {
      const next = new Set(prev)
      if (!next.delete(tag)) next.add(tag)
      return next
    })
  const childLabel = (r: T, open: boolean, n: number) =>
    childrenLabel?.(r, open, n) ?? `${open ? 'Hide' : 'Show'} ${n} dependent${n === 1 ? '' : 's'}`
  const toggleOnClick = (tag: string) => (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleRow(tag)
  }
  /** A row, then (when it is open) its children, indented; `path` stops a cycle. */
  const tableRows = (r: T, depth: number, path: string[]): React.ReactNode[] => {
    const tag = getTag(r)
    const kids = getChildren && !path.includes(tag) ? getChildren(r) : []
    const open = openRows.has(tag) || (expandWhen?.(r) ?? false)
    const out: React.ReactNode[] = [
      <tr
        key={`${path.join('>')}>${tag}`}
        tabIndex={onOpen ? 0 : undefined}
        {...(depth === 0 ? { 'data-record-tag': tag } : { 'data-child-tag': tag })}
        {...rowAttrs?.(r)}
        aria-current={openTag === tag ? 'true' : undefined}
        onClick={
          onOpen
            ? (e) => {
                if (!(cellControls && ownControl(e.target))) onOpen(tag)
              }
            : undefined
        }
        onKeyDown={
          onOpen
            ? (e) => {
                if (e.key === 'Enter' && !(cellControls && ownControl(e.target))) onOpen(tag)
                // Space on the row itself opens it too (it would only scroll the page).
                if (e.key === ' ' && e.target === e.currentTarget) {
                  e.preventDefault()
                  onOpen(tag)
                }
              }
            : undefined
        }
        className={cn(
          'border-t border-border',
          onOpen &&
            'cursor-pointer hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring focus-visible:outline-solid',
          (rowMarked?.(r) || openTag === tag) &&
            'bg-highlight shadow-[inset_3px_0_0_hsl(var(--highlight-border))]'
        )}
      >
        {select && (
          <td
            className="w-10 px-3 py-2 align-top"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <PickBox select={select} row={r} />
          </td>
        )}
        {columns.map((c, ci) => (
          <td key={c.key} className={cn('px-3 py-2 align-top', c.className)}>
            {ci === 0 && getChildren ? (
              <span className="flex items-start gap-1" style={{ paddingLeft: depth * 20 }}>
                {kids.length > 0 ? (
                  // eslint-disable-next-line no-restricted-syntax -- a disclosure toggle in a cell, not a role button
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={childLabel(r, open, kids.length)}
                    onClick={toggleOnClick(tag)}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="type-chip mt-0.5 inline-flex min-h-[24px] min-w-[24px] shrink-0 items-center justify-center rounded-[4px] border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                  >
                    <span aria-hidden="true">{open ? '▾' : '▸'}</span>
                  </button>
                ) : (
                  <span className="inline-block min-w-[24px] shrink-0" aria-hidden="true" />
                )}
                <span className="min-w-0">{cell(c, r)}</span>
              </span>
            ) : (
              cell(c, r)
            )}
          </td>
        ))}
      </tr>,
    ]
    if (open) for (const k of kids) out.push(...tableRows(k, depth + 1, [...path, tag]))
    return out
  }
  /** A phone card, then (when open) its children as indented cards; the toggle sits in the card's trailing slot. */
  const phoneCards = (r: T, depth: number, path: string[]): React.ReactNode[] => {
    const tag = getTag(r)
    const kids = getChildren && !path.includes(tag) ? getChildren(r) : []
    const open = openRows.has(tag) || (expandWhen?.(r) ?? false)
    const card = (
      <RecordRow
        key={`${path.join('>')}>${tag}`}
        tag={tag}
        className={depth > 0 ? 'ml-6' : undefined}
        wrapMeta={phoneWrapMeta}
        title={
          phone('title')
            .map((c) => phoneText(c, r))
            .join(' ') || tag
        }
        meta={phone('meta')
          .slice(0, 2)
          .map((c) =>
            c.phoneMeta ? (
              <React.Fragment key={c.key}>
                {c.header} {c.phoneMeta(r)}
              </React.Fragment>
            ) : (
              `${c.header} ${phoneText(c, r)}`
            )
          )}
        chips={phone('status').map((c) => (
          <span key={c.key}>{cell(c, r)}</span>
        ))}
        onOpen={onOpen as (tag: string) => void}
        selected={openTag === tag || Boolean(rowMarked?.(r))}
        dataAttrs={rowAttrs?.(r)}
        leading={select ? <PickBox select={select} row={r} /> : undefined}
        trailing={
          kids.length > 0 ? (
            <RoleButton
              emphasis="quiet"
              dense
              aria-expanded={open}
              aria-label={childLabel(r, open, kids.length)}
              onClick={toggleOnClick(tag)}
            >
              {open ? `Hide ${kids.length}` : `Show ${kids.length}`}
            </RoleButton>
          ) : undefined
        }
      />
    )
    const out: React.ReactNode[] = [card]
    if (open) for (const k of kids) out.push(...phoneCards(k, depth + 1, [...path, tag]))
    return out
  }
  return (
    <BlockFrame {...frame} status={frame.status ?? (allRows.length === 0 ? 'empty' : 'ready')}>
      <div
        data-block="table"
        // A read-only table has no focusable row, so its scrolling area takes focus itself.
        {...(onOpen ? {} : { tabIndex: 0, role: 'region', 'aria-label': `${frame.title} table` })}
        className={cn(
          'hidden md:block rounded-[6px] border border-border',
          // Default: a capped box that scrolls inside. `flowing` lets the table run with the page.
          !flowing && 'max-h-[70vh] overflow-auto',
          // A flowing table never pushes past its frame: a table wider than the frame scrolls
          // sideways inside it. (It used to clip, which cut off its last columns, Playground links
          // among them, beside a facet column at desktop widths.)
          flowing && 'overflow-x-auto',
          printAll && 'print:block print:max-h-none print:overflow-visible'
        )}
      >
        <table className="w-full type-small">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="sticky top-0 bg-muted">
            <tr>
              {select && (
                <th scope="col" className="w-10 border-b border-border px-3 py-2">
                  <span className="sr-only">{select.header ?? 'Select for comparison'}</span>
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  title={c.headerTitle}
                  aria-sort={
                    c.sortable && sort?.key === c.key
                      ? sort.dir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                  className={cn(
                    'type-eyebrow border-b border-border px-3 py-2 text-left',
                    c.className
                  )}
                >
                  {c.sortable && onSort ? (
                    // The sort control keeps the head's eyebrow style, so every head reads the same.
                    <RoleButton
                      emphasis="quiet"
                      dense
                      className="type-eyebrow h-auto whitespace-normal p-0 text-left !text-[length:inherit] !no-underline underline-offset-2 hover:!underline"
                      onClick={() => onSort(c.key)}
                    >
                      {c.header}
                      {sort?.key === c.key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}
                    </RoleButton>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{visible.flatMap((r) => tableRows(r, 0, []))}</tbody>
        </table>
      </div>
      <ul
        data-block="table"
        className={cn('flex flex-col gap-2 md:hidden', printAll && 'print:hidden')}
      >
        {visible.map((r) => {
          const tag = getTag(r)
          if (!onOpen)
            return (
              <li
                key={tag}
                data-record-tag={tag}
                className="flex flex-col gap-1 rounded-[6px] border border-border bg-card p-3"
              >
                {columns.map((c, i) => (
                  <div key={c.key} className={i === 0 ? 'type-body font-semibold' : 'type-small'}>
                    {i > 0 && <span className="type-eyebrow">{c.header} </span>}
                    <span className={i > 0 ? 'break-words' : undefined}>{cell(c, r)}</span>
                  </div>
                ))}
              </li>
            )
          return phoneCards(r, 0, [])
        })}
      </ul>
      {pageSize !== undefined && (
        <ListFooter
          shown={visible.length}
          total={total ?? allRows.length}
          onShowMore={() => setShown((n) => n + pageSize)}
        />
      )}
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 3 Compare */

export interface CompareColumn {
  id: string
  title: string
  values: Record<string, React.ReactNode | number | null | undefined>
  /** A column the reader cannot take out (a fixed baseline): no Remove button. Default: removable. */
  fixed?: boolean
  /** A short note after the title ("baseline", "classical"). */
  note?: string
}

export interface CompareBlockProps extends BlockBase {
  /** The rows of the comparison. */
  fields: { key: string; label: string; numeric?: boolean }[]
  /** Up to `maxColumns` columns; the URL holds them in ?compare=. */
  columns: CompareColumn[]
  /**
   * How many columns show (default 3). With more, each keeps a readable width and the table scrolls
   * sideways in its own box when they do not fit.
   */
  maxColumns?: number
  onRemove: (id: string) => void
}

export function CompareBlock({
  fields,
  columns,
  onRemove,
  maxColumns = 3,
  ...frame
}: CompareBlockProps) {
  const cols = columns.slice(0, maxColumns)
  const wide = maxColumns > 3
  return (
    <BlockFrame
      {...frame}
      status={frame.status ?? (cols.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'records to compare'}
    >
      <div data-block="compare" className="overflow-x-auto">
        <table className="w-full type-small">
          <thead>
            <tr>
              <th scope="col" className="sr-only">
                Field
              </th>
              {cols.map((c) => (
                <th
                  key={c.id}
                  scope="col"
                  className={cn('px-3 py-2 text-left', wide && 'min-w-[8rem] align-top')}
                >
                  <span className="type-body font-semibold">{c.title}</span>{' '}
                  {c.note && <span className="type-eyebrow">{c.note}</span>}{' '}
                  {!c.fixed && (
                    <RoleButton
                      emphasis="quiet"
                      dense
                      onClick={() => onRemove(c.id)}
                      aria-label={`Remove ${c.title}`}
                    >
                      Remove
                    </RoleButton>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map((f) => (
              <tr key={f.key} className="border-t border-border">
                <th
                  scope="row"
                  className={cn(
                    'type-eyebrow px-3 py-2 text-left',
                    // The row's name stays in view while its columns scroll past it.
                    wide && 'sticky left-0 z-[1] bg-background align-top max-md:max-w-[6.5rem]'
                  )}
                >
                  {f.label}
                </th>
                {cols.map((c) => {
                  const v = c.values[f.key]
                  return (
                    <td key={c.id} className={cn('px-3 py-2', wide && 'align-top')}>
                      {f.numeric ||
                      typeof v === 'number' ||
                      v === null ||
                      v === undefined ||
                      v === ''
                        ? formatNumberOrMissing(v)
                        : v}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 4 Stat tiles */

export interface StatTile {
  id: string
  label: string
  /** Shown in place of `label` where the strip is narrow; a screen reader still hears `label`. */
  shortLabel?: string
  value: string
  hint?: string
  /** A short cue word for a tile past its threshold, drawn under the value ("Review cue"). */
  cue?: string
  /** A tile that filters is a button linking to the list it counts. */
  onSelect?: () => void
  /** A tile that goes to another page is a link, not a button: a Hub address (`/...`) is a router link inside a router. `onSelect` still runs on a click. */
  href?: string
  /** Router state sent with a Hub `href`. */
  hrefState?: unknown
  pressed?: boolean
  /** More lines under the hint, for a tile whose value needs its caveats or a short list beside it. */
  extra?: React.ReactNode
  /** Where the number came from (Origin chip, family 7); every number a Business tool shows has one. */
  origin?: { word: ChipWord<'origin'>; from?: string }
  /** `data-testid` of the value, so a test can read the number without its label. */
  valueTestId?: string
  /** A hover note on the tile: what it counts, in full. */
  title?: string
  /** The line that says what a click does ("See the list ›"), under the label. Only on a tile that has `onSelect` or `href`. */
  action?: string
}

export interface StatTilesProps extends BlockBase {
  tiles: StatTile[]
  /** Tiles across from 768 px (default 4): a row of 5 or 6 steps stays one row. */
  columns?: 3 | 4 | 5 | 6
  /** `two-column-actions`: on a phone the tiles wrap, so each one is visible; `compact` keeps one row that scrolls. */
  phoneLayout?: 'compact' | 'two-column-actions'
}

/** The whole tile as a compact inline metric control (filtering button or link). */
const tileControlClass =
  'inline-flex min-h-[2.25rem] max-md:min-h-touch items-center gap-1.5 rounded-[4px] border border-transparent bg-transparent px-2.5 py-1 text-left transition-colors hover:border-border hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid aria-pressed:border-highlight-border aria-pressed:bg-highlight'

export function StatTiles({
  tiles,
  columns: _columns = 4,
  phoneLayout = 'compact',
  ...frame
}: StatTilesProps) {
  void _columns
  const inRouter = useInRouterContext()
  return (
    <BlockFrame
      {...frame}
      hideTitle={frame.hideTitle ?? true}
      skeleton={frame.skeleton ?? <BlockSkeleton rows={1} height={44} />}
    >
      {/* Compact inline metric strip: wraps on desktop; on phones it wraps too, or (`compact`) stays a single scrollable row. */}
      <ul
        className={cn(
          'relative flex w-full min-w-0 max-w-full flex-wrap items-center gap-x-1 gap-y-1 border-y border-border py-1 max-md:py-0.5',
          phoneLayout === 'compact' && 'max-md:flex-nowrap max-md:overflow-x-auto'
        )}
      >
        {tiles.map((t) => {
          const tooltip = [t.title, t.hint, t.action].filter(Boolean).join(' — ') || undefined
          const inner = (
            <>
              <span
                className="type-stat !text-sm !leading-tight"
                data-tile-value
                data-testid={t.valueTestId}
              >
                {t.value}
              </span>
              {t.shortLabel ? (
                <>
                  <span className="text-xs text-muted-foreground" aria-hidden="true">
                    {t.shortLabel}
                  </span>
                  <span className="sr-only">{t.label}</span>
                </>
              ) : (
                <span className="text-xs text-muted-foreground">{t.label}</span>
              )}
              {t.hint && <span className="sr-only">{t.hint}</span>}
              {t.cue && (
                <span className="type-eyebrow text-status-warning" data-stat-cue>
                  {t.cue}
                </span>
              )}
              {(t.onSelect || t.href) && t.action && (
                <span className="sr-only" data-tile-action>
                  {t.action}
                </span>
              )}
              {t.extra}
              {t.origin && <Chip family="origin" word={t.origin.word} from={t.origin.from} />}
            </>
          )
          return (
            <li key={t.id} data-stat-tile className="relative inline-flex shrink-0 items-center">
              {t.href ? (
                inRouter && /^\//.test(t.href) ? (
                  <Link
                    to={t.href}
                    state={t.hrefState}
                    title={tooltip}
                    onClick={t.onSelect}
                    className={tileControlClass}
                  >
                    {inner}
                  </Link>
                ) : (
                  <a
                    href={t.href}
                    title={tooltip}
                    onClick={t.onSelect}
                    className={tileControlClass}
                  >
                    {inner}
                  </a>
                )
              ) : t.onSelect ? (
                // eslint-disable-next-line no-restricted-syntax -- the whole metric pill is the control
                <button
                  type="button"
                  aria-pressed={t.pressed}
                  title={tooltip}
                  onClick={t.onSelect}
                  className={tileControlClass}
                >
                  {inner}
                </button>
              ) : (
                <div title={tooltip} className="inline-flex items-baseline gap-1.5 px-2.5 py-1">
                  {inner}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </BlockFrame>
  )
}

/** The "Show as table" / "Show as chart" switch of a chart block, at the right above the chart. */
export function TableToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <div className="flex justify-end">
      <RoleButton emphasis="quiet" dense aria-pressed={on} onClick={onToggle}>
        {on ? 'Show as chart' : 'Show as table'}
      </RoleButton>
    </div>
  )
}

/** A plain data table (the same data a chart shows, as a table): headings from `columns`, one row each. */
export function PlainTable({ columns, rows }: { columns: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full type-small">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className="type-eyebrow px-3 py-2 text-left">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((v, j) => (
                <td key={j} className="px-3 py-2">
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------------------------------------------ 5 Chart panel */

export interface ChartPanelProps extends BlockBase {
  /** A drawn chart of the page's own. Left out, the block draws `bars` itself (see `layout`). */
  children?: React.ReactNode
  /** The same data as a real table; "Show as table" swaps it in. */
  table: { columns: string[]; rows: React.ReactNode[][] }
  /** The source line under the chart. An empty string draws no line (a slot whose wording is not written yet). */
  source: string
  /** The values. With `children` they are the phone's horizontal bars; without, the block draws them at every width. */
  bars?: { label: string; value: number; icon?: React.ReactNode }[]
  /**
   * How the block draws `bars` on a desktop when there is no `children`: `bars` (horizontal, the
   * default) or `columns` (vertical columns on a baseline, the value above and the label under each).
   * A phone always shows horizontal bars.
   */
  layout?: 'bars' | 'columns'
  /** A bar chosen: each bar becomes a button (the page then filters its list by that label). */
  onSelectBar?: (label: string) => void
  /** The label of the chosen bar: that bar is pressed, the others dimmed. */
  selectedBar?: string | null
  /** How a bar's value reads ("$1.2M"). Default: the number as it is. */
  formatValue?: (value: number) => string
  /** A line about the data, above the source line ("Two spellings of one country split the largest group."). */
  note?: React.ReactNode
}

/** One column's control: a button named by its label when bars filter, otherwise plain. */
function BarLabel({
  label,
  onSelect,
  pressed,
  className,
  children,
}: {
  label: string
  onSelect?: (label: string) => void
  pressed: boolean
  className?: string
  children: React.ReactNode
}) {
  return onSelect ? (
    // eslint-disable-next-line no-restricted-syntax -- the bar itself is the control
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      onClick={() => onSelect(label)}
      className={cn(
        'rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        className
      )}
    >
      {children}
    </button>
  ) : (
    <div className={className}>{children}</div>
  )
}

export function ChartPanel({
  children,
  table,
  source,
  bars,
  layout = 'bars',
  onSelectBar,
  selectedBar,
  formatValue,
  note,
  ...frame
}: ChartPanelProps) {
  const [asTable, setAsTable] = React.useState(false)
  const max = Math.max(1, ...(bars ?? []).map((b) => b.value))
  const fmt = (v: number) => (formatValue ? formatValue(v) : String(v))
  const own = children != null
  const columns = layout === 'columns' && !own && !!bars
  const dim = (label: string) => !!selectedBar && selectedBar !== label
  return (
    <BlockFrame {...frame} dataAttrs={{ 'data-chart-panel': layout, ...frame.dataAttrs }}>
      <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />
      {asTable ? (
        <PlainTable columns={table.columns} rows={table.rows} />
      ) : (
        <>
          {own && <div className={cn(bars && 'max-md:hidden')}>{children}</div>}
          {columns && bars && (
            <div
              className="overflow-x-auto rounded-[6px] border border-border bg-card px-4 pb-3 pt-4 max-md:hidden"
              data-chart-columns
            >
              <ul
                className="flex min-w-[480px] items-end gap-2 border-b border-border"
                aria-label="Values"
              >
                {bars.map((b) => (
                  <li key={b.label} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                    <BarLabel
                      label={b.label}
                      onSelect={onSelectBar}
                      pressed={selectedBar === b.label}
                      className="flex w-full flex-col items-center gap-1"
                    >
                      <span className="type-small font-semibold">{fmt(b.value)}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'block w-full rounded-t-sm',
                          dim(b.label) ? 'bg-primary/40' : 'bg-primary'
                        )}
                        style={{ height: Math.max(4, Math.round((b.value / max) * 160)) }}
                      />
                    </BarLabel>
                  </li>
                ))}
              </ul>
              <ul className="flex min-w-[480px] gap-2 pt-1" aria-hidden="true">
                {bars.map((b) => (
                  <li
                    key={b.label}
                    className="type-small min-w-0 flex-1 truncate text-center font-semibold"
                    title={b.label}
                  >
                    {b.icon} {b.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {bars && (
            <ul
              className={cn('flex flex-col gap-2 max-md:gap-0.5', (own || columns) && 'md:hidden')}
              aria-label="Values"
            >
              {bars.map((b) => (
                <li
                  key={b.label}
                  className="type-small max-md:grid max-md:min-h-6 max-md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_max-content] max-md:items-center max-md:gap-x-2"
                >
                  <div className="flex justify-between gap-2 max-md:contents">
                    {onSelectBar ? (
                      <RoleButton
                        emphasis="quiet"
                        dense
                        className="max-md:col-start-1 max-md:row-start-1 max-md:min-w-0 max-md:justify-start"
                        aria-pressed={
                          selectedBar === undefined ? undefined : selectedBar === b.label
                        }
                        onClick={() => onSelectBar(b.label)}
                      >
                        <span className="max-md:truncate" title={b.label}>
                          {b.icon} {b.label}
                        </span>
                      </RoleButton>
                    ) : (
                      <span
                        className="max-md:col-start-1 max-md:row-start-1 max-md:truncate"
                        title={b.label}
                      >
                        {b.icon} {b.label}
                      </span>
                    )}
                    <span className="font-semibold max-md:col-start-3 max-md:row-start-1 max-md:text-right">
                      {fmt(b.value)}
                    </span>
                  </div>
                  <div className="h-3 rounded-[2px] bg-muted/60 max-md:col-start-2 max-md:row-start-1">
                    <div
                      className={cn(
                        'h-3 rounded-[2px]',
                        dim(b.label) ? 'bg-primary/35' : 'bg-primary'
                      )}
                      style={{ width: `${(b.value / max) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {note && <div className="type-small">{note}</div>}
      {source && <p className="type-small text-muted-foreground">{source}</p>}
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 6 Card grid */

export interface GridCard {
  id: string
  /** A small mark before the title (a topic's icon). Decorative: the title names the card. */
  icon?: React.ReactNode
  /** The record's tag, when the card stands for one: kept as `data-record-tag` so focus and scrolling can find it. */
  tag?: string
  title: string
  body?: React.ReactNode
  chips?: React.ReactNode
  /** Data attributes on the card (a catalogue's result marker, for returning focus to the card that was opened). */
  dataAttrs?: Record<`data-${string}`, string>
  /** One action per card; a card that only informs has none. `external` opens `href` in a new tab. */
  action?: {
    label: string
    onClick?: () => void
    href?: string
    ariaLabel?: string
    external?: boolean
    /** Router state sent with a Hub link (where to come back to). */
    state?: unknown
    /** Called when the link is followed (the page's own usage log), before the browser moves on. */
    onNavigate?: () => void
    /** Data attributes on the action (a catalogue's opener marker). */
    dataAttrs?: Record<`data-${string}`, string>
    /** The action is a toggle (a card that is picked or not): it carries `aria-pressed` and, when on, the primary look. */
    pressed?: boolean
    /** `data-workshop-target` of the action, for the guided cues that point at it. */
    targetId?: string
    /** The action cannot be used yet (a locked capstone): the button is disabled and keeps its label. */
    disabled?: boolean
  }
  /**
   * A small bookmark toggle in the card's top corner (Save): `aria-pressed`, filled when on. The
   * card's one action still opens the thing; Save only keeps it.
   */
  bookmark?: { label: string; pressed: boolean; onToggle: () => void }
  /**
   * A second, primary button for a card whose thing has to be started before it opens (a sandbox
   * scenario's runtime). It follows the card's action.
   */
  startAction?: { label: string; onClick: () => void; ariaLabel?: string; disabled?: boolean }
  /** Marks the card the page has picked: highlighted and `aria-current`. */
  selected?: boolean
  /** Gives the card the highlight tone without marking it picked (no `aria-current`): a card the page puts forward. */
  emphasis?: boolean
  /** Extra `data-*` attributes on the card, keyed without the `data-` prefix (for example a workshop target). */
  data?: Record<string, string>
}

export interface CardGridProps extends BlockBase {
  cards: GridCard[]
  /** 1 gives every card the full width, for a page whose one card is a figure. Default: a grid. */
  columns?: 1
}

function CardTitle({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  if (!icon) return <Heading className="type-block-title">{children}</Heading>
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden="true" className="shrink-0 text-heading">
        {icon}
      </span>
      <Heading className="type-block-title">{children}</Heading>
    </div>
  )
}

/** StickerCard cards, one action each; one column on a phone. */
export function CardGrid({ cards, columns, ...frame }: CardGridProps) {
  const inRouter = useInRouterContext()
  // A card's action is a pill button, link or not (decision 37); a link shows the same pill and the
  // "›" that says it goes somewhere. A toggle (a picked card) has no "›".
  const linkClass = roleButtonClass('secondary')
  const goes = (
    <span aria-hidden="true" className="ml-1">
      ›
    </span>
  )
  // An action that leaves the Hub (GitHub, a partner page) carries the external-link mark instead.
  const outGoes = (
    <ExternalLink size={12} aria-hidden="true" className="ml-1 inline-block align-[-1px]" />
  )
  // The block draws its own › after a label: a label that already ends in one is not doubled.
  const plainLabel = (label: string) => label.replace(/\s*›\s*$/, '')
  const renderAction = (action: NonNullable<GridCard['action']>) =>
    action.href && inRouter && !action.external && /^[/#]/.test(action.href) ? (
      <Link
        to={action.href}
        state={action.state}
        aria-label={action.ariaLabel}
        className={linkClass}
        onClick={action.onNavigate}
        {...action.dataAttrs}
      >
        {plainLabel(action.label)}
        {goes}
      </Link>
    ) : action.href ? (
      <a
        href={action.href}
        aria-label={action.ariaLabel}
        {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className={linkClass}
        onClick={action.onNavigate}
        {...action.dataAttrs}
      >
        {plainLabel(action.label)}
        {action.external ? outGoes : goes}
      </a>
    ) : (
      <RoleButton
        emphasis={action.pressed ? 'primary' : 'secondary'}
        onClick={action.onClick}
        aria-label={action.ariaLabel}
        aria-pressed={action.pressed}
        disabled={action.disabled}
        data-workshop-target={action.targetId}
        {...action.dataAttrs}
      >
        {action.pressed === undefined ? plainLabel(action.label) : action.label}
        {action.pressed === undefined && goes}
      </RoleButton>
    )
  return (
    <BlockFrame
      {...frame}
      status={frame.status ?? (cards.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'cards'}
    >
      <ul
        className={cn('grid grid-cols-1 gap-3', columns !== 1 && 'md:grid-cols-2 xl:grid-cols-3')}
      >
        {cards.map((c) => (
          <StickerCard
            as="li"
            key={c.id}
            data-record-tag={c.tag}
            tone={c.selected || c.emphasis ? 'highlight' : undefined}
            aria-current={c.selected ? 'true' : undefined}
            padding="none"
            className="flex flex-col gap-1.5 px-3.5 py-3"
            {...c.dataAttrs}
            {...Object.fromEntries(Object.entries(c.data ?? {}).map(([k, v]) => [`data-${k}`, v]))}
          >
            {c.bookmark ? (
              <div className="flex items-start justify-between gap-2">
                <CardTitle icon={c.icon}>{c.title}</CardTitle>
                <RoleButton
                  emphasis="quiet"
                  dense
                  aria-label={c.bookmark.label}
                  aria-pressed={c.bookmark.pressed}
                  onClick={c.bookmark.onToggle}
                  data-card-bookmark
                  className="-mr-1 -mt-1 shrink-0 px-2 max-md:min-h-touch max-md:min-w-touch"
                >
                  <Bookmark
                    className={cn('h-4 w-4', c.bookmark.pressed && 'fill-current')}
                    aria-hidden="true"
                  />
                </RoleButton>
              </div>
            ) : (
              <CardTitle icon={c.icon}>{c.title}</CardTitle>
            )}
            {c.chips}
            {c.body && <div className="type-small text-muted-foreground">{c.body}</div>}
            {(c.action || c.startAction) && (
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                {c.action && renderAction(c.action)}
                {c.startAction && (
                  <RoleButton
                    emphasis="primary"
                    onClick={c.startAction.onClick}
                    aria-label={c.startAction.ariaLabel}
                    disabled={c.startAction.disabled}
                    data-card-start
                  >
                    {c.startAction.label}
                  </RoleButton>
                )}
              </div>
            )}
          </StickerCard>
        ))}
      </ul>
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 7 Accordion group */

export interface AccordionItem {
  id: string
  title: React.ReactNode
  content: React.ReactNode
  /** Data attributes on the item (a deep link's marker and a guided cue's target). */
  dataAttrs?: Record<`data-${string}`, string>
  /**
   * Controls beside the row, before its button (a "mark complete" toggle). They are drawn outside
   * the row button, never inside it, so each keeps its own name and focus stop.
   */
  actions?: React.ReactNode
  /** A locked row: its button is disabled, it never opens and its content is not mounted. */
  disabled?: boolean
  /** Data attributes on the row button itself (a guided cue that clicks the row to open it). */
  rowAttrs?: Record<`data-${string}`, string>
}

export interface AccordionGroupProps extends BlockBase {
  items: AccordionItem[]
  /** Closed by default. */
  defaultOpenId?: string | null
  /** Controlled use: the open item's id (null is all closed). The address can then hold it (?q=). */
  openId?: string | null
  /** Called with the id that was opened, or null when the open item was closed. */
  onOpenChange?: (id: string | null) => void
  /** Keep the content of closed items in the page (hidden). Default true; false mounts an item's content only while it is open, for long lists. */
  mountClosed?: boolean
}

/** Header buttons with aria-expanded; one open at a time. */
export function AccordionGroup({
  items,
  defaultOpenId = null,
  openId: controlledOpenId,
  onOpenChange,
  mountClosed = true,
  ...frame
}: AccordionGroupProps) {
  const [ownOpenId, setOwnOpenId] = React.useState<string | null>(defaultOpenId)
  const openId = controlledOpenId === undefined ? ownOpenId : controlledOpenId
  const setOpenId = (id: string | null) => {
    setOwnOpenId(id)
    onOpenChange?.(id)
  }
  const base = React.useId()
  return (
    <BlockFrame
      {...frame}
      status={frame.status ?? (items.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'items'}
    >
      <div data-accordion className="flex flex-col border-y border-border bg-transparent">
        {items.map((it, index) => {
          const open = !it.disabled && openId === it.id
          // The panel's id is by position: an item id may hold spaces, which an id reference cannot.
          const panelId = `${base}-${index}`
          const row = (
            <Heading className={it.actions ? 'min-w-0 flex-1' : undefined}>
              {/* eslint-disable-next-line no-restricted-syntax -- the whole row is the control */}
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                disabled={it.disabled}
                {...it.rowAttrs}
                onClick={() => setOpenId(open ? null : it.id)}
                className={cn(
                  'type-body flex min-h-touch w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left font-semibold transition-colors hover:bg-muted-strong/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent',
                  it.actions && 'pl-1.5',
                  open && 'bg-highlight'
                )}
              >
                <span className="min-w-0 flex-1">{it.title}</span>
                <ExpanderIcon open={open} />
              </button>
            </Heading>
          )
          return (
            <div key={it.id} className="border-b border-border last:border-b-0" {...it.dataAttrs}>
              {it.actions ? (
                <div className={cn('flex items-center', open && 'bg-highlight')}>
                  <div className="flex shrink-0 items-center pl-2">{it.actions}</div>
                  {row}
                </div>
              ) : (
                row
              )}
              <div id={panelId} role="region" hidden={!open} className="px-3.5 pb-3 pt-2.5">
                {!it.disabled && (open || mountClosed) && it.content}
              </div>
            </div>
          )
        })}
      </div>
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 8 Timeline lanes */

export interface LaneItem {
  id: string
  label: string
  /** YYYY or YYYY-MM from the record; null when the record holds no structured date. */
  date: string | null
  tag?: string
  /** Chips shown after the label (a status, a binding word). */
  chips?: React.ReactNode
  /** The message's place in a message sequence (1-based); only read when the block is a `sequence`. */
  seq?: number
}

export interface TimelineLane {
  id: string
  label: string
  items: LaneItem[]
}

export interface TimelineLanesProps extends BlockBase {
  lanes: TimelineLane[]
  onOpen?: (tag: string) => void
  /**
   * A message sequence (protocol simulators): each lane is a party, each item a message with its
   * `seq`. The messages are listed in order, numbered, each under its party's column (the party
   * above it on a phone); dates are not used.
   */
  sequence?: boolean
  /** A sequence: the id of the message the learner has selected (`aria-current`, highlighted). */
  selectedId?: string
  /**
   * Long lanes: given, each dated item is its own row (date, then the label and its chips), this
   * many at a time with the true count in the lane's heading, instead of one wrapping line of items.
   */
  pageSize?: number
}

function LaneRows({
  items,
  item,
  pageSize,
}: {
  items: LaneItem[]
  item: (i: LaneItem) => React.ReactNode
  pageSize: number
}) {
  const [shown, setShown] = React.useState(pageSize)
  return (
    <div className="mt-1 max-md:hidden">
      <ol className="flex flex-col">
        {items.slice(0, shown).map((i) => (
          <li
            key={i.id}
            className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-3 border-t border-border py-1.5 type-small first:border-t-0"
          >
            <span className="font-semibold">{i.date}</span>
            <span className="min-w-0">{item(i)}</span>
          </li>
        ))}
      </ol>
      <ListFooter
        shown={Math.min(shown, items.length)}
        total={items.length}
        onShowMore={() => setShown((n) => n + pageSize)}
      />
    </div>
  )
}

const SEQUENCE_COLUMN = ['md:col-start-1', 'md:col-start-2', 'md:col-start-3'] as const
const SEQUENCE_GRID = ['md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3'] as const

/** Dated items on lanes; undated items under "No structured date recorded"; a phone shows one row per lane with its count. */
export function TimelineLanes({
  lanes,
  onOpen,
  sequence,
  selectedId,
  pageSize,
  ...frame
}: TimelineLanesProps) {
  const listed = pageSize !== undefined
  const all = lanes.flatMap((l) => l.items)
  if (sequence)
    return <MessageSequence lanes={lanes} onOpen={onOpen} selectedId={selectedId} {...frame} />
  const undated = all.filter((i) => i.date === null)
  const item = (i: LaneItem) =>
    i.tag && onOpen ? (
      <span key={i.id} className="inline-flex flex-wrap items-center gap-1">
        <RoleButton emphasis="quiet" dense onClick={() => onOpen(i.tag!)}>
          {i.label}
        </RoleButton>
        {i.chips}
      </span>
    ) : (
      <span key={i.id}>
        {i.label} {i.chips}
      </span>
    )
  return (
    <BlockFrame
      {...frame}
      status={frame.status ?? (all.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'dates'}
    >
      <ul className="flex flex-col gap-2">
        {lanes.map((l) => {
          const dated = l.items
            .filter((i) => i.date !== null)
            .sort((a, b) => a.date!.localeCompare(b.date!))
          return (
            <li
              key={l.id}
              data-lane={l.id}
              className="rounded-[6px] border border-border bg-card p-3"
            >
              <p className="type-eyebrow">
                {l.label} <span className={cn(!listed && 'md:hidden')}>({dated.length})</span>
              </p>
              {listed ? (
                <LaneRows items={dated} item={item} pageSize={pageSize ?? 25} />
              ) : (
                <ol className="mt-1 flex flex-wrap gap-x-3 gap-y-1 max-md:hidden">
                  {dated.map((i) => (
                    <li key={i.id} className="type-small">
                      <span className="font-semibold">{i.date}</span> {item(i)}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          )
        })}
      </ul>
      {undated.length > 0 && (
        <div data-undated>
          <Heading className="type-block-title">No structured date recorded</Heading>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 type-small">
            {undated.map((i) => (
              <li key={i.id}>{item(i)}</li>
            ))}
          </ul>
        </div>
      )}
    </BlockFrame>
  )
}

function MessageSequence({
  lanes,
  onOpen,
  selectedId,
  ...frame
}: Omit<TimelineLanesProps, 'sequence'>) {
  const columns = Math.min(lanes.length, SEQUENCE_GRID.length)
  const messages = lanes
    .flatMap((l, lane) => l.items.map((i) => ({ ...i, lane, party: l.label })))
    .sort((a, b) => (a.seq ?? Number.MAX_SAFE_INTEGER) - (b.seq ?? Number.MAX_SAFE_INTEGER))
  return (
    <BlockFrame
      {...frame}
      status={frame.status ?? (messages.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'messages'}
    >
      <ol data-message-sequence className="flex flex-col gap-1">
        <li
          aria-hidden="true"
          className={cn('hidden gap-3 md:grid', SEQUENCE_GRID[Math.max(columns, 1) - 1])}
        >
          {lanes.slice(0, columns).map((l) => (
            <span key={l.id} className="type-eyebrow">
              {l.label}
            </span>
          ))}
        </li>
        {messages.map((m, n) => (
          <li
            key={m.id}
            data-lane={lanes[m.lane].id}
            aria-current={m.id === selectedId ? 'true' : undefined}
            className={cn(
              'grid grid-cols-1 gap-x-3 rounded-[6px] border px-3 py-2',
              m.id === selectedId
                ? 'border-highlight-border bg-highlight'
                : 'border-border bg-card',
              SEQUENCE_GRID[Math.max(columns, 1) - 1]
            )}
          >
            <span
              className={cn(
                'flex flex-wrap items-center gap-2 type-small',
                SEQUENCE_COLUMN[Math.min(m.lane, columns - 1)]
              )}
            >
              <span className="type-code">{m.seq ?? n + 1}</span>
              <span className="type-eyebrow md:hidden">{m.party}</span>
              {m.tag && onOpen ? (
                <RoleButton emphasis="quiet" dense onClick={() => onOpen(m.tag!)}>
                  {m.label}
                </RoleButton>
              ) : (
                <span className="font-semibold">{m.label}</span>
              )}
              {m.chips}
            </span>
          </li>
        ))}
      </ol>
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 9 Wizard step */

export interface WizardOption {
  value: string
  label: string
  /** A line under the label that says what the choice means. */
  description?: React.ReactNode
  /** A chip or word after the label (for example the one a role is recommended). */
  badge?: React.ReactNode
  /** The id of the line that describes this option, read with it by assistive technology. */
  describedBy?: string
  /** The option's input, for moving focus to it. */
  inputRef?: React.Ref<HTMLInputElement>
}

export interface WizardStepProps extends BlockBase {
  step: number
  total: number
  question: string
  /** The choices of a single-choice step. A step that asks for a different kind of answer (several
   *  at once, a card to pick) leaves them out and puts its control in `body`. */
  options?: WizardOption[]
  /** The chosen value; Continue is disabled until one is chosen. Back keeps the answer. */
  value?: string | null
  onChange?: (value: string) => void
  onContinue: () => void
  onBack?: () => void
  /** The last step says Finish. */
  last?: boolean
  /** What the last step says instead of Finish ("Start"): the verb of what it begins. */
  finishLabel?: string
  /** The step's own control or a line about the choice, under the options (or in their place). */
  body?: React.ReactNode
  /** Whether Continue is on. Default: a value has been chosen. A `body` step says when its answer is enough. */
  canContinue?: boolean
  /** `data-workshop-target` of the Continue button, for the guided cues that point at it. */
  questionTarget?: string
  continueTarget?: string
  /** Lines between the question and its options (what the question is for, what the answer changes). */
  intro?: React.ReactNode
  /** More controls after Back and Continue (Copy link, Start over, Skip step). */
  actions?: React.ReactNode
  /** What Back says when the step is not the first one: default Back. */
  backLabel?: string
  /** Back also shows on step 1 (it leaves the wizard); default only from step 2. */
  backOnFirst?: boolean
  /** What Continue says when the step is not the last one. Default Continue. */
  continueLabel?: string
  /** 2 sets the options in two columns from 768 px, 3 in three from 1,024 px; default one column. */
  columns?: 1 | 2 | 3
  /** What sits first in the step, above the question: the progress line and the step strip. */
  header?: React.ReactNode
  /** The page already shows "Step n of N" as its own section heading: leave the label out here. */
  hideStepCount?: boolean
  /** Controls at the right of the button row, before Continue (Save link). */
  endActions?: React.ReactNode
  /** Back is a quiet link ("‹ Back") instead of a bordered button. */
  quietBack?: boolean
  /**
   * A step whose `body` is long (a list of topic cards): the body scrolls inside its own region, so
   * the question, the body and the buttons fit one screen (`100dvh`). The region is named by the
   * question; the body holds controls, so a keyboard reaches and scrolls it.
   */
  fitViewport?: boolean
  /** A line under the body that stays in view when the body scrolls ("3 topics selected"). */
  statusLine?: React.ReactNode
  /**
   * The button row sticks to the bottom of the screen, so Back and Continue stay in view while a long
   * step scrolls under them. `fitViewport` does this too; this one does it without a scrolling region.
   */
  stickyActions?: boolean
  /** Quiet controls after the button row, outside the part that sticks (Copy link, Start over). */
  footerActions?: React.ReactNode
  /** The step names as pills above the question, the current one marked; with `onChipSelect` a pill goes to its step. */
  stepChips?: { id: string; label: string; targetId?: string }[]
  currentChipId?: string
  onChipSelect?: (id: string) => void
  /** A progress bar and "n of m answered" above the chips, in place of "Step n of m". */
  progress?: { answered: number; total: number }
  /** The panel look of the page mockups: one bordered card holding the bar, the chips, the question and the buttons. */
  panel?: boolean
}

/** The options of a single-choice step: a radiogroup of cards, one chosen. Used by the step and by a step that brings its own body. */
export function WizardOptions({
  label,
  options,
  value,
  onChange,
  columns = 1,
  multiple,
  values,
  onToggle,
}: {
  /** Names the radiogroup. */
  label: string
  options: WizardOption[]
  value: string | null
  onChange: (value: string) => void
  columns?: 1 | 2 | 3
  /**
   * A step that takes several answers ("select all that apply"): the cards are check boxes in a
   * group named by `label`; `values` holds the chosen ones and `onToggle` flips one. `value` and
   * `onChange` are then unused.
   */
  multiple?: boolean
  values?: string[]
  onToggle?: (value: string) => void
}) {
  const name = React.useId()
  return (
    <div
      role={multiple ? 'group' : 'radiogroup'}
      aria-label={label}
      className={cn(
        'grid grid-cols-1 gap-2',
        columns === 2 && 'md:grid-cols-2',
        columns === 3 && 'md:grid-cols-2 lg:grid-cols-3'
      )}
    >
      {options.map((o) => (
        <label
          key={o.value}
          className="flex min-h-touch cursor-pointer items-start gap-3 rounded-[6px] border border-border bg-card px-3.5 py-2 has-[:checked]:border-highlight-border has-[:checked]:bg-highlight has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring has-[:focus-visible]:outline-solid"
        >
          <input
            ref={o.inputRef}
            type={multiple ? 'checkbox' : 'radio'}
            name={name}
            value={o.value}
            checked={multiple ? (values ?? []).includes(o.value) : value === o.value}
            aria-describedby={o.describedBy}
            onChange={() => (multiple ? onToggle?.(o.value) : onChange(o.value))}
            className={cn(
              'mt-0.5 size-[18px] shrink-0 appearance-none border border-border bg-card',
              multiple ? 'rounded-[4px]' : 'rounded-full',
              'checked:border-highlight-border checked:bg-highlight-border checked:shadow-[inset_0_0_0_3px_var(--color-card)]'
            )}
          />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-2">
              <span className="type-body font-semibold">{o.label}</span>
              {o.badge}
            </span>
            {o.description && (
              <span className="type-small text-muted-foreground">{o.description}</span>
            )}
          </span>
        </label>
      ))}
    </div>
  )
}

export function WizardStep({
  step,
  total,
  question,
  options = [],
  value = null,
  onChange,
  onContinue,
  onBack,
  last,
  finishLabel,
  body,
  canContinue,
  questionTarget,
  continueTarget,
  intro,
  actions,
  backLabel,
  backOnFirst,
  continueLabel,
  columns,
  header,
  hideStepCount,
  endActions,
  quietBack,
  fitViewport,
  statusLine,
  stickyActions,
  footerActions,
  stepChips,
  currentChipId,
  onChipSelect,
  progress,
  panel,
  ...frame
}: WizardStepProps) {
  const sticky = fitViewport || stickyActions
  const Shell = panel ? StickerCard : React.Fragment
  return (
    <BlockFrame {...frame}>
      <Shell {...(panel ? { className: 'flex flex-col gap-3', 'data-wizard-panel': '' } : {})}>
        {header}
        {progress ? (
          <div className="flex items-center gap-3" data-wizard-progress>
            <div
              role="progressbar"
              aria-label="Answered"
              aria-valuemin={0}
              aria-valuemax={progress.total}
              aria-valuenow={progress.answered}
              className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${(progress.answered / Math.max(1, progress.total)) * 100}%` }}
              />
            </div>
            <span className="type-small shrink-0 text-muted-foreground">
              <b className="text-card-foreground">
                {progress.answered} of {progress.total}
              </b>{' '}
              answered
            </span>
          </div>
        ) : (
          !hideStepCount && (
            <p className="type-eyebrow">
              Step {step} of {total}
            </p>
          )
        )}
        {stepChips && stepChips.length > 0 && (
          <div role="group" aria-label="Steps" className="flex flex-wrap items-center gap-1.5">
            {stepChips.map((c) => (
              <FacetPill
                key={c.id}
                label={c.label}
                targetId={c.targetId}
                pressed={c.id === currentChipId}
                onToggle={() => onChipSelect?.(c.id)}
              />
            ))}
          </div>
        )}
        <fieldset data-workshop-target={questionTarget} className="flex min-w-0 flex-col gap-2">
          <legend className="type-section-title mb-2">{question}</legend>
          {intro}
          {options.length > 0 && (
            <WizardOptions
              label={question}
              options={options}
              value={value}
              onChange={(v) => onChange?.(v)}
              columns={columns}
            />
          )}
          {fitViewport && body ? (
            <div
              role="region"
              aria-label={question}
              data-wizard-scroll=""
              className="max-h-[calc(100dvh-11rem)] min-h-32 overflow-y-auto overscroll-contain rounded-[6px] p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              {body}
            </div>
          ) : (
            body
          )}
          {statusLine}
        </fieldset>
        <div
          className={cn(
            'flex flex-wrap items-center gap-2',
            sticky && 'sticky bottom-0 z-10 bg-card py-2'
          )}
        >
          {onBack && (step > 1 || backOnFirst) && (
            <RoleButton emphasis={quietBack ? 'quiet' : 'secondary'} onClick={onBack}>
              {backLabel ?? verbLabel('back')}
            </RoleButton>
          )}
          {endActions && (
            <div className="ml-auto flex flex-wrap items-center gap-2">{endActions}</div>
          )}
          <RoleButton
            emphasis="primary"
            disabled={!(canContinue ?? value !== null)}
            onClick={onContinue}
            className={endActions ? undefined : quietBack ? 'ml-auto' : undefined}
            data-workshop-target={continueTarget}
          >
            {last ? (finishLabel ?? verbLabel('finish')) : (continueLabel ?? verbLabel('continue'))}
          </RoleButton>
          {actions}
        </div>
        {footerActions && <div className="flex flex-wrap items-center gap-2">{footerActions}</div>}
      </Shell>
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 10 Workbench */

export interface WorkbenchProps extends BlockBase {
  /** Setup and inputs (T5). */
  controls: React.ReactNode
  /** The Run bar (T6): the next operation, primary. On a phone it sits next to the command. */
  run: React.ReactNode
  /** The instrument: output, log, panels. `null` when there is nothing to show yet: the controls then take the whole width. */
  instrument: React.ReactNode
}

/**
 * Controls, Run and instrument together; one column below 900 px of content width. When the
 * instrument is `null` (nothing to show yet) the controls take the whole width instead of leaving
 * an empty column beside them.
 */
export function Workbench({ controls, run, instrument, ...frame }: WorkbenchProps) {
  const noInstrument = instrument === null || instrument === undefined || instrument === false
  return (
    <BlockFrame {...frame}>
      <div className="@container">
        <div
          className={cn(
            'grid grid-cols-1 gap-6',
            !noInstrument &&
              '@[900px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @[900px]:gap-0 @[900px]:divide-x @[900px]:divide-border'
          )}
        >
          <div className="flex flex-col gap-3 @[900px]:pr-6" data-workbench="controls">
            {controls}
            <div data-workbench="run">{run}</div>
          </div>
          {!noInstrument && (
            <div className="flex min-w-0 flex-col gap-3 @[900px]:pl-6" data-workbench="instrument">
              {instrument}
            </div>
          )}
        </div>
      </div>
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 11 Prose */

export interface ProseSection {
  /** The slug of the heading: the #anchor. */
  id: string
  heading: string
  body: React.ReactNode
  /** The body brings its own heading (an existing section component): the contents rail still lists `heading`, the block adds no second one. */
  hideHeading?: boolean
  /** Extra data attributes for the section element (a workshop cue target). */
  dataAttrs?: Record<`data-${string}`, string>
  /** The group the section belongs to. Sections that share a group are listed under its name in the rail, and a phone shows each group as one accordion item. */
  group?: string
}

export interface ProseBlockProps extends BlockBase {
  sections: ProseSection[]
  /** No 72-character cap on the reading column, for sections that hold tables or feeds. */
  wide?: boolean
  /** The phone's Contents button starts open. */
  contentsOpenOnPhone?: boolean
}

export interface ContentsItem {
  id: string
  heading: string
  /** Items that share a group are listed under its name. */
  group?: string
}

/** The contents card of a long page (a Contents button on phones): the item the reader is in is filled. */
export function ContentsNav({
  items,
  active,
  grouped,
  label = 'Contents',
  startOpen,
}: {
  items: ContentsItem[]
  active: string
  grouped?: boolean
  /** The name of the landmark, when a page holds two contents lists. */
  label?: string
  /** The Contents button on a phone starts open (a page of numbered sections the reader moves through). */
  startOpen?: boolean
}) {
  const groups: { name: string; items: ContentsItem[] }[] = []
  for (const s of items) {
    const name = s.group ?? ''
    const last = groups[groups.length - 1]
    if (last && last.name === name) last.items.push(s)
    else groups.push({ name, items: [s] })
  }
  const card = (
    <div className="rounded-[6px] border border-border bg-card p-3">
      <p className="type-eyebrow px-3 pb-1.5 pt-1">Contents</p>
      <div className="flex flex-col gap-2">
        {groups.map((g) => (
          <div key={g.name || 'all'} className="flex flex-col gap-0.5">
            {grouped && g.name && (
              <p className="type-eyebrow px-3 pt-1 text-muted-foreground">{g.name}</p>
            )}
            <ol className="flex flex-col gap-0.5">
              {g.items.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    aria-current={active === s.id ? 'location' : undefined}
                    className="block rounded-full border-[1.5px] border-transparent px-3 py-1 type-small hover:bg-muted aria-[current=location]:border-chip-info-border aria-[current=location]:bg-chip-info-bg aria-[current=location]:font-bold aria-[current=location]:text-chip-info-fg max-md:py-2.5"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  )
  return (
    <nav aria-label={label} className="md:sticky md:top-4 md:self-start">
      <details className="md:hidden" open={startOpen}>
        <summary className="flex min-h-touch cursor-pointer list-none items-center rounded-[6px] border border-border bg-card px-4 type-button [&::-webkit-details-marker]:hidden">
          Contents
        </summary>
        <div className="pt-2">{card}</div>
      </details>
      <div className="max-md:hidden">{card}</div>
    </nav>
  )
}

/** The address's #fragment, or none outside a router (the context never changes while the block is mounted). */
export function useRouterHash(): string {
  const inRouter = useInRouterContext()
  // eslint-disable-next-line react-hooks/rules-of-hooks -- `inRouter` is fixed for the life of the block
  return inRouter ? useLocation().hash : ''
}

/** The id of the section the reader is in: the last one whose top has passed the top of the screen, or the one the address names. */
export function useActiveSection(ids: string[], hash: string): string {
  const [active, setActive] = React.useState(ids[0] ?? '')
  React.useEffect(() => {
    if (hash && ids.includes(hash.slice(1))) setActive(hash.slice(1))
  }, [hash, ids])
  React.useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting)
        const first = ids.find((id) => seen.get(id))
        if (first) setActive(first)
      },
      { rootMargin: '0px 0px -60% 0px' }
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the ids are the sections' own, joined for a stable dependency
  }, [ids.join('|')])
  return active
}

/**
 * A contents card (a Contents button on phones), `#slug` anchors and a reading column. The card
 * marks the section the reader is in. Sections that carry a `group` are listed under the group's
 * name, and a phone shows each group as one accordion item.
 */
export function ProseBlock({ sections, wide, contentsOpenOnPhone, ...frame }: ProseBlockProps) {
  const hash = useRouterHash()
  const below = useIsBelowMdViewport()
  const ids = React.useMemo(() => sections.map((s) => s.id), [sections])
  const active = useActiveSection(ids, hash)
  const grouped = sections.some((s) => s.group)
  const groups = React.useMemo(() => {
    const out: { name: string; items: ProseSection[] }[] = []
    for (const s of sections) {
      const name = s.group ?? ''
      const last = out[out.length - 1]
      if (last && last.name === name) last.items.push(s)
      else out.push({ name, items: [s] })
    }
    return out
  }, [sections])
  const [openGroup, setOpenGroup] = React.useState<string | null>(groups[0]?.name ?? null)
  React.useEffect(() => {
    const hit = groups.find((g) => g.items.some((s) => `#${s.id}` === hash))
    if (hit) setOpenGroup(hit.name)
  }, [hash, groups])

  const renderSection = (s: ProseSection) => (
    <section
      key={s.id}
      id={s.id}
      aria-labelledby={s.hideHeading ? undefined : `${s.id}-h`}
      aria-label={s.hideHeading ? s.heading : undefined}
      tabIndex={-1}
      className="mb-6 scroll-mt-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      {...s.dataAttrs}
    >
      {!s.hideHeading && (
        <Heading id={`${s.id}-h`} className="type-section-title mb-2">
          {s.heading}
        </Heading>
      )}
      <div className="type-body">{s.body}</div>
    </section>
  )
  const phoneGroups = grouped && below
  return (
    <BlockFrame {...frame}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[17rem_minmax(0,1fr)]">
        <ContentsNav
          items={sections}
          active={active}
          grouped={grouped}
          startOpen={contentsOpenOnPhone}
        />
        <div className={cn(!wide && 'max-w-[72ch]', 'min-w-0')}>
          {phoneGroups ? (
            <AccordionGroup
              title={frame.title}
              hideTitle
              mountClosed
              openId={openGroup}
              onOpenChange={setOpenGroup}
              items={groups.map((g) => ({
                id: g.name,
                title: g.name,
                content: <div className="pt-2">{g.items.map(renderSection)}</div>,
              }))}
            />
          ) : (
            sections.map(renderSection)
          )}
        </div>
      </div>
    </BlockFrame>
  )
}

/* ------------------------------------------------------------------ 12 Step strip */

export interface StripStep {
  id: string
  label: string
  count?: number
  /** The word after the count ("modules": "Basics 5 modules"). */
  unit?: string
  /** The glyph in the step's circle. Default: its position number. A phase numbered from 0 or a closing stage can name its own. */
  mark?: string
  /** A second line under the label (for example a status and a maturity level). */
  detail?: string
  /** A mark after the label (for example a marker that two stages run together). */
  extra?: React.ReactNode
  /** The count as text ("0/22", "—"), in place of the number `count`: a count out of a total. */
  countLabel?: string
  /** A node at the end of the step (for example a progress ring). */
  trailing?: React.ReactNode
  /** Extra `data-*` attributes on the step's control, keyed without the `data-` prefix (for example a workshop target the cue clicks). */
  data?: Record<string, string>
  /** A step that goes to another page is a link, not a button: a Hub address (`/...`) is a router link inside a router. `onSelect` still runs on a click. */
  href?: string
  /** Router state sent with a Hub `href`. */
  hrefState?: unknown
}

export interface StepStripProps {
  steps: StripStep[]
  /** The current step's id: highlighted. */
  currentId: string
  /** Completed steps carry a tick. */
  doneIds?: string[]
  /** Steps the reader skipped: shown with a skip mark and the word "Skipped", not a tick. */
  skippedIds?: string[]
  /** Steps the reader cannot reach yet: shown, but not selectable. */
  disabledIds?: string[]
  onSelect?: (id: string) => void
  label: string
  /** `vertical` stacks the stages in a column (a rail beside a panel); the default is a row. */
  orientation?: 'horizontal' | 'vertical'
  /** The stages wrap onto more lines instead of scrolling sideways; `'md'` wraps from 768 px and scrolls below it. */
  wrap?: boolean | 'md'
  /** An arrow between the stages (`true`: a sequence of zones of a plan, steps of a view), or after each stage (`'after'`: a path stepper). */
  arrows?: boolean | 'after'
  /** Without it the stages carry no number in a circle (stages named by what they are). Default true. */
  marks?: boolean
  className?: string
  /** Stages without a number circle: a bold label then its count, as in the path stepper of the Learn page. */
  bare?: boolean
}

/** Numbered stages with counts; the current one highlighted; ticks on completed ones. */
export function StepStrip({
  steps,
  currentId,
  doneIds = [],
  skippedIds = [],
  disabledIds = [],
  onSelect,
  label,
  orientation = 'horizontal',
  wrap = false,
  arrows = false,
  marks = true,
  className,
  bare = false,
}: StepStripProps) {
  const vertical = orientation === 'vertical'
  const scrollRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const strip = scrollRef.current
    if (!strip || vertical || !currentId) return
    const revealCurrent = () => {
      if (strip.scrollWidth <= strip.clientWidth) return
      const current = strip.querySelector<HTMLElement>('[aria-current="step"]')
      if (!current) return
      const bounds = strip.getBoundingClientRect()
      const item = current.getBoundingClientRect()
      if (item.left < bounds.left || item.width > strip.clientWidth) {
        strip.scrollLeft += item.left - bounds.left
      } else if (item.right > bounds.right) {
        strip.scrollLeft += item.right - bounds.right
      }
    }
    revealCurrent()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(revealCurrent)
    observer.observe(strip)
    return () => observer.disconnect()
  }, [currentId, vertical, wrap])

  const inRouter = useInRouterContext()
  // The list itself never scrolls: the app gives a scrollable element a region role, and a list
  // that is a region has list items outside a list. The wrapper scrolls instead. It is `relative` so
  // the screen-reader-only marks of the stages (positioned) are clipped by it too: without that a
  // done stage far along the strip widened the whole page.
  return (
    // `relative`: the hidden "(done)" word of a finished step is absolutely placed, and without a
    // positioned wrapper it sits outside the scroller and widens the whole page on a phone.
    <div
      ref={scrollRef}
      className={cn(
        'relative',
        !vertical && !wrap && 'overflow-x-auto',
        !vertical && wrap === 'md' && 'overflow-x-auto md:overflow-visible',
        className
      )}
    >
      <ol
        aria-label={label}
        data-block="12"
        className={cn(
          'flex items-center gap-2',
          vertical
            ? 'flex-col'
            : wrap === 'md'
              ? 'w-max min-w-full md:w-auto md:flex-wrap'
              : wrap
                ? 'flex-wrap'
                : 'w-max min-w-full'
        )}
      >
        {steps.map((s, i) => {
          const current = s.id === currentId
          const skipped = skippedIds.includes(s.id)
          const done = doneIds.includes(s.id) && !skipped
          const body = (
            <>
              {((marks && !bare) || done || skipped) && (
                <span aria-hidden="true" className="type-chip">
                  {done ? (
                    <Check size={12} />
                  ) : skipped ? (
                    <SkipForward size={12} />
                  ) : (
                    (s.mark ?? i + 1)
                  )}
                </span>
              )}
              {s.detail ? (
                <span className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="type-small font-semibold">{s.label}</span>
                  <span className="type-chip text-muted-foreground">{s.detail}</span>
                </span>
              ) : (
                <span className="type-small font-bold">{s.label}</span>
              )}
              {s.extra}
              {(s.countLabel ?? s.count) !== undefined && (
                <span className="type-chip text-muted-foreground">
                  {s.countLabel ?? `${s.count}${s.unit ? ` ${s.unit}` : ''}`}
                </span>
              )}
              {s.trailing}
              {done && <span className="sr-only">(done)</span>}
              {skipped && (
                <span className="type-chip text-muted-foreground">{verbLabel('skipped')}</span>
              )}
            </>
          )
          const cls = cn(
            'flex items-center gap-1.5 border px-3',
            vertical
              ? 'min-h-touch w-full rounded-[6px] py-1.5'
              : 'min-h-[30px] rounded-[6px] py-0.5 max-md:min-h-touch',
            current
              ? 'border-highlight-border bg-highlight'
              : done
                ? 'border-chip-ok-border bg-card text-chip-ok-fg'
                : 'border-border bg-card',
            skipped && !current && 'border-dashed'
          )
          const dataAttrs = Object.fromEntries(
            Object.entries(s.data ?? {}).map(([k, v]) => [`data-${k}`, v])
          )
          return (
            <li
              key={s.id}
              aria-current={current ? 'step' : undefined}
              className={cn(vertical && 'w-full', arrows && !vertical && 'flex items-center gap-2')}
            >
              {s.href && !disabledIds.includes(s.id) ? (
                inRouter && /^\//.test(s.href) ? (
                  <Link
                    to={s.href}
                    state={s.hrefState}
                    onClick={() => onSelect?.(s.id)}
                    className={cls}
                    {...dataAttrs}
                  >
                    {body}
                  </Link>
                ) : (
                  <a href={s.href} onClick={() => onSelect?.(s.id)} className={cls} {...dataAttrs}>
                    {body}
                  </a>
                )
              ) : onSelect ? (
                // eslint-disable-next-line no-restricted-syntax -- the whole stage is the control
                <button
                  type="button"
                  disabled={disabledIds.includes(s.id)}
                  onClick={() => onSelect(s.id)}
                  className={cn(cls, 'disabled:opacity-60')}
                  {...dataAttrs}
                >
                  {body}
                </button>
              ) : (
                <div className={cls} {...dataAttrs}>
                  {body}
                </div>
              )}
              {arrows && !vertical && (arrows === 'after' || i < steps.length - 1) && (
                <ArrowRight
                  size={arrows === 'after' ? 16 : 14}
                  strokeWidth={arrows === 'after' ? 2.5 : undefined}
                  aria-hidden="true"
                  className={cn('shrink-0', arrows !== 'after' && 'text-muted-foreground')}
                />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------ Progress line */

export interface ProgressLineProps {
  /** How many are done. */
  value: number
  /** Out of how many. */
  max: number
  /** What the bar counts, for assistive technology: "Assessment progress". */
  label: string
  /** The text at the right of the bar ("1 of 13 answered · ~5 min left"). */
  caption?: React.ReactNode
  className?: string
}

/** A bar with a caption at its right: how far a reader is through a run of steps. */
export function ProgressLine({ value, max, label, caption, className }: ProgressLineProps) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div data-progress-line className={cn('flex items-center gap-3', className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-chip-info-bg"
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      {caption && <p className="type-small shrink-0 text-muted-foreground">{caption}</p>}
    </div>
  )
}
