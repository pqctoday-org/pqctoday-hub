// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The exception rule is a sample rule stricter than the framework's, and a board
 * KRI in breach follows its own trigger rather than one intervention rule.
 */
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ExceptionRegisterTriage } from './components/ExceptionRegisterTriage'
import { KriCascadeBuilder } from './components/KriCascadeBuilder'
import { KRIS, RISK_TOLERANCES } from './data/grcData'

describe('PqcGrc rule wording', () => {
  it('labels the exception rule as stricter than the framework’s', () => {
    const { container } = render(<ExceptionRegisterTriage />)
    expect(container).toHaveTextContent(/sample rule, stricter than the framework/i)
    expect(KRIS.find((k) => k.id === 'open-exceptions-deferrals')?.threshold).toMatch(
      /^Sample rule, stricter than the framework/
    )
  })

  it('sends a breached board KRI to its own trigger', () => {
    const { container } = render(<KriCascadeBuilder />)
    const status = screen.getByRole('button', { name: /^HNDL Residual Exposure status/ })
    for (let i = 0; i < 3 && !screen.queryByText('Board-level KRI in breach'); i++) {
      fireEvent.click(status)
    }
    expect(screen.getByText('Board-level KRI in breach')).toBeInTheDocument()
    expect(container).toHaveTextContent(
      /follow that indicator’s own trigger|follow that indicator's own trigger/
    )
    expect(container).not.toHaveTextContent(/board-intervention threshold/i)
  })

  it('dates the signing tolerance and includes SLH-DSA', () => {
    const tnfl = RISK_TOLERANCES.find((t) => t.id === 'tnfl')
    expect(tnfl?.statement).toMatch(/ML-DSA or SLH-DSA\) by end of 2027\./)
  })
})
