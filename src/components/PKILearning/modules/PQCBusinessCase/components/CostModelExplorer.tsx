// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo, useEffect } from 'react'
import { Info, Play, Sliders } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { isAutoRunFillActive } from '@/components/Simulation/autorun/autoRunFill'
import { costingInputsForSector } from '@/components/Simulation/autorun/financialScenario'
import { useSimulationStore } from '@/store/useSimulationStore'
import {
  SIM_CONSTANTS,
  type CostModelInputs,
  compareCostModels,
  percentile,
  programCostFor,
} from '@/utils/costModelSim'
import {
  formatDateStamp,
  formatDuration,
  formatMoney,
  formatMoney as formatCurrency,
} from '@/lib/format'
import { ChartPanel, Expander, PairedSlider, SetupSheet, StatTiles } from '@/components/grammar'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'

const DRAWS = 1000
const DRAW_SEED = 42
const BATCH = 25
const FRAME_MS = 30

interface MethodRow {
  key: string
  label: string
  why: string
  /** For point estimates. */
  point?: number
  /** For range methods (Monte Carlo, Scenario). */
  band?: { lo: number; mid: number; hi: number }
  color: string
}

export const CostModelExplorer: React.FC<{
  initialModelInput?: string
  initialAssumptions?: Record<string, number>
}> = ({ initialModelInput, initialAssumptions }) => {
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  const { industry, myProducts } = useExecutiveModuleData()
  const assessmentStatus = useAssessmentStore((s) => s.assessmentStatus)
  const cryptoAgility = useAssessmentStore((s) => s.cryptoAgility)
  // Restore the last-saved scenario so the tool round-trips instead of
  // resetting to defaults on every visit.
  const storedInputs = useSavedArtifactInputs<CostModelInputs>('cost-model-comparison')
  const savedInputs =
    initialModelInput === undefined && !initialAssumptions ? storedInputs : undefined
  const [inputs, setInputs] = useState<CostModelInputs>(() =>
    isAutoRunFillActive() && !initialModelInput && !initialAssumptions
      ? costingInputsForSector(useSimulationStore.getState().sector)
      : (savedInputs ?? {
          systems: initialModelInput ? Number(initialModelInput) : 250,
          itBudgetAnnual: 50_000_000,
          complexity: 1.0,
          horizonYears: 5,
          industry: industry || undefined,
          ...initialAssumptions,
        })
  )

  const [revealed, setRevealed] = useState<number | null>(null)
  const update = <K extends keyof CostModelInputs>(key: K, value: CostModelInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }))
    setRevealed(null)
  }

  const comparison = useMemo(
    () => compareCostModels(inputs, { seed: DRAW_SEED, draws: DRAWS }),
    [inputs]
  )
  const rawSamples = comparison.monteCarlo.drawOrder
  const revealedCount = revealed ?? 0
  const running = revealed !== null && revealed < rawSamples.length

  const analogicalExplanation = `${formatCurrency(SIM_CONSTANTS.histPerSystem)}/system illustrative anchor × ${inputs.complexity.toFixed(1)}× complexity × ${inputs.systems} systems + ${formatCurrency(programCostFor(inputs.horizonYears))} standing program cost over ${formatDuration(inputs.horizonYears, 'yr')}.`

  const exportMarkdown = useMemo(() => {
    let md = `# Cost Model Comparison\n\n`
    md += `**Scenario:** ${inputs.systems} systems · ${formatCurrency(inputs.itBudgetAnnual)} IT budget · ${inputs.complexity.toFixed(1)}× complexity · ${formatDuration(inputs.horizonYears, 'yr')}\n\n`
    md += `| Method | Estimate |\n|--------|----------|\n`
    md += `| Parametric (budget-anchored) | ${formatCurrency(comparison.parametric)} |\n`
    md += `| Bottom-up (activity-based) | ${formatCurrency(comparison.bottomUp)} |\n`
    md += `| Probabilistic (Monte Carlo P50) | ${formatCurrency(comparison.monteCarlo.p50)} (P10–P90 ${formatCurrency(comparison.monteCarlo.p10)}–${formatCurrency(comparison.monteCarlo.p90)}) |\n`
    md += `| Judgemental (scenario expected) | ${formatCurrency(comparison.scenario.expected)} |\n`
    md += `| Analogical (illustrative anchor) | ${formatCurrency(comparison.analogical)} |\n\n`
    md += `**Analogical illustrative calculation:** ${analogicalExplanation}\n\n`
    md += `**Model assumptions**\n\n`
    md += `- Parametric: ${SIM_CONSTANTS.budgetSharePct}% of the annual IT budget for each year.\n`
    md += `- Bottom-up: ${formatCurrency(SIM_CONSTANTS.perSystemBase)} per system at 1× complexity, plus standing program cost.\n`
    md += `- Scenario: bottom-up × ${SIM_CONSTANTS.optimisticFactor}, 1, or ${SIM_CONSTANTS.conservativeFactor}.\n`
    md += `- Monte Carlo: ${DRAWS} seeded draws (seed ${DRAW_SEED}) of a triangular per-system cost, at ${SIM_CONSTANTS.mcMinFactor}×, 1× and ${SIM_CONSTANTS.mcMaxFactor}× the complexity-adjusted base. Each draw adds the same standing program cost.\n\n`
    md += `**Spread across methods:** ${comparison.spreadRatio.toFixed(1)}×\n\n`
    md += `**Cost of inaction (reference, not a migration cost):** ${formatCurrency(comparison.aleReference)}\n\n`
    md += `*Illustrative — the point is how far the methods diverge on identical inputs; triangulate rather than trust any single one.*\n`
    return md
  }, [inputs, comparison, analogicalExplanation])

  const rows: MethodRow[] = useMemo(
    () => [
      {
        key: 'parametric',
        label: 'Parametric (budget-anchored)',
        why: `${SIM_CONSTANTS.budgetSharePct}% of IT budget × ${formatDuration(inputs.horizonYears, 'yr')} — ignores system count entirely, and is the lens most sensitive to programme duration.`,
        point: comparison.parametric,
        color: 'hsl(var(--primary))',
      },
      {
        key: 'bottomup',
        label: 'Bottom-up (activity-based)',
        why: `${formatCurrency(SIM_CONSTANTS.perSystemBase)}/system × complexity × ${inputs.systems} + ${formatCurrency(programCostFor(inputs.horizonYears))} standing program cost over ${formatDuration(inputs.horizonYears, 'yr')}.`,
        point: comparison.bottomUp,
        color: 'hsl(var(--secondary))',
      },
      {
        key: 'montecarlo',
        label: 'Probabilistic (Monte Carlo)',
        why: 'Samples an uncertain per-system cost → P10–P90 band. A range, not a point.',
        band: {
          lo: comparison.monteCarlo.p10,
          mid: comparison.monteCarlo.p50,
          hi: comparison.monteCarlo.p90,
        },
        color: 'hsl(var(--success))',
      },
      {
        key: 'scenario',
        label: 'Judgemental (scenario)',
        why: `Bottom-up estimate × ${SIM_CONSTANTS.optimisticFactor}, 1 or ${SIM_CONSTANTS.conservativeFactor}, using optimistic, expected and conservative assumptions respectively.`,
        band: {
          lo: comparison.scenario.optimistic,
          mid: comparison.scenario.expected,
          hi: comparison.scenario.conservative,
        },
        color: 'hsl(var(--warning))',
      },
      {
        key: 'analogical',
        label: 'Analogical (illustrative anchor)',
        why: analogicalExplanation,
        point: comparison.analogical,
        color: 'hsl(var(--primary))',
      },
    ],
    [comparison, inputs.systems, inputs.horizonYears, analogicalExplanation]
  )

  // Shared axis scale across every bar (migration methods + ALE reference line).
  const axisMax = useMemo(() => {
    const values = [
      comparison.parametric,
      comparison.bottomUp,
      comparison.analogical,
      comparison.scenario.conservative,
      comparison.monteCarlo.p90,
      comparison.aleReference,
    ]
    return Math.max(...values, 1) * 1.05
  }, [comparison])

  const pct = (v: number) => `${Math.min(100, (v / axisMax) * 100)}%`

  // ── Animated Monte-Carlo detail ──────────────────────────────────────────
  useEffect(() => {
    if (!running) return
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      const t = setTimeout(() => setRevealed(rawSamples.length), 0)
      return () => clearTimeout(t)
    }
    const timer = setInterval(() => {
      setRevealed((count) => (count === null ? null : Math.min(rawSamples.length, count + BATCH)))
    }, FRAME_MS)
    return () => clearInterval(timer)
  }, [rawSamples.length, running])

  const revealedStats = useMemo(() => {
    if (revealedCount === 0) return null
    const sorted = rawSamples.slice(0, revealedCount).sort((a, b) => a - b)
    return {
      p10: percentile(sorted, 10),
      p50: percentile(sorted, 50),
      p90: percentile(sorted, 90),
      sorted,
    }
  }, [rawSamples, revealedCount])

  // Histogram buckets over the full sample range so the shape settles in place.
  const histogram = useMemo(() => {
    const min = Math.min(...rawSamples)
    const max = Math.max(...rawSamples)
    const BUCKETS = 24
    const width = (max - min) / BUCKETS || 1
    const counts = new Array(BUCKETS).fill(0)
    for (let i = 0; i < revealedCount; i++) {
      const idx = Math.min(BUCKETS - 1, Math.floor((rawSamples[i] - min) / width))
      counts[idx] += 1
    }
    const peak = Math.max(...counts, 1)
    return { counts, peak, min, max }
  }, [rawSamples, revealedCount])

  const SAMPLE_INPUTS: CostModelInputs = {
    systems: 250,
    itBudgetAnnual: 50_000_000,
    complexity: 1.0,
    horizonYears: 5,
  }
  const startWith = (next: CostModelInputs) => {
    setInputs(next)
    setRevealed(null)
  }

  const seedFromAssessmentInputs = (): CostModelInputs => {
    if (assessmentStatus === 'complete' || industry || myProducts.length > 0) {
      const complexity =
        cryptoAgility === 'hardcoded' ? 1.5 : cryptoAgility === 'fully-abstracted' ? 0.7 : 1.0
      return {
        systems: myProducts.length > 0 ? Math.max(10, myProducts.length * 10) : 250,
        itBudgetAnnual: 50_000_000,
        complexity,
        horizonYears: 5,
        industry: industry || undefined,
      }
    }
    return costingInputsForSector(useSimulationStore.getState().sector)
  }

  return (
    <div className="space-y-6">
      <ToolStartBar
        loadSample={() => startWith(SAMPLE_INPUTS)}
        seedFromAssessment={() => startWith(seedFromAssessmentInputs())}
        seedNote="Uses your assessment industry and crypto-agility posture (and, if you selected /migrate products, assumes 10 systems per product as a placeholder)."
      />
      {savedInputs && (
        <PreFilledBanner
          sources={['your last saved scenario']}
          summary="Restored your last saved scenario — adjust the sliders below to update it."
        />
      )}
      {/* Framing */}
      <div className="bg-primary/5 rounded-lg p-3 border border-primary/30 flex items-start gap-2">
        <Info size={16} className="text-primary shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">Feel the difference.</strong> One scenario, six
          lenses. Five estimate the cost of <em>migrating</em>; the sixth (expected breach loss if
          you do not migrate) is shown as a reference line, because it measures a different thing.
          Every figure is illustrative and driven by the sliders below — the lesson is how far the
          methods <em>diverge</em>.
        </p>
      </div>

      {/* Shared scenario inputs */}
      <div className="glass-panel p-4">
        <h3 className="flex items-center gap-2 mb-4 type-block-title">
          <Sliders size={16} className="text-primary" />
          Your scenario
        </h3>
        <SetupSheet
          count={4}
          current={`${inputs.systems} systems · ${formatMoney(inputs.itBudgetAnnual)}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PairedSlider
              id="cme-systems"
              label="Systems in scope"
              min={10}
              max={5000}
              step={10}
              value={inputs.systems}
              onChange={(n) => update('systems', n)}
            />
            <PairedSlider
              id="cme-budget"
              label="Annual IT budget"
              min={5_000_000}
              max={500_000_000}
              step={5_000_000}
              value={inputs.itBudgetAnnual}
              onChange={(n) => update('itBudgetAnnual', n)}
              prefix="$"
              formatEnd={(v) => formatMoney(v)}
            />
            <PairedSlider
              id="cme-complexity"
              label="Complexity / legacy factor"
              min={0.5}
              max={2.0}
              step={0.1}
              value={inputs.complexity}
              onChange={(n) => update('complexity', n)}
              suffix="×"
              formatEnd={(v) => (v === 0.5 ? '0.5× modern' : '2.0× legacy')}
            />
            <PairedSlider
              id="cme-horizon"
              label="Planning horizon (years)"
              min={1}
              max={10}
              step={1}
              value={inputs.horizonYears}
              onChange={(n) => update('horizonYears', n)}
              suffix="yr"
              formatEnd={(v) => formatDuration(v, 'yr')}
            />
          </div>
        </SetupSheet>
      </div>

      <StatTiles
        title="Estimates"
        tiles={[
          {
            id: 'parametric',
            label: 'Parametric',
            value: formatCurrency(comparison.parametric),
            hint: 'Budget-anchored',
            origin: { word: 'Model' },
          },
          {
            id: 'bottom-up',
            label: 'Bottom-up',
            value: formatCurrency(comparison.bottomUp),
            hint: 'Activity-based',
            origin: { word: 'Model' },
          },
          {
            id: 'monte-carlo',
            label: 'Monte Carlo P50',
            value: formatCurrency(comparison.monteCarlo.p50),
            hint: `P10–P90 ${formatCurrency(comparison.monteCarlo.p10)}–${formatCurrency(comparison.monteCarlo.p90)}`,
            origin: { word: 'Model' },
          },
          {
            id: 'spread',
            label: 'Spread across methods',
            value: `×${comparison.spreadRatio.toFixed(1)}`,
            hint: `Expected breach loss ${formatCurrency(comparison.aleReference)} is a reference line`,
            origin: { word: 'Model' },
          },
        ]}
      />

      <ChartPanel
        title="Five ways to price the same migration"
        table={{
          columns: ['Method', 'Estimate', 'Range'],
          rows: rows.map((row) => [
            row.label,
            row.band ? formatCurrency(row.band.mid) : formatCurrency(row.point ?? 0),
            row.band ? `${formatCurrency(row.band.lo)} – ${formatCurrency(row.band.hi)}` : '',
          ]),
        }}
        source="Hub cost estimates, driven by the sliders above"
      >
        <p className="mb-3 flex items-center gap-2 type-small text-status-error">
          <span
            aria-hidden="true"
            className="w-5 border-t-2 border-dashed border-status-error/70"
          />
          <span>Expected breach loss {formatCurrency(comparison.aleReference)}</span>
        </p>
        <div className="relative space-y-3">
          {/* The matching reference line overlays the bars; its label has its own row. */}
          <div
            className="absolute top-0 bottom-6 border-l-2 border-dashed border-status-error/70 z-10 pointer-events-none"
            style={{ left: pct(comparison.aleReference) }}
            aria-hidden="true"
          />

          {rows.map((row) => (
            <div key={row.key} className="relative">
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs font-medium text-foreground">{row.label}</span>
                <span className="text-xs font-mono text-muted-foreground">
                  {row.band
                    ? `${formatCurrency(row.band.lo)} – ${formatCurrency(row.band.hi)}`
                    : formatCurrency(row.point ?? 0)}
                </span>
              </div>
              <div className="relative h-5 bg-muted/40 rounded">
                {row.band ? (
                  <>
                    <div
                      className="absolute top-0 bottom-0 rounded opacity-40"
                      style={{
                        left: pct(row.band.lo),
                        width: `${Math.max(0, ((row.band.hi - row.band.lo) / axisMax) * 100)}%`,
                        backgroundColor: row.color,
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5"
                      style={{ left: pct(row.band.mid), backgroundColor: row.color }}
                    />
                  </>
                ) : (
                  <div
                    className="absolute top-0 bottom-0 left-0 rounded"
                    style={{ width: pct(row.point ?? 0), backgroundColor: row.color }}
                  />
                )}
              </div>
              <p className="type-small text-muted-foreground mt-1">{row.why}</p>
            </div>
          ))}
        </div>
      </ChartPanel>

      <div className="glass-panel p-4">
        <p className="text-xs text-foreground/90 mt-4 bg-muted/50 rounded-lg p-3">
          On this scenario the five migration-cost methods range from{' '}
          <strong>
            {formatCurrency(Math.min(...comparison.migrationPoints.filter((v) => v > 0)))}
          </strong>{' '}
          to <strong>{formatCurrency(Math.max(...comparison.migrationPoints))}</strong> — a{' '}
          <strong>{comparison.spreadRatio.toFixed(1)}× spread</strong> on identical inputs. No
          single number is &ldquo;the&rdquo; cost; that is exactly why you estimate more than one
          way and reconcile.
        </p>
        {/* Until 2026-08-10 only the parametric lens read the horizon, so this
            spread swung 2.4x -> 26.7x on the slider alone — it measured the
            slider, not the methods. Say what the horizon now does. (W4-1.) */}
        <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/50 leading-relaxed">
          <strong className="text-foreground/80">How the spread is built:</strong> all five lenses
          estimate the same quantity — the total cost of this programme — so all five respond to the
          planning horizon. Per-system work does not stretch with the schedule, but standing
          programme costs (PMO, governance, discovery) accrue for as long as the programme runs, so
          those scale while the per-system term does not. The parametric lens remains the most
          horizon-sensitive by construction, since it is a share of annual budget spent every year.
          The expected-breach-loss marker is a different quantity and is deliberately kept off the
          migration-cost comparison. It is the loss over the planning horizon if you never migrate,
          ordinary breaches included: the IBM all-sector average (your sector&apos;s after the
          assessment button) scaled by estate size, a 9.3% yearly breach probability, a 30%
          harvest-now factor on five years of general personal data, the chance that a quantum
          computer able to break today&apos;s cryptography arrives within the horizon, and no
          discounting. It is not the cost of delay, so do not read it as money that migrating saves.
        </p>
      </div>

      {/* Animated Monte-Carlo detail */}
      <Expander title="Monte Carlo, run live" defaultOpen className="glass-panel px-4">
        <div className="mt-4 space-y-3">
          <p className="text-xs text-muted-foreground">
            The probabilistic lens doesn&apos;t give a number — it gives a distribution. Run it and
            watch {DRAWS.toLocaleString()} draws build the shape. Each draw samples an uncertain
            average cost per system. The middle 80% lies between P10 and P90. Editing the scenario
            clears the animation.
          </p>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="default"
              onClick={() => setRevealed(0)}
              disabled={running}
              className="inline-flex items-center gap-2"
            >
              <Play size={14} />
              {running ? 'Running…' : revealedCount > 0 ? 'Re-run' : 'Run Monte Carlo'}
            </Button>
            <span className="text-xs font-mono text-muted-foreground">
              {revealedCount.toLocaleString()} / {DRAWS.toLocaleString()} draws
            </span>
          </div>

          {/* Histogram */}
          <div className="flex items-end gap-0.5 h-24 border-b border-border">
            {histogram.counts.map((c, i) => (
              <div
                key={i}
                className="flex-1 bg-status-success/70 rounded-t transition-[height] duration-100"
                style={{ height: `${(c / histogram.peak) * 100}%` }}
              />
            ))}
          </div>

          {revealedStats && (
            <section
              aria-label="Monte Carlo animation percentiles"
              className="grid grid-cols-3 gap-2 text-center"
            >
              <div className="bg-muted/50 rounded p-2">
                <div className="type-small text-muted-foreground">P10</div>
                <div className="text-sm font-bold text-foreground">
                  {formatCurrency(revealedStats.p10)}
                </div>
              </div>
              <div className="bg-muted/50 rounded p-2">
                <div className="type-small text-muted-foreground">P50 (median)</div>
                <div className="text-sm font-bold text-foreground">
                  {formatCurrency(revealedStats.p50)}
                </div>
              </div>
              <div className="bg-muted/50 rounded p-2">
                <div className="type-small text-muted-foreground">P90</div>
                <div className="text-sm font-bold text-foreground">
                  {formatCurrency(revealedStats.p90)}
                </div>
              </div>
            </section>
          )}
        </div>
      </Expander>

      {/* Bridge to the rest of the workshop */}
      <div className="bg-muted/50 rounded-lg p-3 border border-border">
        <p className="text-xs text-muted-foreground">
          The optional <strong>ROI Calculator</strong> explores how scoped costs, benefits and
          discounting affect a scenario. Review its assumptions and sensitivity alongside these
          ranges; agreement between estimates can reflect shared assumptions.
        </p>
      </div>

      <ExportableArtifact
        title="Cost Model Comparison — Export"
        exportData={exportMarkdown}
        filename="cost-model-comparison"
        formats={['markdown', 'pdf', 'docx']}
        onExport={() =>
          addExecutiveDocument({
            id: `cost-model-comparison-${Date.now()}`,
            moduleId: 'pqc-business-case',
            type: 'cost-model-comparison',
            title: `Cost Model Comparison — ${formatDateStamp(new Date())}`,
            data: exportMarkdown,
            inputs,
            createdAt: Date.now(),
          })
        }
      >
        <p className="text-sm text-muted-foreground">
          Export the comparison as markdown, PDF, or DOCX — also saved to your Command Center Risk
          Artifacts.
        </p>
      </ExportableArtifact>
    </div>
  )
}
