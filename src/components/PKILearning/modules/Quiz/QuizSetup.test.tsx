// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter, Route, Routes } from 'react-router'
import { QuizModule } from './index'
import { QUIZ_QUESTIONS, QUIZ_CATEGORIES } from '@/data/quizData'
import { useModuleStore } from '@/store/useModuleStore'
import { usePersonaStore } from '@/store/usePersonaStore'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

afterEach(() => {
  useModuleStore.setState({ modules: {} })
  usePersonaStore.getState().setPersona(null)
  usePersonaStore.getState().setExperienceLevel(null)
})

function renderQuiz(path = '/learn/quiz') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/learn/quiz" element={<QuizModule />} />
      </Routes>
    </MemoryRouter>
  )
}

const goOn = () => fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

// A topic with the fewest questions, so a whole run is short.
const smallest = QUIZ_CATEGORIES.map((c) => ({
  id: c.id,
  n: QUIZ_QUESTIONS.filter((q) => q.category === c.id).length,
}))
  .filter((c) => c.n > 1)
  .sort((a, b) => a.n - b.n)[0]

describe('Quiz setup: one panel, one question at a time (block 9)', () => {
  it('has one H1 and the data source line in the shared form', () => {
    renderQuiz()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const line = document.querySelector('[data-fixed-line="data-source"]')
    expect(line).not.toBeNull()
    expect(line?.textContent).toMatch(/^Data source: .+ · updated \d{1,2} [A-Z][a-z]{2} \d{4}$/)
    expect(line?.textContent).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/)
  })

  it('asks Time, Difficulty and Topics in turn, with "Step n of N"', () => {
    renderQuiz()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
    const time = screen.getByRole('radiogroup', { name: 'Time' })
    expect(
      within(time)
        .getAllByRole('radio')
        .map((r) => r.parentElement?.textContent)
    ).toEqual(['5 min · 7 questions', '15 min · 20 questions', '45 min · 60 questions'])
    goOn()
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
    const difficulty = screen.getByRole('group', { name: 'Difficulty' })
    for (const pill of within(difficulty).getAllByRole('button')) {
      expect(pill).toHaveAttribute('aria-pressed')
    }
    goOn()
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument()
  })

  it('has one primary action, "Start", and no "Start Quiz" on any step', () => {
    renderQuiz()
    for (let i = 0; i < 3; i++) {
      expect(screen.queryByRole('button', { name: /Start Quiz/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Start' })).toBe(
        i === 2 ? screen.getByRole('button', { name: 'Start' }) : null
      )
      if (i < 2) goOn()
    }
  })

  it('shows the topics as cards with their question counts', () => {
    renderQuiz()
    goOn()
    goOn()
    const first = QUIZ_CATEGORIES[0]
    const card = screen.getByRole('button', { name: new RegExp(`^Add topic: ${first.label}`) })
    expect(card).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(card)
    expect(card).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('1 topic selected')).toBeInTheDocument()
  })

  it('scrolls the topic cards in their own named region, with the count outside it', () => {
    renderQuiz()
    goOn()
    goOn()
    const region = screen
      .getAllByRole('region', { name: 'Topics' })
      .find((r) => r.hasAttribute('data-wizard-scroll')) as HTMLElement
    expect(within(region).getAllByRole('button', { name: /^Add topic: / }).length).toBe(
      QUIZ_CATEGORIES.length
    )
    fireEvent.click(within(region).getAllByRole('button', { name: /^Add topic: / })[0])
    expect(region).not.toContainElement(screen.getByText('1 topic selected'))
  })

  it('runs the quiz one question at a time in Check yourself, then shows the results', () => {
    renderQuiz(`/learn/quiz?category=${smallest.id}`)
    goOn()
    goOn()
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    for (let n = 1; n <= smallest.n; n++) {
      expect(screen.getAllByLabelText('Check yourself')).toHaveLength(1)
      expect(screen.getByText(`Question ${n} of ${smallest.n}`)).toBeInTheDocument()
      const choice = screen.queryAllByRole('radio')[0] ?? screen.getAllByRole('checkbox')[0]
      fireEvent.click(choice)
      fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
      expect(screen.getByRole('status')).toHaveTextContent(/Correct\.|Not quite\./)
      if (n < smallest.n) fireEvent.click(screen.getByRole('button', { name: 'Next question' }))
    }
    fireEvent.click(screen.getByRole('button', { name: 'See results' }))
    expect(screen.queryByLabelText('Check yourself')).not.toBeInTheDocument()
  })
})
