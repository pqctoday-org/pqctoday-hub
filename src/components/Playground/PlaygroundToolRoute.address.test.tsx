// SPDX-License-Identifier: AGPL-3.0-only
// The tool page route: a step the tool writes to its own address must not start the tool over,
// while a link that arrives with a different step must.
import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from '@/components/ui/button'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { PlaygroundToolRoute } from './PlaygroundToolRoute'
import { TOOL_COMPONENTS } from './workshopRegistry'
import { useSyncedToolParam, useSyncedToolStep } from './toolFrame/toolAddress'

let mounts = 0

function Probe({ initialStep }: { initialStep?: number }) {
  const [step, setStep] = useSyncedToolStep(4, initialStep ?? 0)
  const [alg, setAlg] = useSyncedToolParam('alg', ['aa', 'Bb'] as const, 'aa')
  React.useEffect(() => {
    mounts += 1
  }, [])
  return (
    <div>
      <p data-testid="state">{`step ${step} alg ${alg}`}</p>
      <Button onClick={() => setStep(step + 1)}>forward</Button>
      <Button onClick={() => setAlg('Bb')}>pick</Button>
    </div>
  )
}

function Link() {
  const navigate = useNavigate()
  return <Button onClick={() => navigate('/playground/merkle-proof?step=4')}>arrive</Button>
}

describe('the tool page keeps its own address writes', () => {
  it('does not mount the tool again when the tool changes its own step or choice, only when a link arrives', async () => {
    const original = TOOL_COMPONENTS['merkle-proof']
    TOOL_COMPONENTS['merkle-proof'] = React.lazy(async () => ({
      default: Probe,
    })) as unknown as typeof original
    mounts = 0
    try {
      render(
        <MemoryRouter initialEntries={['/playground/merkle-proof']}>
          <Link />
          <Routes>
            <Route path="/playground/:toolId" element={<PlaygroundToolRoute />} />
          </Routes>
        </MemoryRouter>
      )
      expect(await screen.findByTestId('state')).toHaveTextContent('step 0 alg aa')
      expect(mounts).toBe(1)

      fireEvent.click(screen.getByText('forward'))
      fireEvent.click(screen.getByText('pick'))
      expect(screen.getByTestId('state')).toHaveTextContent('step 1 alg Bb')
      expect(mounts).toBe(1)

      // A link with another step starts the tool at that step (4 is the last of four).
      fireEvent.click(screen.getByText('arrive'))
      expect(await screen.findByText('step 3 alg aa')).toBeInTheDocument()
      expect(mounts).toBe(2)
    } finally {
      TOOL_COMPONENTS['merkle-proof'] = original
    }
  })
})
