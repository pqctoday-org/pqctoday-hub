// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { QuizGateModal } from './QuizGateModal'
import type { QuizQuestion } from '@/components/PKILearning/modules/Quiz/types'

const mcQuestion: QuizQuestion = {
  id: 'test-mc-1',
  category: 'crypto-agility',
  type: 'multiple-choice',
  difficulty: 'beginner',
  quizMode: 'both',
  question: 'What is 2 + 2?',
  options: [
    { id: 'a', text: '3' },
    { id: 'b', text: '4' },
    { id: 'c', text: '5' },
  ],
  correctAnswer: 'b',
  explanation: 'Basic arithmetic: 2 + 2 = 4.',
  personas: [],
  industries: [],
}

const multiQuestion: QuizQuestion = {
  ...mcQuestion,
  id: 'test-ms-1',
  type: 'multi-select',
  question: 'Which of these are even?',
  options: [
    { id: 'a', text: '2' },
    { id: 'b', text: '3' },
    { id: 'c', text: '4' },
  ],
  correctAnswer: ['a', 'c'],
}

const renderGate = (
  question: QuizQuestion = mcQuestion,
  props: Partial<{ onPass: () => void; onCancel: () => void }> = {}
) =>
  render(
    <MemoryRouter>
      <QuizGateModal
        question={question}
        moduleTitle="Test Module"
        onPass={props.onPass ?? vi.fn()}
        onCancel={props.onCancel ?? vi.fn()}
      />
    </MemoryRouter>
  )

describe('QuizGateModal', () => {
  it('is the shared Check yourself: Check answer stays disabled until an answer is picked', () => {
    renderGate()
    expect(screen.getByRole('region', { name: 'Check yourself' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled()
    fireEvent.click(screen.getByLabelText('4'))
    expect(screen.getByRole('button', { name: 'Check answer' })).not.toBeDisabled()
  })

  it('a correct answer reveals feedback and a Mark complete action that calls onPass', () => {
    const onPass = vi.fn()
    renderGate(mcQuestion, { onPass })
    fireEvent.click(screen.getByLabelText('4'))
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByText(/Correct\./)).toBeInTheDocument()
    expect(screen.getByText(mcQuestion.explanation, { exact: false })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Mark complete/ }))
    expect(onPass).toHaveBeenCalledOnce()
  })

  it('a wrong answer reveals feedback and a free Try again — never calls onPass', () => {
    const onPass = vi.fn()
    renderGate(mcQuestion, { onPass })
    fireEvent.click(screen.getByLabelText('3'))
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByText(/Not quite\./)).toBeInTheDocument()
    expect(screen.getByText(mcQuestion.explanation, { exact: false })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Mark complete/ })).toBeNull()
    expect(onPass).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    // Back to an unanswered state — Check answer disabled again, no feedback shown.
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled()
    expect(screen.queryByText(/Not quite\./)).toBeNull()
    expect(screen.getByLabelText('3')).not.toBeChecked()
  })

  it('a multi-select question passes only with the whole right set', () => {
    const onPass = vi.fn()
    renderGate(multiQuestion, { onPass })
    fireEvent.click(screen.getByLabelText('2'))
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    fireEvent.click(screen.getByLabelText('2'))
    fireEvent.click(screen.getByLabelText('4'))
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    fireEvent.click(screen.getByRole('button', { name: /Mark complete/ }))
    expect(onPass).toHaveBeenCalledOnce()
  })

  it('Escape and the cancel button both call onCancel without completing anything', () => {
    const onCancel = vi.fn()
    const onPass = vi.fn()
    renderGate(mcQuestion, { onCancel, onPass })
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onCancel).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(2)
    expect(onPass).not.toHaveBeenCalled()
  })
})
