// SPDX-License-Identifier: AGPL-3.0-only

export type SigningDigest = 'sha256' | 'sha512'

/**
 * Hash for a classical CA signature. A P-521 key signs with SHA-512 (CA/Browser Forum
 * TLS Baseline Requirements 7.1.3.2; RFC 5480 §4); the other workshop keys use SHA-256.
 * ML-DSA, SLH-DSA and EdDSA hash internally and ignore the setting.
 */
export const signingDigest = (caKeyAlgorithm: string): SigningDigest =>
  /P-521|secp521r1/i.test(caKeyAlgorithm) ? 'sha512' : 'sha256'
