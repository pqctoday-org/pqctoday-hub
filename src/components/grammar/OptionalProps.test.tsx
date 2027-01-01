// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The optional props the Learn tabs and quiz added to the shared parts. Each is new and optional:
 * without it a part renders as it did, so these also pin the default.
 */
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { CardGrid, StepStrip, WizardStep } from './blocks'
import { PageTabBar } from './parts'
import { RoleButton } from './RoleButton'
import { RelatedPanel } from './RelatedPanel'
import { CheckYourself, WizardFooter, type CheckQuestion } from './tool/components'

describe('PageTabBar', () => {
  const tabs = [
    { slug: 'learn', label: 'Learn' },
    { slug: 'workshop', label: 'Workshop', dot: true },
  ]
  it('keeps `tab-<slug>` ids and no aria-controls without the new props', () => {
    render(<PageTabBar tabs={tabs} value="learn" onChange={vi.fn()} label="Sections" />)
    expect(screen.getByRole('tab', { name: 'Learn' })).toHaveAttribute('id', 'tab-learn')
    expect(screen.getByRole('tab', { name: 'Learn' })).not.toHaveAttribute('aria-controls')
  })
  it('uses the ids it is given and points the selected tab at its panel', () => {
    render(
      <PageTabBar
        tabs={tabs}
        value="learn"
        onChange={vi.fn()}
        label="Sections"
        tabId={(s) => `x-tab-${s}`}
        panelId={(s) => `x-panel-${s}`}
      />
    )
    const selected = screen.getByRole('tab', { name: 'Learn' })
    expect(selected).toHaveAttribute('id', 'x-tab-learn')
    expect(selected).toHaveAttribute('aria-controls', 'x-panel-learn')
    expect(screen.getByRole('tab', { name: 'Workshop' })).not.toHaveAttribute('aria-controls')
  })
  it('marks a tab in progress without changing its name', () => {
    render(<PageTabBar tabs={tabs} value="learn" onChange={vi.fn()} label="Sections" />)
    const tab = screen.getByRole('tab', { name: 'Workshop' })
    expect(tab).toHaveAttribute('title', 'In progress')
    // eslint-disable-next-line testing-library/no-node-access
    expect(tab.querySelector('[data-tab-dot]')).toHaveAttribute('aria-hidden', 'true')
  })
  it('lets guided cues find a tab by its slug', () => {
    render(<PageTabBar tabs={tabs} value="learn" onChange={vi.fn()} label="Sections" />)
    expect(screen.getByRole('tab', { name: 'Workshop' })).toHaveAttribute(
      'data-workshop-target',
      'tab-workshop'
    )
  })
})

describe('CardGrid', () => {
  const card = (action = {}) => ({
    id: 'a',
    title: 'A',
    action: { label: 'Add topic', onClick: vi.fn(), ...action },
  })
  it('is a grid by default and one full-width column with columns={1}', () => {
    const { rerender } = render(<CardGrid title="T" cards={[card()]} />)
    expect(screen.getByRole('list').className).toContain('md:grid-cols-2')
    rerender(<CardGrid title="T" cards={[card()]} columns={1} />)
    expect(screen.getByRole('list').className).not.toContain('md:grid-cols-2')
  })
  it('makes the action a toggle when `pressed` is given, and names it fully when asked', () => {
    render(
      <CardGrid
        title="T"
        cards={[card({ pressed: true, ariaLabel: 'Add topic: A', targetId: 'quiz-category-a' })]}
      />
    )
    const b = screen.getByRole('button', { name: 'Add topic: A' })
    expect(b).toHaveAttribute('aria-pressed', 'true')
    expect(b).toHaveAttribute('data-workshop-target', 'quiz-category-a')
  })
  it('has no aria-pressed on a plain action', () => {
    render(<CardGrid title="T" cards={[card()]} />)
    expect(screen.getByRole('button', { name: 'Add topic' })).not.toHaveAttribute('aria-pressed')
  })
})

