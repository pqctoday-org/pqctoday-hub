// SPDX-License-Identifier: AGPL-3.0-only
/** The KZG polynomial-commitment family: its place in the vocabulary (added 2026-12-08). */
import { describe, expect, it } from 'vitest'
import {
  CRYPTO_MECHANISMS,
  getMechanismFamily,
  isKnownMechanism,
  mechanismGroup,
  pqcReplacementsFor,
} from './cryptoMechanisms'

describe('KZG mechanism family', () => {
  const kzg = getMechanismFamily('KZG')

  it('is a known classical commitment family over BLS12-381', () => {
    expect(isKnownMechanism('KZG')).toBe(true)
    expect(kzg?.classical).toBe(true)
    expect(kzg?.kinds).toEqual(['commitment'])
    expect(kzg?.registryMembers).toEqual(['BLS12-381'])
  })

  it('is grouped as a commitment, not as a signature or a re-sized symmetric family', () => {
    expect(mechanismGroup('KZG')).toBe('commitment')
    expect(mechanismGroup('BLS')).toBe('signature')
  })

  it('is not linked to the CycloneDX BLS curve family, so it never sits beside BLS signatures', () => {
    expect(kzg?.cycloneDxFamilies).toEqual([])
  })

  it('has no PQC successor and says why', () => {
    expect(pqcReplacementsFor('KZG')).toEqual([])
    expect(kzg?.noReplacementReason).toMatch(/polynomial commitments/)
  })

  it('is the only commitment family, so the kind is not used loosely', () => {
    expect(
      CRYPTO_MECHANISMS.filter((m) => m.kinds.includes('commitment')).map((m) => m.family)
    ).toEqual(['KZG'])
  })
})
