// SPDX-License-Identifier: AGPL-3.0-only

export interface PKCS11Mechanism {
  id: string
  name: string
  type: 'classical' | 'pqc'
  mechanismCode: string
  description: string
  keySize: string
  pkcs11Version: string
}

export interface FipsValidationEntry {
  vendorId: string
  vendorName: string
  certType: 'FIPS 140-3' | 'FIPS 140-2' | 'CAVP' | 'Common Criteria'
  certId: string
  /**
   * For CAVP: PQC algorithms on the algorithm certificate. For FIPS 140-x: PQC algorithms in
   * the module certificate's Approved Algorithms list (empty when there are none).
   */
  algorithms: string[]
  /** 'Historical' = on the CMVP Historical list: NIST says Federal Agencies should not include these in new systems but can procure them for legacy systems. */
  status: 'Active' | 'Pending' | 'Planned' | 'Historical'
  date: string
  level?: string
  /** Direct link to the NIST CMVP or CAVP validation page */
  certLink?: string
  /** Contextual note shown in the UI */
  note?: string
}

export interface SideChannelVector {
  id: string
  name: string
  affectedAlgorithms: string[]
  attackType: string
  description: string
  countermeasure: string
  hsmRelevance: 'high' | 'medium' | 'low'
}

/**
 * One row of the migration planner. `pqcAlgorithmsAdded` lists only algorithms the vendor's own
 * documentation names for the target release; an algorithm the documentation does not mention is
 * left out of the list and discussed in `notes` as absent from the documentation, which is not the
 * same as unsupported. `upgradeComplexity` and `estimatedDowntime` are Hub planning assumptions
 * for the exercise, not vendor figures. Keep any digits in `estimatedDowntime` at the start of the
 * string, because the planner reads the first numbers it finds as minutes or hours.
 */
export interface FirmwareUpgradePath {
  vendorId: string
  vendorName: string
  currentFirmware: string
  targetFirmware: string
  pqcAlgorithmsAdded: string[]
  upgradeComplexity: 'low' | 'medium' | 'high'
  estimatedDowntime: string
  /**
   * What the module's own FIPS 140 certificate lists for post-quantum algorithms, in one or two
   * clauses. The lesson table and the planner both show the whole note, so a second clause (for
   * example a separate certificate that does list algorithms) is never dropped.
   */
  certificateNote: string
  notes: string
}

export interface KeySizeComparison {
  algorithm: string
  type: 'classical' | 'pqc'
  publicKeyBytes: number
  privateKeyBytes: number
  signatureOrCiphertextBytes: number
  nistLevel: string
  quantumSafe: boolean
}

