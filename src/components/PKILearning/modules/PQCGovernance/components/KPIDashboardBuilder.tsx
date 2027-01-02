// SPDX-License-Identifier: AGPL-3.0-only
import { inventoryCoverageText } from '@/components/PKILearning/common/executive/inventoryCoverage'
import {
  currentKpiValueOrigin,
  kpiValueOriginLabel,
  type KpiValueOrigin,
  restoredKpiValueOrigins,
  isKpiValueAssessed,
} from '@/components/PKILearning/common/executive/scorecardValueOrigin'
import React, { useMemo, useCallback, useRef, useEffect, useState } from 'react'
import { Info } from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { useKpiPersonaView } from '@/components/PKILearning/common/executive/useKpiPersonaView'
import { usePersonaStore } from '@/store/usePersonaStore'
import {
  DataDrivenScorecard,
  KpiPersonaSelector,
  KPI_PERSONA_LABELS,
  type ScorecardObservation,
} from '@/components/PKILearning/common/executive'
import {
  ARTIFACT_STORE_NAME,
  useOpenCommandCenter,
} from '@/components/PKILearning/common/executive/artifactDownload'
import { CollapsibleSection } from '@/components/ui/CollapsibleSection'
import { Expander } from '@/components/grammar'
import { MarkdownView } from '@/components/ui/MarkdownView'
import type { KpiPersonaId } from '@/data/kpiCatalog'
import { KPI_PERSONAS, buildDimensions } from '@/data/kpiCatalog'
import {
  OVERALL_SCORE_MIN_COVERAGE,
  scoredWeightShare,
  effectiveScorecardWeight,
  isReadinessDimension,
} from '@/components/PKILearning/common/executive/scorecardCoverage'
import {
  reportingOnlyScoreCell,
  withoutNeverEnteredReportingScores,
} from '@/components/PKILearning/common/executive/reportingOnlyMeasure'
import { KpiSampleBaselineControl } from '@/components/PKILearning/common/executive/KpiSampleBaselineControl'
import {
  hasKpiSampleBaseline,
  sampleBaselineScoreNote,
  withKpiSampleBaseline,
  withoutKpiSampleBaseline,
} from '@/components/PKILearning/common/executive/kpiSampleBaseline'
import type { PolicyOutput } from '../types'
import { formatDateStamp } from '@/lib/format'

const SURFACE = 'governance' as const

function coercePersona(p: string | null | undefined): KpiPersonaId {
  if (p && (KPI_PERSONAS as readonly string[]).includes(p)) return p as KpiPersonaId
  return 'executive'
}

// Honest methodology note — describes the score the dashboard actually computes
// (a weighted average of the KPI sliders), grounded in the framework's KPI pack.
const METHODOLOGY_MD = `## How this score is computed

The **Overall Score** is the weighted average of the KPI sliders below, using the
per-persona weights in the Weight column (they sum to 100%). Each readiness KPI is a 0–100
measure; reporting-only budget utilization is excluded from both score and scored-value coverage. Raw reported finance percentages may exceed 100 and are not readiness scores. The weighted average is rounded to a whole number. A combined score is
withheld until at least 70% of the weight of the KPIs that can be scored has
entered or calculated sample values; KPIs marked data unavailable are left out of that total. Missing rows remain visible and never improve the result by disappearing. This 70% coverage threshold is a Hub worksheet display rule, not a NIST-prescribed maturity or readiness criterion.

The KPI rows are this worksheet's own set, chosen and weighted by role. They are
not the five KPIs of the Applied Quantum framework's Board-Level KPI Pack —
Coverage, Trust, Inventory, Vendors, and Agility — which has its own year-1/2/3
targets (see the framework's Metrics, KPIs & Reporting section).
Catalog-wide figures are
shown only as an educational comparison and never enter the organization score.
`

interface KPIDashboardBuilderProps {
  policyOutput?: PolicyOutput | null
}

/** Persisted shape of a saved KPI dashboard — the read-back half of `persistScorecard`. */
interface SavedKpiInputs {
  scores?: Record<string, number>
  weights?: Record<string, number>
  activePersona?: KpiPersonaId
  observations?: Record<string, ScorecardObservation>
  touchedIds?: string[]
  valueOrigins?: Record<string, KpiValueOrigin>
  originalSavedInputs?: unknown
}

interface KpiSnapshot extends SavedKpiInputs {
  savedAt: string
}

