// SPDX-License-Identifier: AGPL-3.0-only
// The shared step bar of a guided flow (owner decision, 27 Nov 2026): the strip marks a skipped
// step, the footer says "Next step", Finish once, and pins the next operation on a phone.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { PINNED_NEXT_ON_PHONE, StepStrip, WizardFooter } from '@/components/grammar'

describe('step strip: skipped steps', () => {
  const steps = [
    { id: 'a', label: 'First' },
    { id: 'b', label: 'Second' },
    { id: 'c', label: 'Third' },
  ]
  it('shows a skipped step with the word Skipped, not a tick', () => {
    render(
      <StepStrip
        label="Steps"
        steps={steps}
        currentId="c"
        doneIds={['a', 'b']}
        skippedIds={['b']}
      />
    )
    const items = within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem')
    expect(within(items[0]).getByText('(done)')).toBeInTheDocument()
    expect(within(items[1]).getByText('Skipped')).toBeInTheDocument()
    expect(within(items[1]).queryByText('(done)')).toBeNull()
  })
  it('is unchanged without skippedIds', () => {
    render(<StepStrip label="Steps" steps={steps} currentId="a" />)
    expect(screen.queryByText('Skipped')).toBeNull()
  })
})

describe('wizard footer: the shared step bar', () => {
  it('says Next step, keeps Skip step on, and says Finish once on the last step', () => {
    const onSkip = vi.fn()
    const { rerender } = render(
      <WizardFooter step={1} total={3} onSkip={onSkip} onNext={vi.fn()} />
    )
    expect(screen.getByRole('button', { name: 'Next step' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(onSkip).toHaveBeenCalledTimes(1)
    rerender(<WizardFooter step={3} total={3} onSkip={onSkip} onNext={vi.fn()} />)
    expect(screen.getAllByRole('button', { name: 'Finish' })).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Next step' })).toBeNull()
  })
  it('takes the flow own words for the next and last buttons, and can show Back on step 1', () => {
    const { rerender } = render(
      <WizardFooter step={1} total={2} onBack={vi.fn()} onNext={vi.fn()} nextLabel="Go on" />
    )
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Go on' })).toBeInTheDocument()
    rerender(
      <WizardFooter
        step={1}
        total={2}
        backOnFirst
        onBack={vi.fn()}
        onNext={vi.fn()}
        finishLabel="Done"
      />
    )
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument()
    rerender(<WizardFooter step={2} total={2} onNext={vi.fn()} finishLabel="Done" />)
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument()
  })
  it('pins the next operation full width on a phone, in a tool page only', () => {
    expect(PINNED_NEXT_ON_PHONE).toContain('max-md:[[data-tool-frame]_&]:min-h-[48px]')
    expect(PINNED_NEXT_ON_PHONE).toContain('max-md:[[data-tool-frame]_&]:w-full')
    expect(PINNED_NEXT_ON_PHONE).toContain('--mobile-nav-height')
    const { rerender } = render(<WizardFooter step={1} total={3} onNext={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Next step' }).className).toContain(
      'max-md:[[data-tool-frame]_&]:fixed'
    )
    // With the run button standing in for Next, the run button is the pinned one.
    rerender(<WizardFooter step={1} total={3} onNext={vi.fn()} onRunStep={vi.fn()} hideNext />)
    expect(screen.getByRole('button', { name: 'Run step' }).className).toContain(
      'max-md:[[data-tool-frame]_&]:fixed'
    )
  })
})

describe('wizard footer: inside a page that has its own step bar', () => {
  it('runOnly keeps the run button and draws nothing else', () => {
    const { rerender } = render(
      <WizardFooter
        step={1}
        total={3}
        runOnly
        onBack={vi.fn()}
        onSkip={vi.fn()}
        onNext={vi.fn()}
        onRunStep={vi.fn()}
        runLabel="Generate keys"
      />
    )
    expect(screen.getByRole('button', { name: 'Generate keys' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Skip step' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Next step' })).toBeNull()
    expect(screen.queryByText('Step 1 of 3')).toBeNull()
    rerender(<WizardFooter step={1} total={3} runOnly onNext={vi.fn()} />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByText('Step 1 of 3')).toBeNull()
  })
  it('more keeps Skip step and Next step on the last of its own steps', () => {
    render(<WizardFooter step={3} total={3} more onSkip={vi.fn()} onNext={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Skip step' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next step' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Finish' })).toBeNull()
  })
})
