// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  SAMPLE_INVENTORY,
  LOOP_STAGES,
  LOOP_STAGE_LABELS,
  type LoopStage,
  type InventoryAsset,
} from '../data/sampleInventory'
import { CLM_SCENARIOS } from '../data/clmScenarios'
import { ASSET_CLASSES, ASSET_CLASS_LABELS, type AssetClass } from '../data/cpmMaturityModel'
import { DURATION_CASES, summarizeRemediationDurations } from './remediationDurations'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'

const VALID_ASSET_CLASSES: AssetClass[] = ASSET_CLASSES

const stageIndex = (s: LoopStage) => LOOP_STAGES.indexOf(s)

const riskColor = (score: number) => {
  if (score >= 4) return 'bg-status-error/15 text-status-error border-status-error/30'
  if (score === 3) return 'bg-status-warning/15 text-status-warning border-status-warning/30'
  return 'bg-status-success/15 text-status-success border-status-success/30'
}

interface InventoryLifecycleSimulatorProps {
  focusAssetClass?: string | null
}

export const InventoryLifecycleSimulator: React.FC<InventoryLifecycleSimulatorProps> = ({
  focusAssetClass,
}) => {
  const [stages, setStages] = useState<Record<string, LoopStage>>(() =>
    SAMPLE_INVENTORY.reduce(
      (acc, a) => ({ ...acc, [a.id]: a.initialStage }),
      {} as Record<string, LoopStage>
    )
  )
  const [iteration, setIteration] = useState(1)
  const [durationCase, setDurationCase] = useState('baseline')
  const [durations, setDurations] = useState<string[]>([...DURATION_CASES[0].hours])
  const [filter, setFilter] = useState<AssetClass | 'all'>(() =>
    focusAssetClass && VALID_ASSET_CLASSES.includes(focusAssetClass as AssetClass)
      ? (focusAssetClass as AssetClass)
      : 'all'
  )

  const filtered = useMemo(
    () =>
      filter === 'all' ? SAMPLE_INVENTORY : SAMPLE_INVENTORY.filter((a) => a.class === filter),
    [filter]
  )

  const advance = (asset: InventoryAsset) => {
    const cur = stages[asset.id]
    const idx = stageIndex(cur)
    if (idx < LOOP_STAGES.length - 1) {
      setStages((s) => ({ ...s, [asset.id]: LOOP_STAGES[idx + 1] }))
    }
  }

  const rewind = (asset: InventoryAsset) => {
    const cur = stages[asset.id]
    const idx = stageIndex(cur)
    if (idx > 0) {
      setStages((s) => ({ ...s, [asset.id]: LOOP_STAGES[idx - 1] }))
    }
  }

  const advanceAll = () => {
    setStages((prev) => {
      const next = { ...prev }
      SAMPLE_INVENTORY.forEach((a) => {
        const idx = stageIndex(next[a.id])
        if (idx < LOOP_STAGES.length - 1) next[a.id] = LOOP_STAGES[idx + 1]
      })
      return next
    })
  }

  const nextIteration = () => {
    setStages(
      SAMPLE_INVENTORY.reduce(
        (acc, a) => ({ ...acc, [a.id]: 'discover' as LoopStage }),
        {} as Record<string, LoopStage>
      )
    )
    setIteration((i) => i + 1)
  }

  const durationSummary = useMemo(() => summarizeRemediationDurations(durations), [durations])
  const baselineMean = 8

  const stageBuckets = useMemo(() => {
    const buckets: Record<LoopStage, InventoryAsset[]> = {
      discover: [],
      classify: [],
      score: [],
      remediate: [],
      attest: [],
      reassess: [],
    }
    filtered.forEach((a) => buckets[stages[a.id]].push(a))
    return buckets
  }, [filtered, stages])

  return (
    <div className="space-y-6">
      {focusAssetClass && VALID_ASSET_CLASSES.includes(focusAssetClass as AssetClass) && (
        <PreFilledBanner
          sources={['your Step 1 self-rating']}
          summary={`Focused on ${ASSET_CLASS_LABELS[focusAssetClass as AssetClass]} — your lowest self-rated area from Step 1. Switch the filter to view other asset classes.`}
        />
      )}
      <p className="text-sm text-muted-foreground">
        Walk a sample enterprise inventory through the six-stage operational loop. Calculate a
        sample mean remediation time from the separate fictional duration records below. Moving an
        asset or starting another iteration does not change those records or create a time saving.
      </p>

      <div className="flex flex-wrap items-center gap-3 bg-muted/40 rounded-lg p-3 border border-border">
        <div className="text-sm">
          <span className="font-bold text-primary">Iteration {iteration}</span>{' '}
        </div>
        <div className="flex-1" />
        <FilterDropdown
          items={[
            { id: 'all', label: 'All asset classes' },
            ...(Object.keys(ASSET_CLASS_LABELS) as AssetClass[]).map((k) => ({
              id: k,
              label: ASSET_CLASS_LABELS[k],
            })),
          ]}
          selectedId={filter}
          onSelect={(id) => setFilter(id as AssetClass | 'all')}
          size="sm"
        />
        <Button variant="outline" onClick={advanceAll} className="text-xs">
          Advance all →
        </Button>
        <Button variant="gradient" onClick={nextIteration} className="text-xs">
          Reassess · next iteration
        </Button>
      </div>

      <section
        className="rounded-lg border border-border p-4 space-y-3"
        aria-label="Fictional remediation durations"
      >
        <h3 className="font-bold text-sm">
          Calculate from fictional completed-remediation records
        </h3>
        <p className="text-xs text-muted-foreground">
          Each input is elapsed hours from the declared start to completion of one fictional case,
          using the same definition for all three records. These are sample inputs, not measured
          production performance or a forecast of automation benefits.
        </p>
        <FilterDropdown
          label="Duration dataset"
          selectedId={durationCase}
          hideDefaultOption
          items={[
            ...DURATION_CASES.map((sample) => ({ id: sample.id, label: sample.label })),
            { id: 'custom', label: 'Edited sample durations' },
          ]}
          onSelect={(id) => {
            setDurationCase(id)
            const sample = DURATION_CASES.find((candidate) => candidate.id === id)
            if (sample) setDurations([...sample.hours])
          }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {durations.map((value, index) => (
            <label key={index} className="text-sm space-y-1">
              <span>Fictional record {index + 1} elapsed hours</span>
              <input
                type="number"
                min="0"
                step="any"
                value={value}
                onChange={(event) => {
                  const next = [...durations]
                  next[index] = event.target.value
                  setDurations(next)
                  setDurationCase('custom')
                }}
                className="w-full rounded border border-border bg-background px-3 py-2"
              />
            </label>
          ))}
        </div>
        <output className="block text-sm font-bold" aria-live="polite">
          Sample mean remediation time:{' '}
          {durationSummary.meanHours === null
            ? 'Not assessed'
            : `${durationSummary.meanHours.toFixed(1)} h`}
        </output>
        <p className="text-xs">
          {durationSummary.valid} / {durationSummary.expected} valid duration inputs.
          {durationSummary.meanHours !== null && durationSummary.totalHours !== null && (
            <>
              {' '}
              Total {durationSummary.totalHours.toFixed(1)} h ÷ {durationSummary.valid} records ={' '}
              {durationSummary.meanHours.toFixed(1)} h.
            </>
          )}
        </p>
        {durationSummary.meanHours === null ? (
          <p className="text-xs text-status-warning">
            {durationSummary.aggregateInvalid
              ? 'The combined total is too large to calculate; reduce the supplied durations.'
              : 'Provide all three non-negative finite durations before calculating the mean; blanks and invalid values do not count as zero.'}
          </p>
        ) : (
          <p className="text-xs">
            Difference from the fixed fictional baseline mean of {baselineMean.toFixed(1)} h:{' '}
            {(durationSummary.meanHours - baselineMean).toFixed(1)} h. This compares the declared
            records; it does not establish that an intervention caused the change.
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Your production tools should preserve start/completion definitions, clocks, units,
          reporting windows and unresolved cases. Compare similar case populations: the same mean
          can conceal stalled work, and a later loop can stay unchanged or regress. No percentage
          improvement is inferred from the iteration count.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {LOOP_STAGES.map((stage) => (
          <div
            key={stage}
            className="bg-muted/30 rounded-lg p-2 border border-border min-h-[200px]"
          >
            <div className="font-bold text-xs text-primary uppercase tracking-wide mb-2">
              {LOOP_STAGE_LABELS[stage]}
            </div>
            <div className="space-y-2">
              {stageBuckets[stage].map((a) => (
                <div
                  key={a.id}
                  className={`rounded border p-2 text-[11px] ${riskColor(a.riskScore)}`}
                >
                  <div className="font-bold text-foreground text-[11px] leading-tight">
                    {a.name}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {ASSET_CLASS_LABELS[a.class]} · risk {a.riskScore}/5
                  </div>
                  <div className="flex gap-1 mt-2">
                    <Button
                      variant="ghost"
                      onClick={() => rewind(a)}
                      className="px-1 py-0.5 text-[10px] h-auto border border-border"
                    >
                      ←
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => advance(a)}
                      className="flex-1 px-1 py-0.5 text-[10px] h-auto border border-border"
                    >
                      {stage === 'reassess' ? '✓' : '→'}
                    </Button>
                  </div>
                </div>
              ))}
              {stageBuckets[stage].length === 0 && (
                <div className="text-[10px] text-muted-foreground italic p-1">empty</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="font-bold text-sm text-foreground mb-2">
          Canonical CLM scenarios — the loop in action
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CLM_SCENARIOS.map((s) => (
            <div key={s.id} className="bg-muted/40 rounded-lg p-3 border border-border">
              <div className="flex justify-between items-start gap-2 mb-1">
                <div className="font-bold text-xs text-foreground">{s.title}</div>
                <div className="text-[10px] text-muted-foreground uppercase whitespace-nowrap">
                  {LOOP_STAGE_LABELS[s.triggerStage]}
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground mb-2">{s.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                <div className="bg-status-error/10 rounded p-2 border border-status-error/20">
                  <div className="font-bold text-status-error mb-0.5">Failure mode</div>
                  <div className="text-muted-foreground">{s.canonicalFailure}</div>
                </div>
                <div className="bg-status-success/10 rounded p-2 border border-status-success/20">
                  <div className="font-bold text-status-success mb-0.5">Good practice</div>
                  <div className="text-muted-foreground">{s.goodPractice}</div>
                </div>
              </div>
              <div className="text-[10px] text-muted-foreground italic mt-2">
                KPI impact: {s.kpiImpact}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
