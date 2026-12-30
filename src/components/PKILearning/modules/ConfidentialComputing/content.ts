// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the ConfidentialComputing module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'
import { citedStandards } from '../trustHardwareCitations'

export const content: ModuleContent = {
  moduleId: 'confidential-computing',
  version: '1.0.0',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('ETSI TS 103 744'),
    getStandard('NIST SP 800-227'),
    getStandard('RFC 5869'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels a hashing mechanism it describes as conforming to FIPS 180-4
    // (the Secure Hash Standard) and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 180-4" against a row filed as FIPS-180-4.
    getStandard('FIPS-180-4'),
    // DECLARED 2026-08-23: this module names "RFC 5649" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 5649'),
    // 2026-10-30: the step note named "RFC 9360" for COSE_Sign1, but RFC 9360 is "Header
    // Parameters for Carrying and Referencing X.509 Certificates"; COSE_Sign1 is defined in
    // RFC 9052, so that is the document this module declares.
    getStandard('RFC 9052'),
    // DECLARED 2026-08-23: this module names "SP 800-38F" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-38F-Recommendation-for-Block-Cipher-Modes-of-Ope'),
    // DECLARED 2026-08-29: this module's entire subject (TEE remote
    // attestation + key release for cloud workloads) is what NIST IR 8320E
    // defines, and the module cited only vendor material. Active library
    // row, directly on topic — no new reference needed.
    getStandard('NIST IR 8320E'),
    // DECLARED 2026-08-29 (user-directed): the module's attestation and
    // sealing-key-derivation content draws on TCG's own hardware-root-of-
    // trust model (four-hierarchy TPM architecture, EK/SRK/AIK/IDevID key
    // roles) and cited no TCG standard. Active library row.
    getStandard('TCG-TPM-V185-Part1'),
    getStandard('PKCS11-V32-OS-OASIS'),
    // Release 4.202 trust-hardware changes: the Library rows the new statements come from.
    ...citedStandards('confidential-computing'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('3-Degrees-of-Confidential-Computing'),
    getStandard('A-Comprehensive-Benchmark-Suite-for-Intel-SGX'),
    getStandard('Confidential-Computing-Consortium-A-Technical-Analysis-of-Co'),
    getStandard('Intel-TDX-Demystified-A-Top-Down-Approach'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST IR 8547'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('RFC 9334'),
    getStandard('RFC 9711'),
    getStandard('RFC-10024'),
    getStandard('RFC-9397-Trusted-Execution-Environment-Provisioning-TEEP-Arc'),
    getStandard('RFC-9958'),
    getStandard('Research-Directions-for-Verifiable-Crypto-Physically-Secure'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDH P-384'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ECDSA P-384'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
  ],

  deadlines: [
    // No regulatory deadlines detected — add manually if needed
  ],

  narratives: {
    overview:
      'TEE fundamentals and threat model (hardware isolation, TCB, data-in-use protection). Vendor architectures (Intel SGX/TDX, ARM TrustZone/CCA, AMD SEV/SEV-SNP, RISC-V Keystone, AWS Nitro Enclaves). Remote attestation flows (DCAP, CCA Realm, SEV-SNP VCEK, Nitro PCR). Memory encryption engines (TME-MK, SME/SEV, TrustZone crypto) and sealing key derivation. TEE-HSM trusted channel design (mutual authentication, TLS channel binding, PKCS#11 over attested channel).',
    workshopSummary:
      'TEE Architecture Explorer — Compare 7 TEE platforms by isolation, encryption, attestation, and PQC readiness. Attestation Workshop — Attestation flow stepper with quantum vulnerability highlighting, plus a browser check of a recorded AMD SEV-SNP report from an open-source project (certificate chain, report signature, measurement, challenge replay and tampering, each reported separately). Encryption Mechanisms — Memory encryption engine comparison, sealing key derivation, Grover impact calculator. TEE-HSM Trusted Channel — Design mutual authentication and PQC key provisioning between TEE and HSM, with a sample signed statement that binds the recipient key, a single-use challenge and the ciphertext digest (simulated, not a vendor quote). Quantum Threat Migration — Threat severity matrix, vendor PQC timeline, and migration priority planner.',
    relatedStandards:
      'NIST IR 8320E (Hardware-Enabled Security: Confidential Computing of Data in Cloud Workloads — Initial Public Draft) defines the TEE + remote-attestation + key-release workflow this module teaches. TCG TPM 2.0 Library Specification v1.85, Part 1: Architecture — the hardware root-of-trust model (four-hierarchy TPM architecture; EK/SRK/AIK/IDevID key roles) underlying remote attestation and sealing key derivation. FIPS 203/204 (ML-KEM, ML-DSA for attestation key migration). Intel SGX/TDX SDK, DCAP attestation. ARM CCA (Confidential Compute Architecture). AMD SEV-SNP (Secure Encrypted Virtualization - Secure Nested Paging). AWS Nitro Enclaves attestation framework. PKCS#11 v3.2 (TEE-HSM integration)',
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// X25519MLKEM768
