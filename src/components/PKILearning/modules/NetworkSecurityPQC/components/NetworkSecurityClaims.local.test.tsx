// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ZTNAPQCDesigner } from '../workshop/ZTNAPQCDesigner'
import { CIPHER_SUITES, IDS_RULE_CATEGORIES } from '../data/networkConstants'

describe('network security claims', () => {
  it('does not report full protection while a ZTNA component is still classical', () => {
    render(<ZTNAPQCDesigner />)
    for (const b of screen.getAllByRole('button', { name: 'Pure PQC' })) fireEvent.click(b)
    fireEvent.click(screen.getAllByRole('button', { name: 'Classical' })[0])
    expect(screen.getByText('29')).toBeInTheDocument()
    expect(screen.queryByText(/Low risk configuration/)).not.toBeInTheDocument()
    expect(screen.getByText(/still uses classical cryptography, so this/)).toBeInTheDocument()
  })

  it('shows a TLS 1.3 key exchange for the classical policy', () => {
    // The analyzer shows the first suite of the selected mode.
    expect(CIPHER_SUITES.find((s) => s.type === 'classical')?.keyExchange).toBe('X25519')
  })

  it('does not mark hardware offload as required for software-capable policies', () => {
    expect(CIPHER_SUITES.filter((s) => s.hardwareOffloadRequired)).toEqual([])
  })

  it('says certificate rules need decrypted traffic', () => {
    const rule = IDS_RULE_CATEGORIES.find((r) => r.id === 'cert-size-anomaly')!
    expect(rule.description).toMatch(/only where the sensor sees decrypted traffic/)
  })
})
