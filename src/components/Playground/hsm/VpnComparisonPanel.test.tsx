// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { VpnComparisonPanel } from './VpnComparisonPanel'

describe('VpnComparisonPanel authentication table', () => {
  it.each([
    ['PSK', 'Yes'],
    ['RSA-3072', 'No'],
    ['ML-DSA-65', 'Yes'],
    ['SLH-DSA-SHA2-128s', 'Yes'],
    ['Composite ML-DSA-87 + RSA-4096 PSS', 'Yes'],
  ])('%s is marked quantum-safe: %s', (method, verdict) => {
    render(<VpnComparisonPanel />)
    const row = screen.getByText(method).closest('tr')!
    expect(within(row).getByRole('img', { name: verdict })).toBeInTheDocument()
  })
})
