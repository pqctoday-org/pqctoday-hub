// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PolicyTemplateGenerator } from './PolicyTemplateGenerator'
import { useAssessmentStore } from '@/store/useAssessmentStore'

describe('PolicyTemplateGenerator', () => {
  it('renders all four policy type tiles', () => {
    render(<PolicyTemplateGenerator />)
    expect(
      screen.getByRole('button', { name: /Cryptographic Algorithm Policy/i })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Key Management Policy/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Vendor Crypto Requirements/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Migration Timeline Policy/i })).toBeInTheDocument()
  })

  it('shows crypto-algorithm sections by default', () => {
    render(<PolicyTemplateGenerator />)
    const banner = screen.getByTestId('active-policy-banner')
    expect(banner).toHaveTextContent(/Editing: Cryptographic Algorithm Policy/i)
    expect(screen.getByRole('heading', { name: 'Approved Algorithms' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Prohibited Algorithms' })).toBeInTheDocument()
  })

  it('switches banner and sections when Key Management tile is clicked', () => {
    render(<PolicyTemplateGenerator />)
    fireEvent.click(screen.getByRole('button', { name: /Key Management Policy/i }))
    expect(screen.getByTestId('active-policy-banner')).toHaveTextContent(
      /Editing: Key Management Policy/i
    )
    expect(screen.getByRole('heading', { name: 'Key Lifecycle Requirements' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'HSM Requirements' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Approved Algorithms' })).not.toBeInTheDocument()
  })

  it('switches banner and sections when Vendor Requirements tile is clicked', () => {
    render(<PolicyTemplateGenerator />)
    fireEvent.click(screen.getByRole('button', { name: /Vendor Crypto Requirements/i }))
    expect(screen.getByTestId('active-policy-banner')).toHaveTextContent(
      /Editing: Vendor Crypto Requirements/i
    )
    expect(
      screen.getByRole('heading', { name: 'Vendor Cryptographic Requirements' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Approved Algorithms' })).not.toBeInTheDocument()
  })

  it('switches banner and sections when Migration Timeline tile is clicked', () => {
    render(<PolicyTemplateGenerator />)
    fireEvent.click(screen.getByRole('button', { name: /Migration Timeline Policy/i }))
    expect(screen.getByTestId('active-policy-banner')).toHaveTextContent(
      /Editing: Migration Timeline Policy/i
    )
    expect(screen.getByRole('heading', { name: 'Migration Deadlines' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'System Prioritization' })).toBeInTheDocument()
  })

  it('marks the selected tile via aria-pressed', () => {
    render(<PolicyTemplateGenerator />)
    const cryptoTile = screen.getByRole('button', { name: /Cryptographic Algorithm Policy/i })
    const keyMgmtTile = screen.getByRole('button', { name: /Key Management Policy/i })
    expect(cryptoTile).toHaveAttribute('aria-pressed', 'true')
    expect(keyMgmtTile).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(keyMgmtTile)
    expect(cryptoTile).toHaveAttribute('aria-pressed', 'false')
    expect(keyMgmtTile).toHaveAttribute('aria-pressed', 'true')
  })

  it('does not infer a key rotation interval from broad assessment labels', () => {
    useAssessmentStore.setState({ cryptoAgility: 'hardcoded', dataSensitivity: ['critical'] })
    try {
      render(<PolicyTemplateGenerator />)
      fireEvent.click(screen.getByRole('button', { name: /Key Management Policy/i }))
      // No interval is chosen for the reader: the picker opens with nothing pressed.
      const rotation = screen.getByRole('radiogroup', { name: /Maximum Key Rotation Period/i })
      expect(rotation.querySelector('[aria-checked="true"]')).toBeNull()
      expect(
        screen.getByText(/Data sensitivity or algorithm agility alone does not determine/)
      ).toBeInTheDocument()
      expect(screen.getByText(/Revision 6 is still an initial public draft/)).toBeInTheDocument()
    } finally {
      useAssessmentStore.setState({ cryptoAgility: '', dataSensitivity: [] })
    }
  })

  it('calls HQC a selected algorithm whose standard is still in development', () => {
    render(<PolicyTemplateGenerator />)
    expect(document.body).toHaveTextContent(
      'HQC-128 (selected by NIST; standard in development, not yet standardized)'
    )
  })

  it('does not offer ML-KEM as a key-wrapping algorithm', () => {
    render(<PolicyTemplateGenerator />)
    fireEvent.click(screen.getByRole('button', { name: /Key Management Policy/i }))
    expect(
      screen.getByPlaceholderText(/use ML-KEM where the wrapping key has to be established/)
    ).toBeInTheDocument()
  })
})
