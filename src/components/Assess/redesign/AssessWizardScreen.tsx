// SPDX-License-Identifier: AGPL-3.0-only
//
// The wizard screen — the Fast / Full track tabs with one "Your report includes" line under them,
// then one card holding the progress, the step pills and the question (the step map and the
// question pane), driven by useAssessFlow. Rendered only when a track is active, so the hook is
// always called unconditionally.
import React from 'react'
import { Check, Lock } from 'lucide-react'
import { Chip, Expander, PageSection, PageTabBar } from '@/components/grammar'
import { StickerCard } from '@/components/storybook'
import { AssessStepRail } from './AssessStepRail'
import { AssessQuestionPane } from './AssessQuestionPane'
import { useAssessFlow } from './useAssessFlow'
import { TRACK_INFO, type AssessTrack } from './assessFlowModel'
import {
  FAST_LOCKED_COUNT,
  FAST_REPORT_SECTIONS,
  FULL_LOCKED_SECTIONS,
  FULL_ONLY_SECTIONS,
} from './reportContract'
import type { SetURLSearchParams } from 'react-router'

interface AssessWizardScreenProps {
  mode: AssessTrack
  onComplete: () => void
  onSwitchTrack: (mode: AssessTrack) => void
  onSaveEdit?: () => void
  onCancelEdit?: () => void
  /** A line after the report line (the reference-estate offer of an untouched wizard). */
  offer?: React.ReactNode
  /** The track the reader's role recommends, named in the report line. */
  recommendedMode?: AssessTrack | null
  /** Embed-isolated URL params, threaded to useAssessFlow so ?step doesn't leak
   *  to the /simulation route when the wizard runs inside the sim embed. */
  searchParams?: URLSearchParams
  setSearchParams?: SetURLSearchParams
}

const sectionList = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' })

/** Fast-track upsell copy, built from the shared track and report contracts. */
function fastTrackUnlockCopy(): string {
  const extra = TRACK_INFO.comprehensive.count - TRACK_INFO.quick.count
  const sections = sectionList.format(FULL_LOCKED_SECTIONS.map((name) => name.toLowerCase()))
  return `Answer the ${extra} extra full-track ${extra === 1 ? 'question' : 'questions'} to unlock ${sections}.`
}

const TRACK_TABS = (['quick', 'comprehensive'] as const).map((t) => ({
  slug: t,
  label: TRACK_INFO[t].label,
  workshopTarget: t === 'quick' ? 'assess-mode-quick' : 'assess-mode-comprehensive',
}))

/** What the active track's report holds (from the report contract, so it cannot drift). */
function ReportIncludes({ mode, recommended }: { mode: AssessTrack; recommended: boolean }) {
  const info = TRACK_INFO[mode]
  return (
    <div className="flex flex-col gap-2">
      <p className="type-small flex flex-wrap items-center gap-2 text-muted-foreground">
        {info.count} questions · ~{info.minutes} min
        {recommended && <Chip family="category" word="Recommended for you" />}
      </p>
      <ul className="flex flex-col gap-1">
        {(mode === 'quick'
          ? FAST_REPORT_SECTIONS
          : [...FULL_LOCKED_SECTIONS, ...FULL_ONLY_SECTIONS]
        ).map((s) => (
          <li key={s} className="type-small flex items-center gap-2">
            <Check size={13} aria-hidden="true" className="shrink-0 text-chip-ok-fg" />
            {s}
          </li>
        ))}
        {mode === 'quick' && (
          <li className="type-small flex items-center gap-2 text-muted-foreground">
            <Lock size={13} aria-hidden="true" className="shrink-0" />
            {FAST_LOCKED_COUNT} sections stay locked until the full track
          </li>
        )}
      </ul>
      {mode === 'quick' && (
        <p className="type-small text-muted-foreground">{fastTrackUnlockCopy()}</p>
      )}
    </div>
  )
}

export const AssessWizardScreen: React.FC<AssessWizardScreenProps> = ({
  mode,
  onComplete,
  onSwitchTrack,
  onSaveEdit,
  onCancelEdit,
  recommendedMode,
  offer,
  searchParams,
  setSearchParams,
}) => {
  const flow = useAssessFlow({ mode, onLastStep: onComplete, searchParams, setSearchParams })

  return (
    <div className="flex flex-col gap-3">
      <PageTabBar
        label="Assessment track"
        tabs={TRACK_TABS}
        value={mode}
        onChange={(slug) => onSwitchTrack(slug as AssessTrack)}
      />
      <Expander title="Your report includes">
        <ReportIncludes mode={mode} recommended={recommendedMode === mode} />
      </Expander>
      {offer}
      <PageSection title={`Step ${flow.stepIdx + 1} of ${flow.total}`}>
        <StickerCard className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
          <AssessQuestionPane
            flow={flow}
            header={<AssessStepRail flow={flow} />}
            onSaveEdit={onSaveEdit}
            onCancelEdit={onCancelEdit}
          />
        </StickerCard>
      </PageSection>
    </div>
  )
}
