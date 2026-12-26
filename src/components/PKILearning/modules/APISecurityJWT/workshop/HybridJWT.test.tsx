// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { HybridJWT } from './HybridJWT'
import { es256CompactLength, createJWTPayload } from '../jwtUtils'
import { SAMPLE_JWT_PAYLOAD, SAMPLE_JWTS } from '../constants'

const text = () => (document.body.textContent ?? '').replace(/\s+/g, ' ')

describe('Hybrid JWT: ES256 baseline size', () => {
  it('matches the length of the sample ES256 token', () => {
    expect(SAMPLE_JWTS.ES256).toHaveLength(355)
    expect(es256CompactLength(createJWTPayload(SAMPLE_JWT_PAYLOAD).length)).toBe(355)
  })

  it('shows that length in the size breakdown', async () => {
    render(<HybridJWT />)
    fireEvent.click(screen.getByRole('button', { name: /composite/i }))
    fireEvent.click(screen.getByRole('button', { name: /Create Hybrid JWT/ }))
    await screen.findByText('Size Breakdown')
    expect(text()).toContain('Classical baseline (ES256 only)355 B')
  })
})
