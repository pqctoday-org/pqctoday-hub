// SPDX-License-Identifier: AGPL-3.0-only
import {
  BREACH_SCENARIO_READER_METHOD,
  BREACH_SCENARIO_EARLY_ACTION,
  breachScenarioMethodMarkdown,
} from '@/utils/breachScenarioReaderMethod'
import { rowsToCsv } from '@/services/export/csvExport'
import React, { useState, useMemo, useEffect } from 'react'
import { AlertTriangle, Info, TrendingUp, Shield } from 'lucide-react'
import {
  BreachCostModel,
  type BreachScenarioInputs,
} from '@/components/PKILearning/common/executive'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { complianceFrameworks } from '@/data/complianceData'
import { matchesIndustry } from '@/data/industryMatch'
import { threatsData } from '@/data/threatsData'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ForgeryRiskPanel } from './ForgeryRiskPanel'
import type { BreachOutput } from '../types'
import {
  DATA_SENSITIVITY_LABELS,
  DATA_SHELF_LIFE_YEARS,
  type DataSensitivityClass,
} from '@/utils/breachCostModel'
import {
  describeIndustryBreachBaseline,
  formatBreachBaselineUSD,
  getIndustryBreachBaselineSourceId,
} from '@/data/roiBaselines'
import { resolveIndustryBreachBaseline } from '@/utils/roiMath'
import {
  probabilityProvenance,
  probabilityProvenanceMarkdown,
  restoredProbabilityOrigin,
} from '@/utils/breachProbabilityOrigin'
import { formatDateStamp } from '@/lib/format'

