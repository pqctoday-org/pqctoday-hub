// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AssessWizardScreen } from './AssessWizardScreen'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { storeIndexOf } from './assessFlowModel'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

function renderStep(key: Parameters<typeof storeIndexOf>[1]) {
  useAssessmentStore.getState().reset()
  useAssessmentStore.getState().setStep(storeIndexOf('comprehensive', key))
  return render(
    <MemoryRouter>
      <AssessWizardScreen mode="comprehensive" onComplete={vi.fn()} onSwitchTrack={vi.fn()} />
    </MemoryRouter>
  )
}

beforeEach(() => useAssessmentStore.getState().reset())

describe('Assess question pane in the wizard block', () => {
  it('industry is a radiogroup; Continue stays off until one is chosen', async () => {
    const user = userEvent.setup()
    renderStep('industry')
    expect(screen.getAllByText('Step 1 of 13').length).toBeGreaterThan(0)
    const group = screen.getByRole('radiogroup', { name: /what industry are you in/i })
    expect(group).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
    await user.click(screen.getByRole('radio', { name: /Finance & Banking/ }))
    expect(useAssessmentStore.getState().industry).toBe('Finance & Banking')
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()
  })

  it('jurisdiction is a radiogroup of the same kind', () => {
    renderStep('country')
    expect(screen.getByRole('radiogroup', { name: /which jurisdiction/i })).toBeInTheDocument()
    expect(screen.getAllByRole('radio').length).toBeGreaterThan(3)
  })

  it('a multi-select question is a row of check chips (aria-pressed), not radios', async () => {
    const user = userEvent.setup()
    renderStep('crypto')
    const chip = screen.getByRole('button', { name: 'Signatures' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    await user.click(chip)
    expect(screen.getByRole('button', { name: 'Signatures' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(useAssessmentStore.getState().currentCryptoCategories).toContain('Signatures')
    // The algorithms of the chosen category are chips too, with the quantum-vulnerable mark.
    expect(screen.getByRole('group', { name: /Signatures — specific algorithms/ })).toBeVisible()
  })

  it('the track is a pair of tabs under the header, the current one selected', () => {
    renderStep('industry')
    const tabs = screen.getByRole('tablist', { name: 'Assessment track' })
    expect(within(tabs).getByRole('tab', { name: /^Full track/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(within(tabs).getByRole('tab', { name: /^Fast track/ })).toHaveAttribute(
      'aria-selected',
      'false'
    )
  })
})
