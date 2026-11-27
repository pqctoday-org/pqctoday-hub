// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a tool offers a blank screen: "Load sample" and "Seed from my assessment". Inside the
 * Business tool frame the two actions are reported to slot S (the seeded-from line); elsewhere (a
 * Learn module that embeds the same tool) the same line is drawn in place. A tool passes only what
 * it really does: an action left out is not shown.
 */
import { SeededFromLine } from '@/components/grammar'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { useToolStart, useToolStartFrame } from '../lib/toolSeedContext'

export interface ToolStartBarProps {
  loadSample?: () => void
  seedFromAssessment?: () => void
  /** One line on what "Seed from my assessment" fills for this tool. */
  seedNote?: string
}

export function ToolStartBar({ loadSample, seedFromAssessment, seedNote }: ToolStartBarProps) {
  useToolStart({ loadSample, seedFromAssessment, seedNote })
  const inFrame = useToolStartFrame()
  const assessmentReady = useAssessmentStore((s) => s.assessmentStatus === 'complete')
  if (inFrame) return null
  if (!loadSample && !seedFromAssessment) return null
  return (
    <SeededFromLine
      sources={[]}
      onLoadSample={loadSample}
      onSeedFromAssessment={seedFromAssessment}
      seedNote={seedNote}
      assessmentReady={assessmentReady}
    />
  )
}