describe('WizardStep', () => {
  it('still needs a choice to continue, and says Finish on the last step', () => {
    render(
      <WizardStep
        title="W"
        step={1}
        total={1}
        question="Q"
        options={[{ value: 'a', label: 'A' }]}
        value={null}
        onChange={vi.fn()}
        onContinue={vi.fn()}
        last
      />
    )
    expect(screen.getByRole('button', { name: 'Finish' })).toBeDisabled()
  })
  it('takes a body in place of options, a say-so on Continue, and its own finish word', () => {
    const onContinue = vi.fn()
    render(
      <WizardStep
        title="W"
        step={2}
        total={2}
        question="Q"
        body={<p>BODY</p>}
        canContinue
        last
        finishLabel="Start"
        continueTarget="x-start"
        onContinue={onContinue}
      />
    )
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
    expect(screen.getByText('BODY')).toBeInTheDocument()
    const start = screen.getByRole('button', { name: 'Start' })
    expect(start).toBeEnabled()
    expect(start).toHaveAttribute('data-workshop-target', 'x-start')
    fireEvent.click(start)
    expect(onContinue).toHaveBeenCalled()
  })
  it('scrolls a long body in its own named region and keeps a status line in view', () => {
    render(
      <WizardStep
        title="W"
        step={4}
        total={4}
        question="Topics"
        body={<p>LONG BODY</p>}
        canContinue
        fitViewport
        statusLine={<p>3 topics selected</p>}
        onContinue={vi.fn()}
      />
    )
    const region = screen.getByRole('region', { name: 'Topics' })
    expect(region).toContainElement(screen.getByText('LONG BODY'))
    // the status sits outside the scrolling region, so it stays in view
    expect(region).not.toContainElement(screen.getByText('3 topics selected'))
  })
  it('draws no scrolling region without fitViewport', () => {
    render(
      <WizardStep
        title="W"
        step={1}
        total={2}
        question="Q"
        body={<p>BODY</p>}
        canContinue
        onContinue={vi.fn()}
      />
    )
    expect(screen.queryByRole('region', { name: 'Q' })).not.toBeInTheDocument()
  })
  it('describes an option with a line, and hands out its input', () => {
    const ref = { current: null as HTMLInputElement | null }
    render(
      <WizardStep
        title="W"
        step={1}
        total={2}
        question="Q"
        options={[{ value: 'a', label: 'A', describedBy: 'why', inputRef: ref }]}
        value="a"
        onChange={vi.fn()}
        onContinue={vi.fn()}
        body={<p id="why">Because.</p>}
      />
    )
    const radio = screen.getByRole('radio', { name: 'A' })
    expect(radio).toHaveAccessibleDescription('Because.')
    expect(ref.current).toBe(radio)
  })
})

