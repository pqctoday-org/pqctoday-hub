// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { ArrowDownUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander, TagChip } from '@/components/grammar'
import {
  scoreAsset,
  getPriorityBand,
  formatConfidentialityPeriod,
  getEffectiveWeights,
  DEFAULT_SCORING_WEIGHTS,
  SENSITIVITY_TIERS,
  RETENTION_CONFIGS,
  type DataAsset,
  type ScoredAsset,
  type ScoringWeights,
} from '../data/sensitivityConstants'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'

const DATASENS_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'datasens-critical-kem',
    useCase: 'Critical-tier key encapsulation (ML-KEM-1024)',
    standard: 'CNSA 2.0 + FIPS 203 ACVP',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-KEM-encapDecap-FIPS203',
    kind: { type: 'mlkem-decap', variant: 1024 },
  },
  {
    id: 'datasens-low-kem',
    useCase: 'Low-tier key encapsulation (ML-KEM-512)',
    standard: 'FIPS 203',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/203/final',
    kind: { type: 'mlkem-encap-roundtrip', variant: 512 },
  },
  {
    id: 'datasens-classification-hash',
    useCase: 'Data classification record hash',
    standard: 'FIPS 180-4 ACVP',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'sha256-hash', testIndex: 2 },
  },
]

interface SensitivityScoringEngineProps {
  assets: DataAsset[]
  /**
   * Estate-wide mandate list kept for the caller's other views. It is not copied
   * onto assets whose applicability is unstated: unknown stays unknown.
   */
  selectedMandates?: string[]
  onScoredAssetsChange?: (scored: ScoredAsset[]) => void
  crqcYear?: number
  weights?: ScoringWeights
  onWeightsChange?: (weights: ScoringWeights) => void
}

function clampWeights(
  weights: ScoringWeights,
  changed: keyof ScoringWeights,
  value: number
): ScoringWeights {
  const newWeights = { ...weights, [changed]: value }
  const others = (Object.keys(newWeights) as (keyof ScoringWeights)[]).filter((k) => k !== changed)
  const remaining = 100 - value
  const currentOthersTotal = others.reduce((sum, k) => sum + weights[k], 0)
  // Distribute in 5-point units so every other weight stays a multiple of 5 and at least 5.
  const unit = 5
  const spare = Math.max(0, Math.floor(remaining / unit) - others.length)
  const raw = others.map((k) =>
    currentOthersTotal === 0 ? spare / others.length : (weights[k] / currentOthersTotal) * spare
  )
  const units = raw.map((r) => Math.floor(r))
  let left = spare - units.reduce((sum, n) => sum + n, 0)
  const order = raw.map((r, i) => ({ i, frac: r - units[i] })).sort((a, b) => b.frac - a.frac)
  for (const { i } of order) {
    if (left <= 0) break
    units[i] += 1
    left -= 1
  }
  others.forEach((k, i) => {
    newWeights[k] = (units[i] + 1) * unit
  })
  return newWeights
}

function ScoreBar({
  value,
  max = 100,
  colorClass,
}: {
  value: number
  max?: number
  colorClass: string
}) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="type-code font-mono text-muted-foreground w-6 text-right">{value}</span>
    </div>
  )
}

