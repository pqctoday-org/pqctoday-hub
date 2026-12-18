// SPDX-License-Identifier: AGPL-3.0-only
//
// Names and sizes of the authentication keys the VPN workshop offers.

/** Signature sizes in bytes (FIPS 204 / FIPS 205), shown next to each choice so the cost is visible. */
export const SIGNATURE_BYTES: Record<string, number> = {
  'ML-DSA-44': 2420,
  'ML-DSA-65': 3309,
  'ML-DSA-87': 4627,
  'SLH-DSA-SHA2-128s': 7856,
  'SLH-DSA-SHA2-192s': 16224,
  'SLH-DSA-SHA2-256s': 29792,
}

/**
 * Composite ML-DSA variants the engine was tested with (RFC 10073 certificate format). `type` is the
 * strongSwan pki name the daemon builds the key and certificate from; `method` is how charon names
 * the signature scheme in "authentication of '<id>' with <method> successful".
 */
export const COMPOSITE_VARIANTS = [
  { id: 'mldsa65+ecdsa256', label: 'ML-DSA-65 + ECDSA P-256', method: 'MLDSA65_ECDSA_P256' },
  { id: 'mldsa65+rsa3072pss', label: 'ML-DSA-65 + RSA-3072 PSS', method: 'MLDSA65_RSA3072_PSS' },
  { id: 'mldsa65+ed25519', label: 'ML-DSA-65 + Ed25519', method: 'MLDSA65_ED25519' },
  { id: 'mldsa87+rsa4096pss', label: 'ML-DSA-87 + RSA-4096 PSS', method: 'MLDSA87_RSA4096_PSS' },
] as const

export function compositeVariant(id: string) {
  return COMPOSITE_VARIANTS.find((v) => v.id === id) ?? COMPOSITE_VARIANTS[0]
}

/** Display name of a peer's authentication key from the three selectors (alg, size, RSA choice). */
export function authKeyLabel(alg: string, size: string, classAlg: string): string {
  if (alg === 'RSA') return classAlg
  if (alg === 'COMPOSITE') return `Composite ${compositeVariant(size).label}`
  if (alg === 'SLH-DSA') return `SLH-DSA-SHA2-${size}s`
  return `ML-DSA-${size}`
}
