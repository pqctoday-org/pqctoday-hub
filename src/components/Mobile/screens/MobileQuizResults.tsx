// SPDX-License-Identifier: AGPL-3.0-only
import { RoleButton, StatTiles, Verdict, verbLabel } from '@/components/grammar'
import type { QuizScoreSummary } from '@/components/PKILearning/modules/Quiz/types'
import { CHECKPOINT_PASS_THRESHOLD as PASS_THRESHOLD } from '@/components/PKILearning/redesign/learnRedesign.helpers'

export interface MobileQuizResultsProps {
  summary: QuizScoreSummary
  onRetake: () => void
  onExit: () => void
}

/**
 * Handoff screen 5 (result state) — "Result screen shows score, verdict
 * against the 5-of-6 pass bar, and a retake." Deliberately simpler than
 * desktop's QuizResults: no category/difficulty breakdown, no
 * review-all-answers toggle — the handoff's own spec for this screen is
 * just score + verdict + retake, not desktop's fuller report.
 *
 * The handoff also specifies "a warning appears if a module in the phase is
 * still unread" — not built here. MobileMyPathView's checkpoint row already
 * enforces the stronger version of this (the quiz is unreachable at all
 * until every phase module reads completed, unless the checkpoint is
 * already passed via score), so an unread modules can't reach this screen
 * through that entry point. A generic /learn/quiz visit with no phase
 * context has no "phase modules" to check against in the first place.
 */
export function MobileQuizResults({ summary, onRetake, onExit }: MobileQuizResultsProps) {
  const passed = summary.overall.percentage >= PASS_THRESHOLD

  return (
    <div className="flex flex-col gap-4 px-4 pb-4 pt-4">
      <StatTiles
        title="Quiz result"
        tiles={[
          {
            id: 'score',
            label: 'Score',
            value: `${summary.overall.percentage}%`,
            hint: `${summary.overall.correct} of ${summary.overall.total} correct · passing grade ${PASS_THRESHOLD}%`,
            extra: <Verdict word={passed ? 'Pass' : 'Fail'} />,
          },
        ]}
      />
      <div className="flex flex-col gap-2.5">
        <RoleButton emphasis="primary" onClick={onRetake}>
          {verbLabel('tryAgain')}
        </RoleButton>
        <RoleButton onClick={onExit}>Back to Learn</RoleButton>
      </div>
    </div>
  )
}
