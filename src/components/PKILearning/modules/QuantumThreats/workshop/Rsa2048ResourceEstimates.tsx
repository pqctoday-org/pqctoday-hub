// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChoiceChips, ClosedSection, Expander, SegmentedControl } from '@/components/grammar'
import {
  HARDWARE_LABELS,
  RSA2048_ESTIMATES,
  RSA2048_HISTORY_SOURCE,
  RSA2048_NOT_PLOTTED,
  RSA2048_QUBIT_HISTORY,
  RSA_STUDIES,
  formatQubits,
  type HardwareFamily,
  type RsaResourceEstimate,
} from '../data/rsa2048ResourceEstimates'

/** Colour plus a marker shape per family, so the legend reads without colour. */
const FAMILY_LOOK: Record<
  HardwareFamily,
  { color: string; shape: 'circle' | 'square' | 'triangle' | 'diamond' | 'cross' }
> = {
  superconducting: { color: 'hsl(var(--primary))', shape: 'circle' },
  'cat-qubits': { color: 'hsl(var(--graph-mechanism))', shape: 'diamond' },
  'neutral-atoms': { color: 'hsl(var(--graph-standard))', shape: 'triangle' },
  'trapped-ions': { color: 'hsl(var(--graph-compliance))', shape: 'square' },
  other: { color: 'hsl(var(--graph-glossary))', shape: 'cross' },
}

const TIME_MARKS = [
  { days: 1 / 24, label: '1 hour' },
  { days: 1, label: '1 day' },
  { days: 7, label: '1 week' },
  { days: 30, label: '1 month' },
  { days: 365, label: '1 year' },
  { days: 36_500, label: '100 years' },
]

const STUDY_BY_ID = new Map(RSA_STUDIES.map((s) => [s.id, s]))

type View = 'tradeoff' | 'history'
type Filter = 'all' | HardwareFamily

