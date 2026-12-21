// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { SchemeVariants } from './SchemeVariants'

describe('FIPS Standards vs. Blockchain Versions', () => {
  it('shows FN-DSA as unpublished and its planned changes as provisional', () => {
    render(<SchemeVariants />)
    expect(
      screen.getByRole('row', {
        name: /^FN-DSA \(planned FIPS 206\) NIST, not published .*all provisional/,
      })
    ).toBeVisible()
  })

  it('keeps the FIPS 205 parameters apart from the chain variants', () => {
    render(<SchemeVariants />)
    for (const name of [
      /^SLH-DSA-SHA2-128s .*h=63, d=7, a=12, k=14, w=16 .*7,856 B$/,
      /^SHRINCS, stateless path .*h=45, d=5, a=13, k=10, w=16 .*5,777 B$/,
      /^leanSPHINCS .*k=17, w=16 .*6,772 B$/,
    ]) {
      expect(screen.getByRole('row', { name })).toBeVisible()
    }
  })

  it('says which proposals existing libraries and hardware cannot be assumed to support', () => {
    render(<SchemeVariants />)
    expect(screen.getAllByText('Needs its own code')).toHaveLength(3)
    expect(screen.getAllByText('Standard scheme')).toHaveLength(2)
    expect(screen.getByText(/defines no Falcon or FN-DSA mechanism/)).toBeVisible()
  })
})
