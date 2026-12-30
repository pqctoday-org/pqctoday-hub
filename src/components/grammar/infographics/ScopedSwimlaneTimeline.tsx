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
  defaultSelectedId?: string | null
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
    const widthPct = Math.min(40, Math.max(14, textLen * 1.05 + 3))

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
      rowEnds.splice(assignedRow, 1, endPct)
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
  defaultSelectedId = null,
  source,
  note,
  ...frame
}: ScopedSwimlaneTimelineProps) {
  const [asTable, setAsTable] = React.useState(false)
  const [selectedId, setSelectedId] = React.useState<string | null>(defaultSelectedId)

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

  const moscaHasOverlap = moscaOverlay
    ? moscaOverlay.captureYear + moscaOverlay.migrationYears + moscaOverlay.confidentialityYears >
      moscaOverlay.crqcWindowStart
    : false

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
              {/* Year axis with separated upper Today band */}
              <div className="grid grid-cols-[170px_1fr] items-end gap-3 border-b border-border pb-2">
                <span className="type-eyebrow pb-0.5 text-muted-foreground">Track &amp; Scope</span>
                <div className="relative h-9">
                  {todayPct !== null && (
                    <>
                      <span
                        style={{ left: `${todayPct}%` }}
                        className={cn(
                          'absolute top-0 rounded-[4px] bg-primary px-1.5 py-0.5 type-chip text-primary-foreground whitespace-nowrap',
                          todayPct < 8
                            ? 'translate-x-0'
                            : todayPct > 92
                              ? '-translate-x-full'
                              : '-translate-x-1/2'
                        )}
                      >
                        Today
                      </span>
                      <span
                        aria-hidden="true"
                        style={{ left: `${todayPct}%` }}
                        className="pointer-events-none absolute top-[20px] bottom-0 w-px border-l border-dashed border-primary/70"
                      />
                    </>
                  )}
                  {ticks.map((y, idx) => (
                    <span
                      key={y}
                      style={{ left: `${clampPct(y, yearFrom, yearTo)}%` }}
                      className={cn(
                        'absolute bottom-0 type-code font-semibold tabular-nums text-muted-foreground',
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
                  const railY = 11
                  const firstRowTop = 20
                  const rowHeight = 36
                  const trackHeight = Math.max(54, firstRowTop + rowCount * rowHeight + 4)
                  return (
                    <div
                      key={lane.id}
                      className="grid grid-cols-[170px_1fr] items-center gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="type-small font-bold text-foreground">{lane.label}</div>
                        <span
                          className={cn(
                            'inline-block rounded-[4px] border px-1.5 py-0.5 type-chip',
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
                          className="absolute left-0 right-0 top-[10px] h-[2px] bg-border"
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
                          const topPx = firstRowTop + row * rowHeight
                          const showStem = row > 0 || align !== 'center'
                          return (
                            <React.Fragment key={m.id}>
                              <span
                                aria-hidden="true"
                                style={{ left: `${pct}%`, top: `${railY - 4}px` }}
                                className="pointer-events-none absolute z-10 h-2 w-2 -translate-x-1/2 rounded-full border-2 border-background bg-primary"
                              />
                              {showStem && (
                                <span
                                  aria-hidden="true"
                                  style={{
                                    left: `${pct}%`,
                                    top: `${railY}px`,
                                    height: `${topPx - railY}px`,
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
                                onClick={() => setSelectedId(isSelected ? null : m.id)}
                                className={cn(
                                  'absolute min-h-[28px] max-md:min-h-touch cursor-pointer rounded-full border px-2.5 py-0.5 type-chip tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                                  align === 'left'
                                    ? 'translate-x-0'
                                    : align === 'right'
                                      ? '-translate-x-full'
                                      : '-translate-x-1/2',
                                  m.tone
                                    ? TONE_CLASS[m.tone]
                                    : 'border-primary bg-card text-foreground hover:bg-muted/60',
                                  isSelected &&
                                    'border-highlight-border ring-2 ring-ring shadow-[inset_3px_0_0_hsl(var(--highlight-border))]'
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

              {/* Optional Mosca X + Y vs Z two-row aligned bar track */}
              {moscaOverlay && (
                <div className="border-t border-border pt-3">
                  <div className="grid grid-cols-[170px_1fr] items-center gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="type-small font-bold text-foreground">
                        {moscaOverlay.label}
                      </div>
                      <div className="type-code text-muted-foreground">
                        Y={moscaOverlay.migrationYears}y + X={moscaOverlay.confidentialityYears}y
                      </div>
                      {moscaHasOverlap && (
                        <span
                          className={cn(
                            'inline-block rounded-[4px] border px-1.5 py-0.5 type-chip',
                            TONE_CLASS.critical
                          )}
                        >
                          Exposure overlap (X+Y &gt; Z)
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {/* Row 1: Y (migrate) + X (secret shelf-life) */}
                      <div className="relative h-6 rounded-[4px] bg-muted/60">
                        {todayPct !== null && (
                          <div
                            aria-hidden="true"
                            style={{ left: `${todayPct}%` }}
                            className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-primary/70"
                          />
                        )}
                        <div
                          style={{
                            left: `${clampPct(moscaOverlay.captureYear, yearFrom, yearTo)}%`,
                            width: `${Math.max(
                              4,
                              clampPct(
                                moscaOverlay.captureYear + moscaOverlay.migrationYears,
                                yearFrom,
                                yearTo
                              ) - clampPct(moscaOverlay.captureYear, yearFrom, yearTo)
                            )}%`,
                          }}
                          className={cn(
                            'absolute inset-y-0 flex items-center justify-center overflow-hidden rounded-l-[4px] border px-1.5 type-chip truncate',
                            TONE_CLASS.info
                          )}
                        >
                          Y (migrate)
                        </div>
                        <div
                          style={{
                            left: `${clampPct(
                              moscaOverlay.captureYear + moscaOverlay.migrationYears,
                              yearFrom,
                              yearTo
                            )}%`,
                            width: `${Math.max(
                              4,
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
                          className={cn(
                            'absolute inset-y-0 flex items-center justify-center overflow-hidden rounded-r-[4px] border px-1.5 type-chip truncate',
                            TONE_CLASS.warn
                          )}
                        >
                          X (secret shelf-life)
                        </div>
                      </div>

                      {/* Row 2: Z · CRQC window */}
                      <div className="relative h-6 rounded-[4px] bg-muted/40">
                        {todayPct !== null && (
                          <div
                            aria-hidden="true"
                            style={{ left: `${todayPct}%` }}
                            className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-primary/70"
                          />
                        )}
                        <div
                          style={{
                            left: `${clampPct(moscaOverlay.crqcWindowStart, yearFrom, yearTo)}%`,
                            width: `${Math.max(
                              8,
                              clampPct(moscaOverlay.crqcWindowEnd, yearFrom, yearTo) -
                                clampPct(moscaOverlay.crqcWindowStart, yearFrom, yearTo)
                            )}%`,
                          }}
                          className="absolute inset-y-0 flex items-center justify-center overflow-hidden rounded-[4px] border border-dashed border-chip-critical-border bg-chip-critical-bg/60 px-1.5 type-chip text-chip-critical-fg truncate"
                        >
                          Z · CRQC window ({moscaOverlay.crqcWindowStart}–
                          {moscaOverlay.crqcWindowEnd})
                        </div>
                      </div>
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
            className="rounded-[6px] border border-border border-l-[3px] border-l-primary bg-muted/30 px-3.5 py-2.5 type-small text-muted-foreground"
          >
            <span className="font-semibold text-foreground">
              {selectedEntry.laneLabel} ({selectedEntry.scopeBadge}) —{' '}
              {selectedEntry.milestone.year} {selectedEntry.milestone.label}:{' '}
            </span>
            {selectedEntry.milestone.detail ?? 'Milestone on this jurisdiction or scheme track.'}
          </div>
        )}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
