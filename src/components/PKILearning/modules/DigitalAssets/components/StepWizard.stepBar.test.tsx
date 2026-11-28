// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The guided flows' step bar (owner decision, 27 Nov 2026): one StepStrip and the shared wizard
 * footer. Next step, Skip step always on and marking the step skipped in the strip, Back, and
 * Finish once on the last step.
 */
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { StepWizard, type Step } from './StepWizard'

const steps: Step[] = [
  { id: 'a', title: 'First', description: 'one', code: 'echo 1', language: 'bash' },
  {
    id: 'b',
    title: 'Second',
    description: 'two',
    code: 'echo 2',
    language: 'bash',
    actionLabel: 'Generate keys',
  },
  { id: 'c', title: 'Last', description: 'three', code: 'echo 3', language: 'bash' },
]

function Harness({ onSkip, onComplete }: { onSkip?: () => void; onComplete?: () => void }) {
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
      onSkip={
        onSkip
          ? () => {
              onSkip()
              setIndex((i) => i + 1)
              setComplete(false)
            }
          : undefined
      }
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

describe('StepWizard step bar', () => {
  it('draws the step strip and "Step n of N"', () => {
    render(<Harness />)
    const strip = screen.getByRole('list', { name: 'Steps' })
    expect(within(strip).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
  })

  it('shows the step own verb until the step has run, then Next step', () => {
    render(<Harness />)
    expect(screen.queryByRole('button', { name: 'Next step' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(screen.getByRole('button', { name: 'Generate keys' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Generate keys' }))
    expect(screen.getByRole('button', { name: 'Next step' })).toBeEnabled()
  })

  it('keeps Skip step on before the step has run, and marks the step skipped in the strip', () => {
    const onSkip = vi.fn()
    render(<Harness onSkip={onSkip} />)
    expect(screen.getByRole('button', { name: 'Skip step' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(onSkip).toHaveBeenCalledTimes(1)
    const first = within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem')[0]
    expect(within(first).getByText('Skipped')).toBeInTheDocument()
  })

  it('Skip step falls back to Next when the flow gives no skip of its own', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
  })

  it('a skipped step that is run later shows done, not skipped', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    fireEvent.click(screen.getByRole('button', { name: 'Run step' }))
    const first = within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem')[0]
    expect(within(first).queryByText('Skipped')).toBeNull()
    expect(within(first).getByText('(done)')).toBeInTheDocument()
  })

  it('says Finish once on the last step, after it has run, and has no Skip step there', () => {
    const onComplete = vi.fn()
    render(<Harness onComplete={onComplete} />)
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Skip step' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Run step' }))
    expect(screen.getAllByRole('button', { name: 'Finish' })).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('pins the next operation full width on a phone, in a tool page', () => {
    render(<Harness />)
    const run = screen.getByRole('button', { name: 'Run step' })
    expect(run.className).toContain('max-md:[[data-tool-frame]_&]:min-h-[48px]')
    expect(run.className).toContain('max-md:[[data-tool-frame]_&]:w-full')
  })
})