function AssetScoreRow({
  scored,
  rank,
  weights,
}: {
  scored: ScoredAsset
  rank: number
  weights: ScoringWeights
}) {
  const band = getPriorityBand(scored.compositeScore)
  const tierConfig = SENSITIVITY_TIERS.find((t) => t.id === scored.sensitivityTier)
  const retConfig = RETENTION_CONFIGS.find((r) => r.id === scored.retentionPeriod)
  const signingOnly = scored.confidentialityPeriod === 'not-applicable'
  const used = getEffectiveWeights(scored, weights)
  const pct = (w: number) => Math.round(w * 10) / 10

  return (
    <div className="border border-border rounded-lg px-3">
      <Expander
        title={
          <div className="flex w-full items-center gap-3 font-normal">
            <span className="text-xs font-bold text-muted-foreground w-5 text-right shrink-0">
              {rank}
            </span>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-sm font-bold text-foreground truncate">{scored.name}</span>
                {tierConfig && (
                  <TagChip
                    className={`px-1.5 py-0.5 rounded border ${tierConfig.colorClass} ${tierConfig.bgClass} ${tierConfig.borderClass}`}
                  >
                    {tierConfig.label}
                  </TagChip>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <ScoreBar value={scored.sensitivityScore} colorClass="bg-status-error/70" />
                <ScoreBar value={scored.retentionScore} colorClass="bg-status-warning/70" />
                <ScoreBar value={scored.complianceScore} colorClass="bg-primary/70" />
                <ScoreBar value={scored.hndlScore} colorClass="bg-secondary/70" />
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                className={`w-14 text-center py-1.5 rounded-lg border font-bold text-base ${band.colorClass} ${band.bgClass}`}
              >
                {scored.compositeScore}
              </div>
              <TagChip
                className={`hidden sm:inline px-2 py-0.5 rounded border ${band.colorClass} ${band.bgClass}`}
              >
                {band.label}
              </TagChip>
            </div>
          </div>
        }
      >
        <div className="pb-4 pt-2 space-y-3">
          <h4 className="type-eyebrow">Score Breakdown</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-muted/30 rounded p-2 text-center">
              <p className="type-small text-muted-foreground">Sensitivity</p>
              <p className="type-stat">{scored.sensitivityScore}</p>
              <p className="type-small text-muted-foreground">{tierConfig?.label}</p>
              <p className="type-small text-primary font-semibold">
                +{Math.round(scored.sensitivityScore * (used.sensitivity / 100))} pts (
                {pct(used.sensitivity)}%)
              </p>
            </div>
            <div className="bg-muted/30 rounded p-2 text-center">
              <p className="type-small text-muted-foreground">Retention</p>
              <p className="type-stat">{scored.retentionScore}</p>
              <p className="type-small text-muted-foreground">{retConfig?.label}</p>
              <p className="type-small text-primary font-semibold">
                +{Math.round(scored.retentionScore * (used.retention / 100))} pts (
                {pct(used.retention)}%)
              </p>
            </div>
            <div className="bg-muted/30 rounded p-2 text-center">
              <p className="type-small text-muted-foreground">Compliance</p>
              <p className="type-stat">{scored.complianceScore}</p>
              <p className="type-small text-muted-foreground">
                {scored.complianceFlags.length > 0
                  ? `${scored.complianceFlags.length} framework(s)`
                  : 'Applicability not stated (scored 0)'}
              </p>
              <p className="type-small text-primary font-semibold">
                +{Math.round(scored.complianceScore * (used.compliance / 100))} pts (
                {pct(used.compliance)}%)
              </p>
            </div>
            <div className="bg-muted/30 rounded p-2 text-center">
              <p className="type-small text-muted-foreground">HNDL Window</p>
              <p className="type-stat">{signingOnly ? '—' : scored.hndlScore}</p>
              <p className="type-small text-muted-foreground">
                {formatConfidentialityPeriod(scored)}
              </p>
              <p className="type-small text-primary font-semibold">
                {signingOnly
                  ? 'Left out: signing only, so the other weights are scaled to 100%'
                  : `+${Math.round(scored.hndlScore * (used.hndlWindow / 100))} pts (${pct(used.hndlWindow)}%)`}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-3 text-xs text-muted-foreground">
            <strong className="text-foreground">Composite: </strong>
            {scored.sensitivityScore}×{pct(used.sensitivity)}% + {scored.retentionScore}×
            {pct(used.retention)}% + {scored.complianceScore}×{pct(used.compliance)}%
            {signingOnly ? '' : ` + ${scored.hndlScore}×${used.hndlWindow}%`} ={' '}
            <span className="text-primary font-bold">{scored.compositeScore}</span>
          </div>
        </div>
      </Expander>
    </div>
  )
}

export const SensitivityScoringEngine: React.FC<SensitivityScoringEngineProps> = ({
  assets,
  onScoredAssetsChange,
  crqcYear,
  weights: providedWeights,
  onWeightsChange,
}) => {
  const [localWeights, setLocalWeights] = useState<ScoringWeights>(DEFAULT_SCORING_WEIGHTS)
  const weights = providedWeights ?? localWeights
  const [sortDescending, setSortDescending] = useState(true)

  // An asset with no stated compliance applicability is scored with none: the
  // estate-wide union of mandates is not copied onto it, because that would
  // claim every sample mandate applies to every unclassified asset.
  const scored = useMemo(() => {
    const results = assets.map((a) => scoreAsset(a, weights, crqcYear))
    return [...results].sort((a, b) =>
      sortDescending ? b.compositeScore - a.compositeScore : a.compositeScore - b.compositeScore
    )
  }, [assets, weights, sortDescending, crqcYear])

  // Notify parent of scored results — must be in useEffect, not useMemo,
  // to avoid calling setState during another component's render phase.
  useEffect(() => {
    onScoredAssetsChange?.(scored)
  }, [scored, onScoredAssetsChange])

  const weightTotal = Object.values(weights).reduce((sum, v) => sum + v, 0)
  const isBalanced = weightTotal === 100

  const handleWeightChange = useCallback(
    (key: keyof ScoringWeights, value: number) => {
      const next = clampWeights(weights, key, value)
      if (onWeightsChange) onWeightsChange(next)
      else setLocalWeights(next)
    },
    [weights, onWeightsChange]
  )

  const bandCounts = useMemo(() => {
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 }
    scored.forEach((s) => {
      const band = getPriorityBand(s.compositeScore).label as keyof typeof counts
      counts[band]++
    })
    return counts
  }, [scored])

  if (assets.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Add assets in Step 1 to calculate sensitivity scores.
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Weight Sliders */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="type-block-title">Scoring Weights</h3>
          <span
            className={`text-xs font-mono ${isBalanced ? 'text-status-success' : 'text-status-error'}`}
          >
            Total: {weightTotal}% {isBalanced ? '✓' : '(must sum to 100%)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              {
                key: 'sensitivity' as const,
                label: 'Sensitivity Tier',
                color: 'bg-status-error/70',
              },
              {
                key: 'retention' as const,
                label: 'Retention Period',
                color: 'bg-status-warning/70',
              },
              { key: 'compliance' as const, label: 'Compliance Exposure', color: 'bg-primary/70' },
              { key: 'hndlWindow' as const, label: 'HNDL Window', color: 'bg-secondary/70' },
            ] as const
          ).map(({ key, label, color }) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="text-xs font-mono font-bold text-foreground">{weights[key]}%</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <div className="h-1.5 bg-muted rounded-full mb-2">
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{ width: `${weights[key]}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={70}
                    step={5}
                    value={weights[key]}
                    onChange={(e) => handleWeightChange(key, Number(e.target.value))}
                    className="max-md:min-h-touch w-full accent-primary"
                    aria-label={`${label} weight`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          Weights auto-adjust to maintain 100% total. Drag sliders to reflect your
          organization&apos;s priorities.
        </p>
        <p className="text-xs text-muted-foreground">
          This score is the Hub&apos;s own teaching model, not a NIST or legal formula. Compliance
          counts 20 for each ticked law or standard (at most 60), plus 20 if CNSA 2.0, NIS2, DORA or
          PCI DSS is ticked; it uses no dates. Compliance stops at 80, so with the default weights
          the highest score is 95. A signing-only asset has nothing to keep private: its HNDL part
          is left out and the other weights are scaled to 100%. Forgery still makes it a migration
          task.
        </p>
      </div>

      {/* Score Legend */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { label: 'Sensitivity', color: 'bg-status-error/70' },
            { label: 'Retention', color: 'bg-status-warning/70' },
            { label: 'Compliance', color: 'bg-primary/70' },
            { label: 'HNDL', color: 'bg-secondary/70' },
          ] as const
        ).map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className={`w-3 h-1.5 rounded-full ${color}`} />
            {label}
          </div>
        ))}
      </div>

      {/* Band summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {(
          [
            {
              band: 'Critical',
              min: 80,
              colorClass: 'text-status-error',
              bgClass: 'bg-status-error/10',
              borderClass: 'border-status-error/30',
            },
            {
              band: 'High',
              min: 60,
              colorClass: 'text-status-warning',
              bgClass: 'bg-status-warning/10',
              borderClass: 'border-status-warning/30',
            },
            {
              band: 'Medium',
              min: 40,
              colorClass: 'text-status-info',
              bgClass: 'bg-status-info/10',
              borderClass: 'border-status-info/30',
            },
            {
              band: 'Low',
              min: 0,
              colorClass: 'text-status-success',
              bgClass: 'bg-status-success/10',
              borderClass: 'border-status-success/30',
            },
          ] as const
        ).map(({ band, colorClass, bgClass, borderClass }) => (
          <div key={band} className={`p-2 rounded-lg border text-center ${bgClass} ${borderClass}`}>
            <p className={`type-stat ${colorClass}`}>
              {bandCounts[band as keyof typeof bandCounts]}
            </p>
            <p className={`type-small font-bold ${colorClass}`}>{band}</p>
          </div>
        ))}
      </div>

      {/* Scored Assets */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="type-block-title">Assets by PQC Urgency ({scored.length})</h3>
          <Button
            variant="ghost"
            onClick={() => setSortDescending((s) => !s)}
            className="max-md:min-h-touch flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <ArrowDownUp size={14} />
            {sortDescending ? 'Highest first' : 'Lowest first'}
          </Button>
        </div>

        {scored.map((s, i) => (
          <AssetScoreRow key={s.id} scored={s} rank={i + 1} weights={weights} />
        ))}
      </div>

      <KatValidationPanel
        specs={DATASENS_KAT_SPECS}
        label="Data Asset Sensitivity Known Answer Tests"
        authorityNote="CNSA 2.0 · FIPS 203 · FIPS 180-4"
      />
    </div>
  )
}
