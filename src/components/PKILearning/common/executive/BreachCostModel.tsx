// SPDX-License-Identifier: AGPL-3.0-only
import { BREACH_SCENARIO_READER_METHOD } from '@/utils/breachScenarioReaderMethod'
import React, { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router'
import { AlertTriangle, Sliders, Zap, Info, Clock, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ChartPanel,
  Expander,
  PairedSlider,
  PickerField,
  SetupSheet,
  StatTiles,
} from '@/components/grammar'
import { ORG_SIZE_TIER_OPTIONS } from '@/data/orgSizeTiers'
import { formatDuration, formatMoney as formatCurrency } from '@/lib/format'
import { resolveIndustryBreachBaseline } from '@/utils/roiMath'
import {
  US_VS_GLOBAL_BREACH_COST_MULTIPLIER,
  ANNUAL_BREACH_PROBABILITY_PCT,
  describeIndustryBreachBaseline,
  formatBreachBaselineUSD,
  type OrgSizeTier,
} from '@/data/roiBaselines'
import {
  computeBreachCosts,
  HNDL_MULTIPLIER_CAP,
  DATA_SHELF_LIFE_YEARS,
  DATA_SHELF_LIFE_HAS_CITATION,
  DATA_SENSITIVITY_LABELS,
  type DataSensitivityClass,
} from '@/utils/breachCostModel'
import { computeMoscaVerdict, costOfWaiting } from '@/utils/moscaTheorem'
import {
  anchorOrigin,
  restoredProbabilityOrigin,
  probabilityProvenance,
  BREACH_PROBABILITY_SOURCE_URL,
  type BreachProbabilityOrigin,
} from '@/utils/breachProbabilityOrigin'

/** The full set of scenario sliders below, for restore-on-mount and for
 *  reporting the raw inputs back up (not just the computed costs) so a
 *  caller can persist and later restore all of them, not only `industry`. */
export interface BreachScenarioInputs {
  breachScale: number
  yearsOfData: number
  orgSizeTier: OrgSizeTier
  annualBreachProbPct: number
  annualBreachProbabilityOrigin?: BreachProbabilityOrigin
  hndlFactorPct: number
  dataSensitivityClass: DataSensitivityClass
  planningHorizonYears: number
  discountRateAnnual: number
  migrationDurationYears: number
  region: 'global' | 'us'
}

interface BreachCostModelProps {
  industry?: string
  /** Seeds every slider on mount — omit to use the built-in defaults
   *  (unaffected existing callers keep exactly their current behavior). */
  initialValues?: Partial<BreachScenarioInputs>
  onCostCalculated?: (costs: {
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
  }) => void
  /** All raw slider values, reported on every change — the restorable half
   *  `onCostCalculated` doesn't cover (breachScale, planningHorizonYears,
   *  discountRateAnnual, migrationDurationYears, orgSizeTier, region). */
  onInputsChanged?: (inputs: BreachScenarioInputs) => void
}

/**
 * Print a percentage at the precision actually used in the maths.
 *
 * This line is a "show your working" formula — its only job is to let a reader
 * reconcile the inputs against the result. It used Math.round, which was
 * harmless while every organization-size tier was a whole number. Making the
 * tiers fractional on 2026-08-11 (8.7 / 9.3 / 12.8, read off IRIS 2025 Fig. 7)
 * silently broke it: the default scenario displayed "9%" and computed 9.3%, so
 * the arithmetic on screen no longer came out to the number beside it. Caught
 * reviewing that change, not by any test.
 */
function formatPct(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

const DATA_CLASS_OPTIONS: DataSensitivityClass[] = [
  'general-pii',
  'payment-card',
  'health-record',
  'ip-trade-secret',
  'state-secret',
]

export const BreachCostModel: React.FC<BreachCostModelProps> = ({
  industry = 'Other',
  initialValues,
  onCostCalculated,
  onInputsChanged,
}) => {
  // Scenario inputs. "Breach severity" scales the authoritative industry-average
  // total breach cost, rather than a fabricated flat per-record figure.
  const [breachScale, setBreachScale] = useState(initialValues?.breachScale ?? 1)
  const [yearsOfData, setYearsOfData] = useState(initialValues?.yearsOfData ?? 5)
  // Default prior comes from Cyentia IRIS 2025's organization-size anchors
  // (average org ~9%/yr), not an unsourced flat figure — see roiBaselines.ts.
  const [orgSizeTier, setOrgSizeTier] = useState<OrgSizeTier>(
    initialValues?.orgSizeTier ?? 'average'
  )
  const [probabilityWasUnrecorded] = useState(
    initialValues !== undefined && initialValues.annualBreachProbPct == null
  )
  const [annualBreachProbPct, setAnnualBreachProbPct] = useState(
    initialValues?.annualBreachProbPct ??
      ANNUAL_BREACH_PROBABILITY_PCT[initialValues?.orgSizeTier ?? 'average']
  )
  const [annualBreachProbabilityOrigin, setAnnualBreachProbabilityOrigin] =
    useState<BreachProbabilityOrigin>(() =>
      restoredProbabilityOrigin(
        initialValues?.annualBreachProbabilityOrigin,
        annualBreachProbPct,
        orgSizeTier,
        initialValues?.annualBreachProbPct != null
      )
    )
  const probabilityRecord = probabilityProvenance(
    annualBreachProbPct,
    orgSizeTier,
    annualBreachProbabilityOrigin
  )
  const selectOrgSizeTier = (tier: OrgSizeTier) => {
    setOrgSizeTier(tier)
    setAnnualBreachProbabilityOrigin(anchorOrigin(tier))
    setAnnualBreachProbPct(ANNUAL_BREACH_PROBABILITY_PCT[tier])
  }
  const [hndlFactorPct, setHndlFactorPct] = useState(initialValues?.hndlFactorPct ?? 30)
  const [dataSensitivityClass, setDataSensitivityClass] = useState<DataSensitivityClass>(
    initialValues?.dataSensitivityClass ?? 'general-pii'
  )
  const [planningHorizonYears, setPlanningHorizonYears] = useState(
    initialValues?.planningHorizonYears ?? 10
  )
  const [discountRateAnnual, setDiscountRateAnnual] = useState(
    initialValues?.discountRateAnnual ?? 0.06
  )
  const [migrationDurationYears, setMigrationDurationYears] = useState(
    initialValues?.migrationDurationYears ?? 3
  )
  const [region, setRegion] = useState<'global' | 'us'>(initialValues?.region ?? 'global')

  const asOfYear = useMemo(() => new Date().getFullYear(), [])

  const globalBaseline = resolveIndustryBreachBaseline(industry)
  const baselineSource = describeIndustryBreachBaseline(industry)
  const baseline =
    region === 'us' ? globalBaseline * US_VS_GLOBAL_BREACH_COST_MULTIPLIER : globalBaseline

  const modelInputs = useMemo(
    () => ({
      baseline,
      breachScale,
      yearsOfData,
      hndlFactorPct,
      annualBreachProbPct,
      dataSensitivityClass,
      asOfYear,
      planningHorizonYears,
      discountRateAnnual,
    }),
    [
      baseline,
      breachScale,
      yearsOfData,
      hndlFactorPct,
      annualBreachProbPct,
      dataSensitivityClass,
      asOfYear,
      planningHorizonYears,
      discountRateAnnual,
    ]
  )

  const costs = useMemo(() => computeBreachCosts(modelInputs), [modelInputs])

  const shelfLifeYears = DATA_SHELF_LIFE_YEARS[dataSensitivityClass]
  const shelfLifeHasCitation = DATA_SHELF_LIFE_HAS_CITATION[dataSensitivityClass]

  const mosca = useMemo(
    () =>
      computeMoscaVerdict(
        { shelfLifeYears, migrationDurationYears, crqcScenario: 'consensus' },
        asOfYear
      ),
    [shelfLifeYears, migrationDurationYears, asOfYear]
  )

  const waitTwoYearsCost = useMemo(() => costOfWaiting(modelInputs, 2), [modelInputs])

  // Emit in an effect, not during render/useMemo (the previous model called the
  // parent setter inside useMemo — a side effect during render).
  useEffect(() => {
    onCostCalculated?.({
      classicalCost: costs.classicalSLE,
      quantumCost: costs.quantumSLE,
      delta: costs.delta,
      pCrqc: costs.pCrqc,
      quantumALE: costs.quantumALE,
      latestSafeStartYear: mosca.latestSafeStartYear,
      alreadyLate: mosca.alreadyLate,
      dataSensitivityClass,
      yearsOfData,
      hndlFactorPct,
      annualBreachProbPct,
    })
  }, [
    onCostCalculated,
    costs,
    mosca,
    dataSensitivityClass,
    yearsOfData,
    hndlFactorPct,
    annualBreachProbPct,
  ])

  useEffect(() => {
    onInputsChanged?.({
      breachScale,
      yearsOfData,
      orgSizeTier,
      annualBreachProbPct,
      annualBreachProbabilityOrigin,
      hndlFactorPct,
      dataSensitivityClass,
      planningHorizonYears,
      discountRateAnnual,
      migrationDurationYears,
      region,
    })
  }, [
    onInputsChanged,
    breachScale,
    yearsOfData,
    orgSizeTier,
    annualBreachProbPct,
    annualBreachProbabilityOrigin,
    hndlFactorPct,
    dataSensitivityClass,
    planningHorizonYears,
    discountRateAnnual,
    migrationDurationYears,
    region,
  ])

  const pctIncrease = costs.classicalSLE > 0 ? (costs.delta / costs.classicalSLE) * 100 : 0
  // The three CRQC-arrival cases (GRI 2025 survey bounds), drawn as bars and listed as a table.
  const arrivalRange = [
    { label: 'Low', pCrqc: costs.range.low.pCrqc, loss: costs.range.low.quantumALE },
    { label: 'Central', pCrqc: costs.range.central.pCrqc, loss: costs.range.central.quantumALE },
    { label: 'High', pCrqc: costs.range.high.pCrqc, loss: costs.range.high.quantumALE },
  ]
  const arrivalMax = Math.max(1, ...arrivalRange.map((r) => r.loss))

  return (
    <div className="space-y-6">
      {/* The inputs, together: one row on a phone that opens as a sheet. */}
      <SetupSheet
        count={9}
        current={`${industry} · ${formatDuration(planningHorizonYears, 'yr')} horizon`}
      >
        {/* ── Scenario Inputs ── */}
        <Expander
          defaultOpen
          title={
            <span className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
              <Sliders size={16} className="text-primary shrink-0" />
              Scenario Inputs
            </span>
          }
          className="glass-panel border-b-0 px-4 py-1"
        >
          <div className="mt-2">
            <div className="bg-muted/50 rounded-lg p-3 flex items-start gap-2 mb-4">
              <Info size={14} className="text-muted-foreground shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground">
                <p>
                  Industry baseline ({industry}, {region === 'us' ? 'US' : 'global'}):{' '}
                  <span className="font-mono text-foreground font-semibold">
                    {formatBreachBaselineUSD(baseline)}
                  </span>{' '}
                  — {baselineSource.label}
                  {region === 'us' && ', adjusted using the 2025 US-to-global ratio'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span>Region:</span>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setRegion('global')}
                    className={`h-auto px-2 py-0.5 rounded-full border type-small ${
                      region === 'global'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border hover:text-foreground'
                    }`}
                  >
                    Global
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setRegion('us')}
                    className={`h-auto px-2 py-0.5 rounded-full border type-small ${
                      region === 'us'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border hover:text-foreground'
                    }`}
                  >
                    US ({US_VS_GLOBAL_BREACH_COST_MULTIPLIER.toFixed(1)}× global)
                  </Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PairedSlider
                id="breach-severity"
                label="Breach Severity (× industry average)"
                min={0.25}
                max={4}
                step={0.25}
                value={breachScale}
                onChange={(n) => setBreachScale(n)}
                suffix="×"
                formatEnd={(v) => `${v}×`}
              />
              <PairedSlider
                id="breach-years-data"
                label="Years of Stored Data (HNDL)"
                min={1}
                max={25}
                value={yearsOfData}
                onChange={(n) => setYearsOfData(n)}
              />
              <div>
                <PickerField
                  id="breach-org-size"
                  label="Organization size"
                  options={ORG_SIZE_TIER_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  value={orgSizeTier}
                  onChange={(tier) => selectOrgSizeTier(tier as OrgSizeTier)}
                  className="mb-3"
                />
                {/* 0.1 steps: the IRIS tier anchors are fractional (8.7 / 9.3 / 12.8) and whole-number
                  steps silently truncated them the moment the slider was touched. */}
                <PairedSlider
                  id="breach-annual-prob"
                  label="Annual Breach Probability"
                  min={0}
                  max={50}
                  step={0.1}
                  value={annualBreachProbPct}
                  onChange={(n) => {
                    setAnnualBreachProbPct(n)
                    setAnnualBreachProbabilityOrigin('learner-assumption')
                  }}
                  suffix="%"
                  formatEnd={(v) => `${v}%`}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Active probability origin: {probabilityRecord.originLabel}. This is a scenario
                  input, not a finding about the fictional organization.
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Reference anchor: {probabilityRecord.referenceProbabilityPct}% ({orgSizeTier};{' '}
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
                  supports the reference context only; edited and restored inputs are not
                  source-verified.
                </p>
                {probabilityWasUnrecorded && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Loaded inputs did not record an annual breach probability. This run started from
                    the organization-tier default; the original value was not recovered.
                  </p>
                )}
                <p className="type-small text-muted-foreground mt-1">
                  Default reflects the selected organization size — Cyentia IRIS 2025 anchors per
                  organization size (Figures 6 and 7 of the report). The tiers sit close together
                  because IRIS 2025's finding is that they have converged: small-firm risk has more
                  than doubled since 2008 while the largest firms' has fallen. Drag the slider to
                  override.
                </p>
              </div>
            </div>
          </div>
        </Expander>

        {/* ── Data sensitivity & horizon ── */}
        <Expander
          defaultOpen
          title={
            <span className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
              <Clock size={16} className="text-primary shrink-0" />
              Data Sensitivity &amp; Planning Horizon
            </span>
          }
          className="glass-panel border-b-0 px-4 py-1"
        >
          <div className="mt-2 space-y-4">
            <div>
              <span
                id="data-sensitivity-label"
                className="block text-sm font-medium text-foreground mb-2"
              >
                What kind of data is at HNDL risk?
              </span>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-labelledby="data-sensitivity-label"
              >
                {DATA_CLASS_OPTIONS.map((key) => (
                  <Button
                    key={key}
                    type="button"
                    variant="ghost"
                    onClick={() => setDataSensitivityClass(key)}
                    className={`h-auto text-xs px-3 py-1.5 rounded-full border transition-colors ${
                      dataSensitivityClass === key
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {DATA_SENSITIVITY_LABELS[key]}
                  </Button>
                ))}
              </div>
              <p className="type-small text-muted-foreground mt-2">
                Shelf life:{' '}
                <span className="font-mono text-foreground">{shelfLifeYears} years</span> &mdash;
                how long this data class stays damaging if later decrypted.{' '}
                {shelfLifeHasCitation
                  ? 'Approximates automatic-declassification schedules (e.g. US EO 13526: 25 years).'
                  : 'Assumption — no single authoritative source; adjust to your own retention/sensitivity policy.'}
              </p>
            </div>
            <PairedSlider
              id="planning-horizon"
              label="Planning Horizon"
              min={5}
              max={20}
              value={planningHorizonYears}
              onChange={(n) => setPlanningHorizonYears(n)}
              suffix="yr"
              formatEnd={(v) => formatDuration(v, 'yr')}
              hint="Also the window used to look up CRQC-arrival probability below."
            />
            <PairedSlider
              id="discount-rate"
              label="Discount Rate (for future losses)"
              min={0}
              max={12}
              step={1}
              value={Math.round(discountRateAnnual * 100)}
              onChange={(n) => setDiscountRateAnnual(n / 100)}
              suffix="%"
              formatEnd={(v) => `${v}%`}
            />
          </div>
        </Expander>

        {/* ── Quantum Assumptions ── */}
        <Expander
          defaultOpen
          title={
            <span className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
              <Zap size={16} className="text-primary shrink-0" />
              Quantum Assumptions
            </span>
          }
          className="glass-panel border-b-0 px-4 py-1"
        >
          <div className="mt-2">
            <div className="bg-muted/50 rounded-lg p-3 flex items-start gap-2 mb-4">
              <Info size={14} className="text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                Two separate ingredients: (1){' '}
                <strong className="text-foreground">harvest-now-decrypt-later</strong> amplification
                — once a quantum computer exists, a breach exposes years of accumulated harvested
                data, decayed by how long this data class stays sensitive; and (2) the{' '}
                <strong className="text-foreground">probability a CRQC exists</strong> within your
                planning horizon, from the Global Risk Institute&apos;s 2025 expert survey. The
                headline expected-loss figure blends both — it does not assume a CRQC already
                exists.
              </p>
            </div>
            <div className="max-w-sm">
              <PairedSlider
                id="breach-hndl-factor"
                label="HNDL Exposure Factor"
                min={5}
                max={100}
                step={5}
                value={hndlFactorPct}
                onChange={(n) => setHndlFactorPct(n)}
                suffix="%"
                formatEnd={(v) => `${v}%`}
              />
              <p className="text-xs text-muted-foreground mt-2 font-mono">
                Amplification (decay-adjusted):{' '}
                <span className="text-foreground font-bold">
                  {costs.hndlMultiplier.toFixed(2)}×
                </span>{' '}
                &middot; decay factor {costs.decayFactor.toFixed(2)}
              </p>
            </div>
          </div>
        </Expander>
      </SetupSheet>

      {/* ── Per-event cost comparison (SLE) ── */}
      <div>
        <p className="text-xs text-muted-foreground mb-2">
          Cost <em>if</em> a breach occurs, assuming a CRQC already exists (single-loss expectancy):
        </p>
        <StatTiles
          title="Cost if a breach occurs"
          tiles={[
            {
              id: 'classical-sle',
              label: 'Classical Breach',
              value: formatCurrency(costs.classicalSLE),
              hint: `${industry} average × severity`,
              origin: { word: 'Model' },
            },
            {
              id: 'quantum-sle',
              label: 'Quantum-Enabled Breach',
              value: formatCurrency(costs.quantumSLE),
              hint: 'If CRQC exists — includes decayed HNDL exposure',
              origin: { word: 'Model' },
            },
            {
              id: 'delta',
              label: 'Additional Quantum Risk',
              value: formatCurrency(costs.delta),
              hint: `${pctIncrease.toFixed(0)}% increase over classical, if CRQC exists`,
              origin: { word: 'Model' },
            },
          ]}
        />
      </div>

      {/* ── Expected annual loss (ALE), probability-weighted ── */}
      <div className="glass-panel p-4 border-l-4 border-l-primary">
        <div className="flex items-start gap-2 mb-3">
          <Info size={14} className="text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            <strong>Expected annual loss</strong> blends the classical and quantum-enabled cases,
            weighted by the probability a CRQC exists within your {planningHorizonYears}-year
            horizon (
            <span className="font-mono text-foreground">{Math.round(costs.pCrqc * 100)}%</span>,
            consensus scenario) — this is the figure that belongs in an ROI model, not the fully
            quantum-conditional number above.
          </p>
        </div>
        <StatTiles
          title="Annual expected loss"
          className="mb-3"
          tiles={[
            {
              id: 'classical-ale',
              label: 'Classical — annual expected loss',
              value: formatCurrency(costs.classicalALE),
              origin: { word: 'Model' },
            },
            {
              id: 'quantum-ale',
              label: 'Quantum-weighted — annual expected loss',
              value: formatCurrency(costs.quantumALE),
              origin: { word: 'Model' },
            },
          ]}
        />
        <ChartPanel
          title="Range across CRQC-arrival scenarios"
          source="Range across CRQC-arrival scenarios (GRI 2025 survey bounds) — not a single point estimate."
          table={{
            columns: ['Scenario', 'CRQC probability', 'Annual expected loss'],
            rows: arrivalRange.map((r) => [
              r.label,
              `${Math.round(r.pCrqc * 100)}%`,
              formatCurrency(r.loss),
            ]),
          }}
        >
          <ul className="flex flex-col gap-3" aria-label="Range across CRQC-arrival scenarios">
            {arrivalRange.map((r) => (
              <li key={r.label} className="type-small">
                <div className="flex justify-between gap-2 font-mono">
                  <span>
                    {r.label} ({Math.round(r.pCrqc * 100)}%)
                  </span>
                  <span
                    className={
                      r.label === 'Central' ? 'font-bold text-foreground' : 'text-foreground'
                    }
                  >
                    {formatCurrency(r.loss)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${(r.loss / arrivalMax) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </ChartPanel>
        <p className="type-small text-muted-foreground mt-2">
          Present value of the {planningHorizonYears}-year quantum-risk delta at{' '}
          {formatPct(discountRateAnnual * 100)}% discount:{' '}
          <span className="font-mono text-foreground font-semibold">
            {formatCurrency(costs.pvQuantumDelta)}
          </span>
        </p>
      </div>

      {/* ── Mosca decision layer ── */}
      <div className="glass-panel p-4 space-y-3 border-l-4 border-l-status-warning">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-status-warning" />
          <h2 className="type-section-title">
            When does migration need to start? (Mosca&apos;s theorem)
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          If (data shelf life) + (migration time) exceeds the time until a CRQC exists, you are
          already too late.
        </p>
        <div className="flex flex-col gap-3 text-xs">
          <StatTiles
            title="Mosca inputs"
            tiles={[
              {
                id: 'mosca-x',
                label: 'x — shelf life',
                value: formatDuration(shelfLifeYears, 'yr'),
                origin: { word: 'Yours' },
              },
              {
                id: 'mosca-z',
                label: 'z — median CRQC year (consensus)',
                value: String(Math.round(mosca.crqcYear)),
                origin: { word: 'Catalogue' },
              },
            ]}
          />
          <div className="bg-muted/50 rounded-lg p-3">
            <PairedSlider
              id="migration-duration"
              label="y — migration time"
              min={1}
              max={8}
              value={migrationDurationYears}
              onChange={(n) => setMigrationDurationYears(n)}
              suffix="yr"
              formatEnd={(v) => formatDuration(v, 'yr')}
            />
          </div>
        </div>
        <div
          className={`rounded-lg p-3 text-sm ${
            mosca.alreadyLate
              ? 'bg-status-error/10 border border-status-error/30 text-status-error'
              : 'bg-status-success/10 border border-status-success/30 text-status-success'
          }`}
        >
          {mosca.alreadyLate ? (
            <>
              <strong>
                Already{' '}
                {mosca.yearsLate < 0.95 ? 'under 1 year' : `${Math.round(mosca.yearsLate)} year(s)`}{' '}
                late:
              </strong>{' '}
              migration should have started by {Math.floor(mosca.latestSafeStartYear)} to protect{' '}
              {DATA_SENSITIVITY_LABELS[dataSensitivityClass].toLowerCase()} created today through
              the median CRQC arrival year.
            </>
          ) : (
            <>
              <strong>Latest safe start year: {Math.floor(mosca.latestSafeStartYear)}.</strong>{' '}
              Starting migration by then keeps{' '}
              {DATA_SENSITIVITY_LABELS[dataSensitivityClass].toLowerCase()} protected through the
              median CRQC arrival year.
            </>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Cost of waiting 2 more years to start:{' '}
          <span className="font-mono text-status-warning font-semibold">
            +{formatCurrency(Math.max(0, waitTwoYearsCost))}
          </span>{' '}
          in present-value quantum-risk exposure.
        </p>
      </div>

      {/* ── Breakdown ── */}
      <Expander
        defaultOpen
        title={
          <span className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
            <AlertTriangle size={16} className="text-status-error shrink-0" />
            How the quantum breach is built
          </span>
        }
        className="glass-panel border-b-0 px-4 py-1"
      >
        <div className="mt-2 space-y-1 bg-muted/50 rounded-lg p-3">
          <p className="text-xs font-mono text-muted-foreground">
            Classical: {formatBreachBaselineUSD(baseline)} × {breachScale.toFixed(2)} severity ={' '}
            <span className="text-foreground font-semibold">
              {formatCurrency(costs.classicalSLE)}
            </span>
          </p>
          <p className="text-xs font-mono text-muted-foreground">
            Sample corpus {formatDuration(yearsOfData, 'yr')}, shelf-life preset{' '}
            {formatDuration(shelfLifeYears, 'yr')}, decryption gap 0: freshness-weighted years E ={' '}
            <span className="text-foreground font-semibold">
              {formatDuration(Number(costs.range.central.effYears.toFixed(2)), 'yr')}
            </span>
          </p>
          <p className="text-xs font-mono text-muted-foreground">
            HNDL amplification: 1 + {HNDL_MULTIPLIER_CAP} × (1 − exp(−(
            {costs.range.central.effYears.toFixed(2)} × {formatPct(hndlFactorPct)}%)/
            {HNDL_MULTIPLIER_CAP})) ={' '}
            <span className="text-foreground font-semibold">
              {costs.hndlMultiplier.toFixed(2)}×
            </span>
          </p>
          <p className="text-xs font-mono text-muted-foreground">
            Quantum SLE: {formatCurrency(costs.classicalSLE)} × {costs.hndlMultiplier.toFixed(2)} ={' '}
            <span className="text-status-error font-bold">{formatCurrency(costs.quantumSLE)}</span>
          </p>
          <p className="text-xs font-mono text-muted-foreground">
            CRQC probability within {formatDuration(planningHorizonYears, 'yr')} horizon
            (consensus):{' '}
            <span className="text-foreground font-semibold">{Math.round(costs.pCrqc * 100)}%</span>
          </p>
          <p className="text-xs font-mono text-muted-foreground">
            Blended ALE: {formatCurrency(costs.classicalALE)} × (1 − {Math.round(costs.pCrqc * 100)}
            %) + {formatCurrency(costs.quantumSLE)} × {formatPct(annualBreachProbPct)}% ×{' '}
            {Math.round(costs.pCrqc * 100)}% ={' '}
            <span className="text-status-error font-bold">{formatCurrency(costs.quantumALE)}</span>
          </p>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Working figures are rounded; calculations use underlying values.
        </p>
      </Expander>

      {/* ── Methodology ── */}
      <Expander title="Calculation Methodology" className="glass-panel border-b-0 px-4 py-1">
        <div className="mt-2 text-sm text-muted-foreground space-y-2">
          <p>
            <strong>Baseline:</strong> the selected total breach-cost benchmark. It includes
            lost-business costs. The US preset multiplies it by the historical 2025 US-to-global
            ratio.
          </p>
          <p>
            <strong>Severity:</strong> scales that average up or down for your scenario, instead of
            a flat per-record cost that would grow without bound.
          </p>
          <p>
            <strong>Freshness weighting:</strong> {BREACH_SCENARIO_READER_METHOD.freshness}
          </p>
          <p>
            <strong>HNDL amplification:</strong> {BREACH_SCENARIO_READER_METHOD.amplification}
          </p>
          <p>
            <strong>CRQC probability:</strong> {BREACH_SCENARIO_READER_METHOD.probability}
          </p>
          <p>
            <strong>Expected annual loss:</strong> blends the classical and CRQC-conditional cases,
            weighted by that probability — not the old model&apos;s assumption that a CRQC already
            exists.
          </p>
          <p>
            <strong>Present value:</strong> {BREACH_SCENARIO_READER_METHOD.presentValue}
          </p>
          <p className="text-xs">
            Figures are rounded for display; calculations retain the underlying values.
          </p>
          <p>
            <strong>Mosca&apos;s theorem:</strong> compares data shelf life + migration time against
            the median CRQC arrival year to flag whether migration is already overdue.
          </p>
          <p className="text-xs italic mt-2">
            Educational estimates for planning. Actual costs vary widely by organization size,
            geography, and regulatory environment.
          </p>
        </div>
      </Expander>

      {/* ── References ── */}
      <Expander
        title={
          <span className="text-sm font-medium text-foreground inline-flex items-center gap-2">
            <BookOpen size={14} className="text-primary shrink-0" />
            References
          </span>
        }
        className="glass-panel border-b-0 px-4 py-1"
      >
        <ul className="mt-2 text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
          <li>
            {baselineSource.source ? (
              <a
                href={baselineSource.source}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {baselineSource.label}
              </a>
            ) : (
              baselineSource.label
            )}
          </li>
          <li>
            <a
              href="https://globalriskinstitute.org/publication/quantum-threat-timeline-report-2025b/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Global Risk Institute — Quantum Threat Timeline Report 2025
            </a>{' '}
            — expert-survey CRQC-arrival probability curve.
          </li>
          {/* Both of these point INTO the library rather than out to the
              publisher. The library row is the stronger destination: it records
              which figure each constant was read from, the sha256 of the
              archived PDF, and the fact that reading it corrected three of the
              five numbers these tools rely on. The publisher's page carries
              none of that — it is the page that stood in for the report while
              the errors went unnoticed. (2026-08-11.) */}
          <li>
            <Link
              to={`/library?ref=${encodeURIComponent('NetDiligence Cyber Claims Study 2025')}`}
              className="text-primary hover:underline"
            >
              NetDiligence Cyber Claims Study 2025
            </Link>{' '}
            — organization-size cost anchors. Figures 9 and 10, five-year average incident cost:
            $264K for SMEs under $2B revenue, $10.3M for large companies.
          </li>
          <li>
            <Link
              to={`/library?ref=${encodeURIComponent('Cyentia IRIS 2025')}`}
              className="text-primary hover:underline"
            >
              Cyentia Institute — Information Risk Insights Study (IRIS) 2025
            </Link>{' '}
            — annual breach-probability defaults by organization size. Figure 6 for the typical
            firm, Figure 7 by revenue tier.
          </li>
          {shelfLifeHasCitation && (
            <li>
              <a
                href="https://www.archives.gov/isoo/policy-documents/eo-13526.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                US Executive Order 13526
              </a>{' '}
              — 25-year automatic declassification schedule, the basis for the classified/state
              secret shelf-life estimate.
            </li>
          )}
        </ul>
      </Expander>
    </div>
  )
}