export const PKCS11_MECHANISMS: PKCS11Mechanism[] = [
  // Classical
  {
    id: 'ckm-rsa-pkcs-key-pair-gen',
    name: 'CKM_RSA_PKCS_KEY_PAIR_GEN',
    type: 'classical',
    mechanismCode: '0x00000000',
    description: 'Generate RSA key pair (2048/3072/4096 bits)',
    keySize: '2048-4096 bits',
    pkcs11Version: 'v2.40+',
  },
  {
    id: 'ckm-ec-key-pair-gen',
    name: 'CKM_EC_KEY_PAIR_GEN',
    type: 'classical',
    mechanismCode: '0x00001040',
    description: 'Generate ECDSA key pair on P-256/P-384',
    keySize: '256-384 bits',
    pkcs11Version: 'v2.40+',
  },
  {
    id: 'ckm-rsa-pkcs-oaep',
    name: 'CKM_RSA_PKCS_OAEP',
    type: 'classical',
    mechanismCode: '0x00000009',
    description: 'RSA OAEP encryption/decryption for key wrapping',
    keySize: '2048-4096 bits',
    pkcs11Version: 'v2.40+',
  },
  {
    id: 'ckm-aes-ecb',
    name: 'CKM_AES_ECB',
    type: 'classical',
    mechanismCode: '0x00001081',
    description: 'AES ECB encrypt/decrypt — used by MILENAGE f1–f5 (3GPP TS 35.206)',
    keySize: '128/192/256 bits',
    pkcs11Version: 'v2.40+',
  },
  {
    id: 'ckm-aes-ctr',
    name: 'CKM_AES_CTR',
    type: 'classical',
    mechanismCode: '0x00001086',
    description:
      'AES CTR stream cipher — used by the SUCI ECIES profiles (3GPP TS 33.501 Annex C.3.4)',
    keySize: '128/192/256 bits',
    pkcs11Version: 'v2.40+',
  },
  {
    id: 'ckm-ecdsa',
    name: 'CKM_ECDSA',
    type: 'classical',
    mechanismCode: '0x00001041',
    description: 'ECDSA sign/verify operations',
    keySize: '256-384 bits',
    pkcs11Version: 'v2.40+',
  },
  {
    id: 'ckm-ecdsa-sha3-224',
    name: 'CKM_ECDSA_SHA3_224',
    type: 'classical',
    mechanismCode: '0x00001047',
    description: 'ECDSA with SHA3-224 prehash (introduced in PKCS#11 v3.0; v3.2 §6.3)',
    keySize: '256-521 bits',
    pkcs11Version: 'v3.0',
  },
  {
    id: 'ckm-ecdsa-sha3-256',
    name: 'CKM_ECDSA_SHA3_256',
    type: 'classical',
    mechanismCode: '0x00001048',
    description: 'ECDSA with SHA3-256 prehash (introduced in PKCS#11 v3.0; v3.2 §6.3)',
    keySize: '256-521 bits',
    pkcs11Version: 'v3.0',
  },
  {
    id: 'ckm-ecdsa-sha3-384',
    name: 'CKM_ECDSA_SHA3_384',
    type: 'classical',
    mechanismCode: '0x00001049',
    description: 'ECDSA with SHA3-384 prehash (introduced in PKCS#11 v3.0; v3.2 §6.3)',
    keySize: '384-521 bits',
    pkcs11Version: 'v3.0',
  },
  {
    id: 'ckm-ecdsa-sha3-512',
    name: 'CKM_ECDSA_SHA3_512',
    type: 'classical',
    mechanismCode: '0x0000104a',
    description: 'ECDSA with SHA3-512 prehash (introduced in PKCS#11 v3.0; v3.2 §6.3)',
    keySize: '521 bits',
    pkcs11Version: 'v3.0',
  },
  {
    id: 'ckm-pkcs5-pbkd2',
    name: 'CKM_PKCS5_PBKD2',
    type: 'classical',
    mechanismCode: '0x000003b0',
    description: 'PBKDF2 key derivation (BIP39 seed generation, PKCS#11 v3.2 §6.37.4)',
    keySize: 'Variable (1–512 B)',
    pkcs11Version: 'v2.40+',
  },
  {
    id: 'ckm-hkdf-derive',
    name: 'CKM_HKDF_DERIVE',
    type: 'classical',
    mechanismCode: '0x0000402a',
    description: 'HKDF key derivation via Extract+Expand (TLS 1.3, Signal)',
    keySize: 'Variable (1–512 B)',
    pkcs11Version: 'v3.0+',
  },
  {
    id: 'ckm-sp800-108-counter-kdf',
    name: 'CKM_SP800_108_COUNTER_KDF',
    type: 'classical',
    mechanismCode: '0x000003ac',
    description:
      'NIST SP 800-108 Counter mode KBKDF — K(i) = PRF(K_IN, [i]₂ ∥ Label ∥ 0x00 ∥ Context ∥ [L]₂). Supports HMAC-SHA2/SHA3 and AES-CMAC PRFs.',
    keySize: 'Variable (1–512 B)',
    pkcs11Version: 'v3.0',
  },
  {
    id: 'ckm-sp800-108-feedback-kdf',
    name: 'CKM_SP800_108_FEEDBACK_KDF',
    type: 'classical',
    mechanismCode: '0x000003ad',
    description:
      'NIST SP 800-108 Feedback mode KBKDF — K(i) = PRF(K_IN, K(i−1) {∥ [i]₂} ∥ Label ∥ 0x00 ∥ Context ∥ [L]₂), where the counter [i]₂ is optional. Optional IV seed for initial K(0).',
    keySize: 'Variable (1–512 B)',
    pkcs11Version: 'v3.0',
  },
  {
    id: 'ckm-ecdh1-cofactor-derive',
    name: 'CKM_ECDH1_COFACTOR_DERIVE',
    type: 'classical',
    mechanismCode: '0x00001051',
    description:
      'Cofactor ECDH key agreement — multiplies the curve point by the cofactor h before the shared secret goes to the KDF. Eliminates small-subgroup attacks on non-prime-order curves.',
    keySize: 'EC curve order (P-256/384/521, which have prime order, so h = 1)',
    pkcs11Version: 'v2.40+',
  },
  // PQC — PKCS#11 v3.2 mechanisms (OASIS Standard, 3 June 2026; pkcs11t.h)
  {
    id: 'ckm-ml-kem-key-pair-gen',
    name: 'CKM_ML_KEM_KEY_PAIR_GEN',
    type: 'pqc',
    mechanismCode: '0x0000000f',
    description: 'Generate ML-KEM key pair (FIPS 203)',
    keySize: 'ML-KEM-512/768/1024',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-ml-kem',
    name: 'CKM_ML_KEM',
    type: 'pqc',
    mechanismCode: '0x00000017',
    description: 'ML-KEM encapsulate/decapsulate via C_EncapsulateKey/C_DecapsulateKey',
    keySize: 'ML-KEM-512/768/1024',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-ml-dsa-key-pair-gen',
    name: 'CKM_ML_DSA_KEY_PAIR_GEN',
    type: 'pqc',
    mechanismCode: '0x0000001c',
    description: 'Generate ML-DSA key pair (FIPS 204)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-ml-dsa',
    name: 'CKM_ML_DSA',
    type: 'pqc',
    mechanismCode: '0x0000001d',
    description:
      'Pure ML-DSA sign/verify via C_MessageSignInit/C_SignMessage (or single-part C_Sign); multi-part verification goes through C_VerifySignatureInit',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa',
    name: 'CKM_HASH_ML_DSA',
    type: 'pqc',
    mechanismCode: '0x0000001f',
    description:
      'HashML-DSA (generic): hash algorithm specified in CK_HASH_SIGN_ADDITIONAL_CONTEXT',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha224',
    name: 'CKM_HASH_ML_DSA_SHA224',
    type: 'pqc',
    mechanismCode: '0x00000023',
    description: 'HashML-DSA pre-hash with SHA-224 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha256',
    name: 'CKM_HASH_ML_DSA_SHA256',
    type: 'pqc',
    mechanismCode: '0x00000024',
    description: 'HashML-DSA pre-hash with SHA-256 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha384',
    name: 'CKM_HASH_ML_DSA_SHA384',
    type: 'pqc',
    mechanismCode: '0x00000025',
    description: 'HashML-DSA pre-hash with SHA-384 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha512',
    name: 'CKM_HASH_ML_DSA_SHA512',
    type: 'pqc',
    mechanismCode: '0x00000026',
    description: 'HashML-DSA pre-hash with SHA-512 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha3-224',
    name: 'CKM_HASH_ML_DSA_SHA3_224',
    type: 'pqc',
    mechanismCode: '0x00000027',
    description: 'HashML-DSA pre-hash with SHA3-224 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha3-256',
    name: 'CKM_HASH_ML_DSA_SHA3_256',
    type: 'pqc',
    mechanismCode: '0x00000028',
    description: 'HashML-DSA pre-hash with SHA3-256 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha3-384',
    name: 'CKM_HASH_ML_DSA_SHA3_384',
    type: 'pqc',
    mechanismCode: '0x00000029',
    description: 'HashML-DSA pre-hash with SHA3-384 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-sha3-512',
    name: 'CKM_HASH_ML_DSA_SHA3_512',
    type: 'pqc',
    mechanismCode: '0x0000002a',
    description: 'HashML-DSA pre-hash with SHA3-512 (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-shake128',
    name: 'CKM_HASH_ML_DSA_SHAKE128',
    type: 'pqc',
    mechanismCode: '0x0000002b',
    description: 'HashML-DSA pre-hash with SHAKE-128 XOF (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-ml-dsa-shake256',
    name: 'CKM_HASH_ML_DSA_SHAKE256',
    type: 'pqc',
    mechanismCode: '0x0000002c',
    description: 'HashML-DSA pre-hash with SHAKE-256 XOF (FIPS 204 HashML-DSA)',
    keySize: 'ML-DSA-44/65/87',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-slh-dsa-key-pair-gen',
    name: 'CKM_SLH_DSA_KEY_PAIR_GEN',
    type: 'pqc',
    mechanismCode: '0x0000002d',
    description: 'Generate SLH-DSA key pair (FIPS 205)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-slh-dsa',
    name: 'CKM_SLH_DSA',
    type: 'pqc',
    mechanismCode: '0x0000002e',
    description:
      'Pure SLH-DSA sign/verify via C_MessageSignInit/C_SignMessage (or single-part C_Sign) (FIPS 205)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f (SHA2 + SHAKE variants)',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa',
    name: 'CKM_HASH_SLH_DSA',
    type: 'pqc',
    mechanismCode: '0x00000034',
    description:
      'HashSLH-DSA (generic): hash algorithm specified in CK_HASH_SIGN_ADDITIONAL_CONTEXT',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha224',
    name: 'CKM_HASH_SLH_DSA_SHA224',
    type: 'pqc',
    mechanismCode: '0x00000036',
    description: 'HashSLH-DSA pre-hash with SHA-224 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha256',
    name: 'CKM_HASH_SLH_DSA_SHA256',
    type: 'pqc',
    mechanismCode: '0x00000037',
    description: 'HashSLH-DSA pre-hash with SHA-256 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha384',
    name: 'CKM_HASH_SLH_DSA_SHA384',
    type: 'pqc',
    mechanismCode: '0x00000038',
    description: 'HashSLH-DSA pre-hash with SHA-384 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha512',
    name: 'CKM_HASH_SLH_DSA_SHA512',
    type: 'pqc',
    mechanismCode: '0x00000039',
    description: 'HashSLH-DSA pre-hash with SHA-512 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha3-224',
    name: 'CKM_HASH_SLH_DSA_SHA3_224',
    type: 'pqc',
    mechanismCode: '0x0000003a',
    description: 'HashSLH-DSA pre-hash with SHA3-224 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha3-256',
    name: 'CKM_HASH_SLH_DSA_SHA3_256',
    type: 'pqc',
    mechanismCode: '0x0000003b',
    description: 'HashSLH-DSA pre-hash with SHA3-256 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha3-384',
    name: 'CKM_HASH_SLH_DSA_SHA3_384',
    type: 'pqc',
    mechanismCode: '0x0000003c',
    description: 'HashSLH-DSA pre-hash with SHA3-384 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-sha3-512',
    name: 'CKM_HASH_SLH_DSA_SHA3_512',
    type: 'pqc',
    mechanismCode: '0x0000003d',
    description: 'HashSLH-DSA pre-hash with SHA3-512 (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-shake128',
    name: 'CKM_HASH_SLH_DSA_SHAKE128',
    type: 'pqc',
    mechanismCode: '0x0000003e',
    description: 'HashSLH-DSA pre-hash with SHAKE-128 XOF (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hash-slh-dsa-shake256',
    name: 'CKM_HASH_SLH_DSA_SHAKE256',
    type: 'pqc',
    mechanismCode: '0x0000003f',
    description: 'HashSLH-DSA pre-hash with SHAKE-256 XOF (FIPS 205 HashSLH-DSA)',
    keySize: 'SLH-DSA-128s/128f/192s/192f/256s/256f',
    pkcs11Version: 'v3.2',
  },
  {
    id: 'ckm-hss-key-pair-gen',
    name: 'CKM_HSS_KEY_PAIR_GEN',
    type: 'pqc',
    mechanismCode: '0x00004032',
    description: 'Generate HSS/LMS stateful hash-based key pair (NIST SP 800-208; PKCS#11 v3.1+)',
    keySize: 'LMS (H=5/10/15/20/25)',
    pkcs11Version: 'v3.1',
  },
  {
    id: 'ckm-hss',
    name: 'CKM_HSS',
    type: 'pqc',
    mechanismCode: '0x00004033',
    description: 'HSS/LMS stateful sign/verify via C_Sign/C_Verify (PKCS#11 v3.1+)',
    keySize: 'LMS (H=5/10/15/20/25)',
    pkcs11Version: 'v3.1',
  },
]

