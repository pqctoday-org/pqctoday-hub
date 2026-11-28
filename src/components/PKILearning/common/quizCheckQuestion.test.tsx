// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A quiz question in Check yourself: the topic and level above the question (the audit's "source named
 * above each question" check, kept from the old question card), and the answer feedback with the link
 * to the lesson.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { CheckYourself } from '@/components/grammar'
import { toCheckQuestion, toCompletionCheckQuestion } from './quizCheckQuestion'
import { QUIZ_QUESTIONS, QUIZ_CATEGORIES } from '@/data/quizData'

vi.mock('@/utils/analytics', () => ({ logQuizAnswer: vi.fn() }))

describe('toCheckQuestion', () => {
  it('names the real category above the question, for a real question of every real category', () => {
    for (const category of QUIZ_CATEGORIES) {
      const question = QUIZ_QUESTIONS.find((q) => q.category === category.id)
      if (!question) continue // some categories may have 0 questions loaded in this env
      const { unmount } = render(
        <MemoryRouter>
          <CheckYourself questions={[toCheckQuestion(question)]} />
        </MemoryRouter>
      )
      expect(screen.getByText(new RegExp(`^${escape(category.label)} · `))).toBeInTheDocument()
      expect(screen.getByText(question.question)).toBeInTheDocument()
      unmount()
    }
  })

  it('a multi-select question takes several picks and says so', () => {
    const question = QUIZ_QUESTIONS.find((q) => q.type === 'multi-select')
    if (!question) return
    const check = toCheckQuestion(question)
    expect(check.correctIds).toEqual(question.correctAnswer)
    render(
      <MemoryRouter>
        <CheckYourself questions={[check]} />
      </MemoryRouter>
    )
    expect(screen.getByText('Select all that apply')).toBeInTheDocument()
  })

  it('the follow-up check is offered after a wrong answer, and can be turned off', () => {
    // fund-002 is a question that has a follow-up check.
    const question = QUIZ_QUESTIONS.find((q) => q.id === 'fund-002')!
    const wrong = question.options.find((o) => o.id !== question.correctAnswer)!
    const followUpText = /A recording must stay confidential for 20 years/
    for (const followUp of [true, false]) {
      const make = followUp ? toCheckQuestion : toCompletionCheckQuestion
      const { unmount } = render(
        <MemoryRouter>
          <CheckYourself questions={[make(question)]} />
        </MemoryRouter>
      )
      fireEvent.click(screen.getByLabelText(wrong.text))
      expect(screen.getByText(/Not quite\./)).toBeInTheDocument()
      if (followUp) expect(screen.getByText(followUpText)).toBeInTheDocument()
      else expect(screen.queryByText(followUpText)).not.toBeInTheDocument()
      unmount()
    }
  })
})

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