export function Rsa2048ResourceEstimates() {
  const [view, setView] = useState<View>('tradeoff')
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState<RsaResourceEstimate | null>(null)

  const series = useMemo(() => {
    const groups = new Map<string, RsaResourceEstimate[]>()
    for (const e of RSA2048_ESTIMATES) {
      if (filter !== 'all' && e.hardware !== filter) continue
      groups.set(e.series, [...(groups.get(e.series) ?? []), e])
    }
    return [...groups.entries()].map(([id, points]) => ({
      id,
      hardware: points[0].hardware,
      points: [...points].sort((a, b) => a.physicalQubits - b.physicalQubits),
    }))
  }, [filter])

  const smallest = useMemo(
    () => RSA2048_ESTIMATES.reduce((m, e) => (e.physicalQubits < m.physicalQubits ? e : m)),
    []
  )
  const visibleCount = series.reduce((n, s) => n + s.points.length, 0)

  return (
    <section
      aria-labelledby="rsa2048-estimates-heading"
      className="rounded-2xl border border-border bg-card p-3 space-y-3"
      data-testid="rsa2048-estimates"
    >
      <h3 id="rsa2048-estimates-heading" className="type-block-title">
        RSA-2048: physical qubits versus runtime
      </h3>
      <p className="type-body">
        <strong>Takeaway:</strong> published estimates for breaking one RSA-2048 key fell from about
        a billion physical qubits (2012) to tens of thousands (2026), and every study trades qubits
        for time: fewer qubits means a longer run. No machine of this size exists yet; these are
        designs on paper.
      </p>

      <SegmentedControl
        ariaLabel="Chart view"
        look="tool"
        options={[
          { value: 'tradeoff', label: 'Qubits vs time' },
          { value: 'history', label: 'Qubit cost by year' },
        ]}
        value={view}
        onChange={(v) => setView(v as View)}
      />

      {view === 'tradeoff' ? (
        <>
          <ChoiceChips
            label="Hardware"
            options={[
              { value: 'all', label: 'All hardware' },
              ...(Object.keys(HARDWARE_LABELS) as HardwareFamily[]).map((h) => ({
                value: h,
                label: HARDWARE_LABELS[h],
              })),
            ]}
            value={filter}
            onChange={(v) => setFilter(v as Filter)}
          />
          <div
            className="h-[360px] w-full"
            role="img"
            aria-label={`Log-log scatter of ${visibleCount} published RSA-2048 estimates: physical qubits on the horizontal axis, runtime in days on the vertical axis.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 16, bottom: 28, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  type="number"
                  dataKey="physicalQubits"
                  scale="log"
                  domain={[5e3, 2e9]}
                  ticks={[1e4, 1e5, 1e6, 1e7, 1e8, 1e9]}
                  tickFormatter={formatQubits}
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  label={{
                    value: 'Physical qubits (log)',
                    position: 'insideBottom',
                    offset: -16,
                    fontSize: 11,
                    fill: 'hsl(var(--muted-foreground))',
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="runtimeDays"
                  scale="log"
                  domain={[0.02, 1e5]}
                  ticks={[0.1, 1, 10, 100, 1000, 10000]}
                  tickFormatter={(d: number) =>
                    d < 1 ? `${+(d * 24).toFixed(1)} h` : d >= 1000 ? `${d / 1000}k d` : `${d} d`
                  }
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  width={56}
                />
                {TIME_MARKS.map((m) => (
                  <ReferenceLine
                    key={m.label}
                    y={m.days}
                    stroke="hsl(var(--muted-foreground) / 0.35)"
                    strokeDasharray="2 4"
                    label={{
                      value: m.label,
                      position: 'insideTopRight',
                      fontSize: 10,
                      fill: 'hsl(var(--muted-foreground))',
                    }}
                  />
                ))}
                <Tooltip
                  cursor={false}
                  content={({ payload }) => {
                    const e = payload?.[0]?.payload as RsaResourceEstimate | undefined
                    if (!e) return null
                    return (
                      <div className="rounded-md border border-border bg-background p-2 text-xs shadow">
                        <div className="font-semibold">{STUDY_BY_ID.get(e.studyId)?.label}</div>
                        <div>{e.variant}</div>
                        <div>
                          {e.qubitsUpperBound ? '< ' : ''}
                          {e.physicalQubits.toLocaleString()} qubits · {e.runtimeText}
                        </div>
                      </div>
                    )
                  }}
                />
                {series.map((s) => (
                  <Scatter
                    key={s.id}
                    name={s.id}
                    data={s.points}
                    fill={FAMILY_LOOK[s.hardware].color}
                    shape={FAMILY_LOOK[s.hardware].shape}
                    line={
                      s.points.length > 1
                        ? { stroke: FAMILY_LOOK[s.hardware].color, strokeDasharray: '5 4' }
                        : false
                    }
                    isAnimationActive={false}
                    onClick={(p: { payload?: RsaResourceEstimate }) =>
                      p.payload && setSelected(p.payload)
                    }
                    className="cursor-pointer"
                  />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <ul
            className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
            aria-label="Legend"
          >
            {(Object.keys(FAMILY_LOOK) as HardwareFamily[]).map((h) => (
              <li key={h} className="flex items-center gap-1">
                <span aria-hidden="true" style={{ color: FAMILY_LOOK[h].color }}>
                  {
                    { circle: '●', square: '■', triangle: '▲', diamond: '◆', cross: '✚' }[
                      FAMILY_LOOK[h].shape
                    ]
                  }
                </span>
                {HARDWARE_LABELS[h]}
              </li>
            ))}
            <li>- - - variants from one study</li>
          </ul>

          <div aria-live="polite" data-testid="rsa2048-selected">
            {selected ? (
              <EstimateDetail estimate={selected} />
            ) : (
              <p className="type-body text-muted-foreground">
                Select a point to see its study, assumptions and where the figure appears in the
                paper. The smallest count here is {smallest.physicalQubits.toLocaleString()} qubits
                ({STUDY_BY_ID.get(smallest.studyId)?.label}), at a runtime of {smallest.runtimeText}
                .
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-2">
          <p className="type-body">
            Physical qubits for RSA-2048 from the historical comparison in{' '}
            {RSA2048_HISTORY_SOURCE.label}, which uses comparable physical assumptions. Runtimes are
            not normalised there, so this view has no time axis.
          </p>
          <ol className="space-y-1" data-testid="rsa2048-history">
            {RSA2048_QUBIT_HISTORY.map((h) => {
              const width = (Math.log10(h.physicalQubits) - 5) / (9.2 - 5)
              return (
                <li
                  key={`${h.year}-${h.label}`}
                  className="grid grid-cols-[9rem_1fr_4rem] items-center gap-2 text-xs"
                >
                  <span>
                    {h.year} · {h.label}
                  </span>
                  <span
                    className="h-2 rounded bg-primary/70"
                    style={{ width: `${Math.max(width, 0.04) * 100}%` }}
                    aria-hidden="true"
                  />
                  <span className="text-right tabular-nums">{formatQubits(h.physicalQubits)}</span>
                </li>
              )
            })}
          </ol>
          <p className="text-xs text-muted-foreground">
            Bar length is logarithmic. Source:{' '}
            <a
              href={RSA2048_HISTORY_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {RSA2048_HISTORY_SOURCE.label}
            </a>
            .
          </p>
        </div>
      )}

      <Expander title="How to read this chart">
        <p className="type-body">
          Compare points only when their error rate and cycle time match. A neutral-atom or
          trapped-ion design runs near a millisecond per cycle, about a thousand times slower than
          superconducting designs at one microsecond, so it needs far more time or far more qubits
          for the same circuit. Moving along one dashed line buys speed with qubits.
        </p>
      </Expander>

      <ClosedSection
        id="rsa2048-estimates-limits"
        level="limits"
        title="Limits and sources"
        summary="What these estimates do not establish, and the papers behind each point"
        count={RSA_STUDIES.length}
      >
        <ul className="type-body list-disc space-y-1 pl-5">
          <li>
            Each point is a design on paper under stated assumptions. None is a forecast of when
            such a machine will exist, and the largest machines built so far have a few thousand
            physical qubits.
          </li>
          <li>
            Runtimes are the expected time for one successful factoring of one key, including repeat
            attempts where the paper counts them.
          </li>
          <li>
            Several papers give more variants than shown here (other error rates, cycle times or
            layouts); the chart shows each study’s main trade-off.
          </li>
          {RSA2048_NOT_PLOTTED.map((n) => (
            <li key={n.url}>
              Not plotted:{' '}
              <a href={n.url} target="_blank" rel="noopener noreferrer" className="underline">
                {n.label}
              </a>
              . {n.reason}
            </li>
          ))}
        </ul>
        <ul className="mt-2 space-y-1 text-xs">
          {RSA_STUDIES.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                {s.label}: {s.title}
              </a>
            </li>
          ))}
        </ul>
      </ClosedSection>
    </section>
  )
}

function EstimateDetail({ estimate: e }: { estimate: RsaResourceEstimate }) {
  const study = STUDY_BY_ID.get(e.studyId)
  return (
    <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-1 rounded-md border border-border p-2 text-xs">
      <dt className="text-muted-foreground">Study</dt>
      <dd>
        {study ? (
          <a href={study.url} target="_blank" rel="noopener noreferrer" className="underline">
            {study.label}
          </a>
        ) : (
          e.studyId
        )}
      </dd>
      <dt className="text-muted-foreground">Hardware</dt>
      <dd>{HARDWARE_LABELS[e.hardware]}</dd>
      <dt className="text-muted-foreground">Design</dt>
      <dd>{e.variant}</dd>
      <dt className="text-muted-foreground">Physical qubits</dt>
      <dd>
        {e.qubitsUpperBound ? 'fewer than ' : ''}
        {e.physicalQubits.toLocaleString()}
      </dd>
      <dt className="text-muted-foreground">Runtime</dt>
      <dd>{e.runtimeText}</dd>
      <dt className="text-muted-foreground">Error rate</dt>
      <dd>{e.errorRate}</dd>
      <dt className="text-muted-foreground">Cycle time</dt>
      <dd>{e.cycleTime}</dd>
      <dt className="text-muted-foreground">In the paper</dt>
      <dd>{e.location}</dd>
    </dl>
  )
}
