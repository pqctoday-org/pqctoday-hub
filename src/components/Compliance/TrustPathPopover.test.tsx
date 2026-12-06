// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { TrustPathPopover } from './TrustPathPopover'
import type { TrustPath } from '@/utils/applicabilityEngine'

const path = {
  sourceStandardLabel: 'NIST IR 8477',
  relationshipType: 'references',
  edgeEvidence: 'The framework cites the standard.',
  reviewerDisplay: 'Reviewer A',
  reviewedDate: '2026-11-01',
  derivedConfidence: 82,
  hop: 2,
} as unknown as TrustPath

describe('TrustPathPopover', () => {
  it('is an inline "Why shown?" toggle that opens the trust path in place, not a dialog', () => {
    render(<TrustPathPopover path={path} standardLabel="FIPS 203" />)
    expect(screen.queryByRole('dialog')).toBeNull()
    const toggle = screen.getByRole('button', { name: /Why shown\?/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('NIST IR 8477')).toBeInTheDocument()
    expect(screen.getByText('FIPS 203')).toBeInTheDocument()
    expect(screen.getByText(/The framework cites the standard\./)).toBeInTheDocument()
    expect(screen.getByText('82 / 100')).toBeInTheDocument()
    expect(screen.getByText('2-hop derivation')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
