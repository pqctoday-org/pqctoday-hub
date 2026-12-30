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
import { TONE_CLASS } from '../Chip'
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
  source?: string
  note?: React.ReactNode
}

const SEGMENT_FILL: Record<ChipTone, string> = {
  critical: 'bg-chip-critical-border text-chip-critical-fg',
  high: 'bg-chip-high-border text-chip-high-fg',
  medium: 'bg-chip-medium-border text-chip-medium-fg',
  low: 'bg-chip-low-border text-chip-low-fg',
  ok: 'bg-chip-ok-border text-chip-ok-fg',
  warn: 'bg-chip-warn-border text-chip-warn-fg',
  mute: 'bg-chip-mute-border text-chip-mute-fg',
  info: 'bg-chip-info-border text-chip-info-fg',
  neutral: 'bg-chip-neutral-border text-chip-neutral-fg',
}

export function ProportionalByteBar({
  rows,
  unit = 'B',
  referenceLine,
  source,
  note,
  ...frame
}: ProportionalByteBarProps) {
  const [asTable, setAsTable] = React.useState(false)
  const [selected, setSelected] = React.useState<{ rowId: string; segId: string } | null>(null)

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
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>0 {unit}</span>
                <span className="font-mono font-semibold text-status-warning">
                  Reference: {referenceLine.label} ({referenceLine.value.toLocaleString('en-US')}{' '}
                  {unit})
                </span>
                <span>
                  {maxVal.toLocaleString('en-US')} {unit}
                </span>
              </div>
            )}

            <div className="space-y-3" role="list" aria-label={frame.title}>
              {rowTotals.map(({ row, total }) => (
                <div key={row.id} role="listitem" className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-foreground">{row.label}</span>
                      {row.badge && (
                        <span
                          className={cn(
                            'rounded border px-1.5 py-0.5 text-[10px] font-bold',
                            row.badgeTone
                              ? TONE_CLASS[row.badgeTone]
                              : 'border-border bg-card text-muted-foreground'
                          )}
                        >
                          {row.badge}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                      {total.toLocaleString('en-US')} {unit}
                    </span>
                  </div>
                  {row.sublabel && (
                    <p className="text-[11px] text-muted-foreground">{row.sublabel}</p>
                  )}

                  {/* Bar track */}
                  <div className="relative h-7 w-full overflow-hidden rounded-[4px] bg-muted">
                    <div className="flex h-full w-full">
                      {row.segments.map((seg) => {
                        const pct = (seg.bytes / maxVal) * 100
                        const isPicked = selected?.rowId === row.id && selected?.segId === seg.id
                        return (
                          // eslint-disable-next-line no-restricted-syntax -- interactive bar segment
                          <button
                            key={seg.id}
                            type="button"
                            style={{ width: `${Math.max(pct, 1.5)}%` }}
                            aria-pressed={isPicked}
                            aria-label={`${row.label} — ${seg.label}: ${seg.bytes.toLocaleString('en-US')} ${unit}`}
                            title={`${seg.label}: ${seg.bytes.toLocaleString('en-US')} ${unit}`}
                            onClick={() =>
                              setSelected(isPicked ? null : { rowId: row.id, segId: seg.id })
                            }
                            className={cn(
                              'h-full border-r border-background/70 last:border-r-0 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid',
                              SEGMENT_FILL[seg.tone],
                              isPicked ? 'ring-2 ring-inset ring-foreground' : 'hover:opacity-85'
                            )}
                          />
                        )
                      })}
                    </div>

                    {refPct !== null && (
                      <div
                        aria-hidden="true"
                        style={{ left: `${refPct}%` }}
                        className="pointer-events-none absolute top-0 bottom-0 w-0.5 border-l-2 border-dashed border-status-warning"
                      />
                    )}
                  </div>

                  {/* Compact segment pills */}
                  <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
                    {row.segments.map((seg) => (
                      <span
                        key={seg.id}
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'inline-block h-2 w-2 rounded-full',
                            SEGMENT_FILL[seg.tone]
                          )}
                        />
                        <span>{seg.label}:</span>
                        <span className="font-mono font-medium text-foreground">
                          {seg.bytes.toLocaleString('en-US')} {unit}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!asTable && selectedSegment && selectedRow && (
          <div
            role="status"
            className="border-l-2 border-primary pl-3 py-1 type-small text-muted-foreground"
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
        {source && <p className="text-[11px] text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
