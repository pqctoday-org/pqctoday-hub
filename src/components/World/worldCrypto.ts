// SPDX-License-Identifier: AGPL-3.0-only
// What "broken by a quantum computer" means across the World, in one place for the City and the Globe.
// It is read from the site's own algorithm vocabulary: every classical public-key family (signatures,
// key exchange, key transport, commitments) is broken by Shor's algorithm; symmetric ciphers and
// hashes are weakened, not broken, and are re-sized rather than replaced.
import { CRYPTO_MECHANISMS, mechanismGroup } from '@/data/cryptoMechanisms'
import type { IndustryUseCase } from '@/data/industryLandscapeData'

export type BreakMode = 'normal' | 'quantum' | 'ai'

/** Public-key mechanisms a large quantum computer breaks, from the site's mechanism vocabulary. */
export const QUANTUM_BROKEN: ReadonlySet<string> = new Set(
  CRYPTO_MECHANISMS.filter((m) => m.classical && mechanismGroup(m.family) !== 'symmetric').map(
    (m) => m.family
  )
)

export function isQuantumBroken(u: IndustryUseCase): boolean {
  return u.classicalMechanisms.some((m) => QUANTUM_BROKEN.has(m))
}
