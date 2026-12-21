// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { PQCMigrationFlow } from './PQCMigrationFlow'

vi.mock('./PQCLiveComparisonFlow', () => ({ PQCLiveComparisonFlow: () => null }))
vi.mock('@/components/shared/KatValidationPanel', () => ({ KatValidationPanel: () => null }))

describe('Chain post-quantum plans (as of December 2026)', () => {
  it('shows SHRINCS as a draft candidate, the EF plan and the Solana recovery-key plan', () => {
    render(<PQCMigrationFlow onBack={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    screen.getByRole('heading', { name: /Part 2: Bitcoin/ })
    expect(screen.getByText(/A Candidate Signature Scheme: SHRINCS \(Draft\)/)).toBeVisible()
    expect(screen.getByText(/BIP 363 on 15 December 2026/)).toBeVisible()
    expect(screen.getByText(/not part of P2MR/)).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText(/Post-Quantum Plan \(as of 11 December 2026\)/)).toBeVisible()
    expect(screen.getByText(/These are plans and targets, not adopted\s+rules/)).toBeVisible()
    expect(screen.queryByText(/approximately 2029/)).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    screen.getByRole('heading', { name: /Part 4: Solana/ })
    expect(screen.getByText(/Announced Plan \(3 December 2026\)/)).toBeVisible()
    expect(screen.getAllByText('Falcon-512 (round 3)')).toHaveLength(2)
    expect(screen.getByText(/How the Key Registry Works/)).toBeVisible()
    expect(screen.getByText(/Registered is not the same as protected/)).toBeVisible()
    expect(screen.getByText('Does not fit')).toBeVisible()
    expect(screen.getByText(/What a Manual Migration Would Require/)).toBeVisible()
  })
})
