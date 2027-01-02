// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useMemo, useState } from 'react'
import { Calendar, Info, Clock } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Button } from '@/components/ui/button'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { rowsToSpreadsheetCsv } from '@/services/export/csvExport'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs, useSavedArtifactOutput } from '@/hooks/useSavedArtifactInputs'
import { usePersonaStore } from '@/store/usePersonaStore'
import { DELAY_COST_PROFILES } from '../data/businessCaseScenarios'
import {
  resolveIndustryBreachBaseline,
  computeMigrationCostFromProfile,
  reconcileEstimates,
  MIGRATION_COST_FLOOR,
} from '@/utils/roiMath'
import {
  ANNUAL_BREACH_PROBABILITY_PCT,
  describeBreachBaselineSource,
  describeIndustryBreachBaseline,
  formatBreachBaselineUSD,
  SAVED_BREACH_BASELINE_LABEL,
  type OrgSizeTier,
} from '@/data/roiBaselines'
import {
  DELAY_MODEL_DEFAULTS,
  projectDelayScenario,
  crossoverYear,
  type DelayScenarioInputs,
} from '@/utils/delayCostModel'
import { DATA_SHELF_LIFE_YEARS, DATA_SENSITIVITY_LABELS } from '@/utils/breachCostModel'
import { computeMoscaVerdict } from '@/utils/moscaTheorem'
import { deriveIndustryMandate } from '@/utils/inactionDrivers'
import type { BreachOutput, InactionOutput, InactionScenarioRecord } from '../types'
import {
  anchorOrigin,
  restoredProbabilityOrigin,
  probabilityProvenance,
  probabilityProvenanceMarkdown,
  BREACH_PROBABILITY_SOURCE_URL,
  type BreachProbabilityOrigin,
} from '@/utils/breachProbabilityOrigin'
import { formatDateStamp, formatDuration, formatMoney as fmt } from '@/lib/format'
import {
  ChartPanel,
  Expander,
  PairedSlider,
  PickerField,
  SetupSheet,
  StatTiles,
} from '@/components/grammar'
import { ORG_SIZE_TIER_OPTIONS } from '@/data/orgSizeTiers'

interface CostOfInactionAnalyzerProps {
  initialModelInput?: string
  initialAssumptions?: Record<string, number>
  initialChoices?: Record<string, string>
  initialTier?: string
  breachOutput?: BreachOutput | null
  onOutput?: (output: InactionOutput) => void
}

