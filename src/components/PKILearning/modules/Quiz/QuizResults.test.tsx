// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { QuizResults } from './QuizResults'
import { ScoreBreakdown } from './components/ScoreBreakdown'
import { QUIZ_QUESTIONS } from '@/data/quizData'
import { parseQuizCSV, resolveQuizCategoryLearnPath } from '@/data/quizDataLoader'
import { QUIZ_CATEGORIES, type QuizScoreSummary } from './types'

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

describe('ScoreBreakdown lesson remediation links & quizDataLoader categories', () => {
  it('normalizes ai-crypto-attacks onto canonical ai-crypto-threats without registering empty duplicate categories', () => {
    expect(QUIZ_CATEGORIES).toContain('ai-crypto-threats')
    expect(QUIZ_CATEGORIES).not.toContain('ai-crypto-attacks')
    expect(QUIZ_CATEGORIES).not.toContain('trust-services-pqc')
    expect(resolveQuizCategoryLearnPath('trust-services-pqc')).toBe('/learn/trust-services-pqc')
    expect(resolveQuizCategoryLearnPath('ai-crypto-threats')).toBe('/learn/ai-crypto-attacks')
    expect(resolveQuizCategoryLearnPath('ai-crypto-attacks')).toBe('/learn/ai-crypto-attacks')
    expect(resolveQuizCategoryLearnPath('pqc-fundamentals')).toBe('/learn/pqc-101')

    const parsed = parseQuizCSV(
      'id,category,type,difficulty,quiz_mode,question,option_a,option_b,option_c,option_d,correct_answer,explanation,learn_more_path,personas,industries\n' +
        'aica-test,ai-crypto-attacks,multiple-choice,beginner,both,Sample Q?,Opt A,Opt B,Opt C,Opt D,a,Sample explanation,/learn/ai-crypto-attacks,developer,'
    )
    expect(parsed).toHaveLength(1)
    expect(parsed[0].category).toBe('ai-crypto-threats')
  })

  it('renders clickable Review lesson links on category breakdown rows', () => {
    render(
      <MemoryRouter>
        <ScoreBreakdown
          scores={{
            'pqc-fundamentals': { correct: 1, total: 4, percentage: 25 },
            'ai-crypto-threats': { correct: 1, total: 2, percentage: 50 },
            'tls-basics': { correct: 0, total: 1, percentage: 0 },
          }}
        />
      </MemoryRouter>
    )

    expect(screen.getByRole('link', { name: 'Review lesson: PQC Fundamentals' })).toHaveAttribute(
      'href',
      '/learn/pqc-101'
    )
    expect(
      screen.getByRole('link', { name: 'Review lesson: AI & Cryptographic Threats' })
    ).toHaveAttribute('href', '/learn/ai-crypto-attacks')
    expect(screen.getByRole('link', { name: 'Review lesson: TLS Basics' })).toHaveAttribute(
      'href',
      '/learn/tls-basics'
    )
  })
})
