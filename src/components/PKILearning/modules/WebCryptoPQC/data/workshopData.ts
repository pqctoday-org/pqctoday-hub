// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Workshop data: the algorithm names the runtime check probes, the published test vectors the
 * native and fallback paths are both checked against, and the size rows of the size check.
 *
 * Algorithm names are the recognized names registered by the Modern Algorithms in the Web
 * Cryptography API draft (sections 6.2, 7.2, 8.2 and 9.2). Sizes are read from the algorithm
 * registry (FIPS 203 and FIPS 204 values); the web limits are the cookie limits of RFC 6265
 * section 6.1 and the rfc6265bis draft.
 */
import { getAlgorithm } from '@/data/algorithmProperties'

/** What the runtime check probes, grouped as the draft groups them. */
export const PROBE_GROUPS = [
  {
    id: 'ml-kem',
    label: 'ML-KEM (FIPS 203)',
    usages: ['encapsulateBits', 'decapsulateBits'],
    names: ['ML-KEM-512', 'ML-KEM-768', 'ML-KEM-1024'],
  },
  {
    id: 'hybrid-kem',
    label: 'Hybrid KEMs',
    usages: ['encapsulateBits', 'decapsulateBits'],
    names: ['MLKEM768-X25519', 'MLKEM768-P256', 'MLKEM1024-P384'],
  },
  {
    id: 'ml-dsa',
    label: 'ML-DSA (FIPS 204)',
    usages: ['sign', 'verify'],
    names: ['ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87'],
  },
  {
    id: 'slh-dsa',
    label: 'SLH-DSA (FIPS 205)',
    usages: ['sign', 'verify'],
    names: ['SLH-DSA-SHA2-128s', 'SLH-DSA-SHAKE-128f'],
  },
] as const

export type ProbeGroup = (typeof PROBE_GROUPS)[number]

/** The two algorithms the native-or-fallback step runs. */
export const KEM_NAME = 'ML-KEM-768'
export const DSA_NAME = 'ML-DSA-65'
/**
 * The SLH-DSA parameter set the fallback also runs. The pinned @webpqc/slhdsa implements the
 * SHAKE sets only; no runtime checked so far offers SLH-DSA natively, so it runs on the fallback.
 */
export const SLH_NAME = 'SLH-DSA-SHAKE-128f'

/**
 * The published vectors each path must match. Every file carries a `_provenance` block (source
 * repository, commit, path and sha256); the expected values are read from the files, never
 * generated during a run.
 */
export const VECTOR_FILES = {
  kemKeygen: 'mlkem_keygen_test.json',
  kemDecaps: 'wycheproof_mlkem_768_test.json',
  dsaKeygen: 'mldsa_keygen_test.json',
  dsaVerify: 'wycheproof_mldsa_65_verify_test.json',
  slhKeygen: 'slhdsa_keygen_test.json',
  slhSigGen: 'slhdsa_siggen_det_test.json',
  slhSigVer: 'slhdsa_sigver_shake_test.json',
} as const

/** The cookie limit both cookie documents name, in bytes. */
export const COOKIE_LIMIT_BYTES = 4096

/** Characters of base64url text (no padding) that `bytes` bytes become. */
export const base64urlLength = (bytes: number): number => Math.ceil((bytes * 4) / 3)

export interface SizeRow {
  algorithm: string
  object: string
  bytes: number
}

const kem = getAlgorithm(KEM_NAME)
const dsa = getAlgorithm(DSA_NAME)
const slh = getAlgorithm(SLH_NAME)

/** The objects a web app would store or send, with their FIPS sizes from the registry. */
export const SIZE_ROWS: readonly SizeRow[] = [
  { algorithm: KEM_NAME, object: 'Encapsulation (public) key', bytes: kem.publicKeyBytes },
  { algorithm: KEM_NAME, object: 'Ciphertext', bytes: kem.signatureOrCiphertextBytes },
  { algorithm: DSA_NAME, object: 'Public key', bytes: dsa.publicKeyBytes },
  { algorithm: DSA_NAME, object: 'Signature', bytes: dsa.signatureOrCiphertextBytes },
  { algorithm: SLH_NAME, object: 'Public key', bytes: slh.publicKeyBytes },
  { algorithm: SLH_NAME, object: 'Signature', bytes: slh.signatureOrCiphertextBytes },
]
