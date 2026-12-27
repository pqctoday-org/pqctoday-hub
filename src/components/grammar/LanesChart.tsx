// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Block 5b, the lanes chart (Countries chart): one row per country (or lane), each row a line on a year axis
 * with milestone dots, phase bars and a dashed "today" line. A dot or a bar is a control that opens
 * its record (`onOpen`); a phone shows the same rows as a list of lane rows (`onSelectRow`).
 *
 * Built for the Timeline page's Countries and Phases charts; any page with dated records per row
 * can use it. "Show as table" swaps in the same data as a table, as ChartPanel does.
 */
import * as React from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BlockFrame } from './BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from './blocks'
import { Chip } from './Chip'
import { RoleButton } from './RoleButton'

/** A dot on a row: one dated record (a milestone) at a year. */
export interface LaneMark {
  id: string
  year: number
  label: string
  /** The record's tag: a dot with a tag opens the record viewer. */
  tag?: string
}

/** A bar on a row: a phase from its start year to its end year, both included. */
export interface LaneBar {
  id: string
  start: number
  end: number
  label: string
  tag?: string
  /** The source states a start but no end: the bar is drawn dashed. */
  openEnded?: boolean
}

export interface LaneRow {
  id: string
  label: string
  /** Optional decoration for the visible lane label. */
  icon?: React.ReactNode
  /** A second line under the label (the sources date, the organisation). */
  sub?: React.ReactNode
  /** The number shown after the label (records in view). */
  count: number
  marks: LaneMark[]
  bars: LaneBar[]
  /** Small controls at the foot of the label column (bookmark, endorse, flag). */
  actions?: React.ReactNode
  /** On a phone, the controls shown beside the row (a short set; the rest belong to the row's own page). Defaults to `actions`. */
  phoneActions?: React.ReactNode
}

export interface LanesChartProps extends BlockBase {
  rows: LaneRow[]
  /** The first and last year on the axis (the last is included). */
  yearFrom: number
  yearTo: number
  /** The date of the dashed line, as a fractional year (2026.9 is late November 2026). */
  today: number
  /** Names the label column ("Country", "Phase lane"). */
  rowWord: string
  /** Rows shown before "Show all N". Default 10. */
  limit?: number
  /** Years between axis labels. Default 5. */
  tick?: number
  /** The unit after a row's count on a phone ("dated items"). */
  countWord?: string
  /** A dot or bar with this tag is the open record. */
  openTag?: string | null
  onOpen?: (tag: string) => void
  /** A phone row chooses its row (the page then filters by it). */
  onSelectRow?: (rowId: string) => void
  /** The legend, as one line of prose under the chart. */
  legend?: React.ReactNode
  /** The same data as a table; "Show as table" swaps it in. */
  table?: { columns: string[]; rows: React.ReactNode[][] }
}

/** A dot or a bar: a button when it has a record to open, a plain mark when it has none. */
function Hit({
  label,
  tag,
  onOpen,
  current,
  data,
  style,
  className,
}: {
  label: string
  tag?: string
  onOpen?: (tag: string) => void
  current: boolean
  data: Record<`data-${string}`, string>
  style: React.CSSProperties
  className: string
}) {
  const cls = cn(className, current && 'ring-2 ring-ring')
  if (tag && onOpen)
    return (
      // eslint-disable-next-line no-restricted-syntax -- the dot or bar is the control
      <button
        type="button"
        title={label}
        aria-label={label}
        style={style}
        {...data}
        onClick={() => onOpen(tag)}
        className={cn(
          cls,
          'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring'
        )}
      />
    )
  return <span title={label} style={style} {...data} className={cls} />
}

