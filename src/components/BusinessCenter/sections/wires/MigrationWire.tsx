// SPDX-License-Identifier: AGPL-3.0-only
/**
 * MigrationWire — Command Center Fig 3 Migration zone data wire.
 *
 * Surfaces the user's progress through the cross-page migration workflow
 * (Assess → Comply → Migrate → Timeline) defined in
 * `useMigrationWorkflowStore.WORKFLOW_PHASES`. Each phase chip links back to
 * its source page so users can resume in-place.
 */
import React from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, Route } from 'lucide-react'
import { RoleButton, StepStrip } from '@/components/grammar'
import type { BusinessMetrics } from '../../hooks/useBusinessMetrics'
import { WORKFLOW_PHASES } from '@/store/useMigrationWorkflowStore'

export interface MigrationWireProps {
  metrics: BusinessMetrics
}

export const MigrationWire: React.FC<MigrationWireProps> = ({ metrics }) => {
  const navigate = useNavigate()
  const completed = new Set(metrics.completedPhases)
  const total = WORKFLOW_PHASES.length
  const done = WORKFLOW_PHASES.filter((p) => completed.has(p.id)).length

  if (done === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-3 flex items-start gap-3">
        <Route size={18} className="text-muted-foreground shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold font-display text-heading">
            Migration workflow not started
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            The 4-phase workflow (Assess → Comply → Migrate → Timeline) tracks your cross-page
            progress. Open the Migrate page to begin.
          </p>
        </div>
        <RoleButton emphasis="primary" onClick={() => navigate('/migrate')}>
          Open Migrate <ArrowRight size={12} />
        </RoleButton>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Route size={14} className="text-muted-foreground" />
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
            Migration workflow · {done}/{total} phases complete
          </span>
        </div>
        <RoleButton emphasis="quiet" dense onClick={() => navigate('/migrate')}>
          Open Migrate <ArrowRight size={12} className="ml-0.5" />
        </RoleButton>
      </div>
      <StepStrip
        label="Migration workflow phases"
        steps={WORKFLOW_PHASES.map((phase) => ({ id: phase.id, label: phase.label }))}
        currentId={WORKFLOW_PHASES.find((phase) => !completed.has(phase.id))?.id ?? ''}
        doneIds={WORKFLOW_PHASES.filter((phase) => completed.has(phase.id)).map(
          (phase) => phase.id
        )}
        onSelect={(id) => {
          const phase = WORKFLOW_PHASES.find((ph) => ph.id === id)
          if (phase) navigate(phase.route)
        }}
      />
    </div>
  )
}