describe('WizardFooter', () => {
  it('can switch Next off, and passes guided-cue targets to its buttons', () => {
    render(
      <WizardFooter
        step={2}
        total={3}
        onBack={vi.fn()}
        onSkip={vi.fn()}
        onNext={vi.fn()}
        nextDisabled
        targets={{ back: 'b', skip: 's', next: 'n' }}
      />
    )
    expect(screen.getByRole('button', { name: 'Next step' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next step' })).toHaveAttribute(
      'data-workshop-target',
      'n'
    )
    expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute(
      'data-workshop-target',
      'b'
    )
    expect(screen.getByRole('button', { name: 'Skip step' })).toHaveAttribute(
      'data-workshop-target',
      's'
    )
  })
  it('is unchanged without them', () => {
    render(<WizardFooter step={3} total={3} onBack={vi.fn()} onNext={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Finish' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Finish' })).not.toHaveAttribute(
      'data-workshop-target'
    )
  })
})

describe('RelatedPanel', () => {
  it('links a row with an address: an outside one opens in a new tab, an inside one goes through onOpen', () => {
    const onOpen = vi.fn()
    render(
      <RelatedPanel
        onOpen={onOpen}
        items={[
          {
            tag: 'LIB:a',
            title: 'Inside',
            type: 'document',
            href: '/library?ref=a',
            extra: <span>EXTRA</span>,
            note: 'NOTE',
          },
          {
            tag: 'LIB:b',
            title: 'Outside',
            type: 'document',
            href: 'https://example.com/b',
            external: true,
          },
        ]}
      />
    )
    expect(screen.getByText('EXTRA')).toBeInTheDocument()
    expect(screen.getByText('NOTE')).toBeInTheDocument()
    const outside = screen.getByRole('link', { name: 'Outside' })
    expect(outside).toHaveAttribute('target', '_blank')
    expect(outside).toHaveAttribute('rel', 'noopener noreferrer')
    fireEvent.click(screen.getByRole('link', { name: 'Inside' }))
    expect(onOpen).toHaveBeenCalledWith('LIB:a')
    fireEvent.click(outside)
    expect(onOpen).toHaveBeenCalledTimes(1)
  })
  it('still draws a row without an address as a button', () => {
    render(<RelatedPanel onOpen={vi.fn()} items={[{ tag: 't', title: 'Row', type: 'document' }]} />)
    expect(screen.getByRole('button', { name: 'Row' })).toBeInTheDocument()
  })
})

describe('CheckYourself', () => {
  const single: CheckQuestion = {
    id: 'q1',
    prompt: 'One?',
    options: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
    correctId: 'a',
    explanation: 'Because.',
    eyebrow: 'Topic · Beginner',
    after: (correct) => <span>{correct ? 'AFTER-RIGHT' : 'AFTER-WRONG'}</span>,
  }
  const several: CheckQuestion = {
    id: 'q2',
    prompt: 'Many?',
    options: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'c', label: 'C' },
    ],
    correctId: '',
    correctIds: ['a', 'b'],
    explanation: 'Both.',
  }
  it('is unchanged without a controller: the feedback follows the choice', () => {
    render(<CheckYourself questions={[single]} />)
    expect(screen.queryByRole('button', { name: 'Check answer' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'B' }))
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. Because.')
    expect(screen.getByText('AFTER-WRONG')).toBeInTheDocument()
  })
  it('is controlled: choose, check, then the options lock and the right one is marked', () => {
    const onPick = vi.fn()
    const onCheck = vi.fn()
    const base = {
      index: 0,
      onIndexChange: vi.fn(),
      onPick,
      onCheck,
    }
    const { rerender } = render(
      <CheckYourself questions={[single]} controller={{ ...base, picked: {}, checked: {} }} />
    )
    expect(screen.getByText('Topic · Beginner')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: 'B' }))
    expect(onPick).toHaveBeenCalledWith(single, ['b'])
    rerender(
      <CheckYourself
        questions={[single]}
        controller={{ ...base, picked: { q1: ['b'] }, checked: {} }}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(onCheck).toHaveBeenCalledWith(single)
    rerender(
      <CheckYourself
        questions={[single]}
        controller={{ ...base, picked: { q1: ['b'] }, checked: { q1: true } }}
      />
    )
    expect(screen.getByRole('radio', { name: 'B' })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Not quite.')
    expect(screen.queryByRole('button', { name: 'Check answer' })).not.toBeInTheDocument()
  })
  it('offers another try where the caller allows one, saying what was wrong and not what is right', () => {
    const onRetry = vi.fn()
    const controller = {
      index: 0,
      onIndexChange: vi.fn(),
      onPick: vi.fn(),
      onCheck: vi.fn(),
      onRetry,
      picked: { q1: ['b'] },
      checked: { q1: true },
    }
    const q = {
      ...single,
      options: [single.options[0], { id: 'b', label: 'B', why: 'B is late.' }],
    }
    const { rerender } = render(<CheckYourself questions={[q]} controller={controller} />)
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. B is late.')
    expect(screen.getByRole('status')).not.toHaveTextContent('Because.')
    expect(document.querySelector('[data-answer-mark="correct"]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledWith(q)
    rerender(
      <CheckYourself questions={[q]} controller={{ ...controller, picked: { q1: ['a'] } }} />
    )
    expect(screen.getByRole('status')).toHaveTextContent('Correct. Because.')
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })
  it('asks for every right answer when there are several, and says so', () => {
    const onPick = vi.fn()
    render(
      <CheckYourself
        questions={[several]}
        controller={{
          index: 0,
          onIndexChange: vi.fn(),
          picked: { q2: ['a'] },
          onPick,
          checked: {},
          onCheck: vi.fn(),
        }}
      />
    )
    expect(screen.getByText('Select all that apply')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: 'B' }))
    expect(onPick).toHaveBeenCalledWith(several, ['a', 'b'])
    fireEvent.click(screen.getByRole('checkbox', { name: 'A' }))
    expect(onPick).toHaveBeenLastCalledWith(several, [])
  })
  it('offers the finish button on the last checked question only', () => {
    const onFinish = vi.fn()
    render(
      <CheckYourself
        questions={[single]}
        finish={{ label: 'See results', onClick: onFinish }}
        controller={{
          index: 0,
          onIndexChange: vi.fn(),
          picked: { q1: ['a'] },
          onPick: vi.fn(),
          checked: { q1: true },
          onCheck: vi.fn(),
        }}
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent('Correct.')
    fireEvent.click(screen.getByRole('button', { name: 'See results' }))
    expect(onFinish).toHaveBeenCalled()
  })
  it('renders monochrome-distinguishable ✓ Correct and ✗ Incorrect badges, announces wrong picks, and transfers focus on Check answer and Next question', () => {
    const second: CheckQuestion = {
      id: 'q-next',
      prompt: 'Second question prompt?',
      options: [
        { id: 'a', label: 'First option' },
        { id: 'b', label: 'Second option' },
      ],
      correctId: 'b',
      explanation: 'Second explanation.',
    }
    const ControlledQuiz = () => {
      const [idx, setIdx] = useState(0)
      const [picked, setPicked] = useState<Record<string, string[]>>({})
      const [checked, setChecked] = useState<Record<string, boolean>>({})
      return (
        <CheckYourself
          questions={[single, second]}
          controller={{
            index: idx,
            onIndexChange: setIdx,
            picked,
            onPick: (q, ids) => setPicked((p) => ({ ...p, [q.id]: ids })),
            checked,
            onCheck: (q) => setChecked((c) => ({ ...c, [q.id]: true })),
          }}
        />
      )
    }
    render(<ControlledQuiz />)
    const wrongRadio = screen.getByRole('radio', { name: 'B' })
    const rightRadio = screen.getByRole('radio', { name: 'A' })
    fireEvent.click(wrongRadio)
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))

    // Do not place unsupported aria-invalid on role="radio"; expose accessible descriptions + live status instead.
    expect(wrongRadio).not.toHaveAttribute('aria-invalid')
    expect(wrongRadio).toHaveAccessibleDescription('Selected, incorrect answer')
    expect(rightRadio).toHaveAccessibleDescription('Correct answer')
    expect(screen.getByText('✓ Correct')).toBeInTheDocument()
    expect(screen.getByText('✗ Incorrect')).toBeInTheDocument()

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Not quite. Because. You selected B; correct answer: A.')
    // Focus transfers cleanly to feedback banner after "Check answer" unmounts (never drops to document.body).
    expect(document.body).not.toHaveFocus()
    expect(status).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Next question' }))
    expect(screen.getByText('Question 2 of 2')).toBeInTheDocument()
    expect(document.body).not.toHaveFocus()
    const nextHeader = screen.getByTestId('check-question-header')
    expect(nextHeader).toHaveAttribute('data-question-focus')
    expect(nextHeader).toHaveTextContent('Second question prompt?')
    expect(nextHeader).toHaveFocus()
  })
})

