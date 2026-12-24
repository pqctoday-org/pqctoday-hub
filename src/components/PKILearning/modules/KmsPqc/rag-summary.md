---
module_id: kms-pqc
title: KMS & PQC Key Management
track: Hardware Infrastructure
difficulty: intermediate
duration: 68 min
workshop_steps: 7
---

# KMS & PQC Key Management

## Topics Covered

- PQC key management fundamentals (algorithm separation, key size explosion)
- NIST SP 800-227 guidance on key-encapsulation mechanisms
- Envelope encryption with ML-KEM vs RSA-OAEP
- Complete envelope sizes in the module's HKE1 project sample format (not a standard): 284 B for RSA-2048, 1,191 B for ML-KEM-768 and 1,218 B for X25519+ML-KEM-768, counted from one layout (18 B header, key ID, salt, info, ephemeral key, KEM ciphertext, 40 B AES-KW wrapped DEK); the older 1,088 + 40 = 1,128 and 32 + 1,088 = 1,120 figures count data fields only, not a complete envelope
- Hybrid key wrapping (X25519+ML-KEM-768, ECDH P-256+ML-KEM-768, ECDH P-384+ML-KEM-1024, X-Wing); these KMS key-wrap combiners differ from the TLS hybrid groups of RFC 10024
- KMS provider PQC landscape (AWS KMS, Google Cloud KMS, Azure Key Vault, OpenBao, Thales CipherTrust, Fortanix DSM)
- PQC key rotation strategies and compliance deadlines (CNSA 2.0 FAQ v2.2 for NSS, NIST IR 8547 final Oct 2026, EO 14412 & OMB M-26-15 for US federal civilian, EU PQC Roadmap v1.1)
- Enterprise architecture patterns for multi-cloud PQC key management
- KMIP v3.0 (Committee Specification Draft 02; KMIP 2.1 is the OASIS Standard) protocol operations and PQC key type enumerations; Re-key vs Re-key Key Pair and the key lifecycle
- Cross-provider key sync via KMIP orchestration
- Exchanging keys with a third-party HSM or KMS: AWS KMS import is RSA wrapping (plus SM2 in China Regions only), ML-KEM Decapsulate returns the secret to the caller, Google Cloud KMS quantum-safe import uses HPKE (generally available since 17 December 2026, software-protected keys only), Azure BYOK uses CKM_RSA_AES_KEY_WRAP; no quantum-safe import path is described for AWS KMS or Azure Key Vault
- AWS KMS policy controls for PQC keys (kms:KeySpec, kms:KeyUsage on CreateKey); hybrid post-quantum TLS to KMS is a client setting, verified in CloudTrail (tlsDetails.keyExchange)
- Key release to an attested workload: Azure Key Vault Secure Key Release (Managed HSM and Premium) releases an HSM-protected, exportable key to an attested trusted execution environment when the Microsoft Azure Attestation claims satisfy a release policy set when the key is created; AWS KMS works with AWS Nitro Enclaves, and its key-policy condition keys (kms:RecipientAttestation:ImageSha384 and kms:RecipientAttestation:PCR) make KMS allow operations with a key only if the enclave provides a signed attestation document whose measurements match the policy. In both cases the key service relies on the attestation and on the hardware behind it (see the Confidential Computing module). Compare the other trust hardware in Step 6 of Architect Quantum Impact (/learn/arch-quantum-impact?tab=workshop&step=5).

## Workshop

1. Key Hierarchy Designer — Interactive 3-level key tree builder
2. Envelope Encryption Demo — ML-KEM encaps → KDF → AES-KW wrap visualization
3. Hybrid Key Wrapping — X25519+ML-KEM-768 combiner with provider API mapping
4. KMS Rotation Planner — Enterprise rotation planning with provider-specific strategies
5. KMIP Protocol Explorer — KMIP v3.0 (draft) vs provider API comparison, PQC key type mapping, cross-provider sync visualizer and migration-readiness checklist. The OpenBao example uses its native HTTP/bao operations rather than claiming a KMIP endpoint. Its tested sample creates an ML-DSA-65 signing key, signs/verifies, rotates key versions and checks lifecycle failures; a signing key is not presented as an ML-KEM encapsulation key.
6. AWS Policy Lab — Write a sample IAM policy fragment and check every kms:CreateKey Allow path within the lab's declared subset (kms:KeySpec limited to ML-DSA, kms:KeyUsage SIGN_VERIFY); unsupported features stay incomplete, and an optional ML-KEM key-establishment snippet is detected separately. This is not an effective-permissions result.
7. Cloud KMS Key Exchange — simulate classical and HPKE key-exchange flows for AWS KMS, Google Cloud KMS and Azure Key Vault in the browser (no cloud calls)

## Key Standards

- NIST SP 800-227 (KEM Recommendations)
- NIST SP 800-57 (Key Management)
- FIPS 203 (ML-KEM)
- FIPS 204 (ML-DSA)
- FIPS 205 (SLH-DSA)
- NIST IR 8547 (PQC Transition, final October 2026)
- NIST SP 800-57 Part 1 Rev. 6 (Initial Public Draft): ML-KEM-aware cryptoperiods
- RFC 9180 (HPKE) and RFC 10024 (TLS hybrid groups)
- CNSA 2.0 (NSA FAQ v2.2 for NSS)
- EO 14412 & OMB M-26-15 (US federal civilian) and EU PQC Roadmap v1.1
- FIPS 140-3 (CMVP) and FIPS 140-2 Historical transition (September 2026)
- KMIP v3.0 draft and KMIP 2.1 (OASIS Key Management Interoperability Protocol)
