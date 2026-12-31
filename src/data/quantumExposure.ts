// SPDX-License-Identifier: AGPL-3.0-only
// What a quantum computer does to a use case, in one place for every page that shows it (the World
// and the Industry Landscape). It is read from the site's own algorithm vocabulary: every classical
// public-key family (signatures, key exchange, key transport, commitments) is broken by Shor's
// algorithm; symmetric ciphers and hashes are weakened, not broken, and are re-sized rather than
// replaced.
import { CRYPTO_MECHANISMS, mechanismGroup, type MechanismKind } from './cryptoMechanisms'
import type { IndustryUseCase } from './industryLandscapeData'

const MECHANISM_BY_FAMILY = new Map(CRYPTO_MECHANISMS.map((m) => [m.family, m]))

const CONFIDENTIALITY_KINDS: ReadonlySet<MechanismKind> = new Set([
  'kem',
  'key-exchange',
  'encryption',
])
const AUTHENTICITY_KINDS: ReadonlySet<MechanismKind> = new Set(['signature', 'commitment'])

/** Public-key mechanisms a large quantum computer breaks, from the site's mechanism vocabulary. */
export const QUANTUM_BROKEN: ReadonlySet<string> = new Set(
  CRYPTO_MECHANISMS.filter((m) => m.classical && mechanismGroup(m.family) !== 'symmetric').map(
    (m) => m.family
  )
)

export function isQuantumBroken(u: IndustryUseCase): boolean {
  return u.classicalMechanisms.some((m) => QUANTUM_BROKEN.has(m))
}

/** Still exposed: it relies on public-key cryptography a quantum computer breaks and has not moved
 *  to post-quantum cryptography in production. */
export function isQuantumExposed(u: IndustryUseCase): boolean {
  return isQuantumBroken(u) && u.migrationStatus !== 'production'
}

/** True when an unmigrated use case relies on quantum-broken key exchange or encryption (Decrypt later risk). */
export function useCaseHasDecryptLaterRisk(u: IndustryUseCase): boolean {
  if (!isQuantumExposed(u)) return false
  return u.classicalMechanisms.some((fam) => {
    if (!QUANTUM_BROKEN.has(fam)) return false
    const entry = MECHANISM_BY_FAMILY.get(fam)
    return entry?.kinds.some((k) => CONFIDENTIALITY_KINDS.has(k)) ?? false
  })
}

/** True when an unmigrated use case relies on quantum-broken signatures or commitments (Forge later risk). */
export function useCaseHasForgeLaterRisk(u: IndustryUseCase): boolean {
  if (!isQuantumExposed(u)) return false
  return u.classicalMechanisms.some((fam) => {
    if (!QUANTUM_BROKEN.has(fam)) return false
    const entry = MECHANISM_BY_FAMILY.get(fam)
    return entry?.kinds.some((k) => AUTHENTICITY_KINDS.has(k)) ?? false
  })
}

/**
 * Fine-grained cryptographic status for UseCaseCard & LearningFrame:
 * - 'exposed': relies on quantum-broken public-key crypto and is not yet PQC in production
 * - 'production-hybrid-kem': key exchange moved to PQC (e.g. Hybrid-KEM ML-KEM) in production,
 *   while classical signatures (RSA-sig/ECDSA/EdDSA) listed on the record still await PQC auth
 * - 'production-full': moved to PQC in production across all listed public-key kinds
 * - 'legacy-symmetric': no quantum-broken public-key crypto listed, but uses classically deprecated
 *   3DES or 128-bit cellular stream ciphers (SNOW3G/ZUC) needing key-size/cipher uplift
 * - 'symmetric-safe': relies on strong symmetric/hash primitives (AES, SHA, ChaCha20, Ascon)
 * - 'policy-or-unmapped': governance, inventory, readiness, or component record with no classical
 *   mechanism enumerated (must not render a green "symmetric AES/SHA protects this" verdict)
 */
export type UseCaseCryptoVerdict =
  | 'exposed'
  | 'production-hybrid-kem'
  | 'production-full'
  | 'legacy-symmetric'
  | 'symmetric-safe'
  | 'policy-or-unmapped'

export function classifyUseCaseCrypto(u: IndustryUseCase): UseCaseCryptoVerdict {
  if (isQuantumExposed(u)) return 'exposed'
  if (u.migrationStatus === 'production' && isQuantumBroken(u)) {
    const hasClassicalSig = u.classicalMechanisms.some((fam) =>
      MECHANISM_BY_FAMILY.get(fam)?.kinds.some((k) => AUTHENTICITY_KINDS.has(k))
    )
    const hasPqcSig = u.pqcMechanisms.some((fam) =>
      MECHANISM_BY_FAMILY.get(fam)?.kinds.some((k) => AUTHENTICITY_KINDS.has(k))
    )
    return hasClassicalSig && !hasPqcSig ? 'production-hybrid-kem' : 'production-full'
  }
  if (u.classicalMechanisms.length === 0) return 'policy-or-unmapped'
  if (
    u.classicalMechanisms.includes('3DES') ||
    u.classicalMechanisms.includes('SNOW3G') ||
    u.classicalMechanisms.includes('ZUC')
  ) {
    return 'legacy-symmetric'
  }
  return 'symmetric-safe'
}
