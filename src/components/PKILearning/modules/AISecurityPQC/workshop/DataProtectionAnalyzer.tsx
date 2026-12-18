// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo } from 'react'
import { Shield, AlertTriangle, ShieldCheck, Star } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { AI_PIPELINE_PROFILES } from '../data/aiPipelineData'
import { PIPELINE_STAGE_COLORS, PIPELINE_STAGE_LABELS } from '../data/aiSecurityConstants'
import { Button } from '@/components/ui/button'
import { Expander, TagChip } from '@/components/grammar'

const PIPELINE_ITEMS = AI_PIPELINE_PROFILES.map((p) => ({ id: p.id, label: p.name }))

export const DataProtectionAnalyzer: React.FC = () => {
  const [selectedPipeline, setSelectedPipeline] = useState(AI_PIPELINE_PROFILES[0].id)
  const [viewMode, setViewMode] = useState<'classical' | 'pqc'>('classical')
  const [expandedStage, setExpandedStage] = useState<string | null>(null)

  const profile = useMemo(
    () => AI_PIPELINE_PROFILES.find((p) => p.id === selectedPipeline) ?? AI_PIPELINE_PROFILES[0],
    [selectedPipeline]
  )

  const stats = useMemo(() => {
    const vulnerable =
      viewMode === 'pqc' ? 0 : profile.stages.filter((s) => s.quantumVulnerable).length
    const hndl = profile.stages.filter((s) => s.hndlExposure).length
    const avgPriority =
      profile.stages.reduce((sum, s) => sum + s.migrationPriority, 0) / profile.stages.length
    return { total: profile.stages.length, vulnerable, hndl, avgPriority }
  }, [profile, viewMode])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-1">AI Pipeline Crypto Audit</h3>
        <p className="text-sm text-muted-foreground">
          Select a pipeline type, then walk through each stage to identify quantum-vulnerable
          cryptographic operations and HNDL exposure.
        </p>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-border bg-card p-4 flex flex-wrap items-center gap-4">
        <FilterDropdown
          items={PIPELINE_ITEMS}
          selectedId={selectedPipeline}
          onSelect={(id) => setSelectedPipeline(id)}
          label="Pipeline"
          defaultLabel="Select Pipeline"
          noContainer
        />
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">View:</span>
          <Button
            variant="ghost"
            onClick={() => setViewMode('classical')}
            className={`max-md:min-h-touch px-3 py-1.5 text-sm rounded-l border transition-colors ${
              viewMode === 'classical'
                ? 'bg-status-error/20 text-status-error border-status-error/50'
                : 'bg-muted text-muted-foreground border-border'
            }`}
          >
            Classical
          </Button>
          <Button
            variant="ghost"
            onClick={() => setViewMode('pqc')}
            className={`max-md:min-h-touch px-3 py-1.5 text-sm rounded-r border-y border-r transition-colors ${
              viewMode === 'pqc'
                ? 'bg-status-success/20 text-status-success border-status-success/50'
                : 'bg-muted text-muted-foreground border-border'
            }`}
          >
            PQC
          </Button>
        </div>
      </div>

      {/* Pipeline description */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-sm text-foreground/80">{profile.description}</p>
      </div>

      {/* Stages */}
      <div className="space-y-2">
        {profile.stages.map((stage) => {
          const isExpanded = expandedStage === stage.id
          const isVulnerable = viewMode === 'classical' && stage.quantumVulnerable
          const stageColor = PIPELINE_STAGE_COLORS[stage.stage]

          return (
            <div
              key={stage.id}
              className={`rounded-2xl border border-border bg-card overflow-hidden border-l-4 ${
                isVulnerable ? 'border-l-status-error' : 'border-l-status-success'
              }`}
            >
              <Expander
                open={isExpanded}
                onOpenChange={(open) => setExpandedStage(open ? stage.id : null)}
                className="px-4 border-b-0"
                title={
                  <span className="flex min-w-0 items-center gap-3">
                    <TagChip className={`px-2 py-0.5 rounded border shrink-0 ${stageColor}`}>
                      {PIPELINE_STAGE_LABELS[stage.stage]}
                    </TagChip>
                    <span className="text-sm font-medium text-foreground truncate">
                      {stage.operation.toUpperCase()}: {stage.description.slice(0, 80)}...
                    </span>
                    {stage.hndlExposure && (
                      <TagChip className="px-2 py-0.5 rounded border shrink-0 bg-status-warning/20 text-status-warning border-status-warning/50">
                        HNDL
                      </TagChip>
                    )}
                    {isVulnerable ? (
                      <AlertTriangle size={16} className="text-status-error shrink-0" />
                    ) : (
                      <ShieldCheck size={16} className="text-status-success shrink-0" />
                    )}
                  </span>
                }
              >
                {isExpanded && (
                  <div className="border-t border-border pt-4 pb-4 space-y-3">
                    <p className="text-sm text-foreground/80">{stage.description}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-lg border border-border bg-card p-3">
                        <p className="text-xs text-muted-foreground mb-1">Classical Algorithm</p>
                        <p
                          className={`text-sm font-mono ${stage.quantumVulnerable ? 'text-status-error' : 'text-foreground'}`}
                        >
                          {stage.classicalAlgorithm}
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-card p-3">
                        <p className="text-xs text-muted-foreground mb-1">PQC Replacement</p>
                        <p className="text-sm font-mono text-status-success">
                          {stage.pqcAlgorithm}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">Data at Risk: </span>
                        <span className="text-foreground">{stage.dataAtRisk}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-muted-foreground">Priority: </span>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className={
                              i < stage.migrationPriority
                                ? 'text-status-warning fill-status-warning'
                                : 'text-border'
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </Expander>
            </div>
          )
        })}
      </div>

      {/* Scorecard */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h4 className="type-block-title mb-3 flex items-center gap-2">
          <Shield size={16} className="text-primary" />
          Pipeline Security Scorecard
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="text-center">
            <p className="type-stat text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total Stages</p>
          </div>
          <div className="text-center">
            <p className="type-stat text-status-error">{stats.vulnerable}</p>
            <p className="text-xs text-muted-foreground">Quantum Vulnerable</p>
          </div>
          <div className="text-center">
            <p className="type-stat text-status-warning">{stats.hndl}</p>
            <p className="text-xs text-muted-foreground">HNDL Exposed</p>
          </div>
          <div className="text-center">
            <p className="type-stat text-primary">{stats.avgPriority.toFixed(1)}/5</p>
            <p className="text-xs text-muted-foreground">Avg Priority</p>
          </div>
        </div>
      </div>
    </div>
  )
}
