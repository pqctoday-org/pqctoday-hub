// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { SolanaKeyRegistry } from './SolanaKeyRegistry'

describe("Solana's Post-Quantum Key Registry", () => {
  it('explains the idea before the mechanism', () => {
    render(<SolanaKeyRegistry />)
    const idea = screen.getByText(/a key registry is a public record on the\s+blockchain/)
    const mechanism = screen.getByRole('heading', { name: 'How the Key Registry Works' })
    expect(idea.compareDocumentPosition(mechanism)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('says registering alone does not protect a wallet, and which signature does not fit', () => {
    render(<SolanaKeyRegistry />)
    expect(screen.getByText(/Registered is not the same as protected/)).toBeVisible()
    expect(
      screen.getByRole('row', { name: /^SLH-DSA-SHA2-128s 8,057 B Does not fit$/ })
    ).toBeVisible()
  })
})
