// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The questions of a lesson's own quiz topic, one at a time in Check yourself (UX grammar block 9):
 * choose, then Check answer, then the explanation and the link to learn more. Loaded on its own (it
 * reads the quiz bank), by the Exercises tab, and shown only for a lesson that has questions.
 */
import { useCallback, useMemo, useState } from 'react'
import { CheckYourself, type CheckQuestion } from '@/components/grammar'
import { QUIZ_QUESTIONS } from '@/data/quizData'
import { resolveModuleQuizCategory } from '@/data/moduleQuizCategory'
import { toCheckQuestion } from './quizCheckQuestion'

/** How many questions the tab offers: enough to check the lesson, few enough to finish. */
const QUESTIONS_SHOWN = 5

export default function ModuleCheckYourself({ moduleId }: { moduleId: string }) {
  const questions = useMemo(() => {
    const topic = resolveModuleQuizCategory(moduleId)
    return QUIZ_QUESTIONS.filter((q) => q.category === topic)
      .slice(0, QUESTIONS_SHOWN)
      .map(toCheckQuestion)
  }, [moduleId])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<Record<string, string[]>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const onPick = useCallback(
    (q: CheckQuestion, ids: string[]) => setPicked((p) => ({ ...p, [q.id]: ids })),
    []
  )
  const onCheck = useCallback((q: CheckQuestion) => setChecked((c) => ({ ...c, [q.id]: true })), [])
  if (questions.length === 0) return null
  return (
    <CheckYourself
      questions={questions}
      controller={{ index, onIndexChange: setIndex, picked, onPick, checked, onCheck }}
    />
  )
}
