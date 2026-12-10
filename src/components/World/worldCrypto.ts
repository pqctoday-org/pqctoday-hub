// SPDX-License-Identifier: AGPL-3.0-only
// What "broken by a quantum computer" means across the World, in one place for the City and the Globe.
import type { IndustryUseCase } from '@/data/industryLandscapeData'

export type BreakMode = 'normal' | 'quantum' | 'ai'

/** Public-key mechanisms a large quantum computer breaks (Shor). Symmetric ciphers and hashes are weakened, not broken. */
export const QUANTUM_BROKEN: ReadonlySet<string> = new Set([
  'ECDSA',
  'RSA-sig',
  'ECDH',
  'RSA-kex',
  'EdDSA',
  'X25519',
  'FFDH',
  'Schnorr',
  'BLS',
  'SM2',
  'KZG',
])

export function isQuantumBroken(u: IndustryUseCase): boolean {
  return u.classicalMechanisms.some((m) => QUANTUM_BROKEN.has(m))
}
