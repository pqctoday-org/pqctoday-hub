// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a TLS party can be set to offer or accept in the simulator: one table for the client and
 * the server panel, and the rule that keeps a party's preference order when a choice is toggled.
 */

// TLS_AES_128_CCM_8_SHA256 is intentionally absent: its 64-bit auth tag is
// rejected at OpenSSL's default security level, so it can never negotiate here.
export const CIPHER_SUITES = [
  'TLS_AES_256_GCM_SHA384',
  'TLS_AES_128_GCM_SHA256',
  'TLS_CHACHA20_POLY1305_SHA256',
  'TLS_AES_128_CCM_SHA256',
]

// Key Exchange Groups organized by type.
// Values are the canonical OpenSSL TLS group names (what SSL_CTX_set1_groups_list
// accepts) — the hyphenated FIPS 203 form is display-only via GROUP_LABELS.
export const CLASSICAL_GROUPS = ['X25519', 'P-256', 'P-384', 'P-521']
export const PQC_GROUPS = ['MLKEM512', 'MLKEM768', 'MLKEM1024']
export const HYBRID_GROUPS = ['X25519MLKEM768', 'SecP256r1MLKEM768', 'SecP384r1MLKEM1024']

// Display labels for groups whose OpenSSL TLS name differs from the FIPS name
export const GROUP_LABELS: Record<string, string> = {
  MLKEM512: 'ML-KEM-512',
  MLKEM768: 'ML-KEM-768',
  MLKEM1024: 'ML-KEM-1024',
}

// SLH-DSA (FIPS 205) is not offered here. OpenSSL 3.6 registered no SLH-DSA TLS
// signature schemes; the bundled OpenSSL 4.1.1 lists them, but this simulation
// has not been extended to them or tested with them.
export const SIG_ALGS = [
  // PQC - ML-DSA (FIPS 204)
  'mldsa44',
  'mldsa65',
  'mldsa87',
  // Classical
  'ecdsa_secp256r1_sha256',
  'ecdsa_secp384r1_sha384',
  'ecdsa_secp521r1_sha512',
  'rsa_pss_rsae_sha256',
  'rsa_pss_pss_sha256',
  'ed25519',
]

// NIST security level labels — source: FIPS 203, 204
export const NIST_LEVEL: Record<string, string> = {
  MLKEM512: 'NIST L1',
  MLKEM768: 'NIST L3',
  MLKEM1024: 'NIST L5',
  X25519MLKEM768: 'L3 hybrid',
  SecP256r1MLKEM768: 'L3 hybrid',
  SecP384r1MLKEM1024: 'L5 hybrid',
  mldsa44: 'NIST L2',
  mldsa65: 'NIST L3',
  mldsa87: 'NIST L5',
}

// Key share sizes (bytes) sent in ClientHello — source: FIPS 203, RFC 10024
export const GROUP_SIZE: Record<string, string> = {
  X25519: 'key share: 32 B',
  'P-256': 'key share: 65 B',
  'P-384': 'key share: 97 B',
  'P-521': 'key share: 133 B',
  MLKEM512: 'pk: 800 B · ct: 768 B',
  MLKEM768: 'pk: 1,184 B · ct: 1,088 B',
  MLKEM1024: 'pk: 1,568 B · ct: 1,568 B',
  X25519MLKEM768: '1,216 B combined (ML-KEM-768 1,184 + X25519 32)',
  SecP256r1MLKEM768: '1,249 B combined (P-256 65 + ML-KEM-768 1,184)',
  SecP384r1MLKEM1024: '1,665 B combined (P-384 97 + ML-KEM-1024 1,568)',
}

/**
 * A party's list is in preference order, and a toggled choice joins the end. A picker that shows
 * only part of the list (one family of groups) reports the chosen items of that part; this
 * returns the whole list: the choices of other parts keep their place, an item turned off leaves,
 * and an item turned on goes to the end.
 */
export function applyChoice(
  current: readonly string[],
  part: readonly string[],
  chosen: readonly string[]
): string[] {
  const off = new Set(part.filter((p) => current.includes(p) && !chosen.includes(p)))
  const added = chosen.filter((c) => !current.includes(c))
  return [...current.filter((c) => !off.has(c)), ...added]
}