/**
 * Certificate data below is synchronized against NIST CMVP/CAVP certificate pages and
 * public/data/compliance-data.json as of 2026-12-13. Re-check the linked certificate page
 * and Security Policy before relying on an entry for procurement or audit decisions.
 */
export const FIPS_VALIDATIONS_AS_OF = '2026-12-13'

export const FIPS_VALIDATIONS: FipsValidationEntry[] = [
  // === CAVP (tested via ACVP) — algorithm validations ===
  // An algorithm certificate says an identified implementation passed the NIST tests for the
  // listed algorithms. It is not a module certificate.
  {
    vendorId: 'thales-luna',
    vendorName: 'Thales Luna K7 Cryptographic Library',
    certType: 'CAVP',
    certId: 'A7358',
    algorithms: ['ML-KEM', 'ML-DSA', 'LMS'],
    status: 'Active',
    date: '2025-09-02',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20110',
  },
  {
    vendorId: 'thales-luna',
    vendorName: 'Thales Luna T7 Firmware Cryptographic Library',
    certType: 'CAVP',
    certId: 'A7879',
    algorithms: ['ML-KEM', 'ML-DSA', 'LMS'],
    status: 'Active',
    date: '2026-01-16',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20680',
  },
  {
    vendorId: 'entrust-nshield',
    vendorName: 'Entrust nShield 5 Algorithm Library - nCore',
    certType: 'CAVP',
    certId: 'A7285',
    algorithms: ['ML-KEM', 'ML-DSA', 'SLH-DSA'],
    status: 'Active',
    date: '2025-07-30',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20056',
    note: 'CAVP describes this implementation as providing cryptographic functionality for Entrust nShield HSMs.',
  },
  {
    vendorId: 'entrust-nshield',
    vendorName: 'Entrust nShield PQSDK',
    certType: 'CAVP',
    certId: 'A7990',
    algorithms: ['LMS'],
    status: 'Active',
    date: '2026-01-30',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20796',
    note: 'LMS only. ML-KEM, ML-DSA and SLH-DSA for nShield are on A7285.',
  },
  {
    vendorId: 'utimaco',
    vendorName: 'Utimaco Lattice Module - ML',
    certType: 'CAVP',
    certId: 'A7400',
    algorithms: ['ML-KEM', 'ML-DSA'],
    status: 'Active',
    date: '2025-09-17',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20181',
    note: 'CAVP describes it as the lattice PQC module for the containerized HSM (cHSM) on u.trust Anchor.',
  },
  {
    vendorId: 'utimaco',
    vendorName: 'Utimaco Stateful hash based Module - HBS',
    certType: 'CAVP',
    certId: 'A7401',
    algorithms: ['LMS'],
    status: 'Active',
    date: '2025-09-17',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20182',
  },
  {
    vendorId: 'aws-cloudhsm',
    vendorName: 'AWS-LC Cryptographic Module (static build) (C_SHA3)',
    certType: 'CAVP',
    certId: 'A7917',
    algorithms: ['ML-KEM', 'ML-DSA'],
    status: 'Active',
    date: '2026-01-21',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20709',
    note: 'CAVP validation (AWS-LC FIPS 4.0.0, type SOFTWARE) is for the AWS-LC software library; it is separate from the CloudHSM HSM firmware, whose module certificate is CMVP #4703.',
  },
  {
    vendorId: 'futurex-cryptohub',
    vendorName: 'Futurex GSP4000 Hardware Security Module',
    certType: 'CAVP',
    certId: 'A7998',
    algorithms: ['ML-KEM', 'ML-DSA'],
    status: 'Active',
    date: '2026-02-04',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=20805',
  },
  {
    vendorId: 'crypto4a-qxhsm',
    vendorName: 'Crypto4A QASM Cryptographic Module',
    certType: 'CAVP',
    certId: 'A5631',
    algorithms: ['ML-KEM', 'ML-DSA', 'SLH-DSA', 'LMS'],
    status: 'Active',
    date: '2024-08-14',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=18297',
  },
  {
    vendorId: 'securosys',
    vendorName: 'Securosys Primus HSM ML-KEM firmware implementation',
    certType: 'CAVP',
    certId: 'A6129',
    algorithms: ['ML-KEM'],
    status: 'Active',
    date: '2024-11-07',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=18823',
    note: 'Primus HSM firmware v3.1.0 (type FIRMWARE). Algorithm validation only — not a FIPS 140-3 module certificate.',
  },
  {
    vendorId: 'securosys',
    vendorName: 'Securosys Primus HSM ML-DSA firmware implementation',
    certType: 'CAVP',
    certId: 'A6130',
    algorithms: ['ML-DSA'],
    status: 'Active',
    date: '2024-11-07',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=18824',
    note: 'Primus HSM firmware v3.1.0 (type FIRMWARE). Algorithm validation only — not a FIPS 140-3 module certificate.',
  },
  {
    vendorId: 'securosys',
    vendorName: 'Securosys Primus HSM SLH-DSA firmware implementation',
    certType: 'CAVP',
    certId: 'A6131',
    algorithms: ['SLH-DSA'],
    status: 'Active',
    date: '2024-11-07',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/details?product=18825',
    note: 'Primus HSM firmware v3.1.0 (type FIRMWARE). Algorithm validation only — not a FIPS 140-3 module certificate.',
  },
  // === CMVP — module certificates ===
  // `algorithms` lists the PQC algorithms that appear in the certificate's Approved Algorithms
  // list. Apart from a few vendor-affirmed functions, each is backed by a CAVP certificate. An empty list means the certificate
  // lists no PQC algorithm as approved.
  {
    vendorId: 'thales-luna',
    vendorName: 'Thales TCT Luna T7',
    certType: 'FIPS 140-3',
    certId: '5450',
    algorithms: ['ML-KEM', 'ML-DSA', 'LMS'],
    status: 'Active',
    date: '2026-07-29',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5450',
    note: 'Hardware module. Sunset date 28 Jul 2031.',
  },
  {
    vendorId: 'thales-luna',
    vendorName: 'Thales Luna M7 Cryptographic Module',
    certType: 'FIPS 140-3',
    certId: '5300',
    algorithms: ['LMS'],
    status: 'Active',
    date: '2026-06-03',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5300',
    note: 'LMS is the only PQC algorithm in the approved list. The Security Policy lists pre-standard DILITHIUM, FALCON and KYBER as non-approved, not allowed.',
  },
  {
    vendorId: 'thales-luna',
    vendorName: 'Thales Luna K7 Cryptographic Module',
    certType: 'FIPS 140-3',
    certId: '4684',
    algorithms: [],
    status: 'Active',
    date: '2024-04-02',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4684',
    note: 'No PQC algorithm in the approved list. The K7 library passed CAVP testing for ML-KEM, ML-DSA and LMS (A7358), but this module certificate does not include them.',
  },
  {
    vendorId: 'entrust-nshield',
    vendorName: 'Entrust nShield 5s Hardware Security Module',
    certType: 'FIPS 140-3',
    certId: '5329',
    algorithms: [],
    status: 'Active',
    date: '2026-11-10',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5329',
    note: 'Replaces #4765, now Historical (latest update 10 Nov 2026). No PQC algorithm in the approved list.',
  },
  {
    vendorId: 'entrust-nshield',
    vendorName: 'Entrust nShield 5s Hardware Security Module (Modules in Process)',
    certType: 'FIPS 140-3',
    certId: 'MIP',
    algorithms: [],
    status: 'Pending',
    date: '2026-07-30',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/modules-in-process/modules-in-process-list',
    note: 'On the CMVP Modules in Process list with status "Review" (30 Jul 2026). The list does not show firmware version, algorithms or level. A queue position is not evidence of the outcome.',
  },
  {
    vendorId: 'utimaco',
    vendorName: 'Utimaco CryptoServer Se-Series Gen2',
    certType: 'FIPS 140-2',
    certId: '3925',
    algorithms: [],
    status: 'Historical',
    date: '2021-05-10',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/3925',
    note: 'A FIPS 140-2 certificate. CMVP moved it to the Historical list at sunset: NIST says Federal Agencies should not include Historical modules in new systems but can procure them for legacy systems.',
  },
  {
    vendorId: 'marvell-ls2',
    vendorName: 'Marvell LS2 HSM Family module',
    certType: 'FIPS 140-3',
    certId: '5588',
    algorithms: ['ML-KEM', 'ML-DSA'],
    status: 'Active',
    date: '2026-11-16',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5588',
    note: 'Hardware module (Marvell Semiconductor, Inc.; sunset date 15 Nov 2031). Approved PQC algorithms: ML-KEM and ML-DSA. CloudHSM or OEM adopters must verify whether their deployed firmware version matches the exact validated firmware on #5588.',
  },
  {
    vendorId: 'marvell-ls2',
    vendorName: 'Marvell LS2 HSM Family',
    certType: 'FIPS 140-3',
    certId: '5502',
    algorithms: [],
    status: 'Active',
    date: '2026-08-25',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5502',
    note: 'No PQC algorithm in the approved list. The Security Policy names ML-DSA/ML-KEM keys and lists a hybrid ML-DSA + ECDSA signature as non-approved, not allowed.',
  },
  {
    vendorId: 'marvell-ls2',
    vendorName: 'Marvell LS2 HSM Family',
    certType: 'FIPS 140-3',
    certId: '4703',
    algorithms: [],
    status: 'Active',
    date: '2026-11-12',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4703',
    note: 'Marvell LiquidSecurity family (latest update 12 Nov 2026); no PQC algorithm in the approved list. Separate Marvell certificate #5588 (16 Nov 2026) approves ML-KEM and ML-DSA for its validated firmware.',
  },
  {
    vendorId: 'futurex-cryptohub',
    vendorName: 'Futurex EXP1000 Hardware Security Module',
    certType: 'FIPS 140-2',
    certId: '4086',
    algorithms: [],
    status: 'Historical',
    date: '2021-11-30',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4086',
    note: 'A FIPS 140-2 certificate, moved to the Historical list at sunset. A Futurex GSP4000 module is on the Modules in Process list ("Pending Resubmission", 17 Jul 2026).',
  },
  {
    vendorId: 'crypto4a-qxhsm',
    vendorName: 'Crypto4A QASM Cryptographic Module',
    certType: 'FIPS 140-3',
    certId: '5497',
    algorithms: ['ML-KEM', 'ML-DSA', 'SLH-DSA', 'LMS'],
    status: 'Active',
    date: '2026-08-19',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5497',
    note: 'Hardware module. Sunset date 18 Aug 2031. The approved-algorithm list includes ML-KEM, ML-DSA, SLH-DSA and LMS.',
  },
  {
    vendorId: 'crypto4a-qxhsm',
    vendorName: 'Crypto4A QASM Cryptographic Module',
    certType: 'FIPS 140-2',
    certId: '4250',
    algorithms: [],
    status: 'Historical',
    date: '2022-06-13',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4250',
    note: 'A FIPS 140-2 certificate, moved to the Historical list at sunset. The current FIPS 140-3 certificate for the QASM module is #5497.',
  },
  {
    vendorId: 'kryptus',
    vendorName: 'Kryptus ASI-HSM AHX5 kNET Cryptographic Module',
    certType: 'FIPS 140-3',
    certId: '5282',
    algorithms: ['ML-KEM', 'ML-DSA'],
    status: 'Active',
    date: '2026-05-20',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5282',
    note: 'Hardware module. Sunset date 19 May 2031. The approved-algorithm list includes ML-KEM and ML-DSA.',
  },
  {
    vendorId: 'sansec',
    vendorName: 'Sansec HSM Cryptographic Module',
    certType: 'FIPS 140-3',
    certId: '5503',
    algorithms: ['ML-KEM', 'ML-DSA', 'SLH-DSA'],
    status: 'Active',
    date: '2026-08-25',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5503',
    note: 'Hardware module.',
  },
  {
    vendorId: 'tass',
    vendorName: 'Beijing JN TASS Crypto Engine',
    certType: 'FIPS 140-3',
    certId: '5567',
    algorithms: ['ML-KEM', 'ML-DSA', 'SLH-DSA', 'LMS'],
    status: 'Active',
    date: '2026-11-04',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5567',
    note: 'Hardware module (Beijing JN TASS Technology Co., Ltd.; sunset date 3 Nov 2031). The approved-algorithm list includes ML-KEM, ML-DSA, SLH-DSA and LMS.',
  },
  {
    vendorId: 'fortanix',
    vendorName: 'Fortanix DSM Appliance',
    certType: 'FIPS 140-3',
    certId: '5555',
    algorithms: ['LMS'],
    status: 'Active',
    date: '2026-10-19',
    level: 'Level 3',
    certLink:
      'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5555',
    note: 'Hardware module (Fortanix, Inc.; sunset date 18 Oct 2031). LMS is the only PQC algorithm in the approved list — no ML-KEM or ML-DSA.',
  },
]

