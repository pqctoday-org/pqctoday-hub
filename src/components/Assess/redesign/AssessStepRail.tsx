// SPDX-License-Identifier: AGPL-3.0-only
//
// The step map at the top of the question card: the progress line (answered of total, time left)
// and the steps as wrapping pills — answered ones outlined green, the current one violet, steps not
// reached yet off. Any step already reached can be opened again.
import React from 'react'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { ProgressLine, StepStrip } from '@/components/grammar'
import { STEP_META, TRACK_INFO, isStepAnswered, type AssessStepKey } from './assessFlowModel'
import type { AssessFlow } from './useAssessFlow'

interface AssessStepRailProps {
  flow: AssessFlow
}

export const AssessStepRail: React.FC<AssessStepRailProps> = ({ flow }) => {
  const { renderOrder, stepIdx, maxIdx, activeKey } = flow
  const store = useAssessmentStore()
  const furthest = Math.max(maxIdx, stepIdx)
  // Where the reader has actually walked to; answered-but-unvisited steps are
  // reachable (furthest) without making a blank optional step before them look done.
  const walked = Math.max(flow.visitedIdx ?? maxIdx, stepIdx)

  // A required step is "answered" once its validator passes (value or "not sure").
  // A freely-optional step (compliance/use-cases/infra) shows a tick once it
  // holds a selection or the user has moved past it.
  const isAnswered = (key: AssessStepKey, i: number) => isStepAnswered(key, store, i < walked)

  const answeredCount = renderOrder.filter((k, i) => isAnswered(k, i)).length
  const total = renderOrder.length
  const trackMinutes =
    total === TRACK_INFO.quick.count ? TRACK_INFO.quick.minutes : TRACK_INFO.comprehensive.minutes
  const minsLeft =
    answeredCount >= total
      ? 0
      : Math.max(1, Math.round(((total - answeredCount) / total) * trackMinutes))

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <ProgressLine
        label="Assessment progress"
        value={answeredCount}
        max={total}
        caption={
          <>
            <b className="text-foreground">
              {answeredCount} of {total}
            </b>{' '}
            answered · ~{minsLeft} min left
          </>
        }
      />
      <StepStrip
        label="Assessment steps"
        wrap="md"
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
    </div>
  )
}
