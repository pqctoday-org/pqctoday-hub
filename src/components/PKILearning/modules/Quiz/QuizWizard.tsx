// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useMemo } from 'react'
import { CheckYourself, RoleButton, type CheckQuestion } from '@/components/grammar'
import { toCheckQuestion } from '../../common/quizCheckQuestion'
import { useQuizState } from './hooks/useQuizState'
import type { QuizQuestion, QuizScoreSummary } from './types'
import { logQuizAnswer } from '@/utils/analytics'

export interface QuizCompletionData {
  summary: QuizScoreSummary
  answers: Record<string, string | string[]>
  results: Record<string, boolean>
}

interface QuizWizardProps {
  questions: QuizQuestion[]
  onComplete: (data: QuizCompletionData) => void
  onExit: () => void
  /** The page title, for a quiz that is the whole page (the phone's checkpoint quiz). Without it the title is hidden. */
  title?: string
}

const asList = (answer: string | string[] | undefined): string[] =>
  answer === undefined ? [] : Array.isArray(answer) ? answer : [answer]

/** The quiz: one question at a time in Check yourself (focus layout). The score is kept by the quiz state. */
export const QuizWizard: React.FC<QuizWizardProps> = ({ questions, onComplete, onExit, title }) => {
  const {
    state,
    currentQuestion,
    startQuiz,
    selectAnswer,
    submitAnswer,
    nextQuestion,
    prevQuestion,
    getScoreSummary,
  } = useQuizState()

  useEffect(() => {
    if (questions.length > 0) {
      startQuiz(questions)
    }
  }, [questions, startQuiz])

  // E2E Test Hooks: Bypass UI scraping completely and inject directly into state machine
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // @ts-expect-error - Used only by Playwright
      window.__e2e_quiz_dispatch = {
        state,
        selectAnswer,
        submitAnswer,
        nextQuestion,
        forceComplete: () => onComplete(buildCompletionData()),
        injectComplete: (mockData: QuizCompletionData) => onComplete(mockData),
      }
    }
  }, [state, selectAnswer, submitAnswer, nextQuestion, onComplete])

  const buildCompletionData = (): QuizCompletionData => ({
    summary: getScoreSummary(),
    answers: { ...state.answers },
    results: { ...state.results },
  })

  useEffect(() => {
    if (state.isComplete) {
      onComplete(buildCompletionData())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isComplete])

  const checkQuestions = useMemo(() => state.questions.map(toCheckQuestion), [state.questions])
  const picked = useMemo(() => {
    const out: Record<string, string[]> = {}
    for (const [id, answer] of Object.entries(state.answers)) out[id] = asList(answer)
    return out
  }, [state.answers])
  const checked = useMemo(() => {
    const out: Record<string, boolean> = {}
    for (const id of Object.keys(state.results)) out[id] = true
    return out
  }, [state.results])

  // A run with no question is never shown as a blank quiz: say so and give the way back.
  if (questions.length === 0) {
    return (
      <div role="status" className="glass-panel space-y-3 p-6 text-center">
        <p className="font-semibold text-foreground">No matching questions</p>
        <p className="text-sm text-muted-foreground">
          The current filters leave no questions for this quiz. Go back to widen the filters or
          choose a different topic.
        </p>
        <RoleButton onClick={onExit}>Back to topics</RoleButton>
      </div>
    )
  }

  if (!currentQuestion) return null

  const handlePick = (q: CheckQuestion, ids: string[]) =>
    selectAnswer(q.id, q.correctIds !== undefined ? ids : ids[0])

  const handleCheck = () => {
    const answer = state.answers[currentQuestion.id]
    if (answer !== undefined) {
      const correct =
        currentQuestion.type === 'multi-select'
          ? [...(currentQuestion.correctAnswer as string[])].sort().join('|') ===
            [...(answer as string[])].sort().join('|')
          : answer === currentQuestion.correctAnswer
      logQuizAnswer(currentQuestion.id, correct)
    }
    submitAnswer()
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      {title ? (
        <h1 className="page-title">{title}</h1>
      ) : (
        <h1 className="sr-only">PQC Knowledge Quiz</h1>
      )}
      <div className="flex items-center justify-between">
        <RoleButton emphasis="quiet" onClick={onExit}>
          Exit quiz
        </RoleButton>
        <span className="type-small text-muted-foreground">
          {Object.keys(state.results).length} of {state.questions.length} answered
        </span>
      </div>
      <CheckYourself
        questions={checkQuestions}
        controller={{
          index: state.currentIndex,
          onIndexChange: (i) => (i > state.currentIndex ? nextQuestion() : prevQuestion()),
          picked,
          onPick: handlePick,
          checked,
          onCheck: handleCheck,
        }}
        finish={{
          label: 'See results',
          onClick: () => onComplete(buildCompletionData()),
        }}
      />
    </div>
  )
}
