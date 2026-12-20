// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { IKE_AUTH_SK_BYTES } from '@/components/PKILearning/common/protocolHandshakes/ikev2Constants'
import {
  authKeyLabel,
  COMPOSITE_VARIANTS,
  isQuantumSafeAuth,
  parseAuthKeyLabel,
  type AuthKeyChoice,
} from './authKeys'

const CHOICES: AuthKeyChoice[] = [
  ...['44', '65', '87'].map((size) => ({ alg: 'ML-DSA' as const, size })),
  ...['128', '192', '256'].map((size) => ({ alg: 'SLH-DSA' as const, size })),
  ...COMPOSITE_VARIANTS.map((v) => ({ alg: 'COMPOSITE' as const, size: v.id as string })),
  ...['RSA-2048', 'RSA-3072', 'RSA-4096'].map((classAlg) => ({ alg: 'RSA' as const, classAlg })),
]

describe('authKeys', () => {
  it('every key the workshop offers survives being saved by name and loaded again', () => {
    for (const c of CHOICES) {
      expect(parseAuthKeyLabel(authKeyLabel(c.alg, c.size ?? '', c.classAlg ?? ''))).toEqual(c)
    }
  })

  it('does not guess at a name it does not know', () => {
    expect(parseAuthKeyLabel('ML-DSA-99')).toBeNull()
    expect(parseAuthKeyLabel('')).toBeNull()
  })

  it('marks only RSA as not quantum-safe among the methods in the comparison table', () => {
    const unsafe = Object.keys(IKE_AUTH_SK_BYTES).filter((m) => !isQuantumSafeAuth(m))
    expect(unsafe).toEqual(['RSA-2048', 'RSA-3072', 'RSA-4096'])
  })
})
