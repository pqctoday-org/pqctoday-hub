// SPDX-License-Identifier: AGPL-3.0-only
//
// The wizard screen on the step shape (decision 116): the page header and notice band from the page,
// the Fast / Full track tabs, then one card holding the progress, the step pills and the question
// (the step map and the question pane), driven by useAssessFlow. What the track's report holds and
// the reference-estate offer are named closed sections after the step. Rendered only when a track is
// active, so the hook is always called unconditionally.
import React from 'react'
import { Check, Lock } from 'lucide-react'
import { PageSection, PageTabBar, StepPage, type ShapeSection } from '@/components/grammar'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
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
  /** The page header and the notice band (the step shape's first two slots). */
  header?: React.ReactNode
  notice?: React.ReactNode
  /** The reference-estate offer of an untouched wizard: the buttons of the closed section that holds it. */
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

const trackTabs = (recommendedMode?: AssessTrack | null) =>
  (['quick', 'comprehensive'] as const).map((t) => ({
    slug: t,
    label: TRACK_INFO[t].label,
    // " · 6 Q · ~3 min", and the role's own track says so (role narrowing stays visible, decision 47).
    // Leading separator ensures label + note never concatenate in textContent or accessible names.
    note: ` · ${TRACK_INFO[t].count} Q · ~${TRACK_INFO[t].minutes} min${recommendedMode === t ? ' · Recommended for you' : ''}`,
    workshopTarget: t === 'quick' ? 'assess-mode-quick' : 'assess-mode-comprehensive',
  }))

/** What the active track's report holds (from the report contract, so it cannot drift). */
function ReportIncludes({ mode }: { mode: AssessTrack }) {
  const info = TRACK_INFO[mode]
  return (
    <div className="flex flex-col gap-2">
      <p className="type-small text-muted-foreground">
        {info.count} questions · ~{info.minutes} min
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
  header,
  notice,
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
  const phone = useIsMobileShell()
  const tabs = trackTabs(recommendedMode)
  const flow = useAssessFlow({ mode, onLastStep: onComplete, searchParams, setSearchParams })
  const sections: ShapeSection[] = [
    {
      id: 'track-report',
      level: 'evidence',
      title: 'What this track gives you',
      summary: `The report sections the ${TRACK_INFO[mode].label.toLowerCase()} fills`,
      count: `${TRACK_INFO[mode].count} questions`,
      content: <ReportIncludes mode={mode} />,
    },
    ...(offer
      ? [
          {
            id: 'reference-estates',
            level: 'related' as const,
            title: 'No estate of your own to describe?',
            summary: 'Assess a documented example organisation instead',
            content: offer,
          },
        ]
      : []),
  ]

  return (
    <StepPage
      header={header}
      notice={notice}
      tabs={
        <PageTabBar
          label="Assessment track"
          tabs={phone ? tabs.map((tab) => ({ ...tab, note: undefined })) : tabs}
          value={mode}
          onChange={(slug) => onSwitchTrack(slug as AssessTrack)}
        />
      }
      step={
        <PageSection title={`Step ${flow.stepIdx + 1} of ${flow.total}`}>
          <div className="flex min-w-0 flex-col gap-3">
            {phone && (
              <p className="type-small text-muted-foreground">
                {TRACK_INFO[mode].count} questions · ~{TRACK_INFO[mode].minutes} min
                {recommendedMode && ` · Recommended for you: ${TRACK_INFO[recommendedMode].label}`}
              </p>
            )}
            <AssessQuestionPane
              flow={flow}
              header={<AssessStepRail flow={flow} />}
              onSaveEdit={onSaveEdit}
              onCancelEdit={onCancelEdit}
            />
          </div>
        </PageSection>
      }
      sections={sections}
    />
  )
}
