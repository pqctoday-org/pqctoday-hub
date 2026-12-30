// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared proportional byte-allocation bar infographic primitive.
 * Compares 2–4 cryptographic payload or signature layouts on a shared scale with optional
 * reference lines (e.g. 1,500 B Ethernet MTU), clickable segment breakdown, and "Show as table".
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from '../blocks'
import { TONE_CLASS, ToneDot } from '../Chip'
import type { ChipTone } from '../chipRegistry'

export interface ByteBarSegment {
  id: string
  label: string
  bytes: number
  tone: ChipTone
  detail?: string
}

export interface ByteBarRow {
  id: string
  label: string
  sublabel?: string
  badge?: string
  badgeTone?: ChipTone
  segments: readonly ByteBarSegment[]
}

export interface ProportionalByteBarProps extends BlockBase {
  rows: readonly ByteBarRow[]
  /** Unit suffix (default "B"). */
  unit?: string
  /** Optional vertical scale marker (e.g. 1,500 B Ethernet MTU). */
  referenceLine?: { value: number; label: string }
  defaultSelected?: { rowId: string; segId: string } | null
  source?: string
  note?: React.ReactNode
}

export function ProportionalByteBar({
  rows,
  unit = 'B',
  referenceLine,
  defaultSelected = null,
  source,
  note,
  ...frame
}: ProportionalByteBarProps) {
  const [asTable, setAsTable] = React.useState(false)
  const [selected, setSelected] = React.useState<{ rowId: string; segId: string } | null>(
    defaultSelected
  )

  const rowTotals = rows.map((row) => ({
    row,
    total: row.segments.reduce((sum, s) => sum + s.bytes, 0),
  }))
  const maxVal = Math.max(1, referenceLine?.value ?? 0, ...rowTotals.map((r) => r.total))

  const selectedSegment = selected
    ? (rows.find((r) => r.id === selected.rowId)?.segments.find((s) => s.id === selected.segId) ??
      null)
    : null
  const selectedRow = selected ? (rows.find((r) => r.id === selected.rowId) ?? null) : null

  const tableRows = rowTotals.map(({ row, total }) => [
    row.label,
    `${total.toLocaleString('en-US')} ${unit}`,
    row.segments.map((s) => `${s.label}: ${s.bytes.toLocaleString('en-US')} ${unit}`).join(' + '),
    row.badge ?? '—',
  ])

  const refPct = referenceLine ? Math.min(100, (referenceLine.value / maxVal) * 100) : null

  return (
    <BlockFrame
      {...frame}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {frame.aside}
          <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />
        </div>
      }
      status={frame.status ?? (rows.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'size comparisons'}
    >
      <div className="flex flex-col gap-3" data-infographic="proportional-byte-bar">
        {asTable ? (
          <PlainTable
            columns={['Configuration', `Total (${unit})`, 'Component Breakdown', 'Note']}
            rows={tableRows}
          />
        ) : (
          <div className="relative space-y-4 rounded-[6px] border border-border bg-muted/20 p-4">
            {referenceLine && refPct !== null && (
              <div className="space-y-1">
                <div className="relative h-5">
                  <span
                    style={{ left: `${refPct}%` }}
                    className={cn(
                      'absolute bottom-0 whitespace-nowrap type-code font-semibold text-status-warning',
                      refPct < 18
                        ? 'translate-x-0'
                        : refPct > 82
                          ? '-translate-x-full'
                          : '-translate-x-1/2'
                    )}
                  >
                    {referenceLine.label} ({referenceLine.value.toLocaleString('en-US')} {unit})
                  </span>
                </div>
                <div className="flex items-center justify-between type-code text-muted-foreground">
                  <span>0 {unit}</span>
                  <span>
                    {maxVal.toLocaleString('en-US')} {unit}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-3.5" role="list" aria-label={frame.title}>
              {rowTotals.map(({ row, total }) => {
                const rowWidthPct = maxVal > 0 ? Math.min(100, (total / maxVal) * 100) : 0
                return (
                  <div key={row.id} role="listitem" className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="type-small font-bold text-foreground">{row.label}</span>
                        {row.badge && (
                          <span
                            className={cn(
                              'rounded-[4px] border px-1.5 py-0.5 type-chip',
                              row.badgeTone
                                ? TONE_CLASS[row.badgeTone]
                                : 'border-border bg-card text-muted-foreground'
                            )}
                          >
                            {row.badge}
                          </span>
                        )}
                      </div>
                      <span className="type-code font-semibold tabular-nums text-foreground">
                        {total.toLocaleString('en-US')} {unit}
                      </span>
                    </div>
                    {row.sublabel && (
                      <p className="type-small text-muted-foreground">{row.sublabel}</p>
                    )}

                    {/* Bar track */}
                    <div className="relative h-7 max-md:h-touch w-full overflow-hidden rounded-[4px] bg-muted">
                      <div
                        className="flex h-full"
                        style={{ width: `${rowWidthPct}%`, minWidth: '6px' }}
                      >
                        {row.segments.map((seg) => {
                          const pct = (seg.bytes / maxVal) * 100
                          const isPicked = selected?.rowId === row.id && selected?.segId === seg.id
                          return (
                            // eslint-disable-next-line no-restricted-syntax -- interactive bar segment
                            <button
                              key={seg.id}
                              type="button"
                              style={{
                                flexGrow: Math.max(seg.bytes, 0),
                                flexBasis: 0,
                                minWidth: '6px',
                              }}
                              aria-pressed={isPicked}
                              aria-label={`${row.label} — ${seg.label}: ${seg.bytes.toLocaleString('en-US')} ${unit}`}
                              onClick={() =>
                                setSelected(isPicked ? null : { rowId: row.id, segId: seg.id })
                              }
                              className={cn(
                                'flex h-full max-md:min-h-touch cursor-pointer items-center justify-center overflow-hidden border-y border-r first:rounded-l-[4px] first:border-l last:rounded-r-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid',
                                TONE_CLASS[seg.tone],
                                isPicked
                                  ? 'ring-2 ring-inset ring-ring'
                                  : 'hover:brightness-95 dark:hover:brightness-110'
                              )}
                            >
                              {pct >= 16 && (
                                <span className="truncate px-1.5 type-chip tabular-nums">
                                  {seg.bytes.toLocaleString('en-US')} {unit}
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>

                      {refPct !== null && (
                        <div
                          aria-hidden="true"
                          style={{ left: `${refPct}%` }}
                          className="pointer-events-none absolute top-0 bottom-0 w-0.5 border-l-2 border-dashed border-warning"
                        />
                      )}
                    </div>

                    {/* Interactive segment legend pills */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {row.segments.map((seg) => {
                        const isPicked = selected?.rowId === row.id && selected?.segId === seg.id
                        return (
                          // eslint-disable-next-line no-restricted-syntax -- interactive segment legend toggle
                          <button
                            key={seg.id}
                            type="button"
                            aria-pressed={isPicked}
                            onClick={() =>
                              setSelected(isPicked ? null : { rowId: row.id, segId: seg.id })
                            }
                            className={cn(
                              'inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border px-2 py-0.5 max-md:min-h-touch type-small transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                              isPicked
                                ? 'border-highlight-border bg-highlight/40 text-foreground shadow-[inset_3px_0_0_hsl(var(--highlight-border))]'
                                : 'border-border bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                            )}
                          >
                            <ToneDot tone={seg.tone} className="h-2 w-2" />
                            <span>{seg.label}:</span>
                            <span className="type-code font-medium tabular-nums text-foreground">
                              {seg.bytes.toLocaleString('en-US')} {unit}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {!asTable && selectedSegment && selectedRow && (
          <div
            role="status"
            className="rounded-[6px] border border-border border-l-[3px] border-l-primary bg-muted/30 px-3.5 py-2.5 type-small text-muted-foreground"
          >
            <span className="font-semibold text-foreground">
              {selectedRow.label} · {selectedSegment.label} (
              {selectedSegment.bytes.toLocaleString('en-US')} {unit}):{' '}
            </span>
            {selectedSegment.detail ??
              'Part of the total transmitted or stored cryptographic size.'}
          </div>
        )}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