export function LanesChart({
  rows,
  yearFrom,
  yearTo,
  today,
  rowWord,
  limit = 10,
  tick = 5,
  countWord = 'dated items',
  openTag,
  onOpen,
  onSelectRow,
  legend,
  table,
  ...frame
}: LanesChartProps) {
  const [asTable, setAsTable] = React.useState(false)
  const [showAll, setShowAll] = React.useState(false)
  const span = yearTo - yearFrom + 1
  /** The left edge of a year, as a percentage of the plot. */
  const edge = (year: number) => ((year - yearFrom) / span) * 100
  const width = (years: number) => (years / span) * 100
  const shown = showAll ? rows : rows.slice(0, limit)
  const ticks: number[] = []
  for (let y = yearFrom; y <= yearTo; y += 1) if ((y - yearFrom) % tick === 0) ticks.push(y)

  return (
    <BlockFrame
      {...frame}
      status={frame.status ?? (rows.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'records'}
    >
      {table && <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />}

      {asTable && table ? (
        <PlainTable columns={table.columns} rows={table.rows} />
      ) : (
        <>
          {/* Desktop and tablet: the chart, one line per row, years across. */}
          <div className="overflow-x-auto max-md:hidden" data-dated-chart>
            <div className="min-w-[720px]">
              <div className="flex items-end border-b border-border pb-1">
                <span className="type-eyebrow w-[250px] shrink-0 pr-3">{rowWord}</span>
                <div className="relative h-4 flex-1">
                  {ticks.map((y) => (
                    <span
                      key={y}
                      className="type-small absolute top-0 -translate-x-1/2 font-semibold text-muted-foreground"
                      style={{ left: `${edge(y)}%` }}
                    >
                      {y}
                    </span>
                  ))}
                </div>
              </div>
              {shown.map((row) => (
                <div
                  key={row.id}
                  data-dated-row={row.id}
                  className="flex items-stretch border-b border-border"
                >
                  <div className="w-[250px] shrink-0 py-1.5 pr-3">
                    <div className="flex items-center gap-1">
                      <p className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] font-bold">
                        {row.icon}
                        <span className="truncate">{row.label}</span>
                        <span className="type-small font-semibold text-muted-foreground">
                          {row.count}
                        </span>
                      </p>
                      {row.actions && (
                        <div className="flex shrink-0 items-center">{row.actions}</div>
                      )}
                    </div>
                    {row.sub && (
                      <div
                        className="type-small truncate text-muted-foreground"
                        title={typeof row.sub === 'string' ? row.sub : undefined}
                      >
                        {row.sub}
                      </div>
                    )}
                  </div>
                  <div className="relative min-h-[44px] flex-1">
                    {ticks.map((y) => (
                      <span
                        key={y}
                        aria-hidden="true"
                        className="absolute inset-y-0 border-l border-border"
                        style={{ left: `${edge(y)}%` }}
                      />
                    ))}
                    {row.bars.map((b) => (
                      <Hit
                        key={b.id}
                        label={b.label}
                        tag={b.tag}
                        onOpen={onOpen}
                        current={!!openTag && b.tag === openTag}
                        data={{ 'data-bar': b.id }}
                        style={{
                          left: `${edge(b.start)}%`,
                          width: `${width(b.end - b.start + 1)}%`,
                        }}
                        className={cn(
                          'absolute top-1/2 h-3 -translate-y-1/2 rounded-full border-[1.5px] border-highlight-border bg-highlight',
                          b.openEnded && 'border-dashed'
                        )}
                      />
                    ))}
                    {row.marks.map((m) => (
                      <Hit
                        key={m.id}
                        label={`${m.label}, ${m.year}`}
                        tag={m.tag}
                        onOpen={onOpen}
                        current={!!openTag && m.tag === openTag}
                        data={{ 'data-mark': m.id }}
                        style={{ left: `${edge(m.year) + width(0.5)}%` }}
                        className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-primary"
                      />
                    ))}
                    <span
                      aria-hidden="true"
                      data-today-line
                      className="absolute inset-y-0 border-l-2 border-dashed border-primary"
                      style={{ left: `${edge(today)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Phone: one row per lane with its count; a tap chooses the row. */}
          <ul className="flex flex-col gap-2 md:hidden" aria-label={`${rowWord} rows`}>
            {shown.map((row) => {
              const rowClass = 'flex min-h-touch w-full items-center gap-2.5 px-3 py-2 text-left'
              const inner = (
                <>
                  <Chip family="category" word="Lane" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex min-w-0 items-center gap-1.5 text-[13px] font-bold">
                      {row.icon}
                      <span className="truncate">{row.label}</span>
                    </span>
                    <span className="type-small text-muted-foreground">
                      {row.count} {countWord}
                    </span>
                    {row.sub && <span className="type-small text-muted-foreground">{row.sub}</span>}
                  </span>
                  <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-primary" />
                </>
              )
              return (
                <li
                  key={row.id}
                  data-dated-row={row.id}
                  className="flex items-center overflow-hidden rounded-[6px] border border-border bg-card"
                >
                  <div className="min-w-0 flex-1">
                    {onSelectRow ? (
                      // eslint-disable-next-line no-restricted-syntax -- the whole row is the control
                      <button
                        type="button"
                        onClick={() => onSelectRow(row.id)}
                        className={cn(
                          rowClass,
                          'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring focus-visible:outline-solid'
                        )}
                      >
                        {inner}
                      </button>
                    ) : (
                      <div className={rowClass}>{inner}</div>
                    )}
                  </div>
                  {(row.phoneActions ?? row.actions) && (
                    <div className="flex shrink-0 items-center pr-1">
                      {row.phoneActions ?? row.actions}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          {rows.length > limit && (
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-[12.5px] text-muted-foreground" aria-live="polite">
                Showing {Math.min(shown.length, rows.length)} of {rows.length}
              </p>
              <RoleButton emphasis="quiet" dense onClick={() => setShowAll((v) => !v)}>
                {showAll ? `Show top ${limit} only` : `Show all ${rows.length}`}
              </RoleButton>
            </div>
          )}
          {legend && <div className="type-small text-muted-foreground">{legend}</div>}
        </>
      )}
    </BlockFrame>
  )
}