export const SIDE_CHANNEL_VECTORS: SideChannelVector[] = [
  {
    id: 'ntt-power',
    name: 'NTT Power Analysis',
    affectedAlgorithms: ['ML-KEM', 'ML-DSA'],
    attackType: 'Simple/Differential Power Analysis (SPA/DPA)',
    description:
      'Number Theoretic Transform (NTT) operations in lattice-based algorithms show data-dependent power consumption patterns. An attacker with physical access can measure power traces to recover secret coefficients.',
    countermeasure:
      'Constant-time NTT implementation, power noise injection and algorithmic masking are the techniques discussed for this attack. Whether a given HSM implements them is stated, if at all, in the vendor documentation and in the Security Policy of the module.',
    hsmRelevance: 'high',
  },
  {
    id: 'em-emanation',
    name: 'EM Emanation Analysis',
    affectedAlgorithms: ['ML-KEM', 'ML-DSA'],
    attackType: 'Electromagnetic Side-Channel',
    description:
      'Polynomial multiplication in lattice operations generates electromagnetic emanations that correlate with secret data. Near-field EM probes can extract information even through shielding.',
    countermeasure:
      'EM shielding in HSM enclosure, randomized operation scheduling, hardware masking. FIPS 140-3 Level 3 requires tamper detection and response and either environmental failure protection (EFP) or environmental failure testing (EFT).',
    hsmRelevance: 'high',
  },
  {
    id: 'hash-timing',
    name: 'Hash Function Timing',
    affectedAlgorithms: ['SLH-DSA', 'LMS', 'XMSS'],
    attackType: 'Timing Attack',
    description:
      'Hash-based signature schemes rely heavily on hash function calls. Variable-time hash implementations can leak information about the message or key through timing measurements.',
    countermeasure:
      'Constant-time hash implementations (SHA-256, SHAKE). HSMs typically use hardware-accelerated constant-time hash units.',
    hsmRelevance: 'medium',
  },
  {
    id: 'cache-attack',
    name: 'Cache-Timing Attack',
    affectedAlgorithms: ['ML-KEM', 'ML-DSA', 'SLH-DSA'],
    attackType: 'Microarchitectural Side-Channel',
    description:
      'Table lookups in NTT or hash operations can be observed through CPU cache timing. Flush+Reload or Prime+Probe attacks can recover secret values in shared-hardware environments.',
    countermeasure:
      'Cache-timing attacks need an attacker who can run code that shares a cache with the victim. An HSM that runs only its own firmware on dedicated crypto processors removes that route; a shared or multi-tenant platform needs its own isolation argument. Check the Security Policy of the module and the documentation of the provider for what applies to the product.',
    hsmRelevance: 'low',
  },
  {
    id: 'fault-injection',
    name: 'Fault Injection (ML-DSA)',
    affectedAlgorithms: ['ML-DSA'],
    attackType: 'Active Fault Attack',
    description:
      'Inducing faults during ML-DSA signing (e.g., voltage glitching, laser fault injection) can cause the signer to produce a faulty signature that leaks the secret key. FIPS 204 §3.4 makes the hedged variant the default, and says the deterministic variant makes the risk of side-channel attacks, particularly fault attacks, more difficult to mitigate.',
    countermeasure:
      'ML-DSA hedged signing mode (FIPS 204 §3.4): the rnd parameter is random, not zero. FIPS 204 says "The use of fresh randomness during signing helps mitigate side-channel attacks" and that the deterministic variant makes fault attacks "more difficult to mitigate". FIPS 140-3 Level 3 requires tamper-resistant enclosures.',
    hsmRelevance: 'high',
  },
  {
    id: 'state-loss',
    name: 'Stateful Signature State Loss',
    affectedAlgorithms: ['LMS', 'XMSS'],
    attackType: 'Operational Failure',
    description:
      'If an HSM loses track of which one-time signature leaves have been used (e.g., power failure during NVRAM write), the same leaf may be used twice. Two signatures from the same leaf completely compromise the key.',
    countermeasure:
      'Atomic NVRAM state updates, write-ahead logging, pre-reservation of signature indices. NIST SP 800-208 §8.1 requires LMS/XMSS key and signature generation to be validated only within hardware cryptographic modules at Level 3 or higher physical security (see FIPS 140-3 IG C.N).',
    hsmRelevance: 'high',
  },
]

