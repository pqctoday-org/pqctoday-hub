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

/**
 * Deterministic Fisher–Yates shuffle seeded by `questionId` so every multiple-choice and
 * multi-select question distributes its correct option evenly across display positions while
 * remaining stable across re-renders, Review All Answers, and tests. True/False stays fixed.
 */
function deterministicShuffle<T>(items: readonly T[], seedKey: string): T[] {
  const out = [...items]
  let h = 2166136261
  for (let i = 0; i < seedKey.length; i++) {
    h ^= seedKey.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  let state = h >>> 0 || 1
  for (let i = out.length - 1; i > 0; i--) {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    const j = (state >>> 0) % (i + 1)
    // eslint-disable-next-line security/detect-object-injection
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function build(q: QuizQuestion, followUp: boolean): CheckQuestion {
  const several = q.type === 'multi-select'
  const orderedOptions = q.type === 'true-false' ? q.options : deterministicShuffle(q.options, q.id)
  return {
    id: q.id,
    prompt: q.question,
    options: orderedOptions.map((o) => ({ id: o.id, label: o.text })),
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
