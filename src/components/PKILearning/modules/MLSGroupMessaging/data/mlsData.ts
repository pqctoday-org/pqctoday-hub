// SPDX-License-Identifier: AGPL-3.0-only

export interface MLSCiphersuite {
  id: string
  label: string
  status: 'baseline' | 'draft-pq' | 'draft-hybrid'
  kem: string
  kdf: string
  aead: string
  signature: string
  referenceId: string
}

/**
 * MLS ciphersuite catalogue surfaced in the Learn + Workshop tabs.
 * Keep in sync with library_*.csv entries referenced by `referenceId`.
 */
export const MLS_CIPHERSUITES: MLSCiphersuite[] = [
  {
    id: 'mls_128_dhkemx25519_aes128gcm_sha256_ed25519',
    label: 'MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519',
    status: 'baseline',
    kem: 'DHKEM(X25519, HKDF-SHA256)',
    kdf: 'HKDF-SHA256',
    aead: 'AES-128-GCM',
    signature: 'Ed25519',
    referenceId: 'RFC 9420',
  },
  {
    id: 'mls_128_dhkemp256_aes128gcm_sha256_p256',
    label: 'MLS_128_DHKEMP256_AES128GCM_SHA256_P256',
    status: 'baseline',
    kem: 'DHKEM(P-256, HKDF-SHA256)',
    kdf: 'HKDF-SHA256',
    aead: 'AES-128-GCM',
    signature: 'ECDSA P-256',
    referenceId: 'RFC 9420',
  },
  {
    id: 'mls_128_mlkem768x25519_aes128gcm_sha256_ed25519',
    label: 'MLS_128_MLKEM768X25519_AES128GCM_SHA256_Ed25519 (draft)',
    status: 'draft-pq',
    kem: 'ML-KEM-768 + X25519 (hybrid KEM, one session)',
    kdf: 'HKDF-SHA256',
    aead: 'AES-128-GCM',
    signature: 'Ed25519 (post-quantum confidentiality only)',
    referenceId: 'draft-ietf-mls-pq-ciphersuites-09',
  },
  {
    id: 'mls_192_mlkem768_aes256gcm_sha384_mldsa65',
    label: 'MLS_192_MLKEM768_AES256GCM_SHA384_MLDSA65 (draft)',
    status: 'draft-pq',
    kem: 'ML-KEM-768 (pure post-quantum KEM, one session)',
    kdf: 'HKDF-SHA384',
    aead: 'AES-256-GCM',
    signature: 'ML-DSA-65',
    referenceId: 'draft-ietf-mls-pq-ciphersuites-09',
  },
  {
    // An architecture, not a cipher suite: two MLS sessions, each with its own cipher suite,
    // joined by a secret exported from the PQ session and imported as a PSK in the other.
    id: 'mls_apq_combiner_two_sessions',
    label: 'Amortized PQ MLS combiner: traditional session + PQ session, joined by an exported PSK',
    status: 'draft-hybrid',
    kem: 'Per session: a traditional KEM in one session, a pure post-quantum KEM in the other',
    kdf: 'Per session',
    aead: 'Per session',
    signature:
      'Per session: traditional in the traditional session; post-quantum in the PQ session for PQ authenticity',
    referenceId: 'draft-ietf-mls-combiner-02',
  },
]

export const MLS_LIBRARY_REFS = [
  'RFC 9420',
  'RFC 9180',
  'draft-ietf-mls-pq-ciphersuites-09',
  'draft-ietf-mls-combiner-02',
  'draft-ietf-mls-extensions-11',
]

/**
 * Where each `OpenMlsCrypto` operation runs in the
 * `openmls_pqctoday_crypto` provider.
 */
export interface CryptoRouting {
  op: string
  pkcs11Mechanism: string
  hsmResident: boolean
  notes: string
}

export const CRYPTO_ROUTING: CryptoRouting[] = [
  {
    op: 'hash',
    pkcs11Mechanism: 'CKM_SHA256 / SHA384 / SHA512',
    hsmResident: true,
    notes: 'C_DigestInit + C_Digest',
  },
  {
    op: 'hmac',
    pkcs11Mechanism: 'CKM_SHA256_HMAC',
    hsmResident: true,
    notes: 'Session-only generic-secret key, destroyed after each MAC',
  },
  {
    op: 'hkdf_extract / hkdf_expand',
    pkcs11Mechanism: 'CKM_*_HMAC (RFC 5869 over HSM HMAC)',
    hsmResident: true,
    notes: 'Every HMAC round executes in the token',
  },
  {
    op: 'aead_encrypt / aead_decrypt',
    pkcs11Mechanism: 'CKM_AES_GCM / CKM_CHACHA20_POLY1305',
    hsmResident: true,
    notes: 'AES-GCM, or ChaCha20-Poly1305 for suite 0x0003 and X-Wing',
  },
  {
    op: 'signature_key_gen',
    pkcs11Mechanism: 'CKM_EC_EDWARDS_KEY_PAIR_GEN / CKM_EC_KEY_PAIR_GEN',
    hsmResident: true,
    notes:
      'Ed25519 or P-256, no ML-DSA. Token object with CKA_SENSITIVE=TRUE, CKA_EXTRACTABLE=FALSE',
  },
  {
    op: 'sign / verify_signature',
    pkcs11Mechanism: 'CKM_EDDSA / CKM_ECDSA_SHA*',
    hsmResident: true,
    notes: 'Provider returns an opaque HsmKeyHandle, not key material',
  },
  {
    op: 'HPKE (suites 0x0001, 0x0002, 0x0003)',
    pkcs11Mechanism: 'CKM_ECDH1_DERIVE + CKM_SHA256_HMAC + CKM_AES_GCM or CKM_CHACHA20_POLY1305',
    hsmResident: true,
    notes: 'RFC 9180 reimplementation over PKCS#11 primitives',
  },
  {
    op: 'HPKE (X-Wing: ML-KEM-768 + X25519)',
    pkcs11Mechanism:
      'CKM_ML_KEM_KEY_PAIR_GEN / ENCAPSULATE / DECAPSULATE + CKM_ECDH1_DERIVE + CKM_CHACHA20_POLY1305',
    hsmResident: true,
    notes: 'The ML-KEM and combiner steps call the softhsmv3 Rust engine directly',
  },
  {
    op: 'HPKE (P-384, P-521, X448)',
    pkcs11Mechanism: 'hpke-rs-rust-crypto',
    hsmResident: false,
    notes: 'Runs in software outside the token',
  },
]
