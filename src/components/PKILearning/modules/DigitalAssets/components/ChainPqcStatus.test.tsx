// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ChainPqcStatus } from './ChainPqcStatus'
import manifest from '../manifest'

describe('Blockchain PQC status', () => {
  it('is the first section of the Learn tab', () => {
    expect(manifest.learnSections?.[0]?.id).toBe('chain-pqc-status')
  })

  it('says the proposals and FIPS 206 are not final', () => {
    render(<ChainPqcStatus />)
    expect(screen.getByText(/None is finished/)).toBeVisible()
    expect(screen.getByText(/A Falcon product\s+today may not match it/)).toBeVisible()
  })

  it('does not call the FIPS 204 proposals incompatible', () => {
    render(<ChainPqcStatus />)
    expect(
      screen.getByRole('row', { name: /^Bitcoin: SHRINCS \(BIP 363\) Draft No / })
    ).toBeVisible()
    expect(screen.getByRole('row', { name: /^Ethereum: ML-DSA .* Draft Yes / })).toBeVisible()
    expect(
      screen.getByRole('row', { name: /^Solana: ML-DSA-44 signers .* Early idea Yes / })
    ).toBeVisible()
  })
})
