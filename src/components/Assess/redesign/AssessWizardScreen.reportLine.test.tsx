// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AssessWizardScreen } from './AssessWizardScreen'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { RENDER_ORDER_FULL, RENDER_ORDER_QUICK } from './assessFlowModel'

// The report contract is swapped for a fixture with a different number of locked
// sections. The report line must follow it, not carry its own list.
vi.mock('./reportContract', () => ({
  FAST_REPORT_SECTIONS: ['Summary'],
  FULL_LOCKED_SECTIONS: ['Alpha view', 'Beta view', 'Gamma view'],
  FULL_ONLY_SECTIONS: ['Delta view'],
  FAST_LOCKED_COUNT: 3,
}))

beforeEach(() => useAssessmentStore.getState().reset())

const renderScreen = (mode: 'quick' | 'comprehensive') =>
  render(
    <MemoryRouter>
      <AssessWizardScreen mode={mode} onComplete={vi.fn()} onSwitchTrack={vi.fn()} />
    </MemoryRouter>
  )

describe('AssessWizardScreen "Your report includes" line', () => {
  it('names the locked sections and the extra-question count from the shared contracts', () => {
    renderScreen('quick')
    const extra = RENDER_ORDER_FULL.length - RENDER_ORDER_QUICK.length
    const note = screen.getByText(/to unlock/i)
    expect(note).toHaveTextContent(`Answer the ${extra} extra full-track questions`)
    expect(note).toHaveTextContent('alpha view, beta view, and gamma view')
  })

  it('does not name sections the report keeps open on both tracks', () => {
    renderScreen('quick')
    expect(screen.getByText(/to unlock/i)).not.toHaveTextContent(
      /algorithm map|dated roadmap|trending/i
    )
  })

  it('keeps the line closed until it is opened', () => {
    renderScreen('quick')
    const toggle = screen.getByRole('button', { name: 'Your report includes' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText(/to unlock/i)).not.toBeVisible()
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/to unlock/i)).toBeVisible()
  })

  it('lists the sections the full track adds, and no unlock note', () => {
    renderScreen('comprehensive')
    expect(screen.queryByText(/to unlock/i)).not.toBeInTheDocument()
    expect(screen.getByText('Delta view')).toBeInTheDocument()
  })
})
