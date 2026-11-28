// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import { FacetPill, PickerField, RoleButton, WizardOptions, WizardStep } from '.'

describe('WizardOptions and the optional WizardStep props', () => {
  it('draws a radiogroup of cards with a description and a badge, and reports the choice', async () => {
    const onChange = vi.fn()
    render(
      <WizardOptions
        label="Status"
        value="b"
        onChange={onChange}
        options={[
          { value: 'a', label: 'Started', description: 'We have begun.' },
          { value: 'b', label: 'Planning', badge: <span>Recommended</span> },
        ]}
      />
    )
    const group = screen.getByRole('radiogroup', { name: 'Status' })
    expect(group).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Planning/ })).toBeChecked()
    expect(screen.getByText('We have begun.')).toBeInTheDocument()
    expect(screen.getByText('Recommended')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: /Started/ }))
    expect(onChange).toHaveBeenCalledWith('a')
  })

  it('lays two columns out from 768 px when asked', () => {
    render(
      <WizardOptions
        label="Two"
        value={null}
        onChange={() => {}}
        columns={2}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />
    )
    expect(screen.getByRole('radiogroup', { name: 'Two' })).toHaveClass('md:grid-cols-2')
  })

  it('shows Back on step 1 only with backOnFirst, and uses the given labels and extra controls', async () => {
    const onBack = vi.fn()
    const onContinue = vi.fn()
    const { rerender } = render(
      <WizardStep
        title="Step"
        step={1}
        total={3}
        question="Q?"
        onBack={onBack}
        onContinue={onContinue}
        canContinue
        continueLabel="Save and return"
        backLabel="Back to review"
        intro={<p>What this changes</p>}
        actions={<RoleButton emphasis="quiet">Copy link</RoleButton>}
      />
    )
    expect(screen.queryByRole('button', { name: 'Back to review' })).not.toBeInTheDocument()
    expect(screen.getByText('What this changes')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument()
    rerender(
      <WizardStep
        title="Step"
        step={1}
        total={3}
        question="Q?"
        onBack={onBack}
        onContinue={onContinue}
        canContinue
        backOnFirst
        continueLabel="Save and return"
        backLabel="Back to review"
      />
    )
    await userEvent.click(screen.getByRole('button', { name: 'Back to review' }))
    expect(onBack).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: 'Save and return' }))
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('keeps Continue off until the question is answered', () => {
    render(
      <WizardStep
        title="Step"
        step={2}
        total={3}
        question="Q?"
        onContinue={() => {}}
        options={[{ value: 'a', label: 'A' }]}
        value={null}
        onChange={() => {}}
      />
    )
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
  })
})

describe('check chips with a mark', () => {
  it('a FacetPill and a multi PickerField option can carry an icon before the label', () => {
    render(
      <>
        <FacetPill label="Plain" pressed={false} onToggle={() => {}} icon={<i data-testid="p" />} />
        <PickerField
          multi
          id="m"
          label="Many"
          value={['x']}
          onChange={() => {}}
          options={[{ value: 'x', label: 'Marked', icon: <i data-testid="o" /> }]}
        />
      </>
    )
    expect(screen.getByTestId('p')).toBeInTheDocument()
    expect(screen.getByTestId('o')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Marked' })).toHaveAttribute('aria-pressed', 'true')
  })
})
