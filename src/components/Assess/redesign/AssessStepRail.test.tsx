// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import '@testing-library/jest-dom'
import { AssessStepRail } from './AssessStepRail'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { RENDER_ORDER_FULL, RENDER_ORDER_QUICK } from './assessFlowModel'
import type { AssessFlow } from './useAssessFlow'

const flow = {
  renderOrder: RENDER_ORDER_QUICK,
  total: RENDER_ORDER_QUICK.length,
  stepIdx: 0,
  activeKey: RENDER_ORDER_QUICK[0],
  maxIdx: 0,
  visitedIdx: 0,
  answeredCount: 0,
  attempted: false,
  isValid: () => false,
  canProceed: false,
  next: vi.fn(),
  back: vi.fn(),
  jumpTo: vi.fn(),
  renderIndexOf: (key: string) => RENDER_ORDER_QUICK.findIndex((k) => k === key),
} as unknown as AssessFlow

describe('AssessStepRail after Edit Answers', () => {
  beforeEach(() => useAssessmentStore.getState().reset())

  const fullFlow = (maxIdx: number) =>
    ({
      ...flow,
      renderOrder: RENDER_ORDER_FULL,
      total: RENDER_ORDER_FULL.length,
      activeKey: RENDER_ORDER_FULL[0],
      maxIdx,
      visitedIdx: 0,
      isValid: () => false,
    }) as unknown as AssessFlow

  it('leaves every step clickable when the flow reports them all reachable', () => {
    render(<AssessStepRail flow={fullFlow(12)} />)
    const steps = screen.getAllByRole('button').filter((b) => b.closest('li'))
    expect(steps).toHaveLength(13)
    steps.forEach((b) => expect(b).toBeEnabled())
  })

  it('locks the steps beyond the furthest reached on a fresh start', () => {
    render(<AssessStepRail flow={fullFlow(0)} />)
    const steps = screen.getAllByRole('button').filter((b) => b.closest('li'))
    expect(steps[0]).toBeEnabled()
    expect(steps[1]).toBeDisabled()
  })

  it('marks an optional step answered when it holds a selection, even at step 1', () => {
    act(() => {
      useAssessmentStore.getState().toggleCompliance('nist')
    })
    render(<AssessStepRail flow={fullFlow(0)} />)
    // No required step is valid here, so the one answered step is the optional one.
    expect(screen.getByRole('progressbar', { name: 'Assessment progress' })).toHaveAttribute(
      'aria-valuenow',
      '1'
    )
  })
})
