// SPDX-License-Identifier: AGPL-3.0-only
//
// The persistent step-map rail — domain-grouped steps with progress, time-left,
// answered ticks and click-to-edit on any reached step. Replaces the legacy thin
// StepIndicator.
import React from 'react'
import { Zap } from 'lucide-react'
import { Button } from '../../ui/button'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { StepStrip } from '@/components/grammar'
import { DOMAIN_META } from './tones'
import {
  STEP_META,
  TRACK_INFO,
  isStepAnswered,
  type AssessStepKey,
  type AssessTrack,
} from './assessFlowModel'
import { FULL_LOCKED_SECTIONS } from './reportContract'
import type { AssessFlow } from './useAssessFlow'

const sectionList = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' })

/** Fast-track upsell copy, built from the shared track and report contracts. */
function fastTrackUnlockCopy(): string {
  const extra = TRACK_INFO.comprehensive.count - TRACK_INFO.quick.count
  const sections = sectionList.format(FULL_LOCKED_SECTIONS.map((name) => name.toLowerCase()))
  return `Answer the ${extra} extra full-track ${extra === 1 ? 'question' : 'questions'} to unlock ${sections}.`
}

interface AssessStepRailProps {
  flow: AssessFlow
  mode: AssessTrack
  onSwitchToFull: () => void
}

export const AssessStepRail: React.FC<AssessStepRailProps> = ({ flow, mode, onSwitchToFull }) => {
  const { renderOrder, stepIdx, maxIdx, activeKey } = flow
  const store = useAssessmentStore()
  const furthest = Math.max(maxIdx, stepIdx)
  // Where the reader has actually walked to; answered-but-unvisited steps are
  // reachable (furthest) without making a blank optional step before them look done.
  const walked = Math.max(flow.visitedIdx ?? maxIdx, stepIdx)
  const currentDomain = DOMAIN_META[STEP_META[activeKey].domain]

  // A required step is "answered" once its validator passes (value or "not sure").
  // A freely-optional step (compliance/use-cases/infra) shows a tick once it
  // holds a selection or the user has moved past it.
  const isAnswered = (key: AssessStepKey, i: number) => isStepAnswered(key, store, i < walked)

  const answeredCount = renderOrder.filter((k, i) => isAnswered(k, i)).length
  const total = renderOrder.length
  const minsLeft = Math.max(1, Math.round((total - answeredCount) * 0.4))

  return (
    <aside className="flex w-full min-w-0 flex-col gap-3">
      <p className="type-small text-muted-foreground">
        <span className="type-eyebrow">
          {answeredCount} of {total} answered
        </span>{' '}
        · Step {stepIdx + 1} of {total} · {currentDomain.label} · <span>~{minsLeft} min left</span>
      </p>
      <StepStrip
        label="Assessment steps"
        steps={renderOrder.map((key) => ({
          id: key,
          // eslint-disable-next-line security/detect-object-injection
          label: STEP_META[key].label,
        }))}
        currentId={activeKey}
        doneIds={renderOrder.filter((k, i) => i !== stepIdx && isAnswered(k, i))}
        disabledIds={renderOrder.filter((_, i) => i > furthest)}
        onSelect={(id) => flow.jumpTo(renderOrder.indexOf(id as AssessStepKey))}
      />

      {mode === 'quick' && (
        <div className="rounded-xl border border-status-warning/30 bg-status-warning/10 p-3">
          <div className="mb-1 text-[11px] font-bold text-status-warning">
            Fast track → partial report
          </div>
          <p className="mb-2.5 text-[11px] leading-relaxed text-muted-foreground">
            {fastTrackUnlockCopy()}
          </p>
          <Button
            variant="ghost"
            onClick={onSwitchToFull}
            className="h-auto w-full gap-1.5 rounded-lg border border-status-warning/40 bg-status-warning/15 py-1.5 text-[11px] font-bold text-status-warning hover:bg-status-warning/20 hover:text-status-warning"
          >
            <Zap size={12} />
            Switch to full track →
          </Button>
        </div>
      )}
    </aside>
  )
}
