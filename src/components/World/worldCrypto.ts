// SPDX-License-Identifier: AGPL-3.0-only
// What "broken by a quantum computer" means across the World, in one place for the City and the Globe.
// It is read from the site's own algorithm vocabulary: every classical public-key family (signatures,
// key exchange, key transport, commitments) is broken by Shor's algorithm; symmetric ciphers and
// hashes are weakened, not broken, and are re-sized rather than replaced.
import { CRYPTO_MECHANISMS, mechanismGroup, type MechanismKind } from '@/data/cryptoMechanisms'
import type { IndustryUseCase } from '@/data/industryLandscapeData'

export type BreakMode = 'normal' | 'quantum' | 'ai'

export type QuantumFocus = 'all' | 'hndl' | 'hnfl' | 'pqc'

export const QUANTUM_FOCUS_OPTIONS: readonly {
  id: QuantumFocus
  label: string
  shortLabel: string
}[] = [
  { id: 'all', label: 'All exposed', shortLabel: 'All' },
  { id: 'hndl', label: 'Act now (Decrypt later)', shortLabel: 'Decrypt later' },
  { id: 'hnfl', label: 'Plan migration (Forge later)', shortLabel: 'Forge later' },
  { id: 'pqc', label: 'Already PQC', shortLabel: 'Already PQC' },
]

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

export function hasConfidentialityExposure(cases: readonly IndustryUseCase[]): boolean {
  return cases.some(useCaseHasDecryptLaterRisk)
}

export function hasAuthenticityExposure(cases: readonly IndustryUseCase[]): boolean {
  return cases.some(useCaseHasForgeLaterRisk)
}

/**
 * Whether a building matches the active Quantum prioritization sub-lens.
 * Matches both published Threat scenarios AND buildings whose unmigrated cryptographic
 * profiles expose confidentiality (Decrypt later) or signatures (Forge later), so sectors
 * without a published Threats article yet do not disappear when filtering.
 */
export function matchesQuantumFocus(
  cases: readonly IndustryUseCase[],
  threats: { decryptLater: boolean; forgeLater: boolean } | undefined,
  focus: QuantumFocus
): boolean {
  if (focus === 'all') return true
  if (focus === 'hndl') return Boolean(threats?.decryptLater) || hasConfidentialityExposure(cases)
  if (focus === 'hnfl') return Boolean(threats?.forgeLater) || hasAuthenticityExposure(cases)
  if (focus === 'pqc') return cases.some((u) => u.migrationStatus === 'production')
  return true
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

/**
 * Distinguishes business services from protected long-lived records, hardware/identity credentials,
 * and governance/policy rules: a service is not the same thing as the asset it protects.
 */
export type UseCaseSubjectKind = 'Service' | 'Long-lived records' | 'Hardware / ID' | 'Policy'

const RECORD_ASSET_IDS: ReadonlySet<string> = new Set([
  'fin-archives',
  'ins-policyholder-data',
  'edu-research-data',
  'cloud-backup',
  'cross-data-at-rest-fde',
  'cross-database-storage',
  'energy-nuclear',
  'leg-pdf-signing',
])

const HARDWARE_OR_CREDENTIAL_IDS: ReadonlySet<string> = new Set([
  'semis-tpm',
  'semis-payment-card-chip',
  'semis-euicc',
  'semis-security-ic-certification',
  'semi-mobile-hardware-keystores',
  'semi-silicon-rot',
  'hsm-certified-product',
  'hsm-entropy',
  'hsm-root-of-trust-controller',
  'hsm-security-controller-pqc',
  'id-emrtd-passport',
  'id-national-eid',
  'id-eudi-wallet',
  'id-mobile-driving-licence',
  'leg-wallet',
  'gov-piv-credentials',
  'hlth-clinician-identity',
  'hlth-implants',
  'pci-emv',
  'pci-pboc-cards',
  'transit-fare-cards-desfire-calypso',
  'auto-digital-key',
  'auto-tachograph',
])

const POLICY_OR_GOVERNANCE_IDS: ReadonlySet<string> = new Set([
  'cross-crypto-inventory',
  'fin-payments-readiness',
  'gov-procurement',
  'gov-dib-contractors',
  'gov-nss-product-evaluation',
  'ins-cyber-underwriting',
  'ins-regulator-crypto-expectations',
])

export function classifyUseCaseSubjectKind(u: IndustryUseCase): UseCaseSubjectKind {
  if (POLICY_OR_GOVERNANCE_IDS.has(u.useCaseId)) return 'Policy'
  if (RECORD_ASSET_IDS.has(u.useCaseId)) return 'Long-lived records'
  if (HARDWARE_OR_CREDENTIAL_IDS.has(u.useCaseId)) return 'Hardware / ID'
  return 'Service'
}

/** What still holds: symmetric encryption and hashing, in the site's own words. */
export const WHAT_STILL_HOLDS =
  'Symmetric encryption such as AES and hashing such as SHA-2 and SHA-3 are not broken by a quantum computer; some guidance, such as NSA’s CNSA 2.0, requires 256-bit keys for long-term protection.'

/** How the replacement stops each kind of quantum attack, said once at the end of a story. */
export const HOW_THE_FIX_STOPS_IT: Record<'decryptLater' | 'forgeLater', string> = {
  forgeLater:
    'A post-quantum signature is designed so that even a quantum computer cannot work out the private key or forge a valid signature, so a forgery like this one would be rejected.',
  decryptLater:
    'Post-quantum key exchange and encryption are designed so that even a quantum computer cannot recover the key from a recording. They protect only what is sent or sealed after the switch, which is why the work starts now.',
}
