// SPDX-License-Identifier: AGPL-3.0-only
//
// Always-visible control deck for the Assess redesign: a Fast/Full segmented
// track toggle + a per-screen context line + (on fast track during the wizard)
// a gold "switch to full track" upgrade pill.
import React from 'react'
import { Lock } from 'lucide-react'
import { PickerField, RoleButton } from '@/components/grammar'
import type { AssessmentMode } from '../../../store/useAssessmentStore'
import { TRACK_INFO } from './assessFlowModel'

interface AssessControlDeckProps {
  mode: AssessmentMode
  onSetMode: (mode: AssessmentMode) => void
  /** Context line, e.g. "Choose how deep to go" / "Step 3 of 13". */
  context: string
  /** Show the fast→full upgrade button (fast track, during the wizard). */
  showUpgrade?: boolean
}

const TRACK_OPTIONS = [
  { value: 'quick', label: TRACK_INFO.quick.label },
  { value: 'comprehensive', label: TRACK_INFO.comprehensive.label },
]

export const AssessControlDeck: React.FC<AssessControlDeckProps> = ({
  mode,
  onSetMode,
  context,
  showUpgrade = false,
}) => {
  const isFast = mode === 'quick'
  const info = isFast ? TRACK_INFO.quick : TRACK_INFO.comprehensive

  return (
    <div className="glass-panel rounded-2xl mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-3.5 py-2">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:flex-nowrap">
        <PickerField
          id="assess-track"
          label="Track"
          options={TRACK_OPTIONS}
          value={isFast ? 'quick' : 'comprehensive'}
          onChange={(v) => onSetMode(v as AssessmentMode)}
        />
        <span className="type-code text-muted-foreground">
          {info.count} questions · ~{info.minutes} min
        </span>
      </div>

      <span className="type-small font-semibold text-muted-foreground">{context}</span>

      {/* On a phone the step rail's fast-track toggle holds the same switch, so this row is one button shorter. */}
      {showUpgrade && (
        <RoleButton
          onClick={() => onSetMode('comprehensive')}
          className="ml-auto hidden gap-2 sm:inline-flex"
        >
          <Lock size={14} aria-hidden="true" />
          Switch to full track
          <span className="hidden sm:inline"> — unlocks the complete report</span> →
        </RoleButton>
      )}
    </div>
  )
}