function fmtCurrency(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

import { ORG_SIZE_TIER_OPTIONS } from '@/data/orgSizeTiers'
import { BREACH_INDUSTRIES as AVAILABLE_INDUSTRIES } from '@/components/BusinessCenter/lib/breachIndustries'

interface BreachScenarioSimulatorProps {
  initialModelInput?: string
  initialAssumptions?: Record<string, number>
  initialChoices?: Record<string, string>
  initialTier?: string
  onOutput?: (output: BreachOutput) => void
}

export const BreachScenarioSimulator: React.FC<BreachScenarioSimulatorProps> = ({
  initialModelInput,
  initialAssumptions,
  initialChoices,
  initialTier,
  onOutput,
}) => {
  const data = useExecutiveModuleData()
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  // Restore the last-saved scenario so the tool round-trips instead of
  // resetting to the assessment default on every visit. Previously only
  // `selectedIndustry` was saved/restored — the model's other 7 sliders
  // (severity, years-of-data, org size, HNDL factor, planning horizon,
  // discount rate, migration duration, region) reset to defaults on every
  // remount even though `industry` correctly persisted, live-verified.
  type SavedBreachScenarioInputs = { selectedIndustry: string } & Partial<BreachScenarioInputs>
  const storedInputs = useSavedArtifactInputs<SavedBreachScenarioInputs>('breach-scenario')
  const savedInputs = initialAssumptions
    ? {
        ...initialAssumptions,
        selectedIndustry: initialChoices?.selectedIndustry ?? '',
        orgSizeTier: ORG_SIZE_TIER_OPTIONS.find((option) => option.value === initialTier)?.value,
        region: initialChoices?.region === 'us' ? ('us' as const) : ('global' as const),
        dataSensitivityClass: (Object.keys(DATA_SENSITIVITY_LABELS) as DataSensitivityClass[]).find(
          (value) => value === initialChoices?.dataSensitivityClass
        ),
        annualBreachProbabilityOrigin:
          initialAssumptions.annualBreachProbPct !== undefined
            ? ('learner-assumption' as const)
            : undefined,
      }
    : initialModelInput === undefined
      ? storedInputs
      : undefined
  const [selectedIndustry, setSelectedIndustry] = useState(() => {
    const initial = initialModelInput || savedInputs?.selectedIndustry || data.industry
    return (
      AVAILABLE_INDUSTRIES.find((industry) => industry === initial) ??
      AVAILABLE_INDUSTRIES.find((industry) => matchesIndustry(industry, initial)) ??
      'Other'
    )
  })
  const [sampleRevision, setSampleRevision] = useState(0)
  const [sampleInputs, setSampleInputs] = useState<Partial<BreachScenarioInputs> | undefined>()
  const [modelInputs, setModelInputs] = useState<BreachScenarioInputs | null>(null)
  const baselineProvenance = useMemo(
    () => describeIndustryBreachBaseline(selectedIndustry),
    [selectedIndustry]
  )
  const [breachCosts, setBreachCosts] = useState<{
    classicalCost: number
    quantumCost: number
    delta: number
    pCrqc: number
    quantumALE: number
    latestSafeStartYear: number
    alreadyLate: boolean
    dataSensitivityClass: DataSensitivityClass
    yearsOfData: number
    hndlFactorPct: number
    annualBreachProbPct: number
  } | null>(null)

  const loadSample = () => {
    setBreachCosts(null)
    setModelInputs(null)
    setSelectedIndustry('Finance & Banking')
    setSampleInputs({
      breachScale: 1,
      yearsOfData: 5,
      orgSizeTier: 'average',
      annualBreachProbPct: 10,
      annualBreachProbabilityOrigin: 'learner-assumption',
      hndlFactorPct: 50,
      dataSensitivityClass: 'general-pii',
      planningHorizonYears: 10,
      discountRateAnnual: 0.03,
      migrationDurationYears: 3,
      region: 'global',
    })
    setSampleRevision((n) => n + 1)
  }
  // The assessment's own industry, with the model's inputs back at their starting values.
  const seedFromAssessment = () => {
    const initial = data.industry
    setBreachCosts(null)
    setModelInputs(null)
    setSelectedIndustry(
      AVAILABLE_INDUSTRIES.find((industry) => industry === initial) ??
        AVAILABLE_INDUSTRIES.find((industry) => matchesIndustry(industry, initial)) ??
        'Other'
    )
    setSampleInputs({})
    setSampleRevision((n) => n + 1)
  }

  const changeIndustry = (industry: string) => {
    if (industry === selectedIndustry) return
    setBreachCosts(null)
    setModelInputs(null)
    setSelectedIndustry(industry)
  }
  const scenarioFrameworks = useMemo(
    () =>
      complianceFrameworks.filter(
        (framework) =>
          framework.industries.length === 0 ||
          framework.industries.some((industry) => matchesIndustry(industry, selectedIndustry))
      ),
    [selectedIndustry]
  )

  const findings = useMemo(() => {
    if (!breachCosts) return []

    const items: string[] = []

    items.push(
      `Under the GRI 2025 consensus survey band (interpolated by this model), a CRQC (cryptographically relevant quantum computer) is modeled with a ${Math.round(breachCosts.pCrqc * 100)}% scenario weight within the planning horizon — the scenario-weighted expected annual loss for the ${selectedIndustry} sector is ${fmtCurrency(breachCosts.quantumALE)}.`
    )

    if (breachCosts.alreadyLate) {
      items.push(
        `Migration is already overdue: it should have started by ${Math.round(breachCosts.latestSafeStartYear)} to keep the selected data class protected through the median CRQC arrival year.`
      )
    } else {
      items.push(
        `Migration should start no later than ${Math.round(breachCosts.latestSafeStartYear)} to keep the selected data class protected through the median CRQC arrival year (Mosca's theorem: shelf life + migration time ≤ time until CRQC).`
      )
    }

    if (breachCosts.delta > 5_000_000) {
      items.push(
        `If a CRQC already existed, the additional quantum risk exposure would exceed $5M — but that figure alone overstates near-term urgency versus the probability-weighted number above.`
      )
    }

    const sectorThreats = threatsData.filter(
      (threat) =>
        (threat.criticality === 'Critical' || threat.criticality === 'High') &&
        matchesIndustry(threat.industry, selectedIndustry)
    ).length
    items.push(
      `The Hub threat catalogue lists ${sectorThreats} high or critical ${sectorThreats === 1 ? 'entry that applies' : 'entries that apply'} to ${selectedIndustry}, based on the Hub’s sector groups and including cross-industry entries.`
    )

    if (data.country && data.migrationDeadlineYear) {
      const yearsRemaining = data.migrationDeadlineYear - new Date().getFullYear()
      if (yearsRemaining >= 0 && yearsRemaining <= 3) {
        const milestone = data.migrationDeadlineBinding ? 'a binding milestone' : 'a milestone'
        items.push(
          `Assessment context for ${data.country}: the timeline records ${milestone} in ${data.migrationDeadlineYear}. Check its scope against the selected scenario before using it to set a deadline.`
        )
      }
    }

    return items
  }, [
    breachCosts,
    selectedIndustry,
    data.country,
    data.migrationDeadlineYear,
    data.migrationDeadlineBinding,
  ])

  const exportMarkdown = useMemo(() => {
    if (!breachCosts) return ''
    let md = `# PQC Breach Scenario — ${selectedIndustry}\n\n`
    md += `**Generated:** ${formatDateStamp(new Date())}\n\n`
    md += `| Metric | Value |\n|--------|-------|\n`
    md += `| Classical breach (per event) | ${fmtCurrency(breachCosts.classicalCost)} |\n`
    md += `| Quantum-enabled breach (per event, if CRQC exists) | ${fmtCurrency(breachCosts.quantumCost)} |\n`
    md += `| Additional quantum risk (if CRQC exists) | ${fmtCurrency(breachCosts.delta)} |\n`
    md += `| Probability CRQC exists within horizon | ${Math.round(breachCosts.pCrqc * 100)}% |\n`
    md += `| Probability-weighted expected annual loss | ${fmtCurrency(breachCosts.quantumALE)} |\n`
    md += `| Latest safe migration start year | ${Math.round(breachCosts.latestSafeStartYear)} |\n\n`
    if (modelInputs)
      md += probabilityProvenanceMarkdown(
        probabilityProvenance(
          modelInputs.annualBreachProbPct,
          modelInputs.orgSizeTier,
          restoredProbabilityOrigin(
            modelInputs.annualBreachProbabilityOrigin,
            modelInputs.annualBreachProbPct,
            modelInputs.orgSizeTier,
            true
          )
        )
      )
    if (modelInputs) {
      md += `## Selected model inputs\n\n`
      md += `- Breach severity multiplier: ${modelInputs.breachScale}; region preset: ${modelInputs.region}; migration-duration assumption: ${modelInputs.migrationDurationYears} years.\n`
      md += `- Corpus: ${modelInputs.yearsOfData} years; HNDL exposure: ${modelInputs.hndlFactorPct}%.\n`
      md += `- Data class: ${DATA_SENSITIVITY_LABELS[modelInputs.dataSensitivityClass]}; sample shelf-life preset: ${DATA_SHELF_LIFE_YEARS[modelInputs.dataSensitivityClass]} years; decryption gap: 0 (newest data assumed fresh).\n`
      md += `- Planning horizon: ${modelInputs.planningHorizonYears} years; annual discount rate: ${(modelInputs.discountRateAnnual * 100).toFixed(2)}%.\n\n`
    }
    md += breachScenarioMethodMarkdown()
    if (findings.length > 0) {
      md += `## Key findings\n\n`
      for (const f of findings) md += `- ${f}\n`
      md += `\n`
    }
    const { label, source } = baselineProvenance
    md += `*Starting breach benchmark: ${formatBreachBaselineUSD(resolveIndustryBreachBaseline(selectedIndustry))} — ${source ? `[${label}](${source})` : label}. Quantum likelihood uses the Global Risk Institute Quantum Threat Timeline 2025.*\n`
    return md
  }, [breachCosts, selectedIndustry, baselineProvenance, findings, modelInputs])

  // Shared with the export below (`output:`) so Board Pitch Builder can read
  // the same numbers whether it's chained live via props (in the linear
  // wizard) or reads the last saved artifact (Simulation, Business Center).
  const outputPayload: BreachOutput | null = useMemo(
    () =>
      breachCosts
        ? {
            industry: selectedIndustry,
            classicalCostUSD: breachCosts.classicalCost,
            breachBaselineSourceId: getIndustryBreachBaselineSourceId(selectedIndustry),
            quantumCostUSD: breachCosts.quantumCost,
            deltaUSD: breachCosts.delta,
            pCrqc: breachCosts.pCrqc,
            quantumALEUSD: breachCosts.quantumALE,
            latestSafeStartYear: breachCosts.latestSafeStartYear,
            alreadyLate: breachCosts.alreadyLate,
            dataSensitivityClass: breachCosts.dataSensitivityClass,
            yearsOfData: breachCosts.yearsOfData,
            hndlFactorPct: breachCosts.hndlFactorPct,
            annualBreachProbPct: breachCosts.annualBreachProbPct,
            probabilityProvenance: modelInputs
              ? probabilityProvenance(
                  modelInputs.annualBreachProbPct,
                  modelInputs.orgSizeTier,
                  restoredProbabilityOrigin(
                    modelInputs.annualBreachProbabilityOrigin,
                    modelInputs.annualBreachProbPct,
                    modelInputs.orgSizeTier,
                    true
                  )
                )
              : undefined,
          }
        : null,
    [breachCosts, selectedIndustry, modelInputs]
  )

  useEffect(() => {
    if (onOutput && outputPayload) onOutput(outputPayload)
  }, [onOutput, outputPayload])

  return (
    <div className="space-y-8">
      {/* Industry selector */}
      <div className="glass-panel p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <span className="text-sm font-medium text-foreground shrink-0">Industry Sector:</span>
          <FilterDropdown
            noContainer
            selectedId={selectedIndustry}
            onSelect={changeIndustry}
            items={AVAILABLE_INDUSTRIES.map((ind) => ({ id: ind, label: ind }))}
            ariaLabel="Industry sector"
            hideDefaultOption
          />
          {savedInputs ? (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Info size={12} />
              Restored from your last saved scenario
            </span>
          ) : (
            data.isAssessmentComplete &&
            data.industry && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Info size={12} />
                Pre-selected from your assessment
              </span>
            )
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ToolStartBar loadSample={loadSample} seedFromAssessment={seedFromAssessment} />
        <p className="text-sm text-muted-foreground">
          Sample assumptions: 10% annual breach probability, 50% HNDL exposure and a three-year
          migration. Change the duration and explain how it changes the latest start year before
          using the result to prioritize work.
        </p>
      </div>
      {/* Breach Cost Model */}
      <BreachCostModel
        key={sampleRevision}
        industry={selectedIndustry}
        initialValues={sampleInputs ?? savedInputs}
        onCostCalculated={setBreachCosts}
        onInputsChanged={setModelInputs}
      />

      {/* Summary Panel */}
      {breachCosts && (
        <div className="glass-panel p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={20} className="text-status-warning" />
            <h3 className="text-lg font-bold text-foreground">Key Findings</h3>
          </div>
          <div className="space-y-2">
            {findings.map((finding, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-primary font-bold text-sm shrink-0 mt-0.5">&bull;</span>
                <p className="text-sm text-foreground/80">{finding}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* What This Means */}
      {breachCosts && (
        <div className="glass-panel p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-primary" />
            <h3 className="text-lg font-bold text-foreground">
              What This Means for Your Business Case
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={16} className="text-status-error" />
                <p className="text-sm font-medium text-foreground">Cost of Inaction</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Under HNDL (Harvest Now, Decrypt Later), encrypted data using quantum-vulnerable key
                establishment could be captured today and decrypted later if a CRQC arrives before
                its secrecy lifetime expires. Each year of delay adds another year of potentially
                exposed ciphertext.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Shield size={16} className="text-status-success" />
                <p className="text-sm font-medium text-foreground">Value of Early Action</p>
              </div>
              <p className="text-xs text-muted-foreground">{BREACH_SCENARIO_EARLY_ACTION}</p>
            </div>
          </div>
          {scenarioFrameworks.length > 0 && (
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">Compliance context:</strong> The catalogue lists{' '}
                {scenarioFrameworks.length} compliance references for {selectedIndustry} and general
                use. Check each reference’s scope to determine which requirements apply to the
                organization in your scenario.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Signature-forgery risk — the quantum attack class the cost model above cannot represent */}
      {breachCosts && <ForgeryRiskPanel />}

      {breachCosts && (
        <ExportableArtifact
          title="Breach Scenario — Export"
          exportData={exportMarkdown}
          filename="pqc-breach-scenario"
          formats={['markdown', 'csv', 'pdf', 'docx']}
          csvData={rowsToCsv([
            ['Section', 'Metric', 'Value', 'Unit'],
            ['Scenario', 'Industry', selectedIndustry, ''],
            ...Object.entries(modelInputs ?? {}).map(([name, value]) => [
              'Input',
              name,
              String(value),
              'model input',
            ]),
            ['Result', 'Classical breach per event', breachCosts.classicalCost, 'USD'],
            ['Result', 'Quantum breach per event if CRQC exists', breachCosts.quantumCost, 'USD'],
            ['Result', 'Additional quantum exposure if CRQC exists', breachCosts.delta, 'USD'],
            ['Result', 'CRQC probability within horizon', breachCosts.pCrqc, 'fraction'],
            ['Result', 'Expected annual quantum loss', breachCosts.quantumALE, 'USD/year'],
            [
              'Result',
              'Latest migration start',
              Math.round(breachCosts.latestSafeStartYear),
              'year',
            ],
            ...findings.map((finding) => ['Interpretation', 'Finding', finding, '']),
            ['Method', 'Assumptions and limitations', breachScenarioMethodMarkdown(), ''],
            [
              'Method',
              'Starting breach benchmark',
              baselineProvenance.label,
              baselineProvenance.source ?? '',
            ],
          ])}
          onExport={() =>
            addExecutiveDocument({
              id: `breach-scenario-${Date.now()}`,
              moduleId: 'pqc-business-case',
              type: 'breach-scenario',
              title: `Breach Scenario — ${selectedIndustry} (${formatDateStamp(new Date())})`,
              data: exportMarkdown,
              inputs: { selectedIndustry, ...modelInputs },
              output: outputPayload ?? undefined,
              createdAt: Date.now(),
            })
          }
        >
          <p className="text-sm text-muted-foreground">
            Export the breach scenario as CSV, Markdown, PDF, or DOCX — also saved to your Command
            Center Risk Artifacts.
          </p>
        </ExportableArtifact>
      )}

      {/* How the number is built. Eight interacting parameters produced a
          headline figure with no on-page account of how — and the chain
          changed materially in the 2026-08-10 remediation, so the explanation
          has to describe the model that actually runs. (W4-1.) */}
      {breachCosts && (
        <details className="glass-panel p-4">
          <summary className="cursor-pointer text-sm font-semibold text-foreground">
            How this number is built
          </summary>
          <div className="mt-3 space-y-2 text-xs text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-foreground/80">1. Cost of one breach today (SLE).</strong> The
              model starts with{' '}
              {baselineProvenance.source ? (
                <a
                  href={baselineProvenance.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-foreground"
                >
                  {baselineProvenance.label}
                </a>
              ) : (
                baselineProvenance.label
              )}
              . The severity and geography settings adjust that benchmark. IBM’s total includes
              detection, notification and lost business.
            </p>
            <p>
              <strong className="text-foreground/80">
                2. How much of the harvested corpus still matters.
              </strong>{' '}
              {BREACH_SCENARIO_READER_METHOD.freshness} Selected corpus: {breachCosts.yearsOfData}{' '}
              years; selected shelf-life preset:{' '}
              {DATA_SHELF_LIFE_YEARS[breachCosts.dataSensitivityClass]} years.
            </p>
            <p>
              <strong className="text-foreground/80">3. Quantum amplification.</strong>{' '}
              {BREACH_SCENARIO_READER_METHOD.amplification}
            </p>
            <p>
              <strong className="text-foreground/80">
                4. Weighting by whether a CRQC exists at all.
              </strong>{' '}
              {BREACH_SCENARIO_READER_METHOD.probability} Current modeled horizon value:{' '}
              {Math.round(breachCosts.pCrqc * 100)}%.
            </p>
            <p>
              <strong className="text-foreground/80">5. Present value.</strong>{' '}
              {BREACH_SCENARIO_READER_METHOD.presentValue}
            </p>
            <p className="pt-1 border-t border-border/50">
              Shelf-life presets, exposure settings and scenario curves are planning inputs. Treat
              the output as a structured argument, not a measurement or programme approval.
            </p>
          </div>
        </details>
      )}
    </div>
  )
}
