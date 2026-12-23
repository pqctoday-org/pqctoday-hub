# MLS — Group Messaging (RAG summary)

Module: `mls-group-messaging` (LM-054). Covers RFC 9420 Messaging Layer
Security, TreeKEM ratcheting, HPKE-based path-update encryption, and the
PQ ciphersuite drafts (`draft-ietf-mls-pq-ciphersuites-08`,
`draft-ietf-mls-combiner-02`, `draft-ietf-mls-extensions-11`).

Architecture lab: `pqctoday-hsm/openmls-provider/` — a Rust crate that
implements OpenMLS's `OpenMlsProvider` trait by routing the
`OpenMlsCrypto` surface through PKCS#11 v3.2 against softhsmv3.

## Capability matrix

Cipher suites supported: MLS 0x0001, 0x0002, 0x0003 and an X-Wing
(ML-KEM-768 + X25519) suite with Ed25519 signatures, which is not one of the
eleven in the post-quantum draft.

| OpenMLS operation                 | PKCS#11 path                                | HSM-resident      |
| --------------------------------- | ------------------------------------------- | ----------------- |
| hash / hmac / hkdf                | CKM_SHA\*\_HMAC + RFC 5869 over HSM HMAC    | yes               |
| aead_encrypt / aead_decrypt       | CKM_AES_GCM, CKM_CHACHA20_POLY1305          | yes               |
| signature_key_gen / sign / verify | CKM_EDDSA, CKM_ECDSA_SHA\* (Ed25519, P-256) | yes               |
| HPKE (suites 0x0001 to 0x0003)    | CKM_ECDH1_DERIVE + HKDF + AEAD              | yes               |
| HPKE (X-Wing)                     | CKM_ML_KEM_\* + CKM_ECDH1_DERIVE + ChaCha20 | yes               |
| HPKE (P-384, P-521, X448)         | hpke-rs-rust-crypto                         | software fallback |

Post-quantum signatures (ML-DSA) are not wired.

## Signature custody

Generated as token objects with `CKA_SENSITIVE=TRUE` /
`CKA_EXTRACTABLE=FALSE`. What OpenMLS persists as the "private key" is
an opaque `HsmKeyHandle` blob (PQTH magic + CKA_ID); raw private-key bytes are
not returned to OpenMLS through this interface. In this sample the token is a
software module (softhsmv3) loaded into the same process, so the key bytes still
exist in that process's memory. A production HSM has to demonstrate tamper
resistance, isolation from the host and assurance evidence separately.

## Library cross-references

- RFC 9420 — MLS base protocol
- RFC 9180 — HPKE (used inside MLS for path updates)
- draft-ietf-mls-pq-ciphersuites-08 — ML-KEM + ML-DSA ciphersuites (18 November 2026; IESG review, deferred to the 7 January 2027 telechat)
- draft-ietf-mls-combiner-02 — classical + PQ hybrid combiner
- draft-ietf-mls-extensions-11 — MLS extensions framework (working-group draft)

## Roadmap

Group state can be saved to and restored from the token. Still open:
post-quantum signatures, HPKE for P-384, P-521 and X448, and running the
provider in the browser. See `pqctoday-hsm/openmls-provider/README.md`.
