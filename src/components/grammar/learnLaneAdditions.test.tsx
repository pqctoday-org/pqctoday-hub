// SPDX-License-Identifier: AGPL-3.0-only
/** The optional props the Learn lane added to the shared parts (README change log, "Learn mockup round"). */
import { Button } from '@/components/ui/button'
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import {
  CardGrid,
  ContentsRail,
  LensBar,
  NoticeLine,
  PageHeader,
  StepStrip,
  WizardStep,
} from './index'

describe('PageHeader.actions', () => {
  it('draws the actions at the end of the summary line', () => {
    render(
      <MemoryRouter>
        <PageHeader title="Learn" summary="One path." actions={<Button>Practice quiz</Button>} />
      </MemoryRouter>
    )
    expect(screen.getByRole('button', { name: 'Practice quiz' })).toBeInTheDocument()
    expect(screen.getByText('One path.')).toBeInTheDocument()
  })
})

describe('LensBar order and unmapped lens handling (R-Ladder Level 7)', () => {
  const dims = [
    { dimension: 'NICE area' as const, available: true, options: ['A'], value: null },
    { dimension: 'Proficiency' as const, available: true, options: ['B'], value: null },
    { dimension: 'Industry' as const, available: false, options: [], value: null },
    { dimension: 'Geography' as const, available: false, options: [], value: null },
  ]
  it('draws mapped pills in the order asked and hides unmapped dimensions by default', () => {
    render(
      <LensBar
        dimensions={dims}
        onChange={vi.fn()}
        order={['Proficiency', 'NICE area']}
        groupNotMapped
      />
    )
    const lens = screen.getByRole('group', { name: 'Lens' })
    const buttons = within(lens)
      .getAllByRole('button')
      .map((b) => b.textContent)
    expect(buttons[0]).toMatch(/^Proficiency/)
    expect(buttons[1]).toMatch(/^NICE area/)
    expect(within(lens).queryByText(/Not mapped:/)).toBeNull()
  })
  it('returns nothing when no lens dimensions are available', () => {
    const { container } = render(
      <LensBar
        dimensions={[
          { dimension: 'Industry', available: false, options: [], value: null },
          { dimension: 'Geography', available: false, options: [], value: null },
        ]}
        onChange={vi.fn()}
      />
    )
    expect(container).toBeEmptyDOMElement()
  })
  it('shows unmapped dimensions only when showNotMapped is explicitly requested', () => {
    render(<LensBar dimensions={dims} onChange={vi.fn()} showNotMapped />)
    expect(screen.getByText('Not mapped: Industry, Geography')).toBeInTheDocument()
  })
})

describe('StepStrip arrows, bare and wrap', () => {
  it('shows counts with a unit, an arrow after each stage and no number circle', () => {
    render(
      <StepStrip
        label="Stages"
        arrows="after"
        bare
        wrap
        currentId="b"
        onSelect={vi.fn()}
        steps={[
          { id: 'a', label: 'Basics', count: 5, unit: 'modules' },
          { id: 'b', label: 'Core', count: 22, unit: 'modules' },
        ]}
      />
    )
    expect(screen.getByText('5 modules')).toBeInTheDocument()
    for (const item of screen.getAllByRole('listitem')) {
      expect(item.querySelectorAll('svg')).toHaveLength(1)
    }
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(within(screen.getAllByRole('listitem')[0]).queryByText('1')).toBeNull()
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
  })
})

describe('ContentsRail', () => {
  it('numbers the sections, marks the current one and jumps on a click', () => {
    const onSelect = vi.fn()
    render(
      <ContentsRail
        items={[
          { id: 'a', label: 'First' },
          { id: 'b', label: 'Second' },
        ]}
        currentId="a"
        doneIds={['b']}
        onSelect={onSelect}
      />
    )
    const rail = screen.getByRole('navigation', { name: 'Contents' })
    const buttons = within(rail).getAllByRole('button')
    expect(buttons[0]).toHaveTextContent('1. First')
    expect(buttons[0]).toHaveAttribute('aria-current', 'location')
    expect(within(buttons[1]).getByText('(read)')).toBeInTheDocument()
    fireEvent.click(buttons[1])
    expect(onSelect).toHaveBeenCalledWith('b')
  })
})

describe('NoticeLine text, moreLabel and actions', () => {
  it('takes its own sentence and controls in place of the fixed one', () => {
    const onMore = vi.fn()
    render(
      <NoticeLine
        text="Outside your path."
        moreLabel="Open ›"
        onMore={onMore}
        actions={<Button>View as Developer</Button>}
      />
    )
    expect(screen.getByText(/Outside your path\./)).toBeInTheDocument()
    expect(screen.queryByText(/About this content/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Open ›' }))
    expect(onMore).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'View as Developer' })).toBeInTheDocument()
  })
})

describe('WizardStep panel, progress and step pills', () => {
  it('draws the bar, the pills that go to a step, and the panel', () => {
    const onChipSelect = vi.fn()
    render(
      <WizardStep
        title="Set up"
        panel
        progress={{ answered: 1, total: 4 }}
        stepChips={[
          { id: '0', label: 'Time' },
          { id: '1', label: 'Topics' },
        ]}
        currentChipId="0"
        onChipSelect={onChipSelect}
        step={1}
        total={4}
        question="How much time do you have?"
        options={[{ value: '5', label: '5 min' }]}
        value="5"
        onChange={vi.fn()}
        onContinue={vi.fn()}
        columns={3}
      />
    )
    expect(screen.getByRole('progressbar', { name: 'Answered' })).toHaveAttribute(
      'aria-valuenow',
      '1'
    )
    expect(screen.queryByText(/Step 1 of 4/)).toBeNull()
    expect(
      screen.getByRole('progressbar', { name: 'Answered' }).closest('[data-wizard-panel]')
    ).toBeInTheDocument()
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Steps' })).getByRole('button', { name: 'Topics' })
    )
    expect(onChipSelect).toHaveBeenCalledWith('1')
  })
  it('without the new props it still says "Step n of N"', () => {
    render(
      <WizardStep
        title="Setup"
        step={2}
        total={3}
        question="Q"
        body={<p>b</p>}
        canContinue
        onContinue={vi.fn()}
      />
    )
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
  })
})

describe('GridCard.action.disabled', () => {
  it('keeps its label and cannot be pressed', () => {
    render(
      <MemoryRouter>
        <CardGrid
          title="Next"
          cards={[{ id: 'c', title: 'Capstone', action: { label: 'Locked', disabled: true } }]}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('button', { name: 'Locked' })).toBeDisabled()
  })
})
