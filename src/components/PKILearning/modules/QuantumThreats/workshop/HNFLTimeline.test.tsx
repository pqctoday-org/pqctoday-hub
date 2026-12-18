// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { HNFLTimeline } from './HNFLTimeline'
import { PARTS } from '../index'

const HNFL_FRAME = PARTS.find((p) => p.id === 'hnfl-timeline')?.frame

describe('HNFL timeline scenario and signature-history scope', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-18T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('labels the year as a scenario and avoids claiming old signatures change', () => {
    const { container } = render(<HNFLTimeline />)
    const text = (container.textContent ?? '').replace(/\s+/g, ' ')
    expect(screen.getByLabelText('CRQC Planning Year (Scenario)')).toBeInTheDocument()
    expect(HNFL_FRAME?.limits).toMatch(/scenario input, not an arrival prediction/)
    expect(text).toMatch(/This does not change old files or signatures/)
    expect(text).toMatch(/preserved timestamps and archive evidence/)
    expect(HNFL_FRAME?.limits).toMatch(/gives no TLS handshake attack time or arrival date/)
    expect(text).not.toMatch(/retroactively forged/)
    expect(text).not.toMatch(/every past and future signature becomes forgeable/)
    expect(text).not.toMatch(/on-setup.*during handshakes/i)
  })

  it('distinguishes a short-lived 1-year TLS leaf expiring before CRQC from a 20-year Root CA overlapping CRQC', () => {
    render(<HNFLTimeline />)

    // Move CRQC scenario year to 2030 with 5-year CA migration lead time (2030 - 5 = 2025 < today).
    fireEvent.change(screen.getByLabelText('CRQC Planning Year (Scenario)'), {
      target: { value: '2030' },
    })
    fireEvent.change(screen.getByLabelText(/CA & Trust-Anchor Migration Lead Time/), {
      target: { value: '5' },
    })

    // Default 20-year Root CA expires well past 2030 and is therefore OVERDUE as an at-risk trust anchor.
    const card = screen.getByTestId('hnfl-urgency-card')
    expect(card).toHaveAttribute('data-urgency', 'overdue')
    expect(card).toHaveTextContent('OVERDUE')

    // Switch to 1-year TLS leaf cert: expires in 2027 (before 2030 CRQC), so it must NOT be flagged OVERDUE/CRITICAL/URGENT.
    const tlsPreset = screen.getByRole('button', { name: /TLS cert \(1 yr\)/ })
    fireEvent.click(tlsPreset)
    expect(tlsPreset).toHaveAttribute('aria-pressed', 'true')
    expect(card).toHaveAttribute('data-urgency', 'short-lived')
    expect(card).toHaveTextContent('EXPIRES BEFORE CRQC')
    expect(card).not.toHaveTextContent('OVERDUE')
    expect(card).not.toHaveTextContent('CRITICAL')
    expect(card).not.toHaveTextContent('URGENT')
    expect(card).toHaveTextContent(/Separate leaf rotation from CA trust-anchor lead time/)
    expect(card).toHaveTextContent(/CA trust-anchor readiness target:/)

    // Switch back to 20-year Root CA preset and confirm urgency returns to OVERDUE.
    const rootPreset = screen.getByRole('button', { name: /Root CA \(20 yr\)/ })
    fireEvent.click(rootPreset)
    expect(rootPreset).toHaveAttribute('aria-pressed', 'true')
    expect(card).toHaveAttribute('data-urgency', 'overdue')
  })
})
