// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { isQuantumBroken, QUANTUM_BROKEN } from './worldCrypto'

describe('what a quantum computer breaks', () => {
  it('is every classical public-key family of the site vocabulary, and no symmetric one', () => {
    for (const f of ['RSA-sig', 'RSA-kex', 'ECDSA', 'ECDH', 'EdDSA', 'X25519', 'FFDH'])
      expect(QUANTUM_BROKEN.has(f), f).toBe(true)
    for (const f of ['AES', 'SHA', '3DES', 'ML-KEM', 'ML-DSA', 'SLH-DSA'])
      expect(QUANTUM_BROKEN.has(f), f).toBe(false)
  })

  it('covers every classical mechanism the Industry Landscape names, one way or the other', () => {
    const { useCases } = loadIndustryLandscape()
    const named = new Set(useCases.flatMap((u) => u.classicalMechanisms))
    const symmetric = new Set(['AES', '3DES', 'SHA', 'ChaCha20', 'SNOW3G', 'ZUC'])
    for (const m of named) expect(QUANTUM_BROKEN.has(m) || symmetric.has(m), m).toBe(true)
    expect(useCases.filter(isQuantumBroken).length).toBeGreaterThan(140)
  })
})