export const FIRMWARE_UPGRADE_PATHS: FirmwareUpgradePath[] = [
  {
    vendorId: 'thales-luna',
    vendorName: 'Thales Luna 7',
    currentFirmware: '7.8.x or earlier',
    targetFirmware: '7.9.0 or newer',
    pqcAlgorithmsAdded: [
      'ML-KEM-512/768/1024 (from 7.9.0)',
      'ML-DSA-44/65/87 (from 7.9.0)',
      'LMS/HSS (from 7.8.9)',
    ],
    upgradeComplexity: 'low',
    estimatedDowntime: '30-60 minutes per HSM (planning assumption, not a Thales figure)',
    certificateNote:
      'Certificate 4684 (Luna K7) lists no post-quantum algorithm; separate certificate 5450 (Luna T7) lists ML-KEM, ML-DSA and LMS.',
    notes:
      'Thales documents ML-KEM and ML-DSA mechanisms from firmware 7.9.0 (released July 2025), which needs Luna HSM Client 10.9.0 or newer and Luna Appliance Software 7.9.0 or newer, and LMS-HSS from firmware 7.8.9. ML-KEM encapsulation and decapsulation use the vendor-defined CA_EncapsulateKey and CA_DecapsulateKey functions. HSS private keys cannot be cloned, backed up or used in an HA group. SLH-DSA and XMSS are not mentioned in the 7.9.0, 7.9.1 or 7.10.0 firmware release notes read for this lesson; that is absence from the documentation, not a statement that they are unsupported. CMVP certificate 4684 (Luna K7, firmware 7.8.4 and 7.8.5) lists no post-quantum algorithm. The separate certificate 5450 (Luna T7) lists ML-KEM, ML-DSA and LMS; its CMVP page gives no firmware version, so read its Security Policy to see which firmware it covers (Thales documentation, CMVP; checked 5 Nov 2026).',
  },
  {
    vendorId: 'entrust-nshield',
    vendorName: 'Entrust nShield 5',
    currentFirmware: '13.6.x or earlier',
    targetFirmware: '13.8+ (ML-KEM: 13.8.3+)',
    pqcAlgorithmsAdded: ['ML-KEM-512/768/1024', 'ML-DSA-44/65/87', 'SLH-DSA'],
    upgradeComplexity: 'low',
    estimatedDowntime: '1-2 hours per HSM (planning estimate)',
    certificateNote:
      'Certificate 4745 (nShield 5s) lists no post-quantum algorithm; an nShield 5s module is in CMVP Modules in Process (a queue position, not an outcome).',
    notes:
      'ML-DSA and SLH-DSA need firmware v13.8 or later and ML-KEM needs v13.8.3 or later, with the PostQuantum feature enabled in each case (release notes). Through PKCS#11, ML-DSA arrived in Security World v13.9.0, ML-KEM in v13.9.3 and SLH-DSA in v13.9.5; before those releases ML-KEM and SLH-DSA were reachable only through nCore. LMS and XMSS are not mentioned in the v13.9.0, v13.9.3 or v13.9.5 release notes, so their availability through the HSM is not established here (Entrust has a separate CAVP validation, A7990, for LMS in its PQSDK software). CMVP certificate 4745 (nShield 5s, FIPS 140-3 level 3) lists no post-quantum algorithm; an nShield 5s module is on the CMVP Modules in Process list (Review, 30 Jul 2026), which is a queue position, not an outcome. nShield as a Service receives automatic updates.',
  },
  {
    vendorId: 'utimaco',
    vendorName: 'Utimaco u.trust GP HSM Se-Series',
    currentFirmware: 'Version not stated by Utimaco',
    targetFirmware: 'Quantum Protect firmware module',
    pqcAlgorithmsAdded: ['ML-KEM (FIPS 203)', 'ML-DSA (FIPS 204)', 'LMS/HSS', 'XMSS/XMSS-MT'],
    upgradeComplexity: 'low',
    estimatedDowntime: '1-3 hours per HSM (planning assumption, not a Utimaco figure)',
    certificateNote:
      "Utimaco's product page gives no FIPS 140 statement for the post-quantum algorithms.",
    notes:
      'Utimaco describes Quantum Protect as an application package, delivered as a firmware module, that adds post-quantum algorithms to the u.trust General Purpose HSM Se-Series as an in-field upgrade with no HSM exchange; applications reach it through PKCS#11 vendor-defined mechanisms, and a free simulator is offered for testing before the upgrade. The product page lists ML-KEM, ML-DSA, LMS and HSS, and XMSS and XMSS-MT, and shows SLH-DSA (FIPS 205) as in progress and on the roadmap, so SLH-DSA is planned, not available. The page gives no firmware version, parameter sets, key-preservation statement or FIPS 140 statement for the post-quantum algorithms. CAVP certificates A7400 (ML-DSA, ML-KEM) and A7401 (LMS) name the containerized HSM on u.trust Anchor as the operating environment, not the Se-Series. Cert #3925 (CryptoServer Se-Series Gen2) is a FIPS 140-2 Level 3 certificate, now Historical (sunset). Source: Utimaco Quantum Protect product page, CMVP and CAVP pages; checked 5 Nov 2026.',
  },
  {
    vendorId: 'aws-cloudhsm',
    vendorName: 'AWS CloudHSM',
    currentFirmware: 'Current (classical)',
    targetFirmware: 'Provider-managed (plus Client SDK 5 update)',
    pqcAlgorithmsAdded: ['ML-DSA-44/65/87'],
    upgradeComplexity: 'low',
    estimatedDowntime: 'None for the customer — provider-managed',
    certificateNote:
      'Provider-managed. AWS cites certificate 4703 (no PQC approved); Marvell also holds certificate 5588 (ML-KEM and ML-DSA approved 16 Nov 2026) — verify exact deployed CloudHSM firmware.',
    notes:
      'ML-DSA-44/65/87 key generation and signing inside the HSM; available in FIPS mode on hsm2m.medium clusters from 1 Sep 2026 (AWS CloudHSM documentation). No ML-KEM command is documented. CMVP certificate #4703 (Marvell LS2 HSM Family, updated 12 Nov 2026) lists no PQC algorithm, while Marvell’s separate CMVP certificate #5588 (LS2 HSM Family module, validated 16 Nov 2026) approves ML-KEM and ML-DSA; verify with AWS whether your cluster’s deployed firmware build matches the exact validated firmware version on #5588 rather than assuming module-family equivalence. AWS manages the HSM side; customers update the client SDK.',
  },
  {
    vendorId: 'azure-dhsm',
    vendorName: 'Azure Dedicated HSM',
    currentFirmware: 'Thales Luna 7 firmware 7.0.3 (the version Azure documents)',
    targetFirmware: 'Thales Luna 7.9.0 or newer (customer-administered)',
    pqcAlgorithmsAdded: [
      'ML-KEM (FIPS 203, Luna 7.9.0)',
      'ML-DSA (FIPS 204, Luna 7.9.0)',
      'LMS-HSS (Luna 7.8.9)',
    ],
    upgradeComplexity: 'low',
    estimatedDowntime: '30-60 minutes per HSM (same planning assumption as Thales Luna 7)',
    certificateNote:
      "Azure lists no post-quantum algorithm in the documents this lesson cites; Azure's own documentation was not matched to a certificate here.",
    notes:
      'Azure Dedicated HSM is the Thales Luna 7 HSM (model A790). The algorithms listed are those Thales documents for the Luna firmware named in each entry; they are not an Azure support statement. Azure lists no PQC algorithm. Azure says the customer has full administrative control, including upgrading firmware, and should consult Thales Support first; Azure does not say whether the service offers firmware 7.9. Backup/restore recommended before upgrade. The service is retiring: no new customer onboardings, and existing customers are supported until 31 July 2028 (Azure Dedicated HSM overview and FAQ, checked 5 Nov 2026).',
  },
  {
    vendorId: 'crypto4a-qxhsm',
    vendorName: 'Crypto4A QxHSM',
    currentFirmware: 'Not published',
    targetFirmware: 'Not published',
    pqcAlgorithmsAdded: [
      'ML-KEM',
      'ML-DSA',
      'SLH-DSA',
      'LMS/HSS',
      'XMSS (not in FIPS-validated configuration)',
    ],
    upgradeComplexity: 'low',
    estimatedDowntime: '30-60 minutes per HSM (planning assumption, not a Crypto4A figure)',
    certificateNote:
      'Certificate 5497 (QASM Cryptographic Module) lists ML-KEM, ML-DSA, SLH-DSA and LMS but does not name QxHSM.',
    notes:
      'Crypto4A publishes no firmware version, upgrade procedure or downtime figure for QxHSM, so this row is a placeholder for the exercise and not a documented upgrade path. The QxHSM product page lists ML-KEM, ML-DSA, SLH-DSA, LMS and HSS, and XMSS/XMSS-MT, says XMSS/XMSS-MT is not currently available in a FIPS-validated configuration, and says future algorithms arrive through quantum-safe firmware updates. CMVP certificate 5497 (QASM Cryptographic Module, FIPS 140-3 Level 3, initial validation 19 Aug 2026) lists ML-KEM, ML-DSA, SLH-DSA and LMS under CAVP A5631 and no XMSS; Crypto4A describes QASM as the cryptographic module at the core of its HSM, but the certificate does not name QxHSM. The FIPS 140-2 certificate #4250 is Historical. Source: Crypto4A QxHSM product page and announcement of 19 Aug 2026, CMVP; checked 5 Nov 2026.',
  },
]

