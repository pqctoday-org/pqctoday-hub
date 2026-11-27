// SPDX-License-Identifier: AGPL-3.0-only
// One step bar for a lesson that embeds a guided flow (owner decision, 27 Nov 2026): inside the
// lesson the flow hides its own Back, Skip step and Next step and the lesson's bar steps through
// the flow first; on its own page the flow keeps its own bar.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { StepWizard, type Step } from '../modules/DigitalAssets/components/StepWizard'
import { LessonStepBarHost } from './lessonStepBar'
import { WorkshopStepFooter } from './WorkshopStepNav'

const steps: Step[] = [
  { id: 'a', title: 'First', description: 'one', code: 'echo 1', language: 'bash' },
  { id: 'b', title: 'Second', description: 'two', code: 'echo 2', language: 'bash' },
  { id: 'c', title: 'Third', description: 'three', code: 'echo 3', language: 'bash' },
]

function Flow({ onComplete }: { onComplete?: () => void }) {
  const [index, setIndex] = useState(0)
  const [complete, setComplete] = useState(false)
  return (
    <StepWizard
      steps={steps}
      currentStepIndex={index}
      onNext={() => {
        setIndex((i) => i + 1)
        setComplete(false)
      }}
      onBack={() => setIndex((i) => Math.max(0, i - 1))}
      onComplete={onComplete}
      onExecute={async () => setComplete(true)}
      isExecuting={false}
      output={complete ? 'ok' : null}
      error={null}
      isStepComplete={complete}
    />
  )
}

function Lesson({ position = 1, total = 3 }: { position?: number; total?: number }) {
  const nav = {
    onBack: vi.fn(),
    onSkip: vi.fn(),
    onNext: vi.fn(),
    onFinish: vi.fn(),
  }
  return (
    <LessonStepBarHost>
      <Flow />
      <WorkshopStepFooter position={position} total={total} {...nav} />
    </LessonStepBarHost>
  )
}

const bar = () => screen.getAllByRole('button', { name: 'Next step' })

describe('a guided flow inside a lesson', () => {
  it('has one Next step, one Skip step and no Back on its first step', () => {
    render(<Lesson />)
    expect(screen.getAllByRole('button', { name: 'Skip step' })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: 'Next step' })).toHaveLength(1)
    // Back is the lesson's own (the lesson step is not the first), and it is the only one.
    expect(screen.getAllByRole('button', { name: 'Back' })).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Run step' })).toBeInTheDocument()
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
  })

  it('steps through the flow with the lesson bar: Next step waits for the run, Skip step marks it', () => {
    render(<Lesson />)
    expect(bar()[0]).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Run step' }))
    expect(bar()[0]).toBeEnabled()
    fireEvent.click(bar()[0])
    const strip = within(screen.getByRole('list', { name: 'Steps' }))
    expect(strip.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(within(strip.getAllByRole('listitem')[1]).getByText('Skipped')).toBeInTheDocument()
    expect(strip.getAllByRole('listitem')[2]).toHaveAttribute('aria-current', 'step')
  })

  it('Back goes back through the flow, then to the lesson step before it', () => {
    const onBack = vi.fn()
    render(
      <LessonStepBarHost>
        <Flow />
        <WorkshopStepFooter
          position={1}
          total={3}
          onBack={onBack}
          onSkip={vi.fn()}
          onNext={vi.fn()}
          onFinish={vi.fn()}
        />
      </LessonStepBarHost>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    const strip = within(screen.getByRole('list', { name: 'Steps' }))
    expect(strip.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(strip.getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'step')
    expect(onBack).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('on the flow last step the lesson bar takes over: Skip step and Next step move to the lesson next step', () => {
    const onNext = vi.fn()
    const onSkip = vi.fn()
    render(
      <LessonStepBarHost>
        <Flow />
        <WorkshopStepFooter
          position={1}
          total={3}
          onBack={vi.fn()}
          onSkip={onSkip}
          onNext={onNext}
          onFinish={vi.fn()}
        />
      </LessonStepBarHost>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    const strip = within(screen.getByRole('list', { name: 'Steps' }))
    expect(strip.getAllByRole('listitem')[2]).toHaveAttribute('aria-current', 'step')
    expect(onSkip).not.toHaveBeenCalled()
    // The lesson's Next step is not gated on the flow's last step: the lesson always could move on.
    expect(screen.getByRole('button', { name: 'Next step' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
    expect(onNext).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(onSkip).toHaveBeenCalledTimes(1)
  })

  it('says Finish only on the last step of the last lesson step, not while the flow has steps left', () => {
    render(<Lesson position={2} total={3} />)
    expect(screen.queryByRole('button', { name: 'Finish' })).toBeNull()
    expect(screen.getAllByRole('button', { name: 'Next step' })).toHaveLength(1)
  })
})

describe('a guided flow on its own page', () => {
  it('keeps its own bar: Back, Skip step and Next step in the flow footer', () => {
    render(<Flow />)
    expect(screen.getByRole('button', { name: 'Skip step' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Run step' }))
    expect(screen.getByRole('button', { name: 'Next step' })).toBeEnabled()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
  })
})