const SNAPSHOT_KEY = 'pqctoday-kpi-dashboard-snapshots-v1'

/** Extracted (07192026, Batch 2) so the simulation's real-tool doc generator
 *  renders THIS logic — persistScorecard delegates here. */
export function buildKpiDashboardMarkdown(
  dimensions: ReturnType<typeof buildDimensions>,
  activePersona: KpiPersonaId,
  scores: Record<string, number>,
  weights: Record<string, number>,
  observations: Record<string, ScorecardObservation> = {},
  /** The KPIs the person has set. A manual KPI with no baseline stays "not yet
   *  scored" until it is in this set, as on the scorecard. Omit it to treat every
   *  score passed in as entered (the simulation's generated documents do). */
  touchedIds?: ReadonlySet<string>,
  valueOrigins?: Record<string, KpiValueOrigin>
): string {
  const ew = (d: (typeof dimensions)[number]) => effectiveScorecardWeight(d, weights)
  const isPending = (d: (typeof dimensions)[number]) =>
    valueOrigins
      ? !isKpiValueAssessed(valueOrigins[d.id] ?? currentKpiValueOrigin(d, false))
      : touchedIds !== undefined && d.notYetScored === true && !touchedIds.has(d.id)

  let weightedSum = 0
  let totalWeight = 0
  const countedIds: string[] = []
  for (const d of dimensions) {
    const value = scores[d.id] ?? d.autoScore
    if (!isReadinessDimension(d) || isPending(d) || value === undefined) continue
    countedIds.push(d.id)
    weightedSum += value * ew(d)
    totalWeight += ew(d)
  }
  const overall = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0
  const coverage = scoredWeightShare(
    dimensions,
    ew,
    (d) => !isPending(d) && (scores[d.id] ?? d.autoScore) !== undefined
  )

  let md = '# PQC Governance KPI Dashboard\n\n'
  md += `**Persona Lens:** ${activePersona}\n`
  md +=
    coverage >= OVERALL_SCORE_MIN_COVERAGE
      ? `**Overall Score: ${overall}/100**\n\n`
      : `**Overall Score: not available — scored-value coverage ${Math.round(coverage * 100)}%**\n\n`
  md += sampleBaselineScoreNote(countedIds, (id) => valueOrigins?.[id])
  md += `Generated: ${formatDateStamp(new Date())}\n\n`
  md +=
    'Scored-value coverage measures available worksheet values, not evidence verification or production readiness. Optional sample notes are learner supplied.\n\n'
  md +=
    '| KPI | Score | Weight | Target | Value origin | Period | Sample owner | Sample reference | Learner-recorded review label |\n'
  md +=
    '|-----|-------|--------|--------|--------------|--------|-------|----------|--------------|\n'
  const measurementNotes: string[] = []
  for (const d of dimensions) {
    const observation = observations[d.id]
    const lineage = ` | ${kpiValueOriginLabel(valueOrigins?.[d.id] ?? (touchedIds === undefined ? 'unrecorded' : currentKpiValueOrigin(d, touchedIds.has(d.id))), d.disabled)} | ${observation?.reportingPeriod || 'not provided'} | ${observation?.owner || 'not provided'} | ${observation?.evidenceReference || 'not provided'} | ${observation?.verificationState ?? 'not-verified'} |`
    if (d.disabled) {
      md += `| ${d.label} | _locked_ | ${Math.round(ew(d) * 100)}% | ${d.target ?? '—'}${lineage}\n`
      continue
    }
    const value = scores[d.id] ?? d.autoScore
    if (d.reportingOnly) {
      md += `| ${d.label} | ${reportingOnlyScoreCell(value, isPending(d))} | 0% | —${lineage}\n`
      measurementNotes.push(
        `- **${d.label}** — Raw measure: ${observation?.numerator || 'not provided'} / ${observation?.denominator || 'not provided'} ${observation?.unit || ''}; scope: ${observation?.scope?.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ') || 'Unknown'}; as of ${observation?.asOfDate || 'not provided'}.`
      )
      continue
    }
    md += `| ${d.label} | ${value === undefined ? '_not yet scored_' : isPending(d) ? `${value}/100 — not assessed for current use` : `${value}/100`} | ${Math.round(ew(d) * 100)}% | ${d.target ?? '—'}${lineage}\n`
    measurementNotes.push(
      `- **${d.label}** — Raw measure: ${observation?.numerator || 'not provided'} / ${observation?.denominator || 'not provided'} ${observation?.unit || ''}; as of ${observation?.asOfDate || 'not provided'}.`
    )
    const coverageText = inventoryCoverageText(d.id, observation)
    if (coverageText) {
      measurementNotes.push(`  - Inventory coverage from sample counts: ${coverageText}`)
    }
  }
  if (measurementNotes.length > 0) {
    md += '\n### Measurement Notes\n\n' + measurementNotes.join('\n') + '\n'
  }

  // Honest methodology — the weighted-average score the dashboard computes.
  md += '\n' + METHODOLOGY_MD + '\n'
  return md
}

