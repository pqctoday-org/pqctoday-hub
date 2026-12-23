// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import { BiometricVaultAssessor } from './BiometricVaultAssessor'

describe('biometric vault recommended action', () => {
  it('keeps AES and points at how its key is wrapped, instead of replacing AES with ML-KEM', async () => {
    const user = userEvent.setup()
    render(<BiometricVaultAssessor />)
    await user.click(screen.getByRole('button', { name: 'Generate Recommendation' }))
    expect(screen.getByText(/^Keep AES-128-GCM; check how its key is wrapped/)).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('key wrapping from AES-128-GCM')
  })
})
