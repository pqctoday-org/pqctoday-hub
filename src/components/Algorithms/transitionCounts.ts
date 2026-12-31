// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the Transition Guide's At a glance strip counts, each from the rows in view. A table row is a
 * classical algorithm at one key size, for one purpose, under one authority; a path is one successor
 * on such a row; an algorithm or a standard is counted once however many rows name it.
 */
import type { AlgorithmTransition } from '@/data/algorithmsData'
import { transitionGroupKey } from './transitionGroups'

/** Classical algorithms by the names the data uses, longest forms first. A key size, a curve or a
 *  padding scheme is not another algorithm: RSA-PSS is RSA, ECDSA (P-256) is ECDSA. */
const CLASSICAL_NAMES: readonly (readonly [RegExp, string])[] = [
  [/\bHMAC\b/, 'HMAC'],
  [/\bECDSA\b|\bsecp256k1\b/, 'ECDSA'],
  [/\bECDHE?\b/, 'ECDH'],
  [/\bRSA\b/, 'RSA'],
  [/\bDH\b/, 'DH'],
  [/(?<!-)\bDSA\b/, 'DSA'],
  [/\bEd25519\b/, 'Ed25519'],
  [/\bEd448\b/, 'Ed448'],
  [/\bX25519\b/, 'X25519'],
  [/\bX448\b/, 'X448'],
  [/\bSM2\b/, 'SM2'],
  [/\bAES\b/, 'AES'],
  [/\b3DES\b/, '3DES'],
  [/\bDES\b/, 'DES'],
  [/\bMD5\b/, 'MD5'],
  [/\bSHA-1\b/, 'SHA-1'],
  [/\bSHA-(?:224|256|384|512)\b/, 'SHA-2'],
]

/**
 * The classical algorithms a row's label names. Labels that describe a situation instead of an
 * algorithm ("(classical only)", "Any (Firmware Signing)") name none.
 */
export function classicalAlgorithmNames(label: string): string[] {
  // HMAC-SHA-1 is one algorithm (HMAC), not HMAC and SHA-1.
  if (/\bHMAC\b/.test(label)) return ['HMAC']
  return CLASSICAL_NAMES.filter(([re]) => re.test(label)).map(([, name]) => name)
}

const FINAL_NIST_STANDARD = /^(?:FIPS|SP) \d[\d-]*$/

/** The final NIST standard a path rests on ("FIPS 203", "SP 800-208"), or null. */
export function finalNistStandard(
  t: Pick<AlgorithmTransition, 'status' | 'statusTier'>
): string | null {
  const status = t.status.trim()
  return t.statusTier === 'final' && FINAL_NIST_STANDARD.test(status) ? status : null
}

export interface TransitionCounts {
  rows: number
  paths: number
  classicalAlgorithms: string[]
  finalNistStandards: string[]
}

export function transitionCounts(transitions: readonly AlgorithmTransition[]): TransitionCounts {
  const sorted = (values: Iterable<string>) =>
    [...new Set(values)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  return {
    rows: new Set(transitions.map(transitionGroupKey)).size,
    paths: transitions.length,
    classicalAlgorithms: sorted(transitions.flatMap((t) => classicalAlgorithmNames(t.classical))),
    finalNistStandards: sorted(
      transitions.map(finalNistStandard).filter((s): s is string => s !== null)
    ),
  }
}
