// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared scoped swimlane timeline primitive for regulatory/mandate clocks and Mosca overlap bars.
 * Keeps distinct legal/system scopes visually separate (e.g. NSS vs Federal Civilian vs EU) and
 * pairs the visual rail view with a "Show as table" accessibility fallback.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from '../blocks'
import { TONE_CLASS } from '../Chip'
import type { ChipTone } from '../chipRegistry'

export interface ScopedTimelineMilestone {
  id: string
  year: number
  label: string
  detail?: string
  tone?: ChipTone
}

export interface ScopedTimelineLane {
  id: string
  label: string
  /** Explicit scope label so learners never conflate jurisdictions or system classes. */
  scopeBadge: string
  scopeTone?: ChipTone
  milestones: readonly ScopedTimelineMilestone[]
}

export interface MoscaOverlaySpec {
  label: string
  captureYear: number
  migrationYears: number
  confidentialityYears: number
  crqcWindowStart: number
  crqcWindowEnd: number
}

export interface ScopedSwimlaneTimelineProps extends BlockBase {
  yearFrom: number
  yearTo: number
  todayYear?: number
  lanes: readonly ScopedTimelineLane[]
  moscaOverlay?: MoscaOverlaySpec
  source?: string
  note?: React.ReactNode
}

function clampPct(year: number, from: number, to: number): number {
  if (to <= from) return 0
  return Math.max(0, Math.min(100, ((year - from) / (to - from)) * 100))
}

interface PositionedMilestone {
  milestone: ScopedTimelineMilestone
  pct: number
  align: 'left' | 'center' | 'right'
  row: number
}

function layoutLaneMilestones(
  milestones: readonly ScopedTimelineMilestone[],
  yearFrom: number,
  yearTo: number
): { items: PositionedMilestone[]; rowCount: number } {
  const sorted = [...milestones].sort((a, b) => a.year - b.year)
  const rowEnds: number[] = []
  const items: PositionedMilestone[] = []

  for (const m of sorted) {
    const pct = clampPct(m.year, yearFrom, yearTo)
    const textLen = `${m.year} · ${m.label}`.length
    // Conservative % width estimate for ~520–760px rail so adjacent pills never collide.
    const widthPct = Math.min(46, Math.max(18, textLen * 1.35 + 4))

    let align: 'left' | 'center' | 'right' = 'center'
    let startPct = pct - widthPct / 2
    let endPct = pct + widthPct / 2

    if (startPct < 0) {
      align = 'left'
      startPct = pct
      endPct = pct + widthPct
    } else if (endPct > 100) {
      align = 'right'
      startPct = pct - widthPct
      endPct = pct
    }

    let assignedRow = rowEnds.findIndex((prevEnd) => startPct >= prevEnd + 2.5)
    if (assignedRow === -1) {
      assignedRow = rowEnds.length
      rowEnds.push(endPct)
    } else {
      rowEnds[assignedRow] = endPct
    }

    items.push({ milestone: m, pct, align, row: assignedRow })
  }

  return { items, rowCount: Math.max(1, rowEnds.length) }
}

