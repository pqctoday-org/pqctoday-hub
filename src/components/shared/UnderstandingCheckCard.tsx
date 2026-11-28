// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 2 (2026-09-19) — "Check your understanding" on a module,
 * rendered whether or not the module is completed. The quiz handoff existed
 * only inside the completion footer, so a reader who had not pressed
 * Complete Module never saw that a question set with answers existed for the
 * module they were on (59 of 65 module ids are quiz categories). Nothing
 * renders for a module with no category or no questions.
 */
import { CardGrid } from '@/components/grammar'
import { quizCategories } from '@/data/quizDataLoader'
import { resolveModuleQuizCategory } from '@/data/moduleQuizCategory'

interface UnderstandingCheckCardProps {
  moduleId: string
  moduleTitle: string
  className?: string
  /** The card sits in a closed section that names it. */
  hideTitle?: boolean
}

/** How many questions the lesson's quiz category holds, or 0 when it has none. */
export function understandingCheckCount(moduleId: string): number {
  const cat = quizCategories.find((c) => c.id === resolveModuleQuizCategory(moduleId))
  return cat?.questionCount ?? 0
}

export function UnderstandingCheckCard({
  moduleId,
  moduleTitle,
  className,
  hideTitle,
}: UnderstandingCheckCardProps) {
  const quizCategory = resolveModuleQuizCategory(moduleId)
  const count = understandingCheckCount(moduleId)
  if (count === 0) return null
  return (
    <div data-testid="understanding-check" className={className}>
      <CardGrid
        title="Check your understanding"
        hideTitle={hideTitle}
        cards={[
          {
            id: 'quiz',
            title: 'Check your understanding',
            body: (
              <span className="type-small text-muted-foreground">
                {count} {count === 1 ? 'question' : 'questions'} on {moduleTitle}, each with its
                answer and the reason.
              </span>
            ),
            action: { label: 'Take the quiz', href: `/learn/quiz?category=${quizCategory}` },
          },
        ]}
      />
    </div>
  )
}
