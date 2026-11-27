// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { Link } from 'react-router'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  Info,
  Settings2,
  Shield,
  Scale,
  Calendar,
  Percent,
  BarChart2,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { Button } from '@/components/ui/button'
import type { ROIOutput } from '../types'
import { ProductCountField } from './ProductCountField'
import {
  EXAMPLE_PRODUCT_COUNT,
  MAX_PRODUCT_COUNT,
  MIN_PRODUCT_COUNT,
  isOwnCount,
  parseProductCount,
  productCountScopeNote,
  productCountSourceLabel,
  restoredCountSource,
  type ProductCountSource,
} from './roiProductCount'
import {
  ANNUAL_BREACH_PROBABILITY_PCT,
  describeIndustryBreachBaseline,
  formatBreachBaselineUSD,
  type OrgSizeTier,
} from '@/data/roiBaselines'
import {
  DEFAULT_COMPLIANCE_INCIDENT_RATE,
  MIGRATION_COST_FLOOR,
  composeQuantumMultiplier,
  computeAnnualBreachSavings,
  computeAnnualComplianceSavings,
  computeROI,
  reconcileEstimates,
  resolveIndustryBreachBaseline,
} from '@/utils/roiMath'

import { sameEstateProfileEstimate } from './sameEstateComparison'
import { formatDateStamp } from '@/lib/format'

const REGULATORY_ASSUMPTIONS_NOTE =
  'The selected framework count, editable penalty amount and fixed incident rate are illustrative scenario assumptions, not an enforcement estimate. The penalty is not a sourced average; this calculation does not establish legal liability or that migration prevents penalties. Zero is the starting scenario input when no amount was saved, not a finding of no liability. Enter a positive amount only as an explicit illustrative assumption.'

const COMPARISON_SCOPE_NOTE =
  'When your own count is confirmed, both comparison methods describe that same fictional estate. Assessment attributes are adopted as assumptions for that estate; its entered count selects the existing scale band. Compare one-time migration costs only, excluding recurring opex and horizon benefits. Agreement is not calibration, accuracy or confidence.'

const PROFILE_FLOOR_NOTE =
  'The assessment-derived calculation returned the sample cost floor. That value alone does not establish whether the profile is incomplete or the estimate is reliable; review the selected scope and assumptions before using it.'

function formatCurrency(amount: number): string {
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(amount)
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(1)}B`
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`
  return `${sign}$${abs.toFixed(0)}`
}