export const KPIDashboardBuilder: React.FC<KPIDashboardBuilderProps> = ({ policyOutput }) => {
  const { addExecutiveDocument } = useModuleStore()
  const execData = useExecutiveModuleData()
  const globalPersona = usePersonaStore((s) => s.selectedPersona)
  const savedInputs = useSavedArtifactInputs<SavedKpiInputs>('kpi-dashboard')

  // Scoped persona override (does not mutate global persona store) — restored
  // from the last saved dashboard if one exists.
  const [personaOverride, setPersonaOverride] = useKpiPersonaView(
    savedInputs?.activePersona ?? null
  )
  const activePersona: KpiPersonaId = personaOverride ?? coercePersona(globalPersona)

  const dimensions = useMemo(
    () => buildDimensions(activePersona, SURFACE, execData, execData.country),
    [activePersona, execData]
  )

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Older saves wrote a default 0 for budget utilization that nobody entered; it
  // restores as missing, as on the scorecard.
  const [restoredScores] = useState(() =>
    withoutNeverEnteredReportingScores(dimensions, savedInputs?.scores, savedInputs?.valueOrigins)
  )
  const scoresRef = useRef<Record<string, number>>(restoredScores ?? {})
  // The scorecard reports which KPIs the person has set; the saved Markdown reads
  // the same set so it agrees with the screen about what is still "not yet scored".
  const touchedRef = useRef<ReadonlySet<string>>(new Set(savedInputs?.touchedIds ?? []))
  const weightsRef = useRef<Record<string, number>>(savedInputs?.weights ?? {})
  const originsRef = useRef(restoredKpiValueOrigins(restoredScores, savedInputs?.valueOrigins))
  const [originalSavedInputs] = useState(() => savedInputs?.originalSavedInputs ?? savedInputs)

  // What the scorecard mounts with. Loading or clearing the sample baseline
  // replaces it and remounts the scorecard (the scorecard owns its live state).
  const [scorecardSeed, setScorecardSeed] = useState(() => ({
    key: 0,
    scores: savedInputs?.scores,
    origins: savedInputs?.valueOrigins,
    weights: savedInputs?.weights,
  }))
  const [sampleLoaded, setSampleLoaded] = useState(() =>
    hasKpiSampleBaseline(savedInputs?.valueOrigins)
  )

  const [observations, setObservations] = useState<Record<string, ScorecardObservation>>(
    () => savedInputs?.observations ?? {}
  )
  const observationsRef = useRef<Record<string, ScorecardObservation>>(
    savedInputs?.observations ?? {}
  )
  const [snapshots, setSnapshots] = useState<KpiSnapshot[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SNAPSHOT_KEY) ?? '[]') as unknown
      return Array.isArray(saved) ? (saved as KpiSnapshot[]) : []
    } catch {
      return []
    }
  })
  const snapshotCount = snapshots.length
  const [liveState, setLiveState] = useState<{
    scores: Record<string, number>
    weights: Record<string, number>
    touched: ReadonlySet<string>
    origins: Record<string, KpiValueOrigin>
  }>(() => ({
    scores: restoredScores ?? {},
    weights: savedInputs?.weights ?? {},
    touched: new Set(savedInputs?.touchedIds ?? []),
    origins: restoredKpiValueOrigins(restoredScores, savedInputs?.valueOrigins),
  }))
  const [trendSummary, setTrendSummary] = useState<string | null>(null)
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const next = { ...scoresRef.current }
    for (const dimension of dimensions) {
      if (
        !dimension.disabled &&
        dimension.autoScore !== undefined &&
        next[dimension.id] === undefined
      ) {
        next[dimension.id] = dimension.autoScore
      }
    }
    scoresRef.current = next
  }, [dimensions])

  // Persist using the SAME effective weights the on-screen scorecard shows — the
  // user's weight edits, falling back to the per-persona defaults — so the saved
  // artifact always matches what's on screen (not the defaults).
  const persistScorecard = useCallback(() => {
    const md = buildKpiDashboardMarkdown(
      dimensions,
      activePersona,
      scoresRef.current,
      weightsRef.current,
      observationsRef.current,
      touchedRef.current,
      originsRef.current
    )

    addExecutiveDocument({
      id: `kpi-dashboard-${activePersona}-pqc-governance`,
      moduleId: 'pqc-governance',
      type: 'kpi-dashboard',
      title: `PQC Governance KPI Dashboard — ${activePersona}`,
      data: md,
      // Persist the structured scorecard so it is restorable (round-trips through
      // useSavedArtifactInputs on next mount).
      inputs: {
        scores: scoresRef.current,
        weights: weightsRef.current,
        activePersona,
        observations: observationsRef.current,
        touchedIds: Array.from(touchedRef.current),
        valueOrigins: originsRef.current,
        originalSavedInputs,
      },
      createdAt: Date.now(),
    })
  }, [dimensions, addExecutiveDocument, activePersona, originalSavedInputs])

  // Persistent done-state for the explicit Save button. The debounced auto-save
  // stays as a convenience, but there's now a visible button + feedback (R3).
  const [wasSaved, setWasSaved] = useState(false)
  const [dirtySinceSave, setDirtySinceSave] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const openCommandCenter = useOpenCommandCenter()

  const scheduleSave = useCallback(() => {
    setDirtySinceSave(true)
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(persistScorecard, 500)
  }, [persistScorecard])

  const handleSaveNow = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    persistScorecard()
    try {
      const parsed = JSON.parse(localStorage.getItem(SNAPSHOT_KEY) ?? '[]') as unknown
      const history: KpiSnapshot[] = Array.isArray(parsed) ? (parsed as KpiSnapshot[]) : []
      const previous = history[0]
      if (previous?.scores) {
        let improving = 0
        let unchanged = 0
        let worsening = 0
        // Reporting-only measures such as budget utilization have no better or
        // worse direction, so they never count toward the trend.
        const reportingOnlyIds = new Set(dimensions.filter((d) => d.reportingOnly).map((d) => d.id))
        for (const [id, value] of Object.entries(scoresRef.current)) {
          if (reportingOnlyIds.has(id)) continue
          const prior = previous.scores[id]
          if (prior === undefined) continue
          if (value > prior) improving++
          else if (value < prior) worsening++
          else unchanged++
        }
        setTrendSummary(
          `Compared with the previous snapshot: ${improving} improving, ${unchanged} unchanged, ${worsening} worsening.`
        )
      }
      history.unshift({
        savedAt: new Date().toISOString(),
        scores: { ...scoresRef.current },
        weights: { ...weightsRef.current },
        activePersona,
        observations: { ...observationsRef.current },
        touchedIds: Array.from(touchedRef.current),
        valueOrigins: { ...originsRef.current },
        originalSavedInputs,
      })
      const trimmed = history.slice(0, 12)
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(trimmed))
      setSnapshots(trimmed)
    } catch {
      // Artifact save still succeeds when browser storage is unavailable.
    }
    setWasSaved(true)
    setSavedAt(Date.now())
    setDirtySinceSave(false)
  }, [persistScorecard, dimensions, activePersona, originalSavedInputs])

  const applySeed = useCallback(
    (next: { scores: Record<string, number>; origins: Record<string, KpiValueOrigin> }) => {
      scoresRef.current = next.scores
      originsRef.current = next.origins
      setLiveState((prev) => ({ ...prev, scores: next.scores, origins: next.origins }))
      setScorecardSeed((prev) => ({
        key: prev.key + 1,
        scores: next.scores,
        origins: next.origins,
        weights: weightsRef.current,
      }))
      setSampleLoaded(hasKpiSampleBaseline(next.origins))
      scheduleSave()
    },
    [scheduleSave]
  )
  const handleLoadSample = useCallback(
    () => applySeed(withKpiSampleBaseline(SURFACE, scoresRef.current, originsRef.current)),
    [applySeed]
  )
  const handleClearSample = useCallback(
    () => applySeed(withoutKpiSampleBaseline(scoresRef.current, originsRef.current)),
    [applySeed]
  )

  const handleScoreChange = useCallback(
    (scores: Record<string, number>) => {
      scoresRef.current = scores
      setLiveState((prev) => ({ ...prev, scores }))
      scheduleSave()
    },
    [scheduleSave]
  )

  const handleTouchedChange = useCallback((ids: Set<string>) => {
    touchedRef.current = ids
    setLiveState((prev) => ({ ...prev, touched: new Set(ids) }))
  }, [])

  // Weight edits must also re-persist (with the latest scores) so saved == on-screen.
  const handleWeightChange = useCallback(
    (weights: Record<string, number>) => {
      weightsRef.current = weights
      setLiveState((prev) => ({ ...prev, weights }))
      scheduleSave()
    },
    [scheduleSave]
  )

  const handleObservationChange = useCallback(
    (dimensionId: string, observation: ScorecardObservation) => {
      setObservations((previous) => {
        const next = { ...previous, [dimensionId]: observation }
        observationsRef.current = next
        return next
      })
      scheduleSave()
    },
    [scheduleSave]
  )

  const unifiedExportMarkdown = useMemo(() => {
    const effectiveScores = { ...liveState.scores }
    for (const dimension of dimensions) {
      if (
        !dimension.disabled &&
        dimension.autoScore !== undefined &&
        effectiveScores[dimension.id] === undefined
      ) {
        effectiveScores[dimension.id] = dimension.autoScore
      }
    }
    return buildKpiDashboardMarkdown(
      dimensions,
      activePersona,
      effectiveScores,
      liveState.weights,
      observations,
      liveState.touched,
      liveState.origins
    )
  }, [dimensions, activePersona, observations, liveState])

  const lockedDimensions = useMemo(() => dimensions.filter((d) => d.disabled), [dimensions])
  const lockedWeightPct = useMemo(
    () => Math.round(lockedDimensions.reduce((sum, d) => sum + d.weight, 0) * 100),
    [lockedDimensions]
  )

  const seedSources: string[] = []
  if (execData.industry) seedSources.push(`industry (${execData.industry})`)
  if (execData.riskScore !== null) seedSources.push('assessment risk score')
  if (execData.myFrameworks.length > 0)
    seedSources.push(
      `${execData.myFrameworks.length} framework${execData.myFrameworks.length !== 1 ? 's' : ''} from /compliance`
    )
  if (execData.myProducts.length > 0)
    seedSources.push(
      `${execData.myProducts.length} product${execData.myProducts.length !== 1 ? 's' : ''} from /migrate`
    )
  if (execData.myThreats.length > 0)
    seedSources.push(
      `${execData.myThreats.length} threat${execData.myThreats.length !== 1 ? 's' : ''} from /threats`
    )
  if (execData.migrationDeadlineYear)
    seedSources.push(`deadline year ${execData.migrationDeadlineYear} from /timeline`)

  return (
    <div className="space-y-6">
      {policyOutput && (
        <PreFilledBanner
          sources={[`your ${policyOutput.policyType} policy`]}
          summary={`Policy type: ${policyOutput.policyType}. Set KPI targets to match your policy commitments.`}
        />
      )}
      {seedSources.length > 0 && (
        <PreFilledBanner
          sources={seedSources}
          summary={`Organizational context available from ${seedSources.join(' + ')}.`}
        />
      )}
      <div className="rounded-md border border-border bg-muted/20 p-3 text-xs text-muted-foreground">
        <strong className="text-foreground">Catalog comparison — not part of your score:</strong>{' '}
        PQC Today currently records {execData.totalProducts} products; its tier-weighted readiness
        benchmark is {Math.round(execData.vendorReadinessWeighted * 100)}%. Your organizational
        vendor and FIPS KPIs use only products you explicitly select in Migrate.
      </div>
      {lockedDimensions.length > 0 && (
        <div className="rounded-md border border-status-warning/30 bg-status-warning/5 p-3 text-xs text-foreground/80">
          <strong className="text-status-warning">
            {lockedDimensions.length} of {dimensions.length} KPIs
          </strong>{' '}
          — {lockedWeightPct}% of weight — need assessment or compliance data to unlock. Complete
          the linked step on each locked KPI below to bring it into the score.
        </div>
      )}
      <div className="@container">
        <div className="flex flex-col @[840px]:flex-row items-start @[840px]:items-center justify-between gap-3">
          <p className="min-w-0 flex-1 text-sm text-muted-foreground">
            Enter illustrative KPI values for the sample organization. Vendor and FIPS rows use only
            products you selected in Migrate; catalog-wide figures stay in the separate comparison
            above. Weights adapt to the selected persona lens.
          </p>
          <div className="flex max-w-full flex-wrap items-center gap-2">
            <KpiPersonaSelector value={activePersona} onChange={setPersonaOverride} />
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {snapshotCount === 0
          ? 'Save creates the first dated browser-local snapshot for later trend comparison.'
          : `${snapshotCount} dated snapshot${snapshotCount === 1 ? '' : 's'} stored locally in this browser (maximum 12).`}
      </p>
      {trendSummary && (
        <p className="text-xs text-foreground" role="status">
          {trendSummary}
        </p>
      )}
      {snapshots.length > 0 && (
        <Expander
          compact
          title={`Snapshot history (${snapshots.length})`}
          className="rounded-lg border border-border bg-card px-3"
        >
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-1.5 pr-3 font-medium">Saved date</th>
                  <th className="py-1.5 px-2 font-medium">Lens</th>
                  <th className="py-1.5 pl-2 font-medium">Recorded KPIs</th>
                </tr>
              </thead>
              <tbody>
                {snapshots.map((snap, idx) => {
                  const entries = Object.entries(snap.scores ?? {})
                  return (
                    <tr key={`${snap.savedAt}-${idx}`} className="border-b border-border/50">
                      <td className="py-1.5 pr-3 font-mono">
                        {formatDateStamp(new Date(snap.savedAt))}
                      </td>
                      <td className="py-1.5 px-2">
                        {snap.activePersona ? KPI_PERSONA_LABELS[snap.activePersona] : 'Executive'}
                      </td>
                      <td className="py-1.5 pl-2 text-muted-foreground">
                        {entries.length} KPI value{entries.length === 1 ? '' : 's'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Expander>
      )}

      <KpiSampleBaselineControl
        loaded={sampleLoaded}
        onLoad={handleLoadSample}
        onClear={handleClearSample}
      />

      <CollapsibleSection
        title="How this score is computed"
        icon={<Info size={14} className="text-primary" aria-hidden="true" />}
        defaultOpen={false}
      >
        <MarkdownView content={METHODOLOGY_MD} />
      </CollapsibleSection>

      {execData.migrationDeadlineYear && (
        <div className="glass-panel p-4 border-primary/20">
          <p className="text-sm text-foreground">
            <span className="font-semibold text-primary">
              {execData.migrationDeadlineBinding ? 'Binding milestone:' : 'Planning milestone:'}
            </span>{' '}
            {execData.migrationDeadlineYear}
            {execData.country ? ` (${execData.country})` : ''} — Pace-to-Deadline weights adjust
            only after you enter organization-specific progress for the {activePersona} lens.
          </p>
        </div>
      )}

      <DataDrivenScorecard
        key={scorecardSeed.key}
        title="PQC Governance KPIs"
        description={`Weighted scorecard — ${activePersona} lens.`}
        lens={`${KPI_PERSONA_LABELS[activePersona]} lens`}
        dimensions={dimensions}
        colorScale="readiness"
        onScoreChange={handleScoreChange}
        onTouchedChange={handleTouchedChange}
        onWeightChange={handleWeightChange}
        initialScores={scorecardSeed.scores}
        initialValueOrigins={scorecardSeed.origins}
        onValueOriginsChange={(origins) => {
          // Keep sample values for KPIs outside the current lens, so the saved
          // worksheet still has them after a lens switch.
          originsRef.current = { ...originsRef.current, ...origins }
          setSampleLoaded(hasKpiSampleBaseline(originsRef.current))
        }}
        initialWeights={scorecardSeed.weights}
        allowWeightEditing={true}
        showExport={true}
        exportSave={{
          onSave: handleSaveNow,
          saveTarget: 'kpi-dashboard-save',
          saved:
            wasSaved && savedAt !== null
              ? { store: ARTIFACT_STORE_NAME, at: savedAt, onOpen: openCommandCenter }
              : undefined,
          editedSinceSave: wasSaved && dirtySinceSave,
        }}
        exportFilename={`pqc-governance-kpi-${activePersona}`}
        exportFormats={['markdown', 'csv', 'pdf']}
        includeTargetsInExport={true}
        minimumCoverageForOverall={OVERALL_SCORE_MIN_COVERAGE}
        observations={observations}
        onObservationChange={handleObservationChange}
        customExportMarkdown={unifiedExportMarkdown}
      />
    </div>
  )
}
