// SPDX-License-Identifier: AGPL-3.0-only
import { Link } from 'react-router'
import { ExternalLink } from 'lucide-react'
import type { CheckQuestion } from '@/components/grammar'
import { quizCategories } from '@/data/quizDataLoader'
import type { QuizQuestion } from '../modules/Quiz/types'
import { RemediationCheck } from '../modules/Quiz/components/RemediationCheck'

const CATEGORY_LABEL = new Map(quizCategories.map((c) => [c.id, c.label]))

const difficultyWord = (d: string) => d.charAt(0).toUpperCase() + d.slice(1)

/**
 * A quiz question as the Check yourself component takes it. The topic and level sit above the
 * question; a right answer, a wrong one and the link to the lesson come from the question's own
 * explanation and `learnMorePath`; a wrong answer also offers its follow-up check.
 */
export const toCheckQuestion = (q: QuizQuestion): CheckQuestion => build(q, true)

/**
 * The same question for a completion check that costs nothing but a retry (the Simulation's gate on
 * "Mark complete"): a wrong answer offers no follow-up check, only the link to the lesson.
 */
export const toCompletionCheckQuestion = (q: QuizQuestion): CheckQuestion => build(q, false)

function build(q: QuizQuestion, followUp: boolean): CheckQuestion {
  const several = q.type === 'multi-select'
  return {
    id: q.id,
    prompt: q.question,
    options: q.options.map((o) => ({ id: o.id, label: o.text })),
    correctId: several ? '' : (q.correctAnswer as string),
    ...(several ? { correctIds: q.correctAnswer as string[] } : {}),
    explanation: q.explanation,
    eyebrow: `${CATEGORY_LABEL.get(q.category) ?? q.category} · ${difficultyWord(q.difficulty)}`,
    after: (correct) => (
      <>
        {q.learnMorePath && (
          <Link
            to={q.learnMorePath}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-[24px] items-center gap-1 type-small text-primary-legible underline"
          >
            <ExternalLink size={12} aria-hidden="true" />
            Learn more (opens in a new tab)
          </Link>
        )}
        {!correct && followUp && <RemediationCheck key={q.id} questionId={q.id} />}
      </>
    ),
  }
}