function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${Math.round(value)}%`
}

interface ROIAssumptions {
  /** The learner's own count of systems or products to migrate (never the Hub catalogue size). */
  productsToMigrate: number
  /** Where that count came from; models saved before this marker existed restore as `saved-model`. */
  productsSource: ProductCountSource
  costPerProduct: number
  annualOpexPct: number // % of capex per year
  hndlExposurePct: number
  crqcAttackerUpliftPct: number
  detectionTimelineUpliftPct: number
  /** Organization-size tier driving the default `breachProbability` prior
   *  (Cyentia IRIS 2025). The slider can still override the resulting number. */
  orgSizeTier: OrgSizeTier
  breachProbability: number
  applicableFrameworks: number
  penaltyPerIncident: number
  horizonYears: number
  discountRatePct: number
}

const ORG_SIZE_TIER_OPTIONS: { tier: OrgSizeTier; label: string }[] = [
  { tier: 'smb', label: 'SMB' },
  { tier: 'average', label: 'Average org' },
  { tier: 'fortune1000', label: 'Fortune-1000-class' },
]

interface TornadoRow {
  label: string
  low: number
  high: number
  delta: number
}

interface ROICalculatorProps {
  onOutput?: (output: ROIOutput) => void
}

export const ROICalculator: React.FC<ROICalculatorProps> = ({ onOutput }) => {
  const data = useExecutiveModuleData()
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  const industryBreachBaseline = resolveIndustryBreachBaseline(data.industry)
  const baselineSource = describeIndustryBreachBaseline(data.industry)

  // F13: default applicable frameworks to the mandated subset the user actually
  // faces, not every framework in the industry. Priority:
  //   1) complianceImpacts marked requiresPQC === true from assessment result
  //   2) user's own compliance selections from the assessment
  //   3) fall back to the industry list length if neither is available
  const defaultApplicableFrameworks = useMemo(() => {
    const mandatedCount =
      data.assessmentResult?.complianceImpacts?.filter((c) => c.requiresPQC === true).length ?? 0
    if (mandatedCount > 0) return mandatedCount
    if (data.complianceSelections.length > 0) return data.complianceSelections.length
    // Cold start (no assessment, no compliance selections): don't default to every
    // framework in the industry (170 on this platform inflates the headline ROI).
    return Math.min(data.frameworksByIndustry.length, 5)
  }, [
    data.assessmentResult?.complianceImpacts,
    data.complianceSelections.length,
    data.frameworksByIndustry.length,
  ])

  // Restore the user's last-saved ROI model (whole assumptions blob) so the
  // calculator round-trips instead of resetting to cold-start defaults.
  const savedAssumptions = useSavedArtifactInputs<ROIAssumptions>('roi-model')

  const computeDefaultAssumptions = useCallback(
    (): ROIAssumptions => ({
      productsToMigrate: EXAMPLE_PRODUCT_COUNT,
      productsSource: 'example',
      costPerProduct: 75_000,
      annualOpexPct: 15,
      hndlExposurePct: 50,
      crqcAttackerUpliftPct: 50,
      detectionTimelineUpliftPct: 50,
      // Default prior comes from Cyentia IRIS 2025's organization-size anchors
      // (average org ~9%/yr), replacing the previous unsourced flat 15% —
      // matches the same tiered values BreachCostModel uses.
      orgSizeTier: 'average',
      breachProbability: ANNUAL_BREACH_PROBABILITY_PCT.average,
      applicableFrameworks: defaultApplicableFrameworks,
      penaltyPerIncident: 0,
      horizonYears: 3,
      discountRatePct: 10,
    }),
    [defaultApplicableFrameworks]
  )

  const [assumptions, setAssumptions] = useState<ROIAssumptions>(() => {
    // Merge over fresh defaults (not just `savedAssumptions ?? defaults`) so a
    // model saved before a field was added (e.g. orgSizeTier) still round-trips
    // without a crash or an undefined value reaching the UI.
    const defaults = computeDefaultAssumptions()
    if (!savedAssumptions) return defaults
    const merged = { ...defaults, ...savedAssumptions }
    const savedCount = savedAssumptions.productsToMigrate
    const usable =
      Number.isInteger(savedCount) &&
      savedCount >= MIN_PRODUCT_COUNT &&
      savedCount <= MAX_PRODUCT_COUNT
    // A model saved before the learner could enter a count carries a catalogue-bounded number and no
    // marker: it restores as "from your saved model" and is not read as the learner's inventory.
    return usable
      ? { ...merged, productsSource: restoredCountSource(savedAssumptions.productsSource) }
      : { ...merged, productsToMigrate: defaults.productsToMigrate, productsSource: 'example' }
  })

  // What the learner has typed in the count field. It can be blank or invalid while the figures keep
  // the last valid count in `assumptions.productsToMigrate`.
  const [countText, setCountText] = useState(() => String(assumptions.productsToMigrate))
  const parsedCount = useMemo(() => parseProductCount(countText), [countText])
  // Whether the field has focus: a half-typed entry ("1," on the way to "1,200", or a cleared field)
  // gets no message until the reader leaves the field, so a screen reader is not told of errors that
  // typing a valid number passes through.
  const [countFocused, setCountFocused] = useState(false)
  // The message and aria-invalid; the comparison below waits on any unusable entry.
  const countError =
    !parsedCount.ok && (!parsedCount.incomplete || !countFocused) ? parsedCount.message : null
  const countUsable = parsedCount.ok

  const handleCountTextChange = useCallback((text: string) => {
    setCountText(text)
    const parsed = parseProductCount(text)
    if (parsed.ok) {
      setAssumptions((prev) => ({
        ...prev,
        productsToMigrate: parsed.value,
        productsSource: 'entered',
      }))
    }
  }, [])

  // Confirming keeps the count in use, so the field must show that count too, not whatever unusable
  // text the reader had left in it.
  const confirmRestoredCount = useCallback(() => {
    setAssumptions((prev) => ({ ...prev, productsSource: 'entered' }))
    setCountText(String(assumptions.productsToMigrate))
  }, [assumptions.productsToMigrate])

  // A restored saved model never re-derives from the user's current /migrate +
  // assessment data on its own (the lazy initializer above only runs once) —
  // this gives an explicit way back to fresh, up-to-date computed defaults.
  const resetToComputedDefaults = useCallback(() => {
    const defaults = computeDefaultAssumptions()
    setAssumptions(defaults)
    setCountText(String(defaults.productsToMigrate))
  }, [computeDefaultAssumptions])

  const updateAssumption = useCallback(
    <K extends keyof ROIAssumptions>(key: K, value: ROIAssumptions[K]) => {
      setAssumptions((prev) => ({ ...prev, [key]: value }))
    },
    []
  )

  const selectOrgSizeTier = useCallback((tier: OrgSizeTier) => {
    setAssumptions((prev) => ({
      ...prev,
      orgSizeTier: tier,
      breachProbability: ANNUAL_BREACH_PROBABILITY_PCT[tier],
    }))
  }, [])

  const quantumMultiplier = useMemo(
    () =>
      composeQuantumMultiplier({
        hndlExposurePct: assumptions.hndlExposurePct,
        crqcAttackerUpliftPct: assumptions.crqcAttackerUpliftPct,
        detectionTimelineUpliftPct: assumptions.detectionTimelineUpliftPct,
      }),
    [
      assumptions.hndlExposurePct,
      assumptions.crqcAttackerUpliftPct,
      assumptions.detectionTimelineUpliftPct,
    ]
  )

  const financials = useMemo(() => {
    const {
      productsToMigrate,
      costPerProduct,
      annualOpexPct,
      breachProbability,
      applicableFrameworks,
      penaltyPerIncident,
      horizonYears,
      discountRatePct,
    } = assumptions

    const totalMigrationCost = productsToMigrate * costPerProduct
    const annualOpex = (totalMigrationCost * annualOpexPct) / 100

    const breachCostSavings = computeAnnualBreachSavings({
      breachBaseline: industryBreachBaseline,
      breachProbabilityPct: breachProbability,
      quantumMultiplier,
    })
    const complianceSavings = computeAnnualComplianceSavings({
      frameworkCount: applicableFrameworks,
      penaltyPerIncident,
      incidentRate: DEFAULT_COMPLIANCE_INCIDENT_RATE,
    })

    const roi = computeROI({
      migrationCost: totalMigrationCost,
      annualOpex,
      annualBenefit: breachCostSavings + complianceSavings,
      horizonYears,
      discountRate: discountRatePct / 100,
    })

    return {
      totalMigrationCost,
      breachCostSavings,
      complianceSavings,
      // computeROI's ROIMetrics already includes annualOpex, so we don't
      // re-declare it here (would shadow with TS2783 duplicate-property).
      ...roi,
    }
  }, [assumptions, industryBreachBaseline, quantumMultiplier])

  // The approved same-estate association changes only the profile's scale band.
  // Assessment attributes remain explicit assumptions, not an independently measured inventory.
  const countIsOwn = isOwnCount(assumptions.productsSource) && countUsable
  const hasAssessment = data.isAssessmentComplete && !!data.assessmentResult
  const assessmentDerived = useMemo(
    () =>
      hasAssessment && data.assessmentResult && countIsOwn
        ? sameEstateProfileEstimate(data.assessmentResult, assumptions.productsToMigrate)
        : null,
    [hasAssessment, data.assessmentResult, countIsOwn, assumptions.productsToMigrate]
  )
  const crossCheckWaitsForCount = hasAssessment && !countIsOwn
  const crossCheck = useMemo(() => {
    if (!assessmentDerived || !countIsOwn) return null
    const scenarioCost = assumptions.costPerProduct * assumptions.productsToMigrate
    const assessmentCost = assessmentDerived.migrationCost
    return {
      scenarioCost,
      assessmentCost,
      estate: assessmentDerived,
      lowConfidence: assessmentCost === MIGRATION_COST_FLOOR,
      recon: reconcileEstimates(scenarioCost, assessmentCost),
    }
  }, [assessmentDerived, countIsOwn, assumptions.costPerProduct, assumptions.productsToMigrate])

  useEffect(() => {
    if (onOutput && countUsable && financials.totalCost > 0) {
      onOutput({
        totalCostUSD: financials.totalCost,
        roiPercent: financials.roiPercent,
        paybackMonths: financials.paybackMonths,
        breachCostSavingsUSD: financials.breachCostSavings,
        productsToMigrate: assumptions.productsToMigrate,
        productsSource: assumptions.productsSource,
      })
    }
  }, [
    onOutput,
    countUsable,
    financials.totalCost,
    financials.roiPercent,
    financials.paybackMonths,
    financials.breachCostSavings,
    assumptions.productsToMigrate,
    assumptions.productsSource,
  ])

  // Sensitivity (tornado): vary each input ±30% and measure NPV impact.
  const tornado: TornadoRow[] = useMemo(() => {
    const baseNpv = financials.npv ?? 0
    const recompute = (overrides: Partial<ROIAssumptions>): number => {
      const a = { ...assumptions, ...overrides }
      const totalMigrationCost = a.productsToMigrate * a.costPerProduct
      const annualOpex = (totalMigrationCost * a.annualOpexPct) / 100
      const qm = composeQuantumMultiplier({
        hndlExposurePct: a.hndlExposurePct,
        crqcAttackerUpliftPct: a.crqcAttackerUpliftPct,
        detectionTimelineUpliftPct: a.detectionTimelineUpliftPct,
      })
      const breach = computeAnnualBreachSavings({
        breachBaseline: industryBreachBaseline,
        breachProbabilityPct: a.breachProbability,
        quantumMultiplier: qm,
      })
      const comp = computeAnnualComplianceSavings({
        frameworkCount: a.applicableFrameworks,
        penaltyPerIncident: a.penaltyPerIncident,
        incidentRate: DEFAULT_COMPLIANCE_INCIDENT_RATE,
      })
      const r = computeROI({
        migrationCost: totalMigrationCost,
        annualOpex,
        annualBenefit: breach + comp,
        horizonYears: a.horizonYears,
        discountRate: a.discountRatePct / 100,
      })
      return r.npv ?? 0
    }

    // Whole-number drivers (e.g. horizon years) must stay integers — the NPV loop
    // bound truncates fractional years, which would mis-rank their sensitivity bar.
    const INTEGER_KEYS: ReadonlySet<keyof ROIAssumptions> = new Set(['horizonYears'])
    const vary = (label: string, key: keyof ROIAssumptions): TornadoRow => {
      const base = assumptions[key] as number
      const perturb = (factor: number): number => {
        const v = base * factor
        return INTEGER_KEYS.has(key) ? Math.max(1, Math.round(v)) : v
      }
      const low = recompute({ [key]: perturb(0.7) } as Partial<ROIAssumptions>)
      const high = recompute({ [key]: perturb(1.3) } as Partial<ROIAssumptions>)
      return { label, low: low - baseNpv, high: high - baseNpv, delta: Math.abs(high - low) }
    }

    return [
      vary('Cost per Product', 'costPerProduct'),
      vary('Breach Probability', 'breachProbability'),
      vary('Penalty per Incident', 'penaltyPerIncident'),
      vary('Horizon (years)', 'horizonYears'),
      vary('Discount Rate', 'discountRatePct'),
      vary('Annual Opex %', 'annualOpexPct'),
    ].sort((a, b) => b.delta - a.delta)
  }, [assumptions, financials.npv, industryBreachBaseline])

  const costOfInaction = financials.totalBenefit

  const exportMarkdown = useMemo(() => {
    let md = `# PQC Migration ROI Analysis\n\n`
    md += `**Intended audience:** CFO / CIO / board\n`
    md += `**Industry:** ${data.industry || 'Not specified'}\n`
    if (data.country) md += `**Country:** ${data.country}\n`
    md += `**Generated:** ${formatDateStamp(new Date())}\n\n`
    md += `## Financial Summary\n\n`
    md += `| Metric | Value |\n|--------|-------|\n`
    md += `| Capital Expenditure | ${formatCurrency(financials.totalMigrationCost)} |\n`
    md += `| Annual Opex | ${formatCurrency(financials.annualOpex)} |\n`
    md += `| ${assumptions.horizonYears}-Year Total Cost | ${formatCurrency(financials.totalCost)} |\n`
    md += `| Annual Benefit (gross) | ${formatCurrency(financials.annualBenefit)} |\n`
    md += `| Net Annual Benefit (after opex) | ${formatCurrency(financials.netAnnualBenefit)} |\n`
    md += `| ${assumptions.horizonYears}-Year Cost of Inaction | ${formatCurrency(costOfInaction)} |\n`
    md += `| Payback Period | ${isFinite(financials.paybackMonths) ? `${Math.round(financials.paybackMonths)} months` : 'N/A'} |\n`
    md += `| ${assumptions.horizonYears}-Year ROI | ${formatPercent(financials.roiPercent)} |\n`
    if (financials.npv !== undefined) {
      md += `| NPV @ ${assumptions.discountRatePct}% | ${formatCurrency(financials.npv)} |\n`
    }
    md += `\n## Assumptions\n\n`
    md += `### Investment\n`
    md += `- Systems or products in scenario (your count): ${assumptions.productsToMigrate.toLocaleString('en-US')} (${productCountSourceLabel(assumptions.productsSource)})\n`
    md += `- Capex per product: ${formatCurrency(assumptions.costPerProduct)}\n`
    md += `- **Total capex: ${formatCurrency(financials.totalMigrationCost)}**\n`
    md += `- Annual opex: ${assumptions.annualOpexPct}% of capex = ${formatCurrency(financials.annualOpex)}/year\n\n`
    md += `### Risk Reduction (quantum amplification ${quantumMultiplier.toFixed(2)}× - illustrative)\n`
    md += `- Industry baseline (${data.industry || 'Other'}): ${formatBreachBaselineUSD(industryBreachBaseline)} — ${baselineSource.source ? `[${baselineSource.label}](${baselineSource.source})` : baselineSource.label}\n`
    md += `- HNDL exposure: ${assumptions.hndlExposurePct}%\n`
    md += `- Post-CRQC attacker uplift: ${assumptions.crqcAttackerUpliftPct}%\n`
    md += `- Detection-timeline uplift: ${assumptions.detectionTimelineUpliftPct}%\n`
    const tierLabel =
      ORG_SIZE_TIER_OPTIONS.find((o) => o.tier === assumptions.orgSizeTier)?.label ?? 'Average org'
    const tierProbability = ANNUAL_BREACH_PROBABILITY_PCT[assumptions.orgSizeTier]
    const probabilitySource =
      assumptions.breachProbability === tierProbability
        ? `${tierLabel} default from Cyentia IRIS 2025`
        : `learner scenario assumption; ${tierLabel} default is ${tierProbability}% from Cyentia IRIS 2025`
    md += `- Annual breach probability: ${assumptions.breachProbability}% (${probabilitySource})\n`
    md += `- **Annual savings: ${formatCurrency(financials.breachCostSavings)}**\n\n`
    md += `### Regulatory Exposure — Illustrative Scenario\n`
    md += `- Framework count selected for scenario: ${assumptions.applicableFrameworks} of ${data.frameworksByIndustry.length}\n`
    md += `- Illustrative penalty per incident: ${formatCurrency(assumptions.penaltyPerIncident)}\n`
    md += `- Incident rate: ${Math.round(DEFAULT_COMPLIANCE_INCIDENT_RATE * 100)}% per framework per year (illustrative assumption)\n`
    md += `- **Annual modeled contribution: ${formatCurrency(financials.complianceSavings)}**\n\n`
    md += `${REGULATORY_ASSUMPTIONS_NOTE}\n\n`
    md += `${productCountScopeNote(assumptions.productsSource)}\n\n`
    md += `${COMPARISON_SCOPE_NOTE}\n\n`
    md += `### Financial Modeling\n`
    md += `- Planning horizon: ${assumptions.horizonYears} years\n`
    md += `- Discount rate (WACC): ${assumptions.discountRatePct}%\n`
    md += `- Total gross benefit: ${formatCurrency(financials.totalBenefit)}\n\n`
    if (crossCheck) {
      md += `## Same-estate comparison (one-time migration cost)\n\n`
      md += `Both methods use the same fictional estate of ${crossCheck.estate.count.toLocaleString('en-US')} systems or products. Profile scale band: ${crossCheck.estate.bandLabel} (${crossCheck.estate.details.sysScale}×).\n\n`
      md += `Assessment attributes adopted as assumptions for this estate:\n${crossCheck.estate.assumptions.map((line) => `- ${line}`).join('\n')}\n\n`
      md += `The profile model is coarse and banded, not linear per instance: all counts above 200 share the existing 3× scale factor. A count of 1,000,000 does not imply a calibrated million-instance estimate.\n\n`
      if (crossCheck.lowConfidence) md += `${PROFILE_FLOOR_NOTE}\n\n`
      md += `| Method | One-time migration cost |\n|--------|----------|\n`
      md += `| Per-product model (your count) | ${formatCurrency(crossCheck.scenarioCost)} |\n`
      md += `| Assessment-derived | ${formatCurrency(crossCheck.assessmentCost)} |\n`
      if (!crossCheck.lowConfidence) {
        md += `| Numerical comparison | ${crossCheck.recon.verdict === 'aligned' ? 'Within sample comparison band' : 'Outside sample comparison band'} (${
          crossCheck.recon.ratio === Infinity ? '∞' : `${crossCheck.recon.ratio.toFixed(1)}×`
        }, ${Math.round(crossCheck.recon.spreadPct)}% spread) |\n\n`
      }
    } else if (crossCheckWaitsForCount) {
      md += `## Scenario comparison\n\nNot assessed until you enter your own count of systems or products.\n\n`
    }
    md += `## Sensitivity (NPV impact at ±30%)\n\n`
    md += `| Driver | Low | High | Range |\n|--------|-----|------|-------|\n`
    for (const row of tornado) {
      md += `| ${row.label} | ${formatCurrency(row.low)} | ${formatCurrency(row.high)} | ${formatCurrency(row.delta)} |\n`
    }
    md += `\n*Educational estimate for planning purposes. Regulatory contribution: selected framework count, editable penalty amount and illustrative incident-rate assumptions; not sourced enforcement statistics.*\n`
    md += '\n---\n\n'
    md +=
      '*Aligned to NIST CSWP 39 §2.4 (Resource and Performance Challenges) and §5 (Strategic Plan). https://doi.org/10.6028/NIST.CSWP.39-upd1*\n'
    return md
  }, [
    assumptions,
    financials,
    data.industry,
    data.country,
    data.frameworksByIndustry.length,
    baselineSource,
    industryBreachBaseline,
    quantumMultiplier,
    tornado,
    costOfInaction,
    crossCheck,
    crossCheckWaitsForCount,
  ])

  const primaryTornadoColor = 'hsl(var(--primary))'
  const destructiveTornadoColor = 'hsl(var(--destructive))'

  return (
    <div className="space-y-6">
      {/* Intended audience banner */}
      <div className="bg-primary/5 rounded-lg p-3 border border-primary/30 flex items-start gap-2">
        <Info size={16} className="text-primary shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">Board-ready business case.</strong> Intended audience:
          CFO, CIO, and board. Figures are illustrative estimates; pair with your
          organization&apos;s finance model before seeking approval.
        </p>
      </div>

      {/* Assessment context banner */}
      {data.isAssessmentComplete && (
        <div className="bg-muted/50 rounded-lg p-3 border border-primary/20 flex items-start gap-2">
          <Info size={16} className="text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Defaults are pre-populated from your assessment ({data.industry}
            {data.country ? `, ${data.country}` : ''}). Adjust the sliders below to refine estimates
            for your specific situation.
          </p>
        </div>
      )}

      {savedAssumptions && (
        <PreFilledBanner
          summary="Restored your last saved ROI assumptions — adjust the sliders below to update them, or reset to recompute from your current data."
          onClear={resetToComputedDefaults}
        />
      )}
      {!savedAssumptions &&
        (() => {
          const sources: string[] = []
          if (data.industry) sources.push(`industry (${data.industry})`)
          if (data.riskScore !== null) sources.push('assessment risk score')
          if (data.myFrameworks.length > 0)
            sources.push(
              `${data.myFrameworks.length} framework${data.myFrameworks.length !== 1 ? 's' : ''} from /compliance`
            )
          if (data.criticalThreatCount > 0 && data.industry)
            sources.push(`${data.industryThreats.length} industry threats`)
          if (data.migrationDeadlineYear)
            sources.push(`deadline ${data.migrationDeadlineYear} from /timeline`)
          if (sources.length === 0) return null
          return <PreFilledBanner summary={`ROI defaults pulled from ${sources.join(' + ')}.`} />
        })()}

      {/* Financial Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-6 text-center">
          <DollarSign size={24} className="mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground mb-1">
            Total Cost ({assumptions.horizonYears} yr)
          </p>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(financials.totalCost)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Capex {formatCurrency(financials.totalMigrationCost)} + Opex{' '}
            {formatCurrency(financials.annualOpex * assumptions.horizonYears)}
          </p>
        </div>
        <div className="glass-panel p-6 text-center">
          <TrendingDown size={24} className="mx-auto text-status-warning mb-2" />
          <p className="text-sm text-muted-foreground mb-1">
            Cost of Inaction ({assumptions.horizonYears} yr)
          </p>
          <p className="text-3xl font-bold text-status-warning">{formatCurrency(costOfInaction)}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Expected breach + compliance exposure
          </p>
        </div>
        <div className="glass-panel p-6 text-center">
          <TrendingUp size={24} className="mx-auto text-status-success mb-2" />
          <p className="text-sm text-muted-foreground mb-1">NPV @ {assumptions.discountRatePct}%</p>
          <p
            className={`text-3xl font-bold ${
              (financials.npv ?? 0) >= 0 ? 'text-status-success' : 'text-status-error'
            }`}
          >
            {formatCurrency(financials.npv ?? 0)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {assumptions.horizonYears}-year ROI: {formatPercent(financials.roiPercent)}
          </p>
        </div>
        <div className="glass-panel p-6 text-center">
          <Clock size={24} className="mx-auto text-primary mb-2" />
          <p className="text-sm text-muted-foreground mb-1">Payback Period</p>
          <p className="text-3xl font-bold text-primary">
            {isFinite(financials.paybackMonths)
              ? `${Math.round(financials.paybackMonths)} mo`
              : 'N/A'}
          </p>
          <p className="text-xs text-muted-foreground mt-2">Capex recoup from net benefit</p>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {productCountScopeNote(assumptions.productsSource)} {COMPARISON_SCOPE_NOTE}
      </p>

      {/* ── Investment (Capex + Opex) ── */}
      <details className="glass-panel p-4" open>
        <summary className="text-sm font-semibold text-foreground cursor-pointer flex items-center gap-2">
          <Settings2 size={16} className="text-primary shrink-0" />
          Investment
        </summary>
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProductCountField
              text={countText}
              value={assumptions.productsToMigrate}
              source={assumptions.productsSource}
              error={countError}
              onTextChange={handleCountTextChange}
              onFocusChange={setCountFocused}
              onConfirm={confirmRestoredCount}
            />
            <div>
              <label
                htmlFor="roi-cost-per-product"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Capex per Product
              </label>
              <input
                id="roi-cost-per-product"
                type="range"
                min={25_000}
                max={200_000}
                step={5_000}
                value={assumptions.costPerProduct}
                onChange={(e) => updateAssumption('costPerProduct', parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>$25K</span>
                <span className="text-sm font-mono text-primary">
                  {formatCurrency(assumptions.costPerProduct)}
                </span>
                <span>$200K</span>
              </div>
            </div>
            <div className="md:col-span-2">
              <label
                htmlFor="roi-opex-pct"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Annual Opex (% of capex)
              </label>
              <input
                id="roi-opex-pct"
                type="range"
                min={0}
                max={40}
                step={1}
                value={assumptions.annualOpexPct}
                onChange={(e) => updateAssumption('annualOpexPct', parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0%</span>
                <span className="text-sm font-mono text-primary">
                  {assumptions.annualOpexPct}% ≈ {formatCurrency(financials.annualOpex)}/yr
                </span>
                <span>40%</span>
              </div>
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs font-mono text-muted-foreground">
              Capex: {assumptions.productsToMigrate.toLocaleString('en-US')} systems or products (
              {productCountSourceLabel(assumptions.productsSource)}) ×{' '}
              {formatCurrency(assumptions.costPerProduct)} ={' '}
              <span className="text-primary font-bold">
                {formatCurrency(financials.totalMigrationCost)}
              </span>{' '}
              + Opex {formatCurrency(financials.annualOpex)}/yr × {assumptions.horizonYears} yr ={' '}
              <span className="text-primary font-bold">{formatCurrency(financials.totalCost)}</span>{' '}
              total
            </p>
          </div>
        </div>
      </details>

      {/* ── Same-estate comparison using the existing profile cost model ── */}
      <details className="glass-panel p-4" open>
        <summary className="text-sm font-semibold text-foreground cursor-pointer flex items-center gap-2">
          <Scale size={16} className="text-primary shrink-0" />
          Cross-check vs your assessment
        </summary>
        <div className="mt-4 space-y-3">
          {crossCheck ? (
            <>
              <p className="text-xs text-muted-foreground">
                Both one-time cost estimates use the same fictional estate of{' '}
                {crossCheck.estate.count.toLocaleString('en-US')} systems or products. Assessment
                attributes below are assumptions for this estate, not verified inventory. Agreement
                is not calibration.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-muted/50 rounded-lg p-3 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">
                    Per-product model (your count)
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    {formatCurrency(crossCheck.scenarioCost)}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1 font-mono">
                    {formatCurrency(assumptions.costPerProduct)} ×{' '}
                    {assumptions.productsToMigrate.toLocaleString('en-US')} systems or products
                  </div>
                </div>
                <div className="bg-muted/50 rounded-lg p-3 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">
                    Assessment-derived estimate
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    {formatCurrency(crossCheck.assessmentCost)}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">
                    Count selects scale band {crossCheck.estate.bandLabel} (
                    {crossCheck.estate.details.sysScale}×).
                  </div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground" data-testid="roi-estate-assumptions">
                <p>Assessment attributes adopted as assumptions for this estate:</p>
                <ul className="list-disc pl-5">
                  {crossCheck.estate.assumptions.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <p className="mt-2">
                  The profile model is coarse and banded, not linear per instance. All counts above
                  200 share the existing 3× scale factor, including 1,000,000. No calibrated
                  estimate at that size is established. Recurring opex and horizon benefits are
                  excluded from this one-time comparison.
                </p>
              </div>
              {crossCheck.lowConfidence ? (
                <div className="bg-status-warning/10 rounded-lg p-3 border border-status-warning/30 flex items-start gap-2">
                  <Info size={14} className="text-status-warning shrink-0 mt-0.5" />
                  <p className="text-xs text-foreground/90">
                    {PROFILE_FLOOR_NOTE}{' '}
                    <Link to="/assess" className="text-primary hover:underline">
                      Review assessment inputs
                    </Link>
                  </p>
                </div>
              ) : (
                <div
                  className={`rounded-lg p-3 border flex items-start gap-2 ${
                    crossCheck.recon.verdict === 'aligned'
                      ? 'bg-status-success/10 border-status-success/30'
                      : 'bg-status-warning/10 border-status-warning/30'
                  }`}
                >
                  {crossCheck.recon.verdict === 'aligned' ? (
                    <TrendingUp size={14} className="text-status-success shrink-0 mt-0.5" />
                  ) : (
                    <TrendingDown size={14} className="text-status-warning shrink-0 mt-0.5" />
                  )}
                  <p className="text-xs text-foreground/90">
                    {crossCheck.recon.verdict === 'aligned' ? (
                      <>
                        <strong>Within sample comparison band.</strong> The two methods agree within{' '}
                        {crossCheck.recon.ratio.toFixed(1)}× (
                        {Math.round(crossCheck.recon.spreadPct)}% spread). This describes numerical
                        proximity, not confidence in the assumptions, scope or estimate.
                      </>
                    ) : (
                      <>
                        <strong>Outside sample comparison band.</strong> The two methods differ by{' '}
                        {crossCheck.recon.ratio === Infinity
                          ? '∞'
                          : `${crossCheck.recon.ratio.toFixed(1)}×`}{' '}
                        ({Math.round(crossCheck.recon.spreadPct)}% spread). Review the adopted
                        estate assumptions and the coarse scale bands before using these outputs; a
                        gap alone does not establish which estimate is accurate.
                      </>
                    )}
                  </p>
                </div>
              )}
            </>
          ) : crossCheckWaitsForCount ? (
            <div className="bg-muted/50 rounded-lg p-3 border border-border flex items-start gap-2">
              <Info size={14} className="text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground" data-testid="roi-cross-check-waiting">
                {!countUsable
                  ? 'Not assessed while the count above cannot be used. Enter a whole number of 1 or more to compare it with your assessment.'
                  : assumptions.productsSource === 'saved-model'
                    ? 'Not assessed until you enter your own count. Confirm or change the count of systems or products above to compare it with your assessment.'
                    : 'Not assessed until you enter your own count. Replace the example count of systems or products above to compare it with your assessment.'}
              </p>
            </div>
          ) : (
            <div className="bg-muted/50 rounded-lg p-3 border border-border flex items-start gap-2">
              <Info size={14} className="text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                Run the{' '}
                <Link to="/assess" className="text-primary hover:underline">
                  assessment
                </Link>{' '}
                to adopt its attributes as assumptions for the same fictional estate. This panel
                compares one-time migration costs; it does not establish independent validation.
              </p>
            </div>
          )}
        </div>
      </details>

      {/* ── Risk Reduction (Quantum-decomposed) ── */}
      <details className="glass-panel p-4" open>
        <summary className="text-sm font-semibold text-foreground cursor-pointer flex items-center gap-2">
          <Shield size={16} className="text-primary shrink-0" />
          Risk Reduction
        </summary>
        <div className="mt-4 space-y-4">
          <div className="bg-muted/50 rounded-lg p-3 flex items-start gap-2">
            <Info size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Industry breach baseline ({data.industry || 'Other'}):{' '}
              <span className="font-mono text-foreground font-semibold">
                {formatBreachBaselineUSD(industryBreachBaseline)}
              </span>{' '}
              —{' '}
              {baselineSource.source ? (
                <a
                  href={baselineSource.source}
                  className="underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {baselineSource.label}
                </a>
              ) : (
                baselineSource.label
              )}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="roi-hndl" className="block text-sm font-medium text-foreground mb-2">
                HNDL Exposure
              </label>
              <input
                id="roi-hndl"
                type="range"
                min={0}
                max={100}
                step={1}
                value={assumptions.hndlExposurePct}
                onChange={(e) => updateAssumption('hndlExposurePct', parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0%</span>
                <span className="text-sm font-mono text-primary">
                  {assumptions.hndlExposurePct}%
                </span>
                <span>100%</span>
              </div>
            </div>
            <div>
              <label htmlFor="roi-crqc" className="block text-sm font-medium text-foreground mb-2">
                Post-CRQC Attacker Uplift
              </label>
              <input
                id="roi-crqc"
                type="range"
                min={0}
                max={100}
                step={1}
                value={assumptions.crqcAttackerUpliftPct}
                onChange={(e) =>
                  updateAssumption('crqcAttackerUpliftPct', parseInt(e.target.value))
                }
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0%</span>
                <span className="text-sm font-mono text-primary">
                  {assumptions.crqcAttackerUpliftPct}%
                </span>
                <span>100%</span>
              </div>
            </div>
            <div>
              <label
                htmlFor="roi-detection"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Detection-Timeline Uplift
              </label>
              <input
                id="roi-detection"
                type="range"
                min={0}
                max={100}
                step={1}
                value={assumptions.detectionTimelineUpliftPct}
                onChange={(e) =>
                  updateAssumption('detectionTimelineUpliftPct', parseInt(e.target.value))
                }
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0%</span>
                <span className="text-sm font-mono text-primary">
                  {assumptions.detectionTimelineUpliftPct}%
                </span>
                <span>100%</span>
              </div>
            </div>
          </div>
          <div>
            <label
              htmlFor="roi-breach-probability"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Annual Breach Probability
            </label>
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              {ORG_SIZE_TIER_OPTIONS.map(({ tier, label }) => (
                <Button
                  key={tier}
                  type="button"
                  variant="ghost"
                  onClick={() => selectOrgSizeTier(tier)}
                  className={`h-auto px-2 py-0.5 rounded-full border text-[11px] ${
                    assumptions.orgSizeTier === tier
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'border-border hover:text-foreground'
                  }`}
                >
                  {label} ({ANNUAL_BREACH_PROBABILITY_PCT[tier]}%)
                </Button>
              ))}
            </div>
            <input
              id="roi-breach-probability"
              type="range"
              min={0}
              max={50}
              // 0.1 steps and parseFloat: the IRIS tier anchors are fractional
              // (8.7 / 9.3 / 12.8) and parseInt silently truncated them to
              // integers the moment the slider was touched.
              step={0.1}
              value={assumptions.breachProbability}
              onChange={(e) => updateAssumption('breachProbability', parseFloat(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>0%</span>
              <span className="text-sm font-mono text-primary">
                {assumptions.breachProbability}%
              </span>
              <span>50%</span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              Default reflects the selected organization size — Cyentia IRIS 2025 anchors per
              organization size (Figures 6 and 7 of the report). The tiers sit close together
              because IRIS 2025's finding is that they have converged: small-firm risk has more than
              doubled since 2008 while the largest firms' has fallen. Drag the slider to override.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs font-mono text-muted-foreground">
              {formatBreachBaselineUSD(industryBreachBaseline)} × quantum amp{' '}
              <span className="text-foreground font-bold">{quantumMultiplier.toFixed(2)}×</span> ×{' '}
              {assumptions.breachProbability}% ={' '}
              <span className="text-primary font-bold">
                {formatCurrency(financials.breachCostSavings)}
              </span>
              /year
            </p>
          </div>
        </div>
      </details>

      {/* ── Regulatory Exposure ── */}
      <details className="glass-panel p-4" open>
        <summary className="text-sm font-semibold text-foreground cursor-pointer flex items-center gap-2">
          <Scale size={16} className="text-primary shrink-0" />
          Regulatory Exposure — Illustrative Scenario
        </summary>
        <div className="mt-4 space-y-4">
          <p className="text-xs text-muted-foreground">{REGULATORY_ASSUMPTIONS_NOTE}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="roi-frameworks"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Applicable Frameworks (Scenario Count)
              </label>
              <input
                id="roi-frameworks"
                type="range"
                min={0}
                max={Math.max(data.frameworksByIndustry.length, 1)}
                step={1}
                value={assumptions.applicableFrameworks}
                onChange={(e) => updateAssumption('applicableFrameworks', parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0</span>
                <span className="text-sm font-mono text-primary">
                  {assumptions.applicableFrameworks} of {data.frameworksByIndustry.length}
                </span>
                <span>{data.frameworksByIndustry.length}</span>
              </div>
            </div>
            <div>
              <label
                htmlFor="roi-penalty"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Penalty per Incident (Illustrative Amount)
              </label>
              <input
                id="roi-penalty"
                type="range"
                min={0}
                max={10_000_000}
                step={100_000}
                value={assumptions.penaltyPerIncident}
                onChange={(e) => updateAssumption('penaltyPerIncident', parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>$0</span>
                <span className="text-sm font-mono text-primary">
                  {formatCurrency(assumptions.penaltyPerIncident)}
                </span>
                <span>$10M</span>
              </div>
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs font-mono text-muted-foreground">
              {assumptions.applicableFrameworks} frameworks ×{' '}
              {formatCurrency(assumptions.penaltyPerIncident)} ×{' '}
              {Math.round(DEFAULT_COMPLIANCE_INCIDENT_RATE * 100)}% illustrative incident rate ={' '}
              <span className="text-primary font-bold">
                {formatCurrency(financials.complianceSavings)}
              </span>
              /year
            </p>
          </div>
        </div>
      </details>

      {/* ── Financial Modeling (Horizon + WACC) ── */}
      <details className="glass-panel p-4" open>
        <summary className="text-sm font-semibold text-foreground cursor-pointer flex items-center gap-2">
          <Calendar size={16} className="text-primary shrink-0" />
          Financial Modeling
        </summary>
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="roi-horizon"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Planning Horizon (years)
              </label>
              <input
                id="roi-horizon"
                type="range"
                min={1}
                max={10}
                step={1}
                value={assumptions.horizonYears}
                onChange={(e) => updateAssumption('horizonYears', parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>1 year</span>
                <span className="text-sm font-mono text-primary">
                  {assumptions.horizonYears} years
                </span>
                <span>10 years</span>
              </div>
            </div>
            <div>
              <label
                htmlFor="roi-discount"
                className="block text-sm font-medium text-foreground mb-2 flex items-center gap-1"
              >
                <Percent size={13} className="text-muted-foreground" />
                Discount Rate (WACC)
              </label>
              <input
                id="roi-discount"
                type="range"
                min={0}
                max={20}
                step={1}
                value={assumptions.discountRatePct}
                onChange={(e) => updateAssumption('discountRatePct', parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0%</span>
                <span className="text-sm font-mono text-primary">
                  {assumptions.discountRatePct}%
                </span>
                <span>20%</span>
              </div>
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs font-mono text-muted-foreground">
              {formatCurrency(financials.netAnnualBenefit)}/yr net × {assumptions.horizonYears} yr,
              discounted @ {assumptions.discountRatePct}% ={' '}
              <span
                className={`font-bold ${
                  (financials.npv ?? 0) >= 0 ? 'text-status-success' : 'text-status-error'
                }`}
              >
                NPV {formatCurrency(financials.npv ?? 0)}
              </span>
            </p>
          </div>
        </div>
      </details>

      {/* ── Sensitivity (Tornado Chart) ── */}
      <details className="glass-panel p-4">
        <summary className="text-sm font-semibold text-foreground cursor-pointer flex items-center gap-2">
          <BarChart2 size={16} className="text-primary shrink-0" />
          Sensitivity — NPV impact at ±30%
        </summary>
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={tornado}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
            >
              <XAxis
                type="number"
                tickFormatter={(v: number) => formatCurrency(v)}
                tick={{ fontSize: 11 }}
              />
              <YAxis type="category" dataKey="label" tick={{ fontSize: 11 }} width={140} />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                cursor={{ fill: 'hsl(var(--muted) / 0.3)' }}
              />
              <ReferenceLine x={0} stroke="hsl(var(--border))" />
              <Bar dataKey="low" stackId="t">
                {tornado.map((row, i) => (
                  <Cell
                    key={`low-${i}`}
                    fill={row.low < 0 ? destructiveTornadoColor : primaryTornadoColor}
                  />
                ))}
              </Bar>
              <Bar dataKey="high" stackId="t">
                {tornado.map((row, i) => (
                  <Cell
                    key={`high-${i}`}
                    fill={row.high >= 0 ? primaryTornadoColor : destructiveTornadoColor}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground mt-2">
            Bars show NPV delta when each driver moves ±30% from its current value. Longest bars are
            your most material assumptions — defend them first.
          </p>
        </div>
      </details>

      {/* Methodology note */}
      <details className="glass-panel p-4">
        <summary className="text-sm font-medium text-foreground cursor-pointer">
          Calculation Methodology
        </summary>
        <div className="mt-3 text-sm text-muted-foreground space-y-2">
          <p>
            <strong>Investment:</strong> Capex (your count of systems or products × per-product
            cost) plus annual opex modeled as a % of capex. Typical ongoing opex covers HSM
            maintenance, key rotation, and audit — industry defaults are 10–20% of capex.
          </p>
          <p>
            <strong>Risk reduction:</strong> Selected breach baseline × a composed quantum
            amplification factor × annual breach probability. The amplification factor is 1 plus
            three illustrative scenario components — HNDL exposure (fraction of data at risk of
            retroactive decryption), post-CRQC attacker uplift (new capability ceiling once a CRQC
            exists), and detection-timeline uplift (mean time to detect will lengthen).
          </p>
          <p>
            <strong>Illustrative regulatory contribution:</strong> Selected framework count ×
            editable scenario penalty per incident × a fixed{' '}
            {Math.round(DEFAULT_COMPLIANCE_INCIDENT_RATE * 100)}% illustrative annual incident rate
            per framework. This is a model input, not a sourced probability or enforcement forecast.
          </p>
          <p>
            <strong>NPV:</strong> Σ (netAnnualBenefit / (1 + WACC)^t) − capex, where
            netAnnualBenefit = grossAnnualBenefit − annualOpex.
          </p>
          <p>
            <strong>Payback:</strong> capex / (netAnnualBenefit / 12). Uses annual (not horizon)
            benefit so payback is not understated by the horizon.
          </p>
          <p>
            <strong>Sensitivity:</strong> Each driver is varied ±30% from its current value while
            all others are held constant; the resulting NPV delta indicates which assumption most
            moves the business case.
          </p>
          <p>
            <strong>Qualitative factors not modeled:</strong> Operational efficiency from crypto
            agility, competitive advantage from early PQC adoption, customer trust.
          </p>
          <p>
            <strong>Which costing model this is:</strong> a bottom-up parametric estimate (assets ×
            unit cost) with deterministic ±30% sensitivity. It is one of several model families —
            top-down budget-percentage anchoring, probabilistic Monte-Carlo bands, and
            expert-elicited scenario ranges are the others. Results depend on scope and assumptions.
            Compare methods only after checking their scope, horizon and assumptions; methods can
            share errors, so agreement is not calibrated confidence. Divergence is a prompt to
            examine those assumptions. See the Learn tab&apos;s &ldquo;Choosing a Costing
            Model&rdquo; section for the full comparison.
          </p>
          <p className="text-xs italic mt-2">
            Educational estimates for planning. Pair with your finance function&apos;s discounted
            cash-flow model before committing capital.
          </p>
        </div>
      </details>

      {/* Keep the artifact mounted so its pending autosave observes the current
          guard, rather than flushing the prior valid callback on unmount. */}
      {!countUsable && (
        <p id="roi-export-paused" role="status" className="text-sm text-muted-foreground">
          Reporting paused while the count is being edited. The figures still use the last valid
          count of {assumptions.productsToMigrate.toLocaleString('en-US')} systems or products; they
          do not describe the current entry. Enter a valid count to save, export or publish a new
          result.
        </p>
      )}
      <fieldset
        aria-label="ROI report actions"
        disabled={!countUsable}
        aria-describedby={!countUsable ? 'roi-export-paused' : undefined}
        className="min-w-0"
      >
        <ExportableArtifact
          title="PQC Migration ROI — Export"
          exportData={
            countUsable
              ? exportMarkdown
              : '# ROI report unavailable\n\nEnter a valid count of systems or products before reporting a new result.'
          }
          filename="pqc-roi-analysis"
          formats={['markdown', 'pdf', 'docx']}
          onExport={
            countUsable
              ? () => {
                  addExecutiveDocument({
                    id: `roi-model-${Date.now()}`,
                    moduleId: 'pqc-business-case',
                    type: 'roi-model',
                    title: `PQC ROI Analysis — ${formatDateStamp(new Date())}`,
                    data: exportMarkdown,
                    inputs: assumptions,
                    // Computed totals, distinct from `inputs` (the assumptions) — lets
                    // Board Pitch Builder show real numbers when reached outside the
                    // linear Business Case wizard (Simulation, Business Center), not
                    // just when roiOutput is passed as a live prop.
                    output: {
                      totalCostUSD: financials.totalCost,
                      roiPercent: financials.roiPercent,
                      paybackMonths: financials.paybackMonths,
                      breachCostSavingsUSD: financials.breachCostSavings,
                      productsToMigrate: assumptions.productsToMigrate,
                      productsSource: assumptions.productsSource,
                    },
                    createdAt: Date.now(),
                  })
                }
              : undefined
          }
        >
          <p className="text-sm text-muted-foreground">
            Export the ROI analysis above as markdown, PDF, or DOCX for board distribution. The
            artifact is also saved to your Command Center Risk Artifacts list.
          </p>
        </ExportableArtifact>
      </fieldset>
    </div>
  )
}
