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
                  {ticks.map((y) => (
                    <span
                      key={y}
                      style={{ left: `${clampPct(y, yearFrom, yearTo)}%` }}
                      className="absolute -translate-x-1/2 font-mono text-[11px] font-semibold text-muted-foreground"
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
                {lanes.map((lane) => (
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

                    <div className="relative min-h-[44px] flex items-center">
                      <div className="h-[2px] w-full bg-border" aria-hidden="true" />
                      {todayPct !== null && (
                        <div
                          aria-hidden="true"
                          style={{ left: `${todayPct}%` }}
                          className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-primary/70"
                        />
                      )}

                      {lane.milestones.map((m) => {
                        const pct = clampPct(m.year, yearFrom, yearTo)
                        const isSelected = selectedId === m.id
                        return (
                          // eslint-disable-next-line no-restricted-syntax -- interactive milestone marker
                          <button
                            key={m.id}
                            type="button"
                            style={{ left: `${pct}%` }}
                            aria-pressed={isSelected}
                            aria-label={`${lane.label} (${lane.scopeBadge}), ${m.year}: ${m.label}`}
                            title={`${m.year}: ${m.label}`}
                            onClick={() => setSelectedId(isSelected ? null : m.id)}
                            className={cn(
                              'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-[28px] max-md:min-h-touch rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                              m.tone
                                ? TONE_CLASS[m.tone]
                                : 'border-primary bg-card text-foreground',
                              isSelected && 'scale-105 ring-2 ring-ring'
                            )}
                          >
                            {m.year} · {m.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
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
