// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  getAttackProfiles,
  getReplacementAttackProfiles,
  isClassicalOnlyProfile,
} from './implementationAttackProfiles'
import { threatsData } from './threatsData'

const names = (text: string) => getReplacementAttackProfiles(text).map((p) => p.algorithm)

describe('pitfalls of a replacement', () => {
  it('leaves out the algorithm being replaced', () => {
    expect(names('Move from ECDSA to ML-DSA')).not.toContain('RSA / ECDSA (Classical)')
    expect(names('from RSA, ECDSA and AES-256 to ML-KEM-768 and ML-DSA-65')).toEqual([
      'ML-KEM / Kyber',
      'ML-DSA / Dilithium',
    ])
  })

  it('keeps the classical profiles for a product that uses them', () => {
    expect(getAttackProfiles('RSA, AES-256').map((p) => p.algorithm)).toEqual([
      'RSA / ECDSA (Classical)',
      'AES (Classical)',
    ])
  })

  it('lists no classical-only profile for any published threat', () => {
    expect(threatsData.length).toBeGreaterThan(0)
    const wrong = threatsData.filter((t) =>
      getReplacementAttackProfiles(t.pqcReplacement).some(isClassicalOnlyProfile)
    )
    expect(wrong.map((t) => t.threatId)).toEqual([])
  })
})
