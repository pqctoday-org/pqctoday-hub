// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { QuizResults } from './QuizResults'
import { QUIZ_QUESTIONS } from '@/data/quizData'
import type { QuizScoreSummary } from './types'

const questions = QUIZ_QUESTIONS.filter((q) => q.type !== 'multi-select').slice(0, 3)

const summary: QuizScoreSummary = {
  overall: { correct: 1, total: questions.length, percentage: 33 },
  byCategory: {},
  byDifficulty: {},
  timeSpentSeconds: 12,
} as unknown as QuizScoreSummary

const answers = Object.fromEntries(questions.map((q) => [q.id, q.correctAnswer as string]))

function renderResults() {
  return render(
    <MemoryRouter>
      <QuizResults
        summary={summary}
        questions={questions}
        answers={answers}
        onRetake={vi.fn()}
        onChangeTopics={vi.fn()}
      />
    </MemoryRouter>
  )
}

describe('Quiz results: review all answers, one question at a time', () => {
  it('keeps the review closed until it is asked for', () => {
    renderResults()
    expect(screen.queryByLabelText('Check yourself')).not.toBeInTheDocument()
  })

  it('pages through the questions, each already checked, with the explanation shown', () => {
    renderResults()
    fireEvent.click(screen.getByRole('button', { name: 'Review All Answers' }))
    expect(screen.getAllByLabelText('Check yourself')).toHaveLength(1)
    expect(screen.getByText(`Question 1 of ${questions.length}`)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/Correct\./)
    // the options are locked: this is a review, not a retake
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }))
    expect(screen.getByText(`Question 2 of ${questions.length}`)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByText(`Question 1 of ${questions.length}`)).toBeInTheDocument()
  })
})
