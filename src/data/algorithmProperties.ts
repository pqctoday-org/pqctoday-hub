// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Authoritative algorithm properties registry.
 *
 * Single source of truth for key sizes, security levels, and FIPS mappings.
 * All learn modules and workshop components should import from here instead
 * of hardcoding algorithm parameters.
 *
 * AUTO-GENERATED — do not edit by hand.
 *
 * Data sourced from the newest src/data/pqc_complete_algorithm_reference_*.csv:
 * the rows that carry a registry_order, in that order. To update: cut a NEW dated
 * snapshot of the CSV (never edit a dated CSV in place), then regenerate:
 *   npm run gen:algorithm-properties
 * Verify freshness (exits 1 when this file is stale):
 *   npm run gen:algorithm-properties:check
 */

export interface AlgorithmProps {
  /** Canonical algorithm name (e.g., 'ML-KEM-768') */
  name: string
  /** Algorithm family from CSV (e.g., 'KEM', 'Signature', 'Classical KEM') */
  family: string
  /** Public key size in bytes */
  publicKeyBytes: number
  /** Private key size in bytes */
  privateKeyBytes: number
  /** Signature or ciphertext size in bytes */
  signatureOrCiphertextBytes: number
  /** Shared secret size in bytes (KEM algorithms only) */
  sharedSecretBytes?: number
  /** NIST security level (1, 2, 3, or 5) */
  securityLevel: number | null
  /** FIPS standard reference (e.g., 'FIPS 203') or null */
  fipsStandard: string | null
}

// ── Registry (generated from the newest algorithm reference CSV) ─────────

