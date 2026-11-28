// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "When does this reach me" — B+ remediation 4.3 (2026-08-10).
 *
 * The review's finding: "a first-time reader meets a forty-country Gantt chart,
 * which is the wrong first object entirely." The chart is the right shape for
 * comparing jurisdictions and the wrong shape for the one question a newcomer
 * actually has, which is about themselves.
 *
 * So this is that single track: the reader's selected country, its phases in date
 * order, and one sentence identifying the next recorded milestone. The full chart
 * stays directly below, unchanged — this replaces nothing, it just arrives
 * first.
 *
 * DERIVED throughout. Country comes from the reader's stored region (the same
 * value the chart itself resolves), phases come from the same `GanttCountryData`
 * the chart renders, and "what's next" is computed against the current year. No
 * authored dates: a hand-written "your deadline is 2027" would be wrong for
 * most readers and unfixable without someone noticing.
 *
 * When we cannot tell which country applies, it renders NOTHING rather than
 * guessing at one. A confident wrong jurisdiction is worse for this reader than
 * the chart they were already going to see.
 */
import { useMemo } from 'react'
import { CalendarClock, ArrowDown } from 'lucide-react'
import type { GanttCountryData } from '@/types/timeline'

interface Props {
  /** The body only, for a closed section that already names it (no panel, no heading of its own). */
  bare?: boolean
  /** The same filtered set the chart below is about to render. */
  data: GanttCountryData[]
  /** Resolved country name, or null when the reader has not told us. */
  countryName: string | null
}

/** Phases in date order, with the next one that has not yet passed marked. */
function trackFor(country: GanttCountryData | undefined) {
  if (!country) return null
  const year = new Date().getFullYear()
  const phases = [...country.phases]
    .filter((p) => Number.isFinite(p.startYear) && p.startYear > 0)
    .sort((a, b) => a.startYear - b.startYear)
  if (phases.length === 0) return null
  const next = phases.find((p) => p.startYear >= year) ?? null
  // Started earlier but still running (a phase to 2030, a deadline range to
  // 2026): not "passed" — before 2026-11-14 these read as already passed.
  const ongoing = phases.filter((p) => p.startYear < year && (p.endYear >= year || p.openEnded))
  return { phases, next, ongoing, year }
}

export function WhenDoesThisReachMe({ data, countryName, bare = false }: Props) {
  const track = useMemo(() => {
    if (!countryName) return null
    return trackFor(data.find((d) => d.country.countryName === countryName))
  }, [data, countryName])

  if (!track || !countryName) return null

  return (
    <section
      className={bare ? undefined : 'mb-4 rounded-xl border border-primary/25 bg-primary/5 p-4'}
      aria-label={bare ? `What is recorded for ${countryName}?` : undefined}
    >
      {!bare && (
        <div className="mb-2 flex items-center gap-2">
          <CalendarClock size={17} className="shrink-0 text-primary" aria-hidden="true" />
          <h2 className="text-base font-bold font-display text-heading">
            What is recorded for {countryName}?
          </h2>
        </div>
      )}

      <p className="text-sm leading-relaxed text-muted-foreground">
        {track.next ? (
          <>
            The next recorded milestone is{' '}
            <span className="font-semibold text-foreground">{track.next.startYear}</span> —{' '}
            {track.next.title}. Earlier recorded start years have passed.
          </>
        ) : track.ongoing.length > 0 ? (
          <>
            No new phase is recorded to start after {track.year - 1}, but{' '}
            {track.ongoing.length === 1
              ? track.ongoing[0].openEnded
                ? 'one recorded phase has no stated end'
                : `one recorded phase runs to ${track.ongoing[0].endYear}`
              : `${track.ongoing.length} recorded phases are still running`}
            .
          </>
        ) : (
          <>
            Every phase recorded for {countryName} has a start date in the past. That does not mean
            the work is finished; it means the dates that were set have arrived.
          </>
        )}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Country selection does not establish that a milestone applies to your organization. Open the
        record and its official source to check sector, system, and procurement scope.
      </p>

      {/* One row per phase, in date order. Deliberately a list rather than a
          bar chart: a reader who cannot yet parse the Gantt below is not helped
          by a smaller Gantt. */}
      <ol className="mt-3 space-y-1.5">
        {track.phases.map((p) => {
          const running = track.ongoing.includes(p)
          const past = p.startYear < track.year && !running
          const isNext = track.next != null && p === track.next
          return (
            <li
              key={`${p.startYear}-${p.title}`}
              className={`flex flex-wrap items-baseline gap-x-2 text-sm ${
                past ? 'text-muted-foreground' : 'text-foreground'
              }`}
            >
              <span className="w-12 shrink-0 font-mono text-xs">{p.startYear}</span>
              <span className={isNext ? 'font-semibold' : ''}>{p.title}</span>
              {isNext && (
                <span className="rounded bg-primary/15 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-primary">
                  next
                </span>
              )}
              {running && (
                <span className="text-xs text-muted-foreground">
                  {p.openEnded ? 'in progress, no stated end' : `in progress to ${p.endYear}`}
                </span>
              )}
              {past && <span className="text-xs text-muted-foreground/70">already passed</span>}
            </li>
          )
        })}
      </ol>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <ArrowDown size={12} aria-hidden="true" />
        The full chart below compares every country, if you want to see how yours sits against the
        rest.
      </p>
    </section>
  )
}
