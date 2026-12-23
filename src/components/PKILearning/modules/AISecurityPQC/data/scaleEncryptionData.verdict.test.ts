// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { PRIVACY_TECH_PROFILES } from './scaleEncryptionData'

const tech = (id: string) => PRIVACY_TECH_PROFILES.find((p) => p.id === id)!

describe('privacy technique quantum verdicts match the lesson page', () => {
  it('gives conditional verdicts where the answer depends on the design', () => {
    expect(tech('fhe').verdict).toBe('Scheme- and parameter-dependent')
    expect(tech('mpc').verdict).toBe('Depends on the construction')
    expect(tech('federated-learning').verdict).toBe('Depends on the protection used')
    expect(tech('differential-privacy').verdict).toBe('Not a cryptographic scheme')
  })

  it('does not call garbled circuits quantum-safe without their oblivious transfer', () => {
    expect(tech('mpc').pqcRelevance).toMatch(/still need oblivious transfer/)
  })
})
