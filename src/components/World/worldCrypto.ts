// SPDX-License-Identifier: AGPL-3.0-only
// What "broken by a quantum computer" means across the World, in one place for the City and the Globe.
// The rules for one use case are shared with the Industry Landscape (src/data/quantumExposure.ts).
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import {
  classifyUseCaseCrypto,
  isQuantumExposed,
  useCaseHasDecryptLaterRisk,
  useCaseHasForgeLaterRisk,
} from '@/data/quantumExposure'

export {
  QUANTUM_BROKEN,
  classifyUseCaseCrypto,
  isQuantumBroken,
  isQuantumExposed,
  useCaseHasDecryptLaterRisk,
  useCaseHasForgeLaterRisk,
  type UseCaseCryptoVerdict,
} from '@/data/quantumExposure'

export type BreakMode = 'normal' | 'quantum' | 'ai'

export type QuantumFocus = 'all' | 'hndl' | 'hnfl' | 'pqc'

export const QUANTUM_FOCUS_OPTIONS: readonly {
  id: QuantumFocus
  label: string
  shortLabel: string
}[] = [
  { id: 'all', label: 'All exposed', shortLabel: 'All exposed' },
  { id: 'hndl', label: 'Decrypt later', shortLabel: 'Decrypt later' },
  { id: 'hnfl', label: 'Forge later', shortLabel: 'Forge later' },
  { id: 'pqc', label: 'Places with post-quantum services', shortLabel: 'Post-quantum' },
]

/** How exposed a place is, said rather than coloured: "Up to 3 of 7 services exposed". */
export function exposureInWords(cases: readonly IndustryUseCase[]): string {
  if (cases.length === 0) return 'The PQC team: eight roles'
  const exposed = cases.filter(isQuantumExposed).length
  return `${exposed > 0 ? 'Up to ' : ''}${exposed} of ${cases.length} ${cases.length === 1 ? 'service' : 'services'} exposed to a quantum computer`
}

export interface ServiceCounts {
  total: number
  /** Rely on public keys a quantum computer could break; the two parts below add up to it. */
  exposed: number
  exposedInPilot: number
  /** Post-quantum cryptography is in production, at least for agreeing on keys. */
  moved: number
  /** Of those, the ones whose signatures have not changed yet. */
  movedInPart: number
  /** Neither: the record lists no such key. */
  other: number
}

/** A building's services in parts that add up: exposed + moved + other = total. */
export function serviceCounts(cases: readonly IndustryUseCase[]): ServiceCounts {
  const exposedCases = cases.filter(isQuantumExposed)
  const moved = cases.filter((u) => u.migrationStatus === 'production').length
  return {
    total: cases.length,
    exposed: exposedCases.length,
    exposedInPilot: exposedCases.filter((u) => u.migrationStatus === 'pilot').length,
    moved,
    movedInPart: cases.filter((u) => classifyUseCaseCrypto(u) === 'production-hybrid-kem').length,
    other: cases.length - exposedCases.length - moved,
  }
}

/** Why a count of exposed services is the most it can be. */
export const COUNT_IS_UPPER_LIMIT =
  'An upper limit: a service is counted when its published record lists such a key, even where some products have already changed.'

/** The counts as sentences: "9 services: all 9 rely on ...; 1 of those 9 is testing ...". */
export function serviceCountsInWords(cases: readonly IndustryUseCase[]): string {
  const { total, exposed, exposedInPilot, moved, movedInPart, other } = serviceCounts(cases)
  const rely = (n: number) => (n === 1 ? 'relies' : 'rely')
  const parts: string[] = []
  if (exposed > 0) {
    const all = exposed === total
    parts.push(
      `${all ? (total === 1 ? 'it' : `all ${total}`) : `up to ${exposed}`} ${rely(exposed)} on public keys a quantum computer could break`
    )
    if (exposedInPilot > 0)
      parts.push(
        `${exposedInPilot} of those ${exposed} ${exposedInPilot === 1 ? 'is' : 'are'} already testing a post-quantum replacement`
      )
  }
  if (moved > 0)
    parts.push(
      `${moved} already ${moved === 1 ? 'uses' : 'use'} post-quantum cryptography${movedInPart > 0 ? `${moved === 1 ? '' : `, ${movedInPart} of them`} for agreeing on keys but not yet for signatures` : ''}`
    )
  if (other > 0) parts.push(`${other} ${other === 1 ? 'lists' : 'list'} no such keys`)
  return `${total} ${total === 1 ? 'service' : 'services'}: ${parts.join('; ')}.`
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

/** Why public-key cryptography breaks and the rest does not: the two quantum algorithms by name. */
export const WHY_IT_BREAKS =
  'Public-key cryptography lets strangers agree on a secret key and sign things. Today’s kinds, such as RSA and elliptic curves, rest on mathematics that Shor’s algorithm solves on a large enough quantum computer. Grover’s algorithm only weakens the other kind of encryption, where both sides already share one key, and large enough keys keep that safe.'

/** What still holds: symmetric encryption and hashing, in plain words. */
export const WHAT_STILL_HOLDS =
  'Encryption with one shared key, such as AES, and digital fingerprints, such as SHA-2 and SHA-3, are not broken by a quantum computer. Some rules, such as those for US national security systems, ask for their larger sizes.'

/** How the replacement stops each kind of quantum attack, said once at the end of a story. */
export const HOW_THE_FIX_STOPS_IT: Record<'decryptLater' | 'forgeLater', string> = {
  forgeLater:
    'A post-quantum signature is designed so that even a quantum computer cannot work out the private key or forge a valid signature, so a forgery like this one would be rejected.',
  decryptLater:
    'Post-quantum key exchange and encryption are designed so that even a quantum computer cannot recover the key from a recording. They protect only what is sent or sealed after the switch, which is why the work starts now.',
}
