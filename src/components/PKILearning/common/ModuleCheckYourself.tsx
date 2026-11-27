// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The questions of a lesson's own quiz topic, one at a time in Check yourself. Loaded on its own
 * (it reads the quiz bank), by the Exercises tab, and shown only for a lesson that has questions
 * with one right answer.
 */
import { useMemo } from 'react'
import { CheckYourself } from '@/components/grammar'
import { QUIZ_QUESTIONS } from '@/data/quizData'
import { resolveModuleQuizCategory } from '@/data/moduleQuizCategory'
import { toCheckQuestion } from './quizCheckQuestion'

/** How many questions the tab offers: enough to check the lesson, few enough to finish. */
const QUESTIONS_SHOWN = 5

export default function ModuleCheckYourself({ moduleId }: { moduleId: string }) {
  const questions = useMemo(() => {
    const topic = resolveModuleQuizCategory(moduleId)
    return QUIZ_QUESTIONS.filter((q) => q.category === topic && q.type !== 'multi-select')
      .slice(0, QUESTIONS_SHOWN)
      .map(toCheckQuestion)
  }, [moduleId])
  if (questions.length === 0) return null
  return <CheckYourself questions={questions} />
}
