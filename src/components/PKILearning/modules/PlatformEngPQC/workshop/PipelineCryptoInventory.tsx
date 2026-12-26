// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo, useCallback } from 'react'
import { StatTiles, AccordionGroup } from '@/components/grammar'
import { AlertTriangle, ShieldCheck } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { PIPELINE_STAGES } from '../data/pipelineStagesData'
import {
  HNDL_COLORS,
  HNDL_LABELS,
  PRIORITY_COLORS,
  ALGORITHM_LABELS,
  type HNDLExposure,
  type MigrationPriority,
} from '../data/platformEngConstants'

type HNDLFilter = 'All' | HNDLExposure
type PriorityFilter = 'All' | MigrationPriority

const HNDL_ITEMS = [
  { id: 'All', label: 'All Exposure Levels' },
  { id: 'high', label: 'High HNDL' },
  { id: 'medium', label: 'Medium HNDL' },
  { id: 'low', label: 'Low HNDL' },
  { id: 'none', label: 'No HNDL Risk' },
]

const PRIORITY_ITEMS = [
  { id: 'All', label: 'All Priorities' },
  { id: 'critical', label: 'Critical' },
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' },
]

export const PipelineCryptoInventory: React.FC = () => {
  const [hndlFilter, setHndlFilter] = useState<HNDLFilter>('All')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All')
  const [expandedStage, setExpandedStage] = useState<string | null>('source')
  const [expandedAsset, setExpandedAsset] = useState<string | null>(null)

  const filteredStages = useMemo(() => {
    return PIPELINE_STAGES.filter((stage) => {
      if (hndlFilter !== 'All' && stage.hndlExposure !== hndlFilter) return false
      if (priorityFilter !== 'All' && stage.migrationPriority !== priorityFilter) return false
      return true
    })
  }, [hndlFilter, priorityFilter])

  const stats = useMemo(() => {
    const allAssets = PIPELINE_STAGES.flatMap((s) => s.cryptoAssets)
    return {
      totalStages: filteredStages.length,
      criticalAssets: allAssets.filter((a) => a.hndlRisk === 'high').length,
      quantumVulnerable: allAssets.filter((a) => a.quantumVulnerable).length,
      totalAssets: allAssets.length,
    }
  }, [filteredStages])

  const onStageChange = useCallback((id: string | null) => {
    setExpandedStage(id)
    setExpandedAsset(null)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">Pipeline Crypto Asset Inventory</h3>
        <p className="text-sm text-muted-foreground">
          Map every cryptographic primitive embedded in your CI/CD pipeline — from source control to
          runtime. Identify which assets are quantum-vulnerable and their harvest-now-decrypt-later
          (HNDL) exposure window.
        </p>
      </div>

      {/* Summary Stats */}
      <StatTiles
        title="Summary"
        columns={4}
        tiles={[
          { id: 'stages', label: 'Pipeline Stages', value: String(stats.totalStages) },
          { id: 'vuln', label: 'Vulnerable Assets', value: String(stats.quantumVulnerable) },
          { id: 'hndl', label: 'High HNDL Risk', value: String(stats.criticalAssets) },
          { id: 'assets', label: 'Total Assets', value: String(stats.totalAssets) },
        ]}
      />

      {/* Filters */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            items={HNDL_ITEMS}
            selectedId={hndlFilter}
            onSelect={(id) => setHndlFilter(id as HNDLFilter)}
            label="HNDL Exposure"
            defaultLabel="All Exposure Levels"
            defaultIcon={<AlertTriangle size={16} className="text-status-warning" />}
            noContainer
          />
          <FilterDropdown
            items={PRIORITY_ITEMS}
            selectedId={priorityFilter}
            onSelect={(id) => setPriorityFilter(id as PriorityFilter)}
            label="Migration Priority"
            defaultLabel="All Priorities"
            defaultIcon={<ShieldCheck size={16} className="text-primary" />}
            noContainer
          />
        </div>
      </div>

      {/* Pipeline Stages */}
      <div className="space-y-2">
        {filteredStages.length > 0 && (
          <AccordionGroup
            title="Pipeline stages"
            hideTitle
            openId={expandedStage}
            onOpenChange={onStageChange}
            items={filteredStages.map((stage, idx) => ({
              id: stage.id,
              title: (
                <span className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-xs font-bold text-primary">
                    {idx + 1}
                  </span>
                  <span className="block min-w-0 flex-1">
                    <span className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">{stage.label}</span>
                      <span
                        className={`type-small px-1.5 py-0.5 rounded border font-bold ${HNDL_COLORS[stage.hndlExposure]}`}
                      >
                        HNDL: {HNDL_LABELS[stage.hndlExposure]}
                      </span>
                      <span
                        className={`type-small px-1.5 py-0.5 rounded border font-bold ${PRIORITY_COLORS[stage.migrationPriority]}`}
                      >
                        {stage.migrationPriority.toUpperCase()}
                      </span>
                    </span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {stage.description}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-xs font-normal text-muted-foreground sm:block">
                    {stage.cryptoAssets.length} asset{stage.cryptoAssets.length !== 1 ? 's' : ''}
                  </span>
                </span>
              ),
              content: (
                <div className="px-4 pb-4 pt-4 space-y-3">
                  {/* Tools used in this stage */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-xs text-muted-foreground font-medium">Tools:</span>
                    {stage.tools.map((tool) => (
                      <span
                        key={tool}
                        className="type-small px-1.5 py-0.5 rounded bg-muted border border-border text-muted-foreground"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>

                  {/* Crypto Assets */}
                  <AccordionGroup
                    title="Crypto assets"
                    hideTitle
                    openId={expandedAsset}
                    onOpenChange={setExpandedAsset}
                    items={stage.cryptoAssets.map((asset) => ({
                      id: asset.id,
                      title: (
                        <span className="block min-w-0">
                          <span className="mb-1 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-foreground">{asset.name}</span>
                            {asset.quantumVulnerable && (
                              <span className="type-small px-1.5 py-0.5 rounded bg-status-error/10 text-status-error border border-status-error/30 font-bold">
                                QUANTUM-VULNERABLE
                              </span>
                            )}
                            <span
                              className={`type-small px-1.5 py-0.5 rounded border font-bold ${HNDL_COLORS[asset.hndlRisk]}`}
                            >
                              HNDL: {HNDL_LABELS[asset.hndlRisk]}
                            </span>
                          </span>
                          <span className="flex flex-wrap gap-3 type-small font-normal text-muted-foreground">
                            <span>
                              Algorithm:{' '}
                              <span className="font-mono text-foreground">
                                {ALGORITHM_LABELS[asset.algorithm]} {asset.keySize}
                              </span>
                            </span>
                            <span>
                              Exposure:{' '}
                              <span className="text-foreground">{asset.exposureWindow}</span>
                            </span>
                          </span>
                        </span>
                      ),
                      content: (
                        <div className="px-3 pb-3 pt-3 space-y-2">
                          {asset.notes && (
                            <p className="text-xs text-muted-foreground">{asset.notes}</p>
                          )}
                          <div className="bg-status-success/10 rounded p-3 border border-status-success/20">
                            <div className="flex items-center gap-1 mb-1">
                              <ShieldCheck size={12} className="text-status-success" />
                              <span className="text-xs font-bold text-foreground">
                                PQC Replacement
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              <span className="font-mono text-status-success">
                                {asset.pqcReplacement}
                              </span>
                            </p>
                          </div>
                        </div>
                      ),
                    }))}
                  />
                </div>
              ),
            }))}
          />
        )}

        {filteredStages.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No pipeline stages match the current filters.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