describe('CardGrid card emphasis', () => {
  it('highlights the card without marking it picked, and leaves other cards alone', () => {
    render(
      <CardGrid
        title="Cards"
        cards={[
          { id: 'a', title: 'A' },
          { id: 'b', title: 'B', emphasis: true },
          { id: 'c', title: 'C', selected: true },
        ]}
      />
    )
    const items = screen.getAllByRole('listitem')
    expect(items[1].className).toMatch(/border-highlight-border/)
    expect(items[1]).not.toHaveAttribute('aria-current')
    expect(items[0].className).not.toMatch(/border-highlight-border/)
    expect(items[2]).toHaveAttribute('aria-current', 'true')
  })
})

describe('WizardStep stickyActions and footerActions', () => {
  const base = {
    title: 'W',
    step: 1,
    total: 2,
    question: 'Q',
    body: <p>BODY</p>,
    canContinue: true,
    onContinue: vi.fn(),
  }
  it('keeps the button row in flow and draws no footer without them', () => {
    render(<WizardStep {...base} />)
    const row = screen.getByRole('button', { name: 'Continue' }).parentElement as HTMLElement
    expect(row.className).not.toContain('sticky')
    expect(row.nextElementSibling).toBeNull()
  })
  it('sticks the button row to the bottom of the screen without a scrolling region', () => {
    render(<WizardStep {...base} stickyActions />)
    const row = screen.getByRole('button', { name: 'Continue' }).parentElement as HTMLElement
    expect(row.className).toContain('sticky')
    expect(row.className).toContain('bottom-0')
    expect(screen.queryByRole('region', { name: 'Q' })).not.toBeInTheDocument()
  })
  it('draws the footer controls after the row, outside the part that sticks', () => {
    render(
      <WizardStep {...base} stickyActions footerActions={<RoleButton>Copy link</RoleButton>} />
    )
    const row = screen.getByRole('button', { name: 'Continue' }).parentElement as HTMLElement
    const footer = screen.getByRole('button', { name: 'Copy link' }).parentElement as HTMLElement
    expect(row).not.toContainElement(footer)
    expect(footer.className).not.toContain('sticky')
    expect(row.nextElementSibling).toBe(footer)
  })
})

describe('WizardStep fieldset', () => {
  it('can shrink below its widest line, so a long body line wraps inside a phone-width panel', () => {
    render(
      <WizardStep
        title="W"
        step={1}
        total={2}
        question="Q"
        body={<p>BODY</p>}
        canContinue
        onContinue={vi.fn()}
      />
    )
    expect(screen.getByRole('group', { name: 'Q' }).className).toContain('min-w-0')
  })
})

describe('StepStrip scroller', () => {
  it('is a positioned scroller, so the screen-reader marks of a done stage are clipped with it', () => {
    render(
      <StepStrip
        label="Steps"
        steps={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ]}
        currentId="b"
        doneIds={['a']}
      />
    )
    const scroller = screen.getByRole('list', { name: 'Steps' }).parentElement as HTMLElement
    expect(scroller.className).toContain('overflow-x-auto')
    expect(scroller.className).toContain('relative')
  })
})