export function ScopedSwimlaneTimeline({
  yearFrom,
  yearTo,
  todayYear,
  lanes,
  moscaOverlay,
  source,
  note,
  ...frame
}: ScopedSwimlaneTimelineProps) {
  const [asTable, setAsTable] = React.useState(false)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  const allMilestones = React.useMemo(
    () =>
      lanes.flatMap((lane) =>
        lane.milestones.map((m) => ({
          laneLabel: lane.label,
          scopeBadge: lane.scopeBadge,
          milestone: m,
        }))
      ),
    [lanes]
  )
  const selectedEntry = allMilestones.find((e) => e.milestone.id === selectedId) ?? null

  const ticks = React.useMemo(() => {
    const step = yearTo - yearFrom <= 10 ? 2 : 5
    const out: number[] = []
    for (let y = yearFrom; y <= yearTo; y += step) out.push(y)
    if (out[out.length - 1] !== yearTo) out.push(yearTo)
    return out
  }, [yearFrom, yearTo])

  const todayPct = todayYear !== undefined ? clampPct(todayYear, yearFrom, yearTo) : null

  const tableRows = allMilestones.map(({ laneLabel, scopeBadge, milestone }) => [
    laneLabel,
    scopeBadge,
    String(milestone.year),
    milestone.label,
    milestone.detail ?? '—',
  ])

  return (
    <BlockFrame
      {...frame}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {frame.aside}
          <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />
        </div>
      }
      status={frame.status ?? (lanes.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'timeline lanes'}
    >
      <div className="flex flex-col gap-3" data-infographic="scoped-swimlane-timeline">
        {asTable ? (
          <PlainTable
            columns={['Track', 'Scope (Who Is Bound)', 'Year', 'Milestone', 'Detail']}
            rows={tableRows}
          />
        ) : (
          <div className="overflow-x-auto rounded-[6px] border border-border bg-muted/20 p-4">
            <div className="min-w-[520px] space-y-4" role="group" aria-label={frame.title}>
              {/* Year axis */}
              <div className="grid grid-cols-[170px_1fr] items-center gap-3 border-b border-border pb-2">
                <span className="type-eyebrow text-muted-foreground">Track &amp; Scope</span>
                <div className="relative h-5">
                  {ticks.map((y, idx) => (
                    <span
                      key={y}
                      style={{ left: `${clampPct(y, yearFrom, yearTo)}%` }}
                      className={cn(
                        'absolute font-mono text-[11px] font-semibold text-muted-foreground',
                        idx === 0
                          ? 'translate-x-0'
                          : idx === ticks.length - 1
                            ? '-translate-x-full'
                            : '-translate-x-1/2'
                      )}
                    >
                      {y}
                    </span>
                  ))}
                  {todayPct !== null && (
                    <span
                      style={{ left: `${todayPct}%` }}
                      className="absolute -top-0.5 -translate-x-1/2 rounded bg-primary px-1 text-[9px] font-bold text-primary-foreground"
                    >
                      Today
                    </span>
                  )}
                </div>
              </div>

              {/* Lanes */}
              <div className="divide-y divide-border">
                {lanes.map((lane) => {
                  const { items, rowCount } = layoutLaneMilestones(
                    lane.milestones,
                    yearFrom,
                    yearTo
                  )
                  const rowHeight = 36
                  const trackHeight = Math.max(44, rowCount * rowHeight + 8)
                  return (
                    <div
                      key={lane.id}
                      className="grid grid-cols-[170px_1fr] items-center gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="text-xs font-bold text-foreground">{lane.label}</div>
                        <span
                          className={cn(
                            'inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold',
                            lane.scopeTone
                              ? TONE_CLASS[lane.scopeTone]
                              : 'border-border bg-card text-muted-foreground'
                          )}
                        >
                          {lane.scopeBadge}
                        </span>
                      </div>

                      <div className="relative" style={{ minHeight: `${trackHeight}px` }}>
                        <div
                          className="absolute left-0 right-0 top-[21px] h-[2px] bg-border"
                          aria-hidden="true"
                        />
                        {todayPct !== null && (
                          <div
                            aria-hidden="true"
                            style={{ left: `${todayPct}%` }}
                            className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-primary/70"
                          />
                        )}

                        {items.map(({ milestone: m, pct, align, row }) => {
                          const isSelected = selectedId === m.id
                          const topPx = row * rowHeight + 8
                          return (
                            <React.Fragment key={m.id}>
                              {row > 0 && (
                                <span
                                  aria-hidden="true"
                                  style={{
                                    left: `${pct}%`,
                                    top: '21px',
                                    height: `${topPx - 21}px`,
                                  }}
                                  className="pointer-events-none absolute w-px border-l border-dashed border-border"
                                />
                              )}
                              {/* eslint-disable-next-line no-restricted-syntax -- interactive milestone marker */}
                              <button
                                type="button"
                                style={{ left: `${pct}%`, top: `${topPx}px` }}
                                aria-pressed={isSelected}
                                aria-label={`${lane.label} (${lane.scopeBadge}), ${m.year}: ${m.label}`}
                                title={`${m.year}: ${m.label}`}
                                onClick={() => setSelectedId(isSelected ? null : m.id)}
                                className={cn(
                                  'absolute min-h-[28px] max-md:min-h-touch rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                                  align === 'left'
                                    ? 'translate-x-0'
                                    : align === 'right'
                                      ? '-translate-x-full'
                                      : '-translate-x-1/2',
                                  m.tone
                                    ? TONE_CLASS[m.tone]
                                    : 'border-primary bg-card text-foreground',
                                  isSelected && 'scale-105 ring-2 ring-ring'
                                )}
                              >
                                {m.year} · {m.label}
                              </button>
                            </React.Fragment>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Optional Mosca X + Y vs Z bar */}
              {moscaOverlay && (
                <div className="border-t border-border pt-3">
                  <div className="grid grid-cols-[170px_1fr] items-center gap-3">
                    <div>
                      <div className="text-xs font-bold text-foreground">{moscaOverlay.label}</div>
                      <div className="text-[11px] text-muted-foreground">
                        Y={moscaOverlay.migrationYears}y + X={moscaOverlay.confidentialityYears}y
                      </div>
                    </div>
                    <div className="relative h-7 rounded-[4px] bg-muted/60">
                      {/* Migration Y */}
                      <div
                        style={{
                          left: `${clampPct(moscaOverlay.captureYear, yearFrom, yearTo)}%`,
                          width: `${Math.max(
                            2,
                            clampPct(
                              moscaOverlay.captureYear + moscaOverlay.migrationYears,
                              yearFrom,
                              yearTo
                            ) - clampPct(moscaOverlay.captureYear, yearFrom, yearTo)
                          )}%`,
                        }}
                        className="absolute top-1 bottom-1 flex items-center justify-center rounded-l bg-chip-info-bg border border-chip-info-border text-[10px] font-bold text-chip-info-fg overflow-hidden"
                      >
                        Y (migrate)
                      </div>
                      {/* Confidentiality X */}
                      <div
                        style={{
                          left: `${clampPct(
                            moscaOverlay.captureYear + moscaOverlay.migrationYears,
                            yearFrom,
                            yearTo
                          )}%`,
                          width: `${Math.max(
                            2,
                            clampPct(
                              moscaOverlay.captureYear +
                                moscaOverlay.migrationYears +
                                moscaOverlay.confidentialityYears,
                              yearFrom,
                              yearTo
                            ) -
                              clampPct(
                                moscaOverlay.captureYear + moscaOverlay.migrationYears,
                                yearFrom,
                                yearTo
                              )
                          )}%`,
                        }}
                        className="absolute top-1 bottom-1 flex items-center justify-center rounded-r bg-chip-warn-bg border border-chip-warn-border text-[10px] font-bold text-chip-warn-fg overflow-hidden"
                      >
                        X (secret shelf-life)
                      </div>
                      {/* Uncertain CRQC window Z */}
                      <div
                        style={{
                          left: `${clampPct(moscaOverlay.crqcWindowStart, yearFrom, yearTo)}%`,
                          width: `${Math.max(
                            2,
                            clampPct(moscaOverlay.crqcWindowEnd, yearFrom, yearTo) -
                              clampPct(moscaOverlay.crqcWindowStart, yearFrom, yearTo)
                          )}%`,
                        }}
                        title={`Uncertain CRQC planning window (${moscaOverlay.crqcWindowStart}–${moscaOverlay.crqcWindowEnd})`}
                        className="pointer-events-none absolute top-0 bottom-0 border-x-2 border-dashed border-chip-critical-border bg-chip-critical-bg/35"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!asTable && selectedEntry && (
          <div
            role="status"
            className="border-l-2 border-primary pl-3 py-1 type-small text-muted-foreground"
          >
            <span className="font-semibold text-foreground">
              {selectedEntry.laneLabel} ({selectedEntry.scopeBadge}) —{' '}
              {selectedEntry.milestone.year} {selectedEntry.milestone.label}:{' '}
            </span>
            {selectedEntry.milestone.detail ?? 'Milestone on this jurisdiction or scheme track.'}
          </div>
        )}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="text-[11px] text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