export const KEY_SIZE_COMPARISONS: KeySizeComparison[] = [
  {
    algorithm: 'RSA-2048',
    type: 'classical',
    publicKeyBytes: 256,
    privateKeyBytes: 1192,
    signatureOrCiphertextBytes: 256,
    nistLevel: 'Below Level 1 (112-bit classical)',
    quantumSafe: false,
  },
  {
    algorithm: 'ECDSA P-256',
    type: 'classical',
    publicKeyBytes: 65,
    privateKeyBytes: 32,
    signatureOrCiphertextBytes: 64,
    nistLevel: 'Level 1 (classical)',
    quantumSafe: false,
  },
  {
    algorithm: 'ML-KEM-768',
    type: 'pqc',
    publicKeyBytes: 1184,
    privateKeyBytes: 2400,
    signatureOrCiphertextBytes: 1088,
    nistLevel: 'NIST Level 3',
    quantumSafe: true,
  },
  {
    algorithm: 'ML-DSA-65',
    type: 'pqc',
    publicKeyBytes: 1952,
    privateKeyBytes: 4032,
    signatureOrCiphertextBytes: 3309,
    nistLevel: 'NIST Level 3',
    quantumSafe: true,
  },
  {
    algorithm: 'SLH-DSA-128f',
    type: 'pqc',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureOrCiphertextBytes: 17088,
    nistLevel: 'NIST Level 1',
    quantumSafe: true,
  },
  {
    algorithm: 'LMS (H=20, W=4)',
    type: 'pqc',
    publicKeyBytes: 56,
    privateKeyBytes: 64,
    // RFC 8554 section 5.4.2: 12 + n(p+1) + m*h bytes. LMS_SHA256_M32_H20 with LMOTS_SHA256_N32_W4
    // (p = 67): 12 + 32*68 + 32*20 = 2,828. With W8 (p = 34) it is 1,772. The earlier 4,588 matched no parameter set.
    signatureOrCiphertextBytes: 2828,
    nistLevel: 'NIST Level 1',
    quantumSafe: true,
  },
]
