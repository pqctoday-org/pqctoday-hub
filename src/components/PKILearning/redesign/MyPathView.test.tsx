// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { MyPathView } from './MyPathView'
import { useModuleStore } from '@/store/useModuleStore'
import { PERSONAS } from '@/data/learningPersonas'
import { useJourneyStore } from '@/store/useJourneyStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { resetJourneyWorld, saveTlsObjective } from '@/components/Journey/journeyTestUtils'

const renderMyPath = (
  personaId:
    | 'developer'
    | 'architect'
    | 'researcher'
    | 'cert-engineer'
    | 'executive'
    | 'curious' = 'developer'
) =>
  render(
    <MemoryRouter initialEntries={['/learn']}>
      <MyPathView personaId={personaId} onOpenCatalog={() => {}} />
    </MemoryRouter>
  )

const markComplete = (ids: readonly string[]) => {
  const modules: Record<string, { status: string; completedSteps: string[] }> = {}
  for (const id of ids) modules[id] = { status: 'completed', completedSteps: [] }
  // Runtime shape only needs status + completedSteps; cast to satisfy the store type.
  useModuleStore.setState({ modules: modules as never })
}

describe('MyPathView — Essentials tier (A1)', () => {
  beforeEach(() => {
    useModuleStore.setState({ modules: {} })
    localStorage.clear()
  })

  it('offers Start to a new executive without suggesting previous progress', () => {
    renderMyPath('executive')
    expect(screen.getByRole('button', { name: /^Start: / })).toBeEnabled()
    expect(screen.getByText('Start your next module')).toBeInTheDocument()
    expect(screen.queryByText('Continue where you left off')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Resume: / })).not.toBeInTheDocument()
  })

  it('resumes a started module even before its first completed step', () => {
    useModuleStore.getState().updateModuleProgress(PERSONAS.executive.essentials[0], {
      status: 'in-progress',
      completedSteps: [],
    })
    renderMyPath('executive')
    expect(screen.getByRole('button', { name: /^Resume: / })).toBeEnabled()
    expect(screen.getByText('Continue where you left off')).toBeInTheDocument()
  })

  it('offers Start for the next unstarted module after an essential is completed', () => {
    markComplete([PERSONAS.executive.essentials[0]])
    renderMyPath('executive')
    expect(screen.getByRole('button', { name: /^Start: / })).toBeEnabled()
    expect(screen.queryByRole('button', { name: /^Resume: / })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Full track/i }))
    expect(screen.getByRole('button', { name: /^Start: / })).toBeEnabled()
  })

  it('defaults to the Essentials view with the capstone locked', () => {
    renderMyPath('developer')
    const count = PERSONAS.developer.essentials.length
    expect(screen.getByRole('radio', { name: /^Essentials/ })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    expect(screen.getByText(new RegExp(`Finish the ${count} Essentials`))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Locked/i })).toBeDisabled()
    // A locked capstone is not called a quiz the learner can take.
    expect(screen.queryByText(/Capstone Quiz/)).toBeNull()
    expect(screen.getByText(`Capstone (locked) — ${PERSONAS.developer.label}`)).toBeInTheDocument()
  })

  it('unlocks the capstone once every Essential is complete', () => {
    markComplete(PERSONAS.developer.essentials)
    renderMyPath('developer')
    expect(screen.getByRole('button', { name: /Take the capstone/i })).toBeEnabled()
    expect(screen.getByText(/unlocked it/i)).toBeInTheDocument()
    expect(screen.getByText(`Capstone Quiz — ${PERSONAS.developer.label}`)).toBeInTheDocument()
  })

  it('a researcher sees one capstone: the hands-on check is not also called the capstone', () => {
    renderMyPath('researcher')
    expect(screen.getByText('Check our work: reproduce a known-answer test')).toBeInTheDocument()
    expect(screen.queryByText(/Your capstone/i)).toBeNull()
    expect(screen.getByText(`Capstone (locked) — ${PERSONAS.researcher.label}`)).toBeInTheDocument()
  })

  it('a path that starts at the certificate points a reader new to PQC at PQC 101 and the Algorithms page', () => {
    renderMyPath('cert-engineer')
    const note = screen.getByTestId('new-to-pqc-note')
    expect(note).toHaveTextContent(/If ML-KEM and ML-DSA are new to you/)
    expect(within(note).getByRole('link', { name: 'PQC 101' })).toHaveAttribute(
      'href',
      '/learn/pqc-101'
    )
    expect(within(note).getByRole('link', { name: 'Algorithms page' })).toHaveAttribute(
      'href',
      '/algorithms'
    )
  })

  it('keeps the Essentials / Full track labels apart from their times', () => {
    renderMyPath('cert-engineer')
    for (const name of [/^Essentials/, /^Full track/]) {
      const option = screen.getByRole('radio', { name })
      expect(option).toHaveTextContent(/^(Essentials|Full track) \d+h/)
    }
  })

  it('a certification engineer is offered the validation tests first, until a lesson is started', () => {
    renderMyPath('cert-engineer')
    const card = screen.getByTestId('first-step-card')
    expect(card).toHaveTextContent(/Run the validation tests/)
    expect(within(card).getByRole('button', { name: /Start/ })).toBeInTheDocument()
    // A fresh learning path remains available after the validation-first action.
    expect(screen.getByText('Start your next module')).toBeInTheDocument()
    // Both actions read "Start", so each carries its own target in its accessible name.
    const starts = screen.getAllByRole('button', { name: /^Start: / })
    expect(starts).toHaveLength(2)
    expect(new Set(starts.map((b) => b.getAttribute('aria-label'))).size).toBe(2)
  })

  it('the first step goes away once a lesson on the path is under way', () => {
    useModuleStore.setState({
      modules: {
        'crypto-product-certification': { status: 'in-progress', completedSteps: [] },
      } as never,
    })
    renderMyPath('cert-engineer')
    expect(screen.queryByTestId('first-step-card')).toBeNull()
  })

  it('a role without a first-step page shows no such card', () => {
    renderMyPath('developer')
    expect(screen.queryByTestId('first-step-card')).toBeNull()
  })

  it('a path that already opens with PQC 101 shows no such note', () => {
    renderMyPath('developer')
    expect(screen.queryByTestId('new-to-pqc-note')).toBeNull()
  })

  it('switches to the Full track journey via the toggle', () => {
    renderMyPath('developer')
    // Checkpoint quizzes are a closed section of the Full track only.
    expect(screen.queryByRole('button', { name: /Checkpoint quizzes/ })).toBeNull()
    fireEvent.click(screen.getByRole('radio', { name: /Full track/i }))
    fireEvent.click(screen.getByRole('button', { name: /Checkpoint quizzes/ }))
    expect(screen.getByRole('heading', { name: 'Checkpoint quizzes' })).toBeInTheDocument()
  })
  it('hides empty 0-module stage pills on Curious Explorer Essentials', () => {
    renderMyPath('curious')
    const strip = screen.getByRole('list', { name: 'The five stages' })
    expect(within(strip).queryByText(/\b0 modules\b/)).toBeNull()
    const items = within(strip).getAllByRole('listitem')
    expect(items.length).toBeGreaterThan(0)
    expect(items.length).toBeLessThan(5)
  })

  it('shows all 9 Developer Essentials grouped by stage on one screen without clicking stage pills (P2-3)', () => {
    renderMyPath('developer')
    const expectedIds = PERSONAS.developer.essentials
    expect(expectedIds).toHaveLength(9)
    const visibleTags = Array.from(document.querySelectorAll('[data-record-tag]')).map((el) =>
      el.getAttribute('data-record-tag')
    )
    for (const id of expectedIds) {
      expect(visibleTags, `Developer Essential ${id} should be visible immediately`).toContain(id)
    }
    expect(screen.getByRole('heading', { name: 'Basics' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Core concepts' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Practitioner' })).toBeInTheDocument()
  })
})

describe('MyPathView — the Your objectives section', () => {
  beforeEach(() => {
    resetJourneyWorld()
    usePersonaStore.setState({ selectedPersona: 'architect' })
  })

  const objectivesRow = () => screen.getByRole('button', { name: /^Your objectives/ })

  it('opens by itself while the learner has an active objective, and the reader can close it', () => {
    saveTlsObjective('architect')
    renderMyPath('architect')
    expect(objectivesRow()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('objective-workspace')).toBeInTheDocument()
    fireEvent.click(objectivesRow())
    expect(objectivesRow()).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays closed with no active objective', () => {
    renderMyPath('architect')
    expect(objectivesRow()).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays closed when the only objective is paused', () => {
    const id = saveTlsObjective('architect')
    useJourneyStore.getState().pauseObjective(id)
    renderMyPath('architect')
    expect(objectivesRow()).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens for a link to an objective even with none active', () => {
    render(
      <MemoryRouter initialEntries={['/learn?new=1']}>
        <MyPathView personaId="architect" onOpenCatalog={() => {}} objectiveOpen />
      </MemoryRouter>
    )
    expect(objectivesRow()).toHaveAttribute('aria-expanded', 'true')
  })
})
