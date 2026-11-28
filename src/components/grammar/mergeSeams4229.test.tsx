// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The places where the shared parts take props from more than one page lane (4.229 integration):
 * a prop of one lane must keep working beside a prop of another.
 */
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { NoticeLine, RoleButton, StepStrip, WizardStep } from './index'

describe('NoticeLine: folded note, own sentence and expanded together', () => {
  it('a folded note opens and closes by More; its own sentence replaces the fixed one', () => {
    render(<NoticeLine text="Opened where you left off." more={<p>The longer note.</p>} />)
    const more = screen.getByRole('button', { name: 'More ›' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Opened where you left off.')).toBeInTheDocument()
    expect(screen.queryByText(/About this content/)).toBeNull()
    fireEvent.click(more)
    expect(more).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('The longer note.')).toBeVisible()
  })
  it('`expanded` from the page is written on More when onMore opens a note of the page', () => {
    const onMore = vi.fn()
    const { rerender } = render(<NoticeLine notA="a guarantee" onMore={onMore} expanded={false} />)
    const more = screen.getByRole('button', { name: 'More ›' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(more)
    expect(onMore).toHaveBeenCalledTimes(1)
    rerender(<NoticeLine notA="a guarantee" onMore={onMore} expanded />)
    expect(screen.getByRole('button', { name: 'More ›' })).toHaveAttribute('aria-expanded', 'true')
  })
  it('without `expanded` a plain onMore button carries no aria-expanded', () => {
    render(<NoticeLine notA="a guarantee" onMore={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'More ›' })).not.toHaveAttribute('aria-expanded')
  })
})

describe('StepStrip arrows: between the stages, or after each', () => {
  const steps = [
    { id: 'a', label: 'One' },
    { id: 'b', label: 'Two' },
    { id: 'c', label: 'Three' },
  ]
  it('`true` draws an arrow between the stages only', () => {
    render(<StepStrip label="S" arrows steps={steps} currentId="a" />)
    expect(screen.getByRole('list').querySelectorAll('svg')).toHaveLength(2)
  })
  it('`after` draws one after every stage', () => {
    render(<StepStrip label="S" arrows="after" steps={steps} currentId="a" />)
    expect(screen.getByRole('list').querySelectorAll('svg')).toHaveLength(3)
  })
  it('a vertical strip draws no arrows', () => {
    render(<StepStrip label="S" arrows orientation="vertical" steps={steps} currentId="a" />)
    expect(screen.getByRole('list').querySelectorAll('svg')).toHaveLength(0)
  })
  it('a count out of a total wins over the count and its unit; a zero count still shows', () => {
    render(
      <StepStrip
        label="S"
        currentId="a"
        steps={[
          { id: 'a', label: 'One', count: 5, unit: 'modules', countLabel: '2/5' },
          { id: 'b', label: 'Two', count: 0, unit: 'modules' },
        ]}
      />
    )
    expect(screen.getByText('2/5')).toBeInTheDocument()
    expect(screen.queryByText('5 modules')).toBeNull()
    expect(screen.getByText('0 modules')).toBeInTheDocument()
  })
  it('`wrap` and `bare` together: no number circle, still wraps', () => {
    render(<StepStrip label="S" bare wrap="md" steps={steps} currentId="a" onSelect={vi.fn()} />)
    expect(within(screen.getAllByRole('listitem')[0]).queryByText('1')).toBeNull()
    expect(screen.getByRole('list').className).toContain('md:flex-wrap')
  })
})

describe('WizardStep: panel with the planning lane props', () => {
  it('keeps the header, the quiet Back and the end actions inside the panel', () => {
    const onBack = vi.fn()
    render(
      <WizardStep
        title="Setup"
        panel
        header={<p>Header line</p>}
        hideStepCount
        step={2}
        total={4}
        question="Q"
        body={<p>b</p>}
        canContinue
        quietBack
        onBack={onBack}
        endActions={<RoleButton>Save link</RoleButton>}
        onContinue={vi.fn()}
      />
    )
    const panel = document.querySelector('[data-wizard-panel]') as HTMLElement
    expect(panel).not.toBeNull()
    expect(within(panel).getByText('Header line')).toBeInTheDocument()
    expect(within(panel).queryByText(/Step 2 of 4/)).toBeNull()
    expect(within(panel).getByRole('button', { name: 'Save link' })).toBeInTheDocument()
    fireEvent.click(within(panel).getByRole('button', { name: 'Back' }))
    expect(onBack).toHaveBeenCalled()
  })
  it('without a panel the step is not wrapped in one and shows "Step n of N"', () => {
    render(
      <WizardStep
        title="Setup"
        step={1}
        total={3}
        question="Q"
        body={<p>b</p>}
        canContinue
        onContinue={vi.fn()}
      />
    )
    expect(document.querySelector('[data-wizard-panel]')).toBeNull()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
  })
})