export const CostOfInactionAnalyzer: React.FC<CostOfInactionAnalyzerProps> = ({
  initialModelInput,
  initialAssumptions,
  initialChoices,
  initialTier,
  breachOutput,
  onOutput,
}) => {
  const data = useExecutiveModuleData()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  // Restore the last-saved scenario so the tool round-trips instead of
  // resetting to defaults on every visit.
  const storedInputs = useSavedArtifactInputs<{
    selectedIndustry: string
    delayYears: number
    annualBreachProbPct: number
    annualBreachProbabilityOrigin?: BreachProbabilityOrigin
    probabilityAnchorTier?: OrgSizeTier
    migrationDurationYears: number
    migrationCostOverrideUSD?: number | null
    discountRatePct?: number
    verifiedEffectiveYear?: number
    verifiedAnnualConsequenceUSD?: number
    verifiedOneTimeConsequenceUSD?: number
    verifiedConsequenceSource?: string
    confirmedConsequenceScope?: string | null
  }>('cost-of-inaction')
  const tier = ORG_SIZE_TIER_OPTIONS.find((option) => option.value === initialTier)?.value
  const savedInputs = initialAssumptions
    ? ({
        ...initialAssumptions,
        selectedIndustry: initialChoices?.selectedIndustry,
        verifiedConsequenceSource: initialChoices?.verifiedConsequenceSource,
        probabilityAnchorTier: tier,
        annualBreachProbPct:
          initialAssumptions.annualBreachProbPct ??
          (tier ? ANNUAL_BREACH_PROBABILITY_PCT[tier] : undefined),
        annualBreachProbabilityOrigin:
          initialAssumptions.annualBreachProbPct !== undefined
            ? ('learner-assumption' as const)
            : undefined,
      } as typeof storedInputs)
    : initialModelInput === undefined
      ? storedInputs
      : undefined
  // `||`, not `??`. When no industry is set, useExecutiveModuleData returns an
  // EMPTY STRING, which is not nullish — so the 'Finance & Banking' fallback was
  // unreachable for exactly the users who needed it. The export then titled
  // itself "PQC Cost of Inaction — " with a dangling em-dash, and, worse, the
  // model still ran: the profile lookup falls back to DELAY_COST_PROFILES[0],
  // which IS Finance & Banking, so the document quietly used payment-card
  // sensitivity and a $4.5M migration cost without naming the industry those
  // assumptions came from. Found by reading an actual export, 2026-08-12.
  const [selectedIndustry, setSelectedIndustry] = useState<string>(
    savedInputs?.selectedIndustry || data.industry || 'Finance & Banking'
  )
  const [delayYears, setDelayYears] = useState<number>(
    initialModelInput ? Number(initialModelInput) : (savedInputs?.delayYears ?? 2)
  )
  const [annualBreachProbPct, setAnnualBreachProbPct] = useState<number>(
    savedInputs?.annualBreachProbPct ?? DELAY_MODEL_DEFAULTS.annualBreachProbPct
  )
  const [probabilityAnchorTier, setProbabilityAnchorTier] = useState<OrgSizeTier>(
    savedInputs?.probabilityAnchorTier ?? 'average'
  )
  const [annualBreachProbabilityOrigin, setAnnualBreachProbabilityOrigin] =
    useState<BreachProbabilityOrigin>(() =>
      restoredProbabilityOrigin(
        savedInputs?.annualBreachProbabilityOrigin,
        annualBreachProbPct,
        probabilityAnchorTier,
        savedInputs?.annualBreachProbPct != null
      )
    )
  const probabilityRecord = useMemo(
    () =>
      probabilityProvenance(
        annualBreachProbPct,
        probabilityAnchorTier,
        annualBreachProbabilityOrigin
      ),
    [annualBreachProbPct, probabilityAnchorTier, annualBreachProbabilityOrigin]
  )
  const [migrationDurationYears, setMigrationDurationYears] = useState<number>(
    savedInputs?.migrationDurationYears ?? DELAY_MODEL_DEFAULTS.migrationDurationYears
  )
  const [migrationCostOverrideUSD, setMigrationCostOverrideUSD] = useState<number | null>(
    savedInputs?.migrationCostOverrideUSD ?? null
  )
  const [discountRatePct, setDiscountRatePct] = useState<number>(
    savedInputs?.discountRatePct ?? DELAY_MODEL_DEFAULTS.discountRatePct
  )
  const [verifiedEffectiveYear, setVerifiedEffectiveYear] = useState<number>(
    savedInputs?.verifiedEffectiveYear ?? new Date().getFullYear() + 4
  )
  const [verifiedAnnualConsequenceUSD, setVerifiedAnnualConsequenceUSD] = useState<number>(
    savedInputs?.verifiedAnnualConsequenceUSD ?? 0
  )
  const [verifiedOneTimeConsequenceUSD, setVerifiedOneTimeConsequenceUSD] = useState<number>(
    savedInputs?.verifiedOneTimeConsequenceUSD ?? 0
  )
  const [verifiedConsequenceSource, setVerifiedConsequenceSource] = useState<string>(
    savedInputs?.verifiedConsequenceSource ?? ''
  )
  const [confirmedConsequenceScope, setConfirmedConsequenceScope] = useState(
    savedInputs?.confirmedConsequenceScope ?? null
  )

  const profile = useMemo(
    () =>
      DELAY_COST_PROFILES.find((p) => p.industry === selectedIndustry) ?? DELAY_COST_PROFILES[0],
    [selectedIndustry]
  )

  // Fall back to the last saved Breach Scenario Simulator artifact on the
  // standalone /business/tools/cost-of-inaction route (where no live prop is passed).
  const savedBreachOutput = useSavedArtifactOutput<BreachOutput>('breach-scenario')
  const effectiveBreachOutput = breachOutput ?? savedBreachOutput ?? null
  const breachFromSavedStore = !breachOutput && Boolean(savedBreachOutput)

  // Only trust the Breach Simulator's figures when it ran for THIS industry —
  // otherwise silently mixing industries would misattribute its numbers.
  const chainedFromSimulator =
    effectiveBreachOutput && effectiveBreachOutput.industry === selectedIndustry
      ? effectiveBreachOutput
      : null

  const mandate = useMemo(
    () => deriveIndustryMandate(selectedIndustry, data.country),
    [selectedIndustry, data.country]
  )

  // Independent second migration-cost estimate from the user's assessment
  // profile — the same cross-check the ROI Calculator already runs.
  const assessmentDerived = useMemo(
    () =>
      data.isAssessmentComplete && data.assessmentResult
        ? computeMigrationCostFromProfile(data.assessmentResult)
        : null,
    [data.isAssessmentComplete, data.assessmentResult]
  )
  const suggestedMigrationCostUSD = assessmentDerived?.migrationCost ?? profile.migrationCostUSD
  const migrationCostUSD = migrationCostOverrideUSD ?? suggestedMigrationCostUSD
  const migrationCostRecon = useMemo(() => {
    if (!assessmentDerived) return null
    return {
      assessmentCost: assessmentDerived.migrationCost,
      lowConfidence: assessmentDerived.migrationCost === MIGRATION_COST_FLOOR,
      recon: reconcileEstimates(profile.migrationCostUSD, assessmentDerived.migrationCost),
    }
  }, [assessmentDerived, profile.migrationCostUSD])

  const dataSensitivityClass =
    chainedFromSimulator?.dataSensitivityClass ?? profile.dataSensitivityClass
  const shelfLifeYears = DATA_SHELF_LIFE_YEARS[dataSensitivityClass]

  const currentYear = new Date().getFullYear()
  const country = data.country || 'Country not selected'
  const consequenceScope = JSON.stringify([selectedIndustry, country])
  const consequenceSource = verifiedConsequenceSource.trim()
  const hasConsequenceAmount = verifiedAnnualConsequenceUSD > 0 || verifiedOneTimeConsequenceUSD > 0
  const consequenceReady =
    hasConsequenceAmount &&
    Number.isFinite(verifiedAnnualConsequenceUSD) &&
    verifiedAnnualConsequenceUSD >= 0 &&
    Number.isFinite(verifiedOneTimeConsequenceUSD) &&
    verifiedOneTimeConsequenceUSD >= 0 &&
    Number.isInteger(verifiedEffectiveYear) &&
    verifiedEffectiveYear >= 1 &&
    verifiedEffectiveYear <= 9999 &&
    consequenceSource.length > 0
  const consequenceIncluded = consequenceReady && confirmedConsequenceScope === consequenceScope
  const annualConsequence = consequenceIncluded ? verifiedAnnualConsequenceUSD : 0
  const oneTimeConsequence = consequenceIncluded ? verifiedOneTimeConsequenceUSD : 0
  const includedSource = consequenceIncluded ? consequenceSource : ''
  const moscaVerdict = useMemo(
    () =>
      computeMoscaVerdict(
        { shelfLifeYears, migrationDurationYears, crqcScenario: 'consensus' },
        currentYear
      ),
    [shelfLifeYears, migrationDurationYears, currentYear]
  )

  const breachBaselineProvenance = useMemo(() => {
    if (!chainedFromSimulator) return describeIndustryBreachBaseline(selectedIndustry)
    const saved = describeBreachBaselineSource(chainedFromSimulator.breachBaselineSourceId)
    return saved
      ? { label: `Simulator estimate based on ${saved.label}`, source: saved.source }
      : { label: SAVED_BREACH_BASELINE_LABEL, source: undefined }
  }, [chainedFromSimulator, selectedIndustry])

  const inputs: DelayScenarioInputs = useMemo(() => {
    const breachBaseline = chainedFromSimulator
      ? chainedFromSimulator.classicalCostUSD
      : resolveIndustryBreachBaseline(selectedIndustry)
    return {
      breachBaseline,
      breachScale: 1, // already baked into breachBaseline when chained (severity + region)
      baseYearsOfData: chainedFromSimulator?.yearsOfData ?? DELAY_MODEL_DEFAULTS.baseYearsOfData,
      hndlFactorPct: chainedFromSimulator?.hndlFactorPct ?? DELAY_MODEL_DEFAULTS.hndlFactorPct,
      dataSensitivityClass,
      annualBreachProbPct,
      migrationCostUSD,
      delayPremiumPerYear: profile.delayPremiumPerYear,
      migrationDurationYears,
      // A framework match is educational context, not proof that a dollar
      // consequence applies to this organization. Only explicit learner input
      // enters the calculation.
      mandateType: consequenceIncluded ? 'HARD' : 'NONE',
      hardDeadlineYear: verifiedEffectiveYear,
      annualFineUSD: annualConsequence,
      cliffLossUSD: oneTimeConsequence,
      currentYear,
      horizonYears: DELAY_MODEL_DEFAULTS.horizonYears,
      discountRatePct,
      crqcScenario: 'consensus',
    }
  }, [
    chainedFromSimulator,
    selectedIndustry,
    dataSensitivityClass,
    annualBreachProbPct,
    migrationCostUSD,
    profile.delayPremiumPerYear,
    migrationDurationYears,
    verifiedEffectiveYear,
    consequenceIncluded,
    annualConsequence,
    oneTimeConsequence,
    discountRatePct,
    currentYear,
  ])

  const nowResult = useMemo(() => projectDelayScenario(inputs, 0), [inputs])
  const delayedResult = useMemo(
    () => projectDelayScenario(inputs, delayYears),
    [inputs, delayYears]
  )
  const costOfInaction = delayedResult.total - nowResult.total
  const scenarioRange = useMemo(() => {
    const incremental = (crqcScenario: 'slow' | 'fast') => {
      const scenarioInputs = { ...inputs, crqcScenario }
      return (
        projectDelayScenario(scenarioInputs, delayYears).total -
        projectDelayScenario(scenarioInputs, 0).total
      )
    }
    return { slow: incremental('slow'), fast: incremental('fast') }
  }, [inputs, delayYears])
  const scenarioLow = Math.min(scenarioRange.slow, scenarioRange.fast)
  const scenarioHigh = Math.max(scenarioRange.slow, scenarioRange.fast)
  const incrementalDrivers = useMemo(
    () => [
      {
        label: 'migration timing and delay premium',
        value: delayedResult.totalMigration - nowResult.totalMigration,
      },
      {
        label: 'expected breach exposure',
        value: delayedResult.totalBreach - nowResult.totalBreach,
      },
      {
        label: 'learner-verified consequence',
        value: delayedResult.totalPenalty - nowResult.totalPenalty,
      },
    ],
    [delayedResult, nowResult]
  )
  const largestDriver = [...incrementalDrivers].sort(
    (a, b) => Math.abs(b.value) - Math.abs(a.value)
  )[0]
  const nearZero = Math.abs(costOfInaction) < 1_000
  const crossover = useMemo(
    () => crossoverYear(nowResult.rows, delayedResult.rows),
    [nowResult, delayedResult]
  )

  // Shared with the export below (`output:`) so Board Pitch Builder can read
  // the same numbers whether it's chained live via props (in the linear
  // wizard) or reads the last saved artifact (Simulation, Business Center).
  const scenarioRecord: InactionScenarioRecord = useMemo(
    () => ({
      modelVersion: 'coi-2',
      asOfYear: currentYear,
      horizonYears: inputs.horizonYears,
      industry: selectedIndustry,
      delayYears,
      migrationDurationYears,
      migrationCostUSD,
      delayPremiumPerYearUSD: profile.delayPremiumPerYear,
      annualBreachProbPct,
      probabilityProvenance: probabilityRecord,
      breachBaselineUSD: inputs.breachBaseline,
      baselineOrigin: chainedFromSimulator ? 'breach-simulator' : 'industry-default',
      baseYearsOfData: inputs.baseYearsOfData,
      hndlFactorPct: inputs.hndlFactorPct,
      dataSensitivityClass,
      discountRatePct,
      verifiedConsequence: {
        effectiveYear: verifiedEffectiveYear,
        annualUSD: annualConsequence,
        oneTimeUSD: oneTimeConsequence,
        sourceNote: includedSource,
        country: consequenceIncluded ? country : undefined,
      },
      sourceStatus: {
        breachBaseline: breachBaselineProvenance.label,
        breachBaselineSource: breachBaselineProvenance.source,
        breachProbability: probabilityRecord.originLabel,
        crqcCurve: 'GRI 2025 expert-survey bands, interpolated by this model',
      },
    }),
    [
      currentYear,
      breachBaselineProvenance,
      inputs,
      selectedIndustry,
      delayYears,
      migrationDurationYears,
      migrationCostUSD,
      profile.delayPremiumPerYear,
      annualBreachProbPct,
      chainedFromSimulator,
      probabilityRecord,
      dataSensitivityClass,
      discountRatePct,
      verifiedEffectiveYear,
      annualConsequence,
      oneTimeConsequence,
      includedSource,
      consequenceIncluded,
      country,
    ]
  )

  const outputPayload: InactionOutput = useMemo(
    () => ({
      costOfInactionUSD: costOfInaction,
      delayYears,
      crossoverYear: crossover,
      latestSafeStartYear: moscaVerdict.latestSafeStartYear,
      alreadyLate: moscaVerdict.alreadyLate,
      scenario: scenarioRecord,
    }),
    [costOfInaction, delayYears, crossover, moscaVerdict, scenarioRecord]
  )

  useEffect(() => {
    onOutput?.(outputPayload)
  }, [onOutput, outputPayload])

  const mandateLabel =
    mandate.mandateType === 'HARD'
      ? 'candidate requirement date; applicability and effective date unverified'
      : mandate.mandateType === 'SOFT'
        ? 'guidance target'
        : 'planning anchor (no binding mandate found)'

  const exportMarkdown = useMemo(() => {
    let md = `# PQC Cost of Inaction — ${selectedIndustry}\n\n`
    md += `**Generated:** ${formatDateStamp(new Date())}\n\n`
    md += `| Metric | Value |\n|--------|-------|\n`
    md += `| Migrate now (${formatDuration(inputs.horizonYears, 'yr')} NPV) | ${fmt(nowResult.total)} |\n`
    md += `| Delay ${formatDuration(delayYears, 'yr')} (${formatDuration(inputs.horizonYears, 'yr')} NPV) | ${fmt(delayedResult.total)} |\n`
    md += `| **Cost of inaction (delay ${formatDuration(delayYears, 'yr')})** | **${fmt(costOfInaction)}** |\n`
    md += `| Annual breach probability | ${annualBreachProbPct}% |\n`
    md += `| Probability input origin | ${probabilityRecord.originLabel} |\n`
    md += `| Migration duration | ${migrationDurationYears} yr |\n`
    md += `| Planning date context | ${mandate.deadlineYear} (${mandateLabel} — ${mandate.driverName}; verify applicability and effective date) |\n`
    md += `| Mosca scenario threshold | ${Math.round(moscaVerdict.latestSafeStartYear)} (consensus median CRQC year ${moscaVerdict.crqcYear}; not a safe-date guarantee) |\n`
    md += `| Crossover year | ${crossover ?? `beyond the ${inputs.horizonYears}-year horizon`} |\n\n`
    md += probabilityProvenanceMarkdown(probabilityRecord)
    md += `## Delay ${formatDuration(delayYears, 'yr')} breakdown (NPV)\n\n`
    md += `| Component | Value |\n|-----------|-------|\n`
    md += `| Migration (with delay premium) | ${fmt(delayedResult.totalMigration)} |\n`
    md += `| Expected breach loss | ${fmt(delayedResult.totalBreach)} |\n`
    md += `| Learner-verified annual consequence | ${fmt(delayedResult.totalFine)} |\n`
    md += `| Learner-verified one-time consequence | ${fmt(delayedResult.totalCliff)} |\n\n`
    md += `## Reproducible scenario inputs (model coi-2)\n\n`
    md += `| Input | Value / origin |\n|---|---|\n`
    md += `| As-of year / horizon | ${currentYear} / ${inputs.horizonYears} years |\n`
    const { label: baselineLabel, source: baselineSource } = breachBaselineProvenance
    md += `| Breach baseline | ${formatBreachBaselineUSD(inputs.breachBaseline)} — ${baselineSource ? `[${baselineLabel}](${baselineSource})` : baselineLabel} |\n`
    md += `| Migration cost | ${fmt(migrationCostUSD)} (${migrationCostOverrideUSD === null ? 'suggested scenario value' : 'learner-entered'}) |\n`
    md += `| Delay premium | ${fmt(profile.delayPremiumPerYear)}/year (analyst assumption) |\n`
    md += `| Discount rate | ${discountRatePct}% (learner-adjustable assumption) |\n`
    md += `| Stored-data / HNDL assumptions | ${inputs.baseYearsOfData} years / ${inputs.hndlFactorPct}% |\n`
    md += `| Data class / assumed shelf life | ${DATA_SENSITIVITY_LABELS[dataSensitivityClass]} / ${shelfLifeYears} years |\n`
    md += `| Verified consequence effective year | ${consequenceIncluded ? verifiedEffectiveYear : 'not included'} |\n`
    md += `| Verified consequence scope | ${consequenceIncluded ? `${selectedIndustry} / ${country}` : 'not included'} |\n`
    md += `| Verified consequence source | ${includedSource.replace(/[\r\n]+/g, ' ').replaceAll('|', '\\|') || 'none included'} |\n\n`
    if (migrationCostRecon) {
      md += `Assessment-profile migration estimate: ${fmt(migrationCostRecon.assessmentCost)} (${migrationCostRecon.recon.verdict} with the industry baseline).\n\n`
    }
    md += `## Year-by-year (cumulative NPV)\n\n`
    md += `| Year | Migrate Now | Delay ${formatDuration(delayYears, 'yr')} | Δ |\n|---|---|---|---|\n`
    nowResult.rows.forEach((row, i) => {
      const delayed = delayedResult.rows[i]
      md += `| ${row.year} | ${fmt(row.cumulativeTotal)} | ${fmt(delayed.cumulativeTotal)} | ${fmt(delayed.cumulativeTotal - row.cumulativeTotal)} |\n`
    })
    md += `\n*Illustrative financial scenario, not a forecast or investment recommendation. GRI 2025 expert-survey bands are interpolated by this model. Migration cost, delay premium and most data shelf lives are assumptions. No framework-derived fine is included automatically; only the learner-entered, organization-verified consequence above enters the arithmetic.*\n`
    return md
  }, [
    selectedIndustry,
    breachBaselineProvenance,
    delayYears,
    annualBreachProbPct,
    probabilityRecord,
    migrationDurationYears,
    mandate,
    mandateLabel,
    moscaVerdict,
    crossover,
    currentYear,
    migrationCostUSD,
    migrationCostOverrideUSD,
    profile.delayPremiumPerYear,
    discountRatePct,
    dataSensitivityClass,
    shelfLifeYears,
    verifiedEffectiveYear,
    consequenceIncluded,
    includedSource,
    country,
    nowResult,
    delayedResult,
    costOfInaction,
    inputs,
    migrationCostRecon,
  ])

  const exportCsv = useMemo(() => {
    const rows: (string | number)[][] = [
      [`PQC Cost of Inaction — ${selectedIndustry}`],
      [
        'Year',
        'Migrate Now — Migration (discounted USD)',
        'Migrate Now — Breach (discounted USD)',
        'Migrate Now — Consequence (discounted USD)',
        'Migrate Now — Cumulative NPV (USD)',
        `Delay ${delayYears} yr — Migration (discounted USD)`,
        `Delay ${delayYears} yr — Breach (discounted USD)`,
        `Delay ${delayYears} yr — Consequence (discounted USD)`,
        `Delay ${delayYears} yr — Cumulative NPV (USD)`,
        'Incremental Cumulative NPV (USD)',
      ],
    ]
    nowResult.rows.forEach((row, i) => {
      const delayed = delayedResult.rows[i]
      rows.push([
        row.year,
        Math.round(row.migration),
        Math.round(row.breach),
        Math.round(row.penalty),
        Math.round(row.cumulativeTotal),
        Math.round(delayed.migration),
        Math.round(delayed.breach),
        Math.round(delayed.penalty),
        Math.round(delayed.cumulativeTotal),
        Math.round(delayed.cumulativeTotal - row.cumulativeTotal),
      ])
    })
    return rowsToSpreadsheetCsv(rows)
  }, [selectedIndustry, delayYears, nowResult.rows, delayedResult.rows])

  // Every input back at its starting value, for one industry: the Hub sample, or the assessment's own.
  const startFrom = (industry: string) => {
    setSelectedIndustry(industry)
    setDelayYears(2)
    setAnnualBreachProbPct(DELAY_MODEL_DEFAULTS.annualBreachProbPct)
    setProbabilityAnchorTier('average')
    setAnnualBreachProbabilityOrigin(anchorOrigin('average'))
    setMigrationDurationYears(DELAY_MODEL_DEFAULTS.migrationDurationYears)
    setMigrationCostOverrideUSD(null)
    setDiscountRatePct(DELAY_MODEL_DEFAULTS.discountRatePct)
    setVerifiedAnnualConsequenceUSD(0)
    setVerifiedOneTimeConsequenceUSD(0)
    setVerifiedConsequenceSource('')
    setConfirmedConsequenceScope(null)
  }

  return (
    <div className="space-y-6">
      <ToolStartBar
        loadSample={() => startFrom('Finance & Banking')}
        seedFromAssessment={() => startFrom(data.industry || 'Finance & Banking')}
      />
      {savedInputs && (
        <PreFilledBanner
          sources={['your last saved cost-of-inaction scenario']}
          summary="Restored your last saved cost-of-inaction scenario — adjust the controls below to update it."
        />
      )}
      {/* Controls: on a phone they collapse to one setup row that opens as a sheet. */}
      <SetupSheet
        count={6}
        current={`${selectedIndustry} · ${formatDuration(delayYears, 'yr')} delay`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="text-sm font-medium text-foreground">Industry</div>
            <FilterDropdown
              items={DELAY_COST_PROFILES.map((p) => ({ id: p.industry, label: p.industry }))}
              selectedId={selectedIndustry}
              ariaLabel="Industry"
              onSelect={(industry) => {
                setSelectedIndustry(industry)
                setMigrationCostOverrideUSD(null)
              }}
            />
          </div>
          <PairedSlider
            id="inaction-delay"
            label="Migration delay"
            hint="compare with start now"
            min={1}
            max={8}
            value={delayYears}
            onChange={(n) => setDelayYears(n)}
            suffix="yr"
            formatEnd={(v) => formatDuration(v, 'yr')}
          />
          <div className="space-y-2">
            <PickerField
              id="inaction-org-size"
              label="Organization size"
              options={ORG_SIZE_TIER_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              value={
                ORG_SIZE_TIER_OPTIONS.find(
                  (o) => annualBreachProbPct === ANNUAL_BREACH_PROBABILITY_PCT[o.value]
                )?.value ?? ''
              }
              onChange={(v) => {
                const tier = v as OrgSizeTier
                setAnnualBreachProbPct(ANNUAL_BREACH_PROBABILITY_PCT[tier])
                setProbabilityAnchorTier(tier)
                setAnnualBreachProbabilityOrigin(anchorOrigin(tier))
              }}
            />
            {/* The IRIS tier anchors are fractional (8.7 / 9.3 / 12.8), so an implicit step of 1
              would snap the selected tier to a whole number as soon as the slider was touched. */}
            <PairedSlider
              id="inaction-prob"
              label="Annual breach probability"
              min={0}
              max={25}
              step={0.1}
              value={annualBreachProbPct}
              onChange={(n) => {
                setAnnualBreachProbPct(n)
                setAnnualBreachProbabilityOrigin('learner-assumption')
              }}
              suffix="%"
              formatEnd={(v) => `${v}%`}
            />
          </div>
          {annualBreachProbPct === 0 && (
            <p className="text-sm text-muted-foreground">
              At 0% assumed annual breach probability, expected breach loss is $0 in both scenarios.
              The comparison still includes migration spending and any verified consequences you
              entered.
            </p>
          )}
          <PairedSlider
            id="inaction-migration-duration"
            label="Migration takes"
            min={1}
            max={6}
            value={migrationDurationYears}
            onChange={(n) => setMigrationDurationYears(n)}
            suffix="yr"
            formatEnd={(v) => formatDuration(v, 'yr')}
          />
          <div className="space-y-2">
            <label
              htmlFor="inaction-migration-cost"
              className="text-sm font-medium text-foreground"
            >
              Migration cost (USD)
            </label>
            <input
              id="inaction-migration-cost"
              type="number"
              min={0}
              step={10000}
              value={migrationCostUSD}
              onChange={(e) => setMigrationCostOverrideUSD(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm max-md:min-h-touch"
            />
            <p className="text-xs text-muted-foreground">
              {migrationCostOverrideUSD === null
                ? 'Suggested scenario value; replace it with a reviewed finance estimate.'
                : 'Learner-entered value.'}
            </p>
          </div>
          <PairedSlider
            id="inaction-discount-rate"
            label="Discount rate"
            min={0}
            max={20}
            step={0.5}
            value={discountRatePct}
            onChange={(n) => setDiscountRatePct(n)}
            suffix="%"
            formatEnd={(v) => `${v}%`}
          />
        </div>
      </SetupSheet>

      <Expander
        title="Optional organization-verified consequence"
        className="rounded-lg border border-border bg-muted/20 px-4"
      >
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          No fine, contract loss or certification loss is inferred from the framework list. Enter a
          value only after your legal, compliance or commercial owner has confirmed that it applies
          to this organization and date.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Applies after this year</span>
            <input
              aria-label="Verified consequence effective year"
              type="number"
              min={1}
              max={9999}
              value={verifiedEffectiveYear}
              onChange={(e) => {
                setVerifiedEffectiveYear(Number(e.target.value))
                setConfirmedConsequenceScope(null)
              }}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm max-md:min-h-touch"
            />
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Annual consequence (USD)</span>
            <input
              aria-label="Verified annual consequence"
              type="number"
              min={0}
              step={10000}
              value={verifiedAnnualConsequenceUSD}
              onChange={(e) => {
                setVerifiedAnnualConsequenceUSD(Math.max(0, Number(e.target.value)))
                setConfirmedConsequenceScope(null)
              }}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm max-md:min-h-touch"
            />
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">One-time consequence (USD)</span>
            <input
              aria-label="Verified one-time consequence"
              type="number"
              min={0}
              step={10000}
              value={verifiedOneTimeConsequenceUSD}
              onChange={(e) => {
                setVerifiedOneTimeConsequenceUSD(Math.max(0, Number(e.target.value)))
                setConfirmedConsequenceScope(null)
              }}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm max-md:min-h-touch"
            />
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Source or owner</span>
            <input
              aria-label="Verified consequence source or owner"
              type="text"
              value={verifiedConsequenceSource}
              onChange={(e) => {
                setVerifiedConsequenceSource(e.target.value)
                setConfirmedConsequenceScope(null)
              }}
              placeholder="e.g. Legal memo, 2026-10-01"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm max-md:min-h-touch"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-touch"
            disabled={!consequenceReady}
            onClick={() =>
              setConfirmedConsequenceScope(consequenceIncluded ? null : consequenceScope)
            }
          >
            {consequenceIncluded
              ? 'Remove consequence from scenario'
              : 'Include consequence in this scenario'}
          </Button>
          <p role="status" className="text-sm text-muted-foreground">
            {consequenceIncluded ? 'Included' : 'Excluded'} for {selectedIndustry} · {country}.
            {!consequenceReady && ' Enter an amount, an effective year and an evidence reference.'}
          </p>
        </div>
      </Expander>

      {effectiveBreachOutput && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info size={12} className="shrink-0" />
          {chainedFromSimulator ? (
            <>
              Breach inputs (baseline, harvested data, HNDL exposure) carried over from{' '}
              {breachFromSavedStore
                ? 'your saved Breach Scenario Simulator export'
                : 'the Breach Scenario Simulator'}{' '}
              for {selectedIndustry}.
            </>
          ) : (
            <>
              The Breach Scenario Simulator ran for {effectiveBreachOutput.industry}, not{' '}
              {selectedIndustry} — using the {selectedIndustry} industry baseline instead.
            </>
          )}
        </p>
      )}

      <section
        aria-label="Scenario assumptions"
        className="rounded-lg border border-primary/25 bg-primary/5 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="type-block-title">Scenario assumptions</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setAnnualBreachProbPct(ANNUAL_BREACH_PROBABILITY_PCT[probabilityAnchorTier])
              setAnnualBreachProbabilityOrigin(anchorOrigin(probabilityAnchorTier))
              setMigrationCostOverrideUSD(null)
              setDiscountRatePct(DELAY_MODEL_DEFAULTS.discountRatePct)
              setVerifiedAnnualConsequenceUSD(0)
              setVerifiedOneTimeConsequenceUSD(0)
              setVerifiedConsequenceSource('')
              setConfirmedConsequenceScope(null)
            }}
          >
            Reset financial assumptions
          </Button>
        </div>
        <dl className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="font-semibold text-foreground">Breach baseline</dt>
            <dd>
              {formatBreachBaselineUSD(inputs.breachBaseline)} —{' '}
              {breachBaselineProvenance.source ? (
                <a
                  href={breachBaselineProvenance.source}
                  className="underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {breachBaselineProvenance.label}
                </a>
              ) : (
                breachBaselineProvenance.label
              )}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Breach probability</dt>
            <dd>
              {annualBreachProbPct}% — {probabilityRecord.originLabel}
            </dd>
            <dd className="mt-1">
              Reference anchor: {probabilityRecord.referenceProbabilityPct}% (
              {probabilityAnchorTier};{' '}
              {probabilityRecord.referenceKind === 'source-anchor'
                ? 'historical typical-firm source reference'
                : 'Hub model-derived tier mapping'}
              ).{' '}
              <a
                href={BREACH_PROBABILITY_SOURCE_URL}
                target="_blank"
                rel="noreferrer"
                className="text-primary underline"
              >
                IRIS 2025 {probabilityRecord.referenceFigure}
              </a>{' '}
              applies only to the reference, not an edited or restored input. Neither establishes
              the fictional organization's probability.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">CRQC uncertainty</dt>
            <dd>GRI 2025 expert-survey bands, interpolated by this model</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Stored data / HNDL</dt>
            <dd>
              {inputs.baseYearsOfData} years / {inputs.hndlFactorPct}% (
              {chainedFromSimulator ? 'carried from Step 3' : 'example defaults'})
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Shelf life</dt>
            <dd>
              {shelfLifeYears} years for {DATA_SENSITIVITY_LABELS[dataSensitivityClass]} — modeling
              assumption
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Finance</dt>
            <dd>
              {inputs.horizonYears}-year horizon, {discountRatePct}% discount rate; migration and
              delay premium are scenario assumptions
            </dd>
          </div>
        </dl>
      </section>

      {selectedPersona === 'executive' && (
        <section
          aria-label="Executive decision brief"
          className="rounded-lg border border-primary/30 bg-muted/20 p-4"
        >
          <h2 className="type-block-title">Executive decision brief</h2>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-foreground">Decision being tested</dt>
              <dd className="text-muted-foreground">
                Start migration now or defer its start by {delayYears} year
                {delayYears === 1 ? '' : 's'}, over the same {inputs.horizonYears}-year horizon.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Modeled direction</dt>
              <dd className="text-muted-foreground">
                {nearZero
                  ? 'The two choices are within $1,000 in the central scenario.'
                  : costOfInaction > 0
                    ? `Deferral adds ${fmt(costOfInaction)} in the central scenario.`
                    : `Deferral reduces discounted NPV by ${fmt(Math.abs(costOfInaction))}. Review the expected breach loss and migration timing separately.`}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Largest modeled driver</dt>
              <dd className="text-muted-foreground">
                {largestDriver.label} ({fmt(largestDriver.value)} incremental NPV).
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Before using this result</dt>
              <dd className="text-muted-foreground">
                Replace example costs with finance-reviewed inputs, validate data lifetime and
                breach assumptions, and obtain written confirmation for any legal or commercial
                consequence.
              </dd>
            </div>
          </dl>
        </section>
      )}

      {/* Key metrics (NPV over the horizon): every number says where it came from. */}
      <StatTiles
        title="Key metrics"
        tiles={[
          {
            id: 'migrate-now',
            label: `Migrate Now (${formatDuration(inputs.horizonYears, 'yr')} NPV)`,
            value: fmt(nowResult.total),
            hint: 'Migration + residual HNDL exposure',
            origin: { word: 'Model' },
          },
          {
            id: 'delay',
            label: `Delay ${formatDuration(delayYears, 'yr')} (${formatDuration(inputs.horizonYears, 'yr')} NPV)`,
            value: fmt(delayedResult.total),
            hint: 'Accumulated exposure + delay premium',
            origin: { word: 'Model' },
          },
          {
            id: 'incremental-npv',
            label: 'Incremental NPV of deferral',
            value: fmt(costOfInaction),
            hint: 'Delay scenario minus migrate-now scenario',
            origin: { word: 'Model' },
            // A negative figure is a real result, not an error, and it must be explained rather than
            // left to read as "$0 risk". At a high discount rate with no binding mandate, deferring
            // the migration capex can outweigh the extra breach exposure it buys.
            extra:
              costOfInaction < 0 ? (
                <span className="type-small text-status-warning">
                  Negative: at a {inputs.discountRatePct}% discount rate
                  {!consequenceIncluded && ' and with no verified consequence included'}, deferring
                  the migration spend lowers the total expected discounted cost under these
                  assumptions. That is a financing result, not a safety verdict. Set the discount
                  rate to 0% to inspect undiscounted modeled dollars; that is not the same as an
                  inflation-adjusted real-dollar analysis.
                </span>
              ) : undefined,
          },
          {
            id: 'scenario-range',
            label: 'Range, slow to fast',
            value: `${fmt(scenarioLow)} to ${fmt(scenarioHigh)}`,
            hint: 'Slow and fast GRI survey bands',
            origin: { word: 'Model' },
          },
        ]}
      />

      <div className="rounded-lg border border-border bg-muted/20 p-4 text-sm">
        <h2 className="type-block-title">CRQC scenario range</h2>
        <p className="mt-1 text-muted-foreground">
          Across the GRI expert-survey slow and fast bands, the incremental NPV ranges from{' '}
          <strong className="text-foreground">{fmt(scenarioLow)}</strong> to{' '}
          <strong className="text-foreground">{fmt(scenarioHigh)}</strong>. The headline uses the
          consensus midpoint. This range is scenario uncertainty, not a confidence interval.
        </p>
      </div>

      {/* Mosca's inequality + crossover year */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="glass-panel p-4 border-l-4 border-l-primary">
          <div className="flex items-center gap-2 mb-1">
            <Clock size={14} className="text-primary" />
            <span className="text-xs font-medium text-foreground">Mosca scenario threshold</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {DATA_SENSITIVITY_LABELS[dataSensitivityClass]} must stay secure for {shelfLifeYears}{' '}
            years; migration takes {migrationDurationYears}.{' '}
            {moscaVerdict.alreadyLate ? (
              <>
                In the consensus scenario, the latest-start threshold is already past (
                <strong className="text-status-error">
                  {Math.round(moscaVerdict.latestSafeStartYear)}
                </strong>
                ) for the median CRQC year ({moscaVerdict.crqcYear}). This is not a safe-date
                guarantee.
              </>
            ) : (
              <>
                The consensus-scenario threshold is{' '}
                <strong className="text-primary">
                  {Math.round(moscaVerdict.latestSafeStartYear)}
                </strong>{' '}
                when compared with the median CRQC year ({moscaVerdict.crqcYear}). This is a
                planning scenario, not a safe-date guarantee.
              </>
            )}
          </p>
        </div>
        <div className="glass-panel p-4 border-l-4 border-l-status-error">
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={14} className="text-status-error" />
            <span className="text-xs font-medium text-foreground">Crossover year</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {crossover !== null ? (
              <>
                Delaying {delayYears} year{delayYears !== 1 ? 's' : ''} costs more from{' '}
                <strong className="text-status-error">{crossover}</strong> through the end of this
                {` ${inputs.horizonYears}`}-year horizon.
              </>
            ) : (
              <>
                Within this {inputs.horizonYears}-year horizon, delaying never permanently overtakes
                migrating now.
              </>
            )}
          </p>
        </div>
      </div>

      {/* Cumulative NPV by year, migrate now against delay: the chart and the same figures as a table. */}
      <ChartPanel
        title={`${inputs.horizonYears}-Year Cost Comparison (cumulative NPV)`}
        source="Cumulative NPV calculated from your inputs and assumptions."
        formatValue={fmt}
        bars={
          nowResult.rows.length > 0
            ? [
                {
                  label: `${nowResult.rows[nowResult.rows.length - 1].year} · Migrate Now`,
                  value: Math.round(nowResult.rows[nowResult.rows.length - 1].cumulativeTotal),
                },
                {
                  label: `${delayedResult.rows[delayedResult.rows.length - 1].year} · Delay ${formatDuration(delayYears, 'yr')}`,
                  value: Math.round(
                    delayedResult.rows[delayedResult.rows.length - 1].cumulativeTotal
                  ),
                },
              ]
            : undefined
        }
        table={{
          columns: ['Year', 'Migrate Now', `Delay ${formatDuration(delayYears, 'yr')}`, 'Δ Cost'],
          rows: nowResult.rows.map((row, i) => {
            const delta = delayedResult.rows[i].cumulativeTotal - row.cumulativeTotal
            return [
              row.year,
              fmt(row.cumulativeTotal),
              fmt(delayedResult.rows[i].cumulativeTotal),
              `${delta > 0 ? '+' : ''}${fmt(delta)}`,
            ]
          }),
        }}
      >
        <ul className="mb-2 flex flex-wrap gap-4 type-small" aria-label="Legend">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 rounded-sm bg-primary" />
            Migrate Now
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 rounded-sm bg-status-warning" />
            Delay {formatDuration(delayYears, 'yr')}
          </li>
        </ul>
        <div
          role="img"
          aria-label={`${inputs.horizonYears}-Year Cost Comparison (cumulative NPV)`}
          className="flex items-end gap-2 overflow-x-auto pb-1"
          style={{ height: 180 }}
        >
          {nowResult.rows.map((row, i) => {
            const delayed = delayedResult.rows[i]
            const top = Math.max(
              1,
              ...nowResult.rows.map((r, j) =>
                Math.max(r.cumulativeTotal, delayedResult.rows[j].cumulativeTotal)
              )
            )
            return (
              <div key={row.year} className="flex min-w-8 flex-1 flex-col items-center gap-1">
                <div className="flex h-36 w-full items-end gap-0.5">
                  <div
                    className="flex-1 rounded-t bg-primary"
                    style={{ height: `${Math.max(2, (row.cumulativeTotal / top) * 100)}%` }}
                  />
                  <div
                    className="flex-1 rounded-t bg-status-warning"
                    style={{ height: `${Math.max(2, (delayed.cumulativeTotal / top) * 100)}%` }}
                  />
                </div>
                <span className="type-small text-muted-foreground">{row.year}</span>
              </div>
            )
          })}
        </div>
      </ChartPanel>

      {/* B+ remediation 4.6 (2026-08-10): end in a sentence, not a number.
          "A generated document the user cannot defend is worse than no
          document" — the tool produced correct figures and left the reader to
          work out what they meant. Every value below is read from the same
          computation the panels above render, so the sentence cannot disagree
          with the numbers it is summarizing. */}
      <div className="glass-panel border-l-4 border-l-primary p-4">
        <h2 className="type-block-title mb-1">What this is telling you</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {nearZero ? (
            <>
              At the displayed precision, waiting {delayYears} year{delayYears === 1 ? '' : 's'}{' '}
              does not materially change the {inputs.horizonYears}-year NPV in the central scenario.
            </>
          ) : costOfInaction > 0 ? (
            <>
              Waiting {delayYears} year{delayYears === 1 ? '' : 's'} adds approximately{' '}
              <strong className="text-foreground">{fmt(costOfInaction)}</strong> over{' '}
              {inputs.horizonYears} years in the central scenario. The largest modeled driver is{' '}
              {largestDriver.label}.
            </>
          ) : (
            <>
              Waiting {delayYears} year{delayYears === 1 ? '' : 's'} lowers discounted NPV by
              approximately{' '}
              <strong className="text-foreground">{fmt(Math.abs(costOfInaction))}</strong> because
              spending is deferred under these assumptions. Review the breach-loss and consequence
              estimates separately before making a decision.
            </>
          )}{' '}
          The Mosca date shown above is a threshold under assumed data shelf life, migration time
          and the GRI consensus scenario; validate all three before using it in a decision.
        </p>
      </div>

      {/* Cost breakdown for delayed scenario */}
      <div className="glass-panel p-4 border-l-4 border-l-status-warning space-y-3">
        <h2 className="type-block-title">
          Delay {formatDuration(delayYears, 'yr')} — Cost Breakdown (
          {formatDuration(inputs.horizonYears, 'yr', { prose: true })} NPV)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Migration (with delay premium)</p>
            <p className="font-semibold text-foreground">{fmt(delayedResult.totalMigration)}</p>
            <p className="text-xs text-muted-foreground">
              Base {fmt(migrationCostUSD)} + {fmt(profile.delayPremiumPerYear * delayYears)}{' '}
              premium, discounted
            </p>
            {migrationCostRecon && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {migrationCostRecon.lowConfidence
                  ? 'Assessment profile too thin for a reliable second estimate.'
                  : migrationCostRecon.recon.verdict === 'aligned'
                    ? `Consistent with your assessment profile (${fmt(migrationCostRecon.assessmentCost)}).`
                    : `Your assessment profile estimates ${fmt(migrationCostRecon.assessmentCost)} — ${migrationCostRecon.recon.ratio.toFixed(1)}× different from the industry baseline.`}
              </p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Expected breach loss</p>
            <p className="font-semibold text-status-error">{fmt(delayedResult.totalBreach)}</p>
            <p className="text-xs text-muted-foreground">
              Full exposure while unmigrated, ramping to a residual HNDL tail (already-harvested
              data only) once migration completes
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Verified consequence</p>
            <p className="font-semibold text-status-warning">{fmt(delayedResult.totalPenalty)}</p>
            <p className="text-xs text-muted-foreground">
              {consequenceIncluded ? (
                <>
                  Learner-entered amounts apply while migration remains incomplete after{' '}
                  {verifiedEffectiveYear}. Source/owner: {includedSource}.
                </>
              ) : (
                <>
                  $0 by default. The {mandate.deadlineYear} date shown elsewhere (
                  {mandate.driverName}) is planning context only and does not prove a fine or
                  contract loss applies.
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Methodology */}
      <Expander
        title={
          <span className="inline-flex items-center gap-2">
            <Info size={14} className="text-muted-foreground" />
            How this is calculated
          </span>
        }
        className="glass-panel px-4"
      >
        <div className="mt-3 text-xs text-muted-foreground space-y-2">
          <p>
            <strong>Breach loss:</strong> the same probability-weighted model as the Breach Scenario
            Simulator — a blend of &quot;no CRQC exists&quot; and &quot;CRQC exists&quot; outcomes.
            Each projected year is weighted by the probability, from the GRI 2025 survey&apos;s
            arrival curve, that a CRQC <em>exists by then</em> — not merely that one arrives in that
            particular year, since a machine built in 2032 is still there in 2040. HNDL exposure
            decays with {DATA_SENSITIVITY_LABELS[dataSensitivityClass]}&apos;s {shelfLifeYears}-year
            shelf life, measured at the moment the data would be decrypted rather than today: that
            is what migrating early buys you, because a corpus frozen well before a CRQC arrives has
            aged out of its own shelf life by the time anyone can read it. Applied at your{' '}
            {annualBreachProbPct}% annual breach probability.{' '}
            {chainedFromSimulator
              ? 'Inputs carried over from the Breach Scenario Simulator step.'
              : `Defaults: ${DELAY_MODEL_DEFAULTS.baseYearsOfData} years of harvested data, ${DELAY_MODEL_DEFAULTS.hndlFactorPct}% HNDL exposure.`}
          </p>
          <p>
            <strong>Migrating now is not zero-risk:</strong> data harvested before you migrate stays
            decryptable, so a residual HNDL tail persists after migration — exposure ramps down over
            the {migrationDurationYears}-year migration window rather than switching off instantly.
            For this educational scenario, the vulnerable corpus stops growing when migration
            begins; a real staged migration may keep creating quantum-vulnerable ciphertext on
            legacy systems.
          </p>
          <p>
            <strong>Planning date context:</strong>{' '}
            {mandate.mandateType === 'HARD'
              ? `a candidate requirement record (${mandate.driverName}), not a legal determination`
              : mandate.mandateType === 'SOFT'
                ? `guidance, not a binding mandate (${mandate.driverName})`
                : 'no framework or country mandate applies to this industry'}{' '}
            — {mandate.deadlineYear}{' '}
            {mandate.driverSource === 'planning-anchor'
              ? 'is a NIST IR 8547 planning anchor (final NIST guidance).'
              : 'is derived from the cited compliance/timeline record, but its applicability and effective date still require review.'}{' '}
            No dollar consequence is inferred from that record. If you enter a verified consequence,
            it applies only while migration remains incomplete after the effective year you
            supplied.
          </p>
          <p>
            <strong>Mosca&apos;s inequality:</strong> shelf life + migration time compared against
            the median CRQC year ({moscaVerdict.crqcYear}, GRI 2025 consensus scenario). The slow,
            consensus and fast curves interpolate expert-survey probability bands; they are not
            predictions or confidence intervals.
          </p>
          <p>
            <strong>NPV:</strong> cash flows are discounted at the learner-adjustable{' '}
            {inputs.discountRatePct}% rate over {inputs.horizonYears} years. Migration capex is
            modeled as one payment when migration starts; it is not spread across the program.
          </p>
          <p className="italic">
            Illustrative financial scenario, not a forecast, actuarial opinion or investment
            recommendation. Migration cost, delay premium and most data shelf lives are assumptions.
            Pair the export with reviewed finance, legal and technical inputs before making a
            decision.
          </p>
        </div>
      </Expander>

      <ExportableArtifact
        title="Cost of Inaction — Export"
        exportData={exportMarkdown}
        csvData={exportCsv}
        filename="pqc-cost-of-inaction"
        formats={['markdown', 'csv', 'pdf', 'docx']}
        onExport={() =>
          addExecutiveDocument({
            id: `cost-of-inaction-${Date.now()}`,
            moduleId: 'pqc-business-case',
            type: 'cost-of-inaction',
            title: `Cost of Inaction — ${selectedIndustry} (${formatDateStamp(new Date())})`,
            data: exportMarkdown,
            inputs: {
              selectedIndustry,
              delayYears,
              annualBreachProbPct,
              annualBreachProbabilityOrigin,
              probabilityAnchorTier,
              migrationDurationYears,
              migrationCostOverrideUSD,
              discountRatePct,
              verifiedEffectiveYear,
              verifiedAnnualConsequenceUSD,
              verifiedOneTimeConsequenceUSD,
              verifiedConsequenceSource,
              confirmedConsequenceScope,
              scenario: scenarioRecord,
            },
            output: outputPayload,
            createdAt: Date.now(),
          })
        }
      >
        <p className="text-sm text-muted-foreground">
          Export the cost-of-inaction analysis as markdown, PDF, or DOCX. It is also saved to your
          Command Center Risk Artifacts.
        </p>
      </ExportableArtifact>
    </div>
  )
}
