// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import type * as Service from '../services/BB84Service'
import { BB84Simulator } from './BB84Simulator'

const forced = vi.hoisted(() => ({ isSecure: true }))

vi.mock('../services/BB84Service', async (importOriginal) => {
  const actual = await importOriginal<typeof Service>()
  return {
    ...actual,
    advancePhase: (state: Service.BB84SimulationState) => {
      const next = actual.advancePhase(state)
      return next.qber === null ? next : { ...next, isSecure: forced.isSecure }
    },
  }
})

function runToEnd() {
  render(<BB84Simulator />)
  fireEvent.click(screen.getByRole('button', { name: 'Start BB84 protocol simulation' }))
  let next = screen.queryByRole('button', { name: /Next Step/ })
  while (next) {
    fireEvent.click(next)
    next = screen.queryByRole('button', { name: /Next Step/ })
  }
  return (document.body.textContent ?? '').replace(/\s+/g, ' ')
}

describe('BB84 simulator result wording', () => {
  it('does not claim an eavesdropper was detected when the error rate is high', () => {
    forced.isSecure = false
    const t = runToEnd()
    expect(t).toContain('Above threshold: key discarded')
    expect(t).toContain('The errors could be an eavesdropper or noise.')
    expect(t).not.toContain('Eavesdropper detected')
  })

  it('says how small the sample is when the error rate is low', () => {
    forced.isSecure = true
    const t = runToEnd()
    expect(t).toMatch(/Estimated from \d+ sample bits?\./)
    expect(t).toContain('So small a sample can miss an eavesdropper.')
  })
})
