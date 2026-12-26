// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { AlgorithmNormalizer } from './workshop/AlgorithmNormalizer'
import { CurveLookup } from './workshop/CurveLookup'

const enter = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('Crypto Registry workshop', () => {
  it('shows the other names a curve is listed under', () => {
    render(<CurveLookup />)
    enter('Curve name, alias, or OID', 'secp256r1')
    expect(screen.getByText('Also listed as P-256 (nist), prime256v1 (x962)')).toBeInTheDocument()
  })

  it('says the registry copy cites a replaced FIPS 186 edition', () => {
    render(<AlgorithmNormalizer />)
    enter('Reported cryptographic identifier', 'CKM_ECDSA_SHA256')
    expect(screen.getByText(/NIST replaced it with FIPS 186-5/)).toBeInTheDocument()
  })

  it('gives no family for a scheme the registry does not list', () => {
    render(<AlgorithmNormalizer />)
    enter('Reported cryptographic identifier', 'FN-DSA-512')
    expect(screen.getByText('No canonical family found')).toBeInTheDocument()
  })
})
