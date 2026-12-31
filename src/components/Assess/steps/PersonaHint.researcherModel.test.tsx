// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import { StepPersonaInfoModal } from './StepPersonaInfoModal'
import { PersonaHint } from './PersonaHint'
import { usePersonaStore } from '@/store/usePersonaStore'

beforeEach(() => {
  act(() => {
    usePersonaStore.getState().setPersona('researcher')
  })
})
describe('Researcher receives the implemented model explanation in the wizard', () => {
  it('renders the independently checked readiness direction and authored assumptions', () => {
    render(<StepPersonaInfoModal stepKey="migration" open onClose={() => {}} />)
    expect(screen.getByText(/status-gap points/)).toHaveTextContent(
      'started = 5, planning = 20, not-started = 35 and unknown = 40'
    )
    expect(screen.getByText(/status-gap points/)).toHaveTextContent(
      'not probabilities or a Bayesian prior'
    )
    expect(screen.getByText(/displayed readiness/)).toHaveTextContent(
      '100 minus the capped total gap: higher means more ready'
    )
  })
  it('shows the actual sensitivity and separate retention roles', () => {
    render(<StepPersonaInfoModal stepKey="sensitivity" open onClose={() => {}} />)
    const expert = screen
      .getAllByText(/Sensitivity contributes/)
      .find((el) => el.textContent?.includes('low = 0'))
    expect(expert).toHaveTextContent('low = 0, medium = 3, high = 9, critical = 15')
    expect(expert).toHaveTextContent('changing high to critical adds six exposure points')
  })
  it('resolves the real credential-lifetime key to its corrected hint', () => {
    render(<StepPersonaInfoModal stepKey="credential-lifetime" open onClose={() => {}} />)
    expect(screen.getByText(/Credential window/)).toHaveTextContent(
      'Unknown lifetime uses an explicitly estimated 10 years'
    )
  })
  it('keeps the model’s timeline coefficient visible and separate from a forecast', () => {
    render(<StepPersonaInfoModal stepKey="timeline" open onClose={() => {}} />)
    expect(screen.getByText(/Timeline multipliers/)).toHaveTextContent('unknown = 1.2')
    expect(screen.getByText(/Timeline multipliers/)).toHaveTextContent(
      'not probabilities or an estimate of quantum-computer arrival'
    )
  })
  it('exposes the corrected readiness model through the actual redesign information section', async () => {
    render(<StepPersonaInfoModal stepKey="migration" open onClose={() => {}} />)
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /How This Step Is Personalized/ })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
    )
    expect(screen.getByText(/status-gap points/)).toHaveTextContent('unknown = 40')
    expect(screen.queryByText(/unknown=0.7|started=0.3/)).not.toBeInTheDocument()
  })
  it('shows the role’s own hint, whatever level the reader once gave', () => {
    const { unmount } = render(<PersonaHint stepKey="migration" />)
    const own = screen.getByText(/For you:/).parentElement?.textContent
    unmount()
    act(() => usePersonaStore.getState().setExperienceLevel('curious'))
    render(<PersonaHint stepKey="migration" />)
    expect(screen.getByText(/For you:/).parentElement).toHaveTextContent(own!)
  })
})
