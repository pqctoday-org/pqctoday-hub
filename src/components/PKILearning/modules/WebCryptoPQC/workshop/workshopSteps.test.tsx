// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { FeatureDetection } from './FeatureDetection'
import { NativeOrFallback } from './NativeOrFallback'
import { SizeCheck } from './SizeCheck'
import { PROBE_GROUPS } from '../data/workshopData'

describe('Step 1: FeatureDetection', () => {
  it('lists every probed algorithm name with an answer after the check', async () => {
    render(<FeatureDetection />)
    fireEvent.click(screen.getByRole('button', { name: /check this browser/i }))
    const summary = await screen.findByTestId('feature-detection-summary')
    const total = PROBE_GROUPS.reduce((n, g) => n + g.names.length, 0)
    expect(summary).toHaveTextContent(new RegExp(`of ${total} algorithm names`))
    const table = screen.getByTestId('feature-detection-table-table')
    for (const g of PROBE_GROUPS) for (const n of g.names) expect(table).toHaveTextContent(n)
  })
})

describe('Step 2: NativeOrFallback', () => {
  it('runs the vectors and reports every case matching on the fallback', async () => {
    render(<NativeOrFallback />)
    const button = screen.getByRole('button', { name: /run the test vectors/i })
    await waitFor(() => expect(button).toBeEnabled())
    fireEvent.click(button)
    const table = await screen.findByTestId('vector-results-table-table', {}, { timeout: 60_000 })
    for (const [label, n] of [
      ['ML-KEM-768 key generation (NIST ACVP)', 3],
      ['ML-KEM-768 decapsulation (Wycheproof)', 201],
      ['ML-DSA-65 key generation (NIST ACVP)', 1],
      ['ML-DSA-65 verification (Wycheproof)', 210],
      ['SLH-DSA-SHAKE-128f key generation (NIST ACVP)', 2],
      ['SLH-DSA-SHAKE-128f deterministic signing (NIST ACVP)', 1],
      ['SLH-DSA-SHAKE-128f verification (NIST ACVP)', 1],
    ] as const) {
      const row = within(table).getByText(label).closest('tr')!
      expect(row).toHaveTextContent(`${n} of ${n} match`)
    }
    expect(screen.getByTestId('vector-verdict')).toHaveTextContent('byte for byte')
  }, 120_000)
})

describe('Step 3: SizeCheck', () => {
  it('shows the FIPS sizes and flags the ML-DSA-65 signature as too large for one cookie', () => {
    render(<SizeCheck />)
    const table = screen.getByTestId('size-check-table-table')
    const sig = within(table).getAllByText('Signature')[0].closest('tr')!
    expect(sig).toHaveTextContent('3,309 B')
    expect(sig).toHaveTextContent('4,412 B')
    expect(sig).toHaveTextContent('No')
    const ek = within(table).getByText('Encapsulation (public) key').closest('tr')!
    expect(ek).toHaveTextContent('1,184 B')
    expect(ek).toHaveTextContent('Yes')
    const slhSig = within(table).getAllByText('Signature')[1].closest('tr')!
    expect(slhSig).toHaveTextContent('SLH-DSA-SHAKE-128f')
    expect(slhSig).toHaveTextContent('17,088 B')
    expect(slhSig).toHaveTextContent('No')
    expect(screen.getByTestId('size-check-summary')).toHaveTextContent(
      'An ML-DSA-65 signature and an SLH-DSA-SHAKE-128f signature do not fit in one cookie'
    )
  })
})