export const ALGORITHM_REGISTRY: Record<string, AlgorithmProps> = {
  // ── ML-KEM (FIPS 203) ─────────────────────────────────────────────────
  'ML-KEM-512': {
    name: 'ML-KEM-512',
    family: 'KEM',
    publicKeyBytes: 800,
    privateKeyBytes: 1632,
    signatureOrCiphertextBytes: 768,
    sharedSecretBytes: 32,
    securityLevel: 1,
    fipsStandard: 'FIPS 203',
  },
  'ML-KEM-768': {
    name: 'ML-KEM-768',
    family: 'KEM',
    publicKeyBytes: 1184,
    privateKeyBytes: 2400,
    signatureOrCiphertextBytes: 1088,
    sharedSecretBytes: 32,
    securityLevel: 3,
    fipsStandard: 'FIPS 203',
  },
  'ML-KEM-1024': {
    name: 'ML-KEM-1024',
    family: 'KEM',
    publicKeyBytes: 1568,
    privateKeyBytes: 3168,
    signatureOrCiphertextBytes: 1568,
    sharedSecretBytes: 32,
    securityLevel: 5,
    fipsStandard: 'FIPS 203',
  },

  // ── ML-DSA (FIPS 204) ─────────────────────────────────────────────────
  'ML-DSA-44': {
    name: 'ML-DSA-44',
    family: 'Signature',
    publicKeyBytes: 1312,
    privateKeyBytes: 2560,
    signatureOrCiphertextBytes: 2420,
    securityLevel: 2,
    fipsStandard: 'FIPS 204',
  },
  'ML-DSA-65': {
    name: 'ML-DSA-65',
    family: 'Signature',
    publicKeyBytes: 1952,
    privateKeyBytes: 4032,
    signatureOrCiphertextBytes: 3309,
    securityLevel: 3,
    fipsStandard: 'FIPS 204',
  },
  'ML-DSA-87': {
    name: 'ML-DSA-87',
    family: 'Signature',
    publicKeyBytes: 2592,
    privateKeyBytes: 4896,
    signatureOrCiphertextBytes: 4627,
    securityLevel: 5,
    fipsStandard: 'FIPS 204',
  },

  // ── SLH-DSA (FIPS 205) ────────────────────────────────────────────────
  'SLH-DSA-SHA2-128s': {
    name: 'SLH-DSA-SHA2-128s',
    family: 'Signature',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 7856,
    securityLevel: 1,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHA2-128f': {
    name: 'SLH-DSA-SHA2-128f',
    family: 'Signature',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 17088,
    securityLevel: 1,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHA2-192s': {
    name: 'SLH-DSA-SHA2-192s',
    family: 'Signature',
    publicKeyBytes: 48,
    privateKeyBytes: 96,
    signatureOrCiphertextBytes: 16224,
    securityLevel: 3,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHA2-192f': {
    name: 'SLH-DSA-SHA2-192f',
    family: 'Signature',
    publicKeyBytes: 48,
    privateKeyBytes: 96,
    signatureOrCiphertextBytes: 35664,
    securityLevel: 3,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHA2-256s': {
    name: 'SLH-DSA-SHA2-256s',
    family: 'Signature',
    publicKeyBytes: 64,
    privateKeyBytes: 128,
    signatureOrCiphertextBytes: 29792,
    securityLevel: 5,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHA2-256f': {
    name: 'SLH-DSA-SHA2-256f',
    family: 'Signature',
    publicKeyBytes: 64,
    privateKeyBytes: 128,
    signatureOrCiphertextBytes: 49856,
    securityLevel: 5,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHAKE-128s': {
    name: 'SLH-DSA-SHAKE-128s',
    family: 'Signature',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 7856,
    securityLevel: 1,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHAKE-128f': {
    name: 'SLH-DSA-SHAKE-128f',
    family: 'Signature',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 17088,
    securityLevel: 1,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHAKE-192s': {
    name: 'SLH-DSA-SHAKE-192s',
    family: 'Signature',
    publicKeyBytes: 48,
    privateKeyBytes: 96,
    signatureOrCiphertextBytes: 16224,
    securityLevel: 3,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHAKE-192f': {
    name: 'SLH-DSA-SHAKE-192f',
    family: 'Signature',
    publicKeyBytes: 48,
    privateKeyBytes: 96,
    signatureOrCiphertextBytes: 35664,
    securityLevel: 3,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHAKE-256s': {
    name: 'SLH-DSA-SHAKE-256s',
    family: 'Signature',
    publicKeyBytes: 64,
    privateKeyBytes: 128,
    signatureOrCiphertextBytes: 29792,
    securityLevel: 5,
    fipsStandard: 'FIPS 205',
  },
  'SLH-DSA-SHAKE-256f': {
    name: 'SLH-DSA-SHAKE-256f',
    family: 'Signature',
    publicKeyBytes: 64,
    privateKeyBytes: 128,
    signatureOrCiphertextBytes: 49856,
    securityLevel: 5,
    fipsStandard: 'FIPS 205',
  },

  // ── FN-DSA (FIPS 206, in development — no public draft yet) ───────────
  'FN-DSA-512': {
    name: 'FN-DSA-512',
    family: 'Signature',
    publicKeyBytes: 897,
    privateKeyBytes: 1281,
    signatureOrCiphertextBytes: 666,
    securityLevel: 1,
    fipsStandard: 'FIPS 206 (in development)',
  },
  'FN-DSA-1024': {
    name: 'FN-DSA-1024',
    family: 'Signature',
    publicKeyBytes: 1793,
    privateKeyBytes: 2305,
    signatureOrCiphertextBytes: 1280,
    securityLevel: 5,
    fipsStandard: 'FIPS 206 (in development)',
  },

  // ── FrodoKEM (not NIST-selected) ──────────────────────────────────────
  'FrodoKEM-640': {
    name: 'FrodoKEM-640',
    family: 'KEM',
    publicKeyBytes: 9616,
    privateKeyBytes: 19888,
    signatureOrCiphertextBytes: 9752,
    sharedSecretBytes: 16,
    securityLevel: 1,
    fipsStandard: null,
  },
  'FrodoKEM-976': {
    name: 'FrodoKEM-976',
    family: 'KEM',
    publicKeyBytes: 15632,
    privateKeyBytes: 31296,
    signatureOrCiphertextBytes: 15792,
    sharedSecretBytes: 24,
    securityLevel: 3,
    fipsStandard: null,
  },
  'FrodoKEM-1344': {
    name: 'FrodoKEM-1344',
    family: 'KEM',
    publicKeyBytes: 21520,
    privateKeyBytes: 43088,
    signatureOrCiphertextBytes: 21696,
    sharedSecretBytes: 32,
    securityLevel: 5,
    fipsStandard: null,
  },

  // ── HQC (selected for standardization 2025) ───────────────────────────
  'HQC-128': {
    name: 'HQC-128',
    family: 'KEM',
    publicKeyBytes: 2241,
    privateKeyBytes: 2321,
    signatureOrCiphertextBytes: 4433,
    sharedSecretBytes: 32,
    securityLevel: 1,
    fipsStandard: null,
  },
  'HQC-192': {
    name: 'HQC-192',
    family: 'KEM',
    publicKeyBytes: 4514,
    privateKeyBytes: 4602,
    signatureOrCiphertextBytes: 8978,
    sharedSecretBytes: 32,
    securityLevel: 3,
    fipsStandard: null,
  },
  'HQC-256': {
    name: 'HQC-256',
    family: 'KEM',
    publicKeyBytes: 7237,
    privateKeyBytes: 7333,
    signatureOrCiphertextBytes: 14421,
    sharedSecretBytes: 32,
    securityLevel: 5,
    fipsStandard: null,
  },

  // ── Classic McEliece ──────────────────────────────────────────────────
  'Classic-McEliece-348864': {
    name: 'Classic-McEliece-348864',
    family: 'KEM',
    publicKeyBytes: 261120,
    privateKeyBytes: 6492,
    signatureOrCiphertextBytes: 96,
    sharedSecretBytes: 32,
    securityLevel: 1,
    fipsStandard: null,
  },
  'Classic-McEliece-460896': {
    name: 'Classic-McEliece-460896',
    family: 'KEM',
    publicKeyBytes: 524160,
    privateKeyBytes: 13608,
    signatureOrCiphertextBytes: 156,
    sharedSecretBytes: 32,
    securityLevel: 3,
    fipsStandard: null,
  },
  'Classic-McEliece-8192128': {
    name: 'Classic-McEliece-8192128',
    family: 'KEM',
    publicKeyBytes: 1357824,
    privateKeyBytes: 14120,
    signatureOrCiphertextBytes: 208,
    sharedSecretBytes: 32,
    securityLevel: 5,
    fipsStandard: null,
  },

  // ── Stateful hash-based signatures ────────────────────────────────────
  'LMS-SHA256 (H20/W8)': {
    name: 'LMS-SHA256 (H20/W8)',
    family: 'Signature',
    publicKeyBytes: 60,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 1776,
    securityLevel: null,
    fipsStandard: 'NIST SP 800-208',
  },
  'XMSS-SHA2_20': {
    name: 'XMSS-SHA2_20',
    family: 'Signature',
    publicKeyBytes: 64,
    privateKeyBytes: 2573,
    signatureOrCiphertextBytes: 2820,
    securityLevel: null,
    fipsStandard: 'NIST SP 800-208',
  },

  // ── Classical algorithms (for comparison) ─────────────────────────────
  'RSA-2048': {
    name: 'RSA-2048',
    family: 'Classical Sig',
    publicKeyBytes: 270,
    privateKeyBytes: 1190,
    signatureOrCiphertextBytes: 256,
    sharedSecretBytes: 256,
    securityLevel: null,
    fipsStandard: 'FIPS 186',
  },
  'RSA-3072': {
    name: 'RSA-3072',
    family: 'Classical Sig',
    publicKeyBytes: 398,
    privateKeyBytes: 1770,
    signatureOrCiphertextBytes: 384,
    sharedSecretBytes: 384,
    securityLevel: null,
    fipsStandard: 'FIPS 186',
  },
  'RSA-4096': {
    name: 'RSA-4096',
    family: 'Classical Sig',
    publicKeyBytes: 526,
    privateKeyBytes: 2350,
    signatureOrCiphertextBytes: 512,
    sharedSecretBytes: 512,
    securityLevel: null,
    fipsStandard: 'FIPS 186',
  },
  'ECDSA P-256': {
    name: 'ECDSA P-256',
    family: 'Classical Sig',
    publicKeyBytes: 64,
    privateKeyBytes: 32,
    signatureOrCiphertextBytes: 64,
    securityLevel: null,
    fipsStandard: 'FIPS 186',
  },
  'ECDSA P-384': {
    name: 'ECDSA P-384',
    family: 'Classical Sig',
    publicKeyBytes: 96,
    privateKeyBytes: 48,
    signatureOrCiphertextBytes: 96,
    securityLevel: null,
    fipsStandard: 'FIPS 186',
  },
  'ECDSA P-521': {
    name: 'ECDSA P-521',
    family: 'Classical Sig',
    publicKeyBytes: 132,
    privateKeyBytes: 66,
    signatureOrCiphertextBytes: 132,
    securityLevel: null,
    fipsStandard: 'FIPS 186',
  },
  Ed25519: {
    name: 'Ed25519',
    family: 'Classical Sig',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 64,
    securityLevel: null,
    fipsStandard: null,
  },
  'BLS12-381': {
    name: 'BLS12-381',
    family: 'Classical Sig',
    publicKeyBytes: 48,
    privateKeyBytes: 32,
    signatureOrCiphertextBytes: 96,
    securityLevel: null,
    fipsStandard: null,
  },
  sr25519: {
    name: 'sr25519',
    family: 'Classical Sig',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 64,
    securityLevel: null,
    fipsStandard: null,
  },
  SM2: {
    name: 'SM2',
    family: 'Classical Sig',
    publicKeyBytes: 64,
    privateKeyBytes: 32,
    signatureOrCiphertextBytes: 64,
    securityLevel: null,
    fipsStandard: null,
  },
  X25519: {
    name: 'X25519',
    family: 'Classical KEM',
    publicKeyBytes: 32,
    privateKeyBytes: 32,
    sharedSecretBytes: 32,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDH P-256': {
    name: 'ECDH P-256',
    family: 'Classical KEM',
    publicKeyBytes: 64,
    privateKeyBytes: 32,
    sharedSecretBytes: 32,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDH P-384': {
    name: 'ECDH P-384',
    family: 'Classical KEM',
    publicKeyBytes: 96,
    privateKeyBytes: 48,
    sharedSecretBytes: 48,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDH P-521': {
    name: 'ECDH P-521',
    family: 'Classical KEM',
    publicKeyBytes: 132,
    privateKeyBytes: 66,
    sharedSecretBytes: 66,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: 'SP 800-56A',
  },
  'FFDH MODP-2048': {
    name: 'FFDH MODP-2048',
    family: 'Classical KEM',
    publicKeyBytes: 256,
    privateKeyBytes: 40,
    sharedSecretBytes: 256,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'FFDH MODP-3072': {
    name: 'FFDH MODP-3072',
    family: 'Classical KEM',
    publicKeyBytes: 384,
    privateKeyBytes: 53,
    sharedSecretBytes: 384,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'FFDH MODP-4096': {
    name: 'FFDH MODP-4096',
    family: 'Classical KEM',
    publicKeyBytes: 512,
    privateKeyBytes: 60,
    sharedSecretBytes: 512,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDSA secp256k1': {
    name: 'ECDSA secp256k1',
    family: 'Classical Sig',
    publicKeyBytes: 64,
    privateKeyBytes: 32,
    signatureOrCiphertextBytes: 64,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDSA brainpoolP256r1': {
    name: 'ECDSA brainpoolP256r1',
    family: 'Classical Sig',
    publicKeyBytes: 64,
    privateKeyBytes: 32,
    signatureOrCiphertextBytes: 64,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDSA brainpoolP384r1': {
    name: 'ECDSA brainpoolP384r1',
    family: 'Classical Sig',
    publicKeyBytes: 96,
    privateKeyBytes: 48,
    signatureOrCiphertextBytes: 96,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDSA brainpoolP512r1': {
    name: 'ECDSA brainpoolP512r1',
    family: 'Classical Sig',
    publicKeyBytes: 128,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 128,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDSA AACS-160': {
    name: 'ECDSA AACS-160',
    family: 'Classical Sig',
    publicKeyBytes: 40,
    privateKeyBytes: 20,
    signatureOrCiphertextBytes: 40,
    securityLevel: null,
    fipsStandard: null,
  },
  'Schnorr BIP-340': {
    name: 'Schnorr BIP-340',
    family: 'Classical Sig',
    publicKeyBytes: 32,
    privateKeyBytes: 32,
    signatureOrCiphertextBytes: 64,
    securityLevel: null,
    fipsStandard: null,
  },
  Ed448: {
    name: 'Ed448',
    family: 'Classical Sig',
    publicKeyBytes: 57,
    privateKeyBytes: 114,
    signatureOrCiphertextBytes: 114,
    securityLevel: null,
    fipsStandard: null,
  },
  'RSA-1024': {
    name: 'RSA-1024',
    family: 'Classical Sig',
    publicKeyBytes: 140,
    privateKeyBytes: 610,
    signatureOrCiphertextBytes: 128,
    securityLevel: null,
    fipsStandard: null,
  },
  'RSA-1984': {
    name: 'RSA-1984',
    family: 'Classical Sig',
    publicKeyBytes: 262,
    privateKeyBytes: 1154,
    signatureOrCiphertextBytes: 248,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDH brainpoolP256r1': {
    name: 'ECDH brainpoolP256r1',
    family: 'Classical KEM',
    publicKeyBytes: 64,
    privateKeyBytes: 32,
    sharedSecretBytes: 32,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDH brainpoolP384r1': {
    name: 'ECDH brainpoolP384r1',
    family: 'Classical KEM',
    publicKeyBytes: 96,
    privateKeyBytes: 48,
    sharedSecretBytes: 48,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  'ECDH brainpoolP512r1': {
    name: 'ECDH brainpoolP512r1',
    family: 'Classical KEM',
    publicKeyBytes: 128,
    privateKeyBytes: 64,
    sharedSecretBytes: 64,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },
  X448: {
    name: 'X448',
    family: 'Classical KEM',
    publicKeyBytes: 56,
    privateKeyBytes: 56,
    sharedSecretBytes: 56,
    signatureOrCiphertextBytes: 0,
    securityLevel: null,
    fipsStandard: null,
  },

  // ── NTRU Prime (not NIST-selected; OpenSSH hybrid) ────────────────────
  sntrup761: {
    name: 'sntrup761',
    family: 'KEM',
    publicKeyBytes: 1158,
    privateKeyBytes: 1763,
    signatureOrCiphertextBytes: 1039,
    sharedSecretBytes: 32,
    securityLevel: null,
    fipsStandard: null,
  },
}

// ── Lookup function ──────────────────────────────────────────────────────

/**
 * Look up algorithm properties by canonical name.
 * Throws if the algorithm is not in the registry — this is intentional:
 * a build-time error is better than a silent wrong value.
 */
export function getAlgorithm(name: string): AlgorithmProps {
  const algo = ALGORITHM_REGISTRY[name]
  if (!algo) {
    throw new Error(
      `[algorithmProperties] Unknown algorithm: "${name}". ` +
        'Give its row in the algorithm CSV a registry_order, then run npm run gen:algorithm-properties.'
    )
  }
  return algo
}

/** Get all algorithms matching a family (e.g., 'KEM', 'Signature') */
export function getAlgorithmsByFamily(family: string): AlgorithmProps[] {
  return Object.values(ALGORITHM_REGISTRY).filter((a) => a.family === family)
}

/** Get all algorithms for a FIPS standard (e.g., 'FIPS 203') */
export function getAlgorithmsByFips(fips: string): AlgorithmProps[] {
  return Object.values(ALGORITHM_REGISTRY).filter((a) => a.fipsStandard === fips)
}
