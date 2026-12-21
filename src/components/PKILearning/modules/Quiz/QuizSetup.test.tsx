// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter, Route, Routes } from 'react-router'
import { QuizModule } from './index'
import { QUIZ_QUESTIONS, QUIZ_CATEGORIES, quizMetadata } from '@/data/quizData'
import { formatDate } from '@/lib/format'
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
  it('has one H1 and the notice line naming the question source and its date', () => {
    renderQuiz()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const line = document.querySelector('[data-fixed-line="notice"]')
    expect(line).not.toBeNull()
    const visibleLine = line?.querySelector('p')
    expect(visibleLine).toHaveTextContent(
      `About this content: questions from PQC Today Quiz Bank · updated ${formatDate(quizMetadata!.lastUpdate, 'day')}.`
    )
    expect(visibleLine?.textContent).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{4}|\.csv/)
    fireEvent.click(screen.getByRole('button', { name: /^More/ }))
    expect(screen.getByText(/Source file: .*\.csv/)).toBeVisible()
  })

  it('draws the panel with a progress bar, the four step pills and the topic cards under it', () => {
    renderQuiz()
    expect(screen.getByRole('progressbar', { name: 'Answered' })).toHaveAttribute(
      'aria-valuenow',
      '0'
    )
    expect(screen.getByText(/0 of 3/)).toBeInTheDocument()
    const steps = screen.getByRole('group', { name: 'Steps' })
    expect(
      within(steps)
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['Time', 'Difficulty', 'Topics'])
    fireEvent.click(within(steps).getByRole('button', { name: 'Difficulty' }))
    expect(screen.getAllByRole('group', { name: /Difficulty/ }).at(-1)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Add topic: / }).length).toBe(
      QUIZ_CATEGORIES.length
    )
  })

  it('asks Time, Difficulty and Topics in turn, 15 minutes first', () => {
    renderQuiz()
    const time = screen.getByRole('radiogroup', { name: 'How much time do you have?' })
    expect(within(time).getByRole('radio', { name: /^15 min/ })).toBeChecked()
    expect(
      within(time)
        .getAllByRole('radio')
        .map((r) => r.parentElement?.textContent)
    ).toEqual(['5 min · 7 questions', '15 min · 20 questions', '45 min · 60 questions'])
    goOn()
    const difficulty = screen.getByRole('group', { name: 'Difficulty' })
    for (const pill of within(difficulty).getAllByRole('button')) {
      expect(pill).toHaveAttribute('aria-pressed')
    }
    goOn()
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
  })

  it('lets a reader run every eligible question from the final setup step', () => {
    renderQuiz()
    goOn()
    goOn()
    const full = screen.getByRole('button', { name: /^Full quiz \(\d+ questions\)$/ })
    const count = Number(full.textContent?.match(/\d+/)?.[0])
    expect(count).toBeGreaterThan(20)
    fireEvent.click(full)
    expect(full).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByText(`Question 1 of ${count}`)).toBeInTheDocument()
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

  it('shows the topics as cards with their question counts, always under the panel', () => {
    renderQuiz()
    const first = QUIZ_CATEGORIES[0]
    const card = screen.getByRole('button', { name: new RegExp(`^Add topic: ${first.label}`) })
    expect(card).toHaveTextContent('Include ›')
    expect(card).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(card)
    expect(card).toHaveAttribute('aria-pressed', 'true')
    // the Topics step of the panel says how many are chosen
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Steps' })).getByRole('button', { name: 'Topics' })
    )
    expect(screen.getByText('1 topic selected')).toBeInTheDocument()
  })

  it('shows a focused module quiz card with an immediate Start button when opened with ?category=', () => {
    const smallestMeta = QUIZ_CATEGORIES.find((c) => c.id === smallest.id)!
    renderQuiz(`/learn/quiz?category=${smallest.id}`)
    expect(screen.getByRole('heading', { name: 'Module quiz' })).toBeInTheDocument()
    expect(screen.getByText(smallestMeta.label)).toBeInTheDocument()
    expect(screen.getByText(`${smallest.n} questions`)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Steps' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Add topic: / })).not.toBeInTheDocument()

    // Clicking "Customize quiz options" expands the full setup with the topic still selected
    fireEvent.click(screen.getByRole('button', { name: 'Customize quiz options' }))
    expect(screen.getByRole('group', { name: 'Steps' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Add topic: / }).length).toBe(
      QUIZ_CATEGORIES.length
    )
    const card = screen.getByRole('button', { name: `Add topic: ${smallestMeta.label}` })
    expect(card).toHaveAttribute('aria-pressed', 'true')
  })

  it('runs the quiz one question at a time in Check yourself, then shows the results', () => {
    renderQuiz(`/learn/quiz?category=${smallest.id}`)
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
