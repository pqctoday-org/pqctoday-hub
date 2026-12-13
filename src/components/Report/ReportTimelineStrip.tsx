// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo } from 'react'
import { timelineData, transformToGanttData, phaseColors } from '../../data/timelineData'
import type { Phase } from '../../data/timelineData'

const DEFAULT_START_YEAR = 2024
const DEFAULT_END_YEAR = 2035
/** Narrowest bar drawn, so a single-year milestone is still visible. */
const MIN_BAR_PCT = 1

function buildTickYears(startYear: number, endYear: number): number[] {
  const ticks: number[] = []
  for (let yr = startYear; yr < endYear; yr += 2) ticks.push(yr)
  if (ticks[ticks.length - 1] !== endYear) ticks.push(endYear)
  return ticks
}

function yearToPercent(year: number, startYear: number, span: number): number {
  return ((year - startYear) / span) * 100
}

/** "2035" for a single-year milestone, "2028–2035" for a span. */
function yearsLabel(startYear: number, endYear: number): string {
  return startYear === endYear ? `${startYear}` : `${startYear}–${endYear}`
}

interface ReportTimelineStripProps {
  countryName: string
}

export const ReportTimelineStrip: React.FC<ReportTimelineStripProps> = ({ countryName }) => {
  const ganttData = useMemo(() => transformToGanttData(timelineData), [])

  const countryData = useMemo(
    () => ganttData.find((g) => g.country.countryName === countryName) ?? null,
    [ganttData, countryName]
  )

  if (!countryName || !countryData) {
    return (
      <p className="text-muted-foreground text-sm py-2">
        No country selected or no timeline data available.
      </p>
    )
  }

  const { phases } = countryData
  const startYear = Math.min(
    DEFAULT_START_YEAR,
    ...phases.map((p) => p.startYear).filter((y) => Number.isFinite(y))
  )
  const endYear = Math.max(
    DEFAULT_END_YEAR,
    ...phases.map((p) => p.endYear).filter((y) => Number.isFinite(y))
  )
  const span = Math.max(1, endYear - startYear)
  const tickYears = buildTickYears(startYear, endYear)

  return (
    <div className="space-y-3 overflow-x-auto">
      {/* Year scale header */}
      <div className="relative h-5 min-w-[320px]">
        {tickYears.map((yr, i) => {
          const left = yearToPercent(yr, startYear, span)
          const isFirst = i === 0
          const isLast = i === tickYears.length - 1
          const transform = isFirst
            ? 'translateX(0)'
            : isLast
              ? 'translateX(-100%)'
              : 'translateX(-50%)'
          return (
            <div
              key={yr}
              className="absolute flex flex-col items-center"
              style={{ left: `${left}%`, transform }}
            >
              <div className="w-px h-2 bg-border" />
              <span className="type-code text-muted-foreground font-mono mt-0.5">{yr}</span>
            </div>
          )
        })}
        {/* Baseline rule */}
        <div className="absolute top-0 left-0 right-0 h-px bg-border" />
      </div>

      {/* Phase rows */}
      <div className="space-y-1.5 min-w-[320px]">
        {phases.map((phase, idx) => {
          const clampedStart = Math.max(startYear, phase.startYear)
          const clampedEnd = Math.min(endYear, phase.endYear)
          if (clampedStart > endYear || clampedEnd < startYear) return null

          const startPct = yearToPercent(clampedStart, startYear, span)
          const widthPct = Math.max(
            MIN_BAR_PCT,
            yearToPercent(clampedEnd, startYear, span) - startPct
          )
          // Keep the bar inside the track when it sits on the right-hand edge.
          const leftPct = Math.min(startPct, 100 - widthPct)
          const phaseColor =
            phaseColors[phase.phase as Phase]?.start ?? 'hsl(var(--phase-guidance))'

          return (
            <div key={`${phase.phase}-${idx}`} className="flex items-center gap-2">
              {/* Label */}
              <div className="w-36 shrink-0 text-right">
                <span className="type-small text-muted-foreground leading-tight line-clamp-1">
                  {phase.phase}
                </span>
              </div>

              {/* Bar track */}
              <div className="flex-1 relative h-5">
                <div className="absolute inset-y-0 left-0 right-0 rounded bg-border/20" />
                <div
                  className="absolute inset-y-1 rounded"
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    backgroundColor: phaseColor,
                    opacity: 0.85,
                  }}
                  role="img"
                  aria-label={`${phase.phase}: ${yearsLabel(phase.startYear, phase.endYear)}`}
                />
              </div>

              {/* Year range label */}
              <div className="w-20 shrink-0">
                <span className="type-code text-muted-foreground font-mono">
                  {yearsLabel(phase.startYear, phase.endYear)}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Phase colour legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 border-t border-border">
        {(
          [
            'Discovery',
            'Testing',
            'POC',
            'Migration',
            'Standardization',
            'Guidance',
            'Policy',
            'Regulation',
            'Research',
            'Deadline',
          ] as Phase[]
        )
          .filter((p) => phases.some((ph) => ph.phase === p))
          .map((p) => (
            <span key={p} className="flex items-center gap-1 type-small text-muted-foreground">
              <span
                className="inline-block w-3 h-2 rounded-sm"
                // eslint-disable-next-line security/detect-object-injection
                style={{ backgroundColor: phaseColors[p]?.start }}
              />
              {p}
            </span>
          ))}
      </div>
    </div>
  )
}
