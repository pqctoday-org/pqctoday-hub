// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StepPage } from './StepPage'
import { renderAt, resetJourneyWorld } from './journeyTestUtils'
import { useJourneyStore } from '@/store/useJourneyStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { buildBuiltOn } from '@/services/journey/curriculum'
import type { Objective, Step } from '@/services/journey/types'

const step = (tag: string, n: number, extra: Partial<Step> = {}): Step => ({
  id: `o-s${n}`,
  position: n,
  kind: 'module',
  resourceTag: tag,
  required: true,
  origin: { type: 'match' },
  ...extra,
})

function seed() {
  const steps = [step('LM-001', 1), step('LM-032', 2)]
  steps.push({ ...step('o/outcome', 3), kind: 'self-assessed' })
  const o: Objective = {
    id: 'o',
    role: 'architect',
    goal: 'Review IoT',
    state: 'active',
    steps,
    checkpoint: { path: [], stepId: null },
    createdAt: 1,
    updatedAt: 1,
    builtOn: buildBuiltOn(steps, 'created', 1),
  }
  useJourneyStore.setState({ objectives: { o }, order: ['o'], focus: { architect: 'o' } })
}

beforeEach(() => {
  resetJourneyWorld()
  usePersonaStore.setState({ selectedPersona: 'architect', experienceLevel: 'basics' })
})

function Page() {
  const objective = useJourneyStore((s) => s.objectives.o)
  return <StepPage objective={objective} stepId="o-s2" />
}

describe('the page of a retired step', () => {
  it('points to the card above only while the card is shown', async () => {
    const user = userEvent.setup()
    seed()
    renderAt(<Page />)
    expect(
      screen.getByText(/What changed and what you can do about it is above\./)
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Put this step off' }))
    expect(screen.queryByTestId('objective-change')).toBeNull()
    expect(screen.getByText(/This step was retired\./)).toBeInTheDocument()
    expect(screen.queryByText(/is above/)).toBeNull()
  })
})
