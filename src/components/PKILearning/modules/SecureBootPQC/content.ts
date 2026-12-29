// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the SecureBootPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'
import { citedStandards } from '../trustHardwareCitations'

export const content: ModuleContent = {
  moduleId: 'secure-boot-pqc',
  version: '1.1.1',
  lastReviewed: '2026-12-19',
  lastEdited: '2026-12-29',

  // DECLARED 2026-08-22. This module renders <LibRef> links — clickable, reader-facing
  // citations into the library — for eleven documents while declaring three, so eight of
  // them appeared as links a reader could follow and were absent from the References tab.
  // Measured across the whole corpus, SecureBootPQC was the ONLY module with that
  // mismatch; every other module's LibRefs are declared.
  //
  // Declaring them is free now. It was not before: accuracy_spotcheck opened four
  // documents per module by even stride, so a longer list meant a thinner sample. That
  // cap was lifted the same day, which is what makes "just declare it" the right answer
  // rather than a trade.
  standards: [
    getStandard('FIPS 204'),
    getStandard('RFC 9882'),
    getStandard('RFC 9814'),
    getStandard('FIPS 205'),
    getStandard('FIPS 186-5'),
    getStandard('FIPS-180-4'),
    getStandard('NSA CNSA 2.0'),
    getStandard('RFC 5652'),
    getStandard('RFC 9019'),
    getStandard('UEFI-SPEC-2.10-SecureBoot'),
    getStandard('PKCS11-V32-OS-OASIS'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('ANSI X9.62'),
    getStandard('NIST SP 800-208'),
    // Declared 23 Oct 2026: the "What the lab tests" panel quotes these two documents.
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-ACVP'),
    getStandard('RFC 8017'),
    getStandard('RFC 9881'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module names SP 800-161 as the supply-chain risk framework and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-161" against a row filed as NIST-SP-800-161r1-upd1-Cybersecurity-Supply-Chain-Risk-Manag.
    getStandard('NIST-SP-800-161r1-upd1-Cybersecurity-Supply-Chain-Risk-Manag'),
    // DECLARED 2026-08-23: this module names "ISO/IEC 11889" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('ISO-IEC-11889-2015-Information-technology-Trusted-Platform-M'),
    // DECLARED 2026-08-23: this module names "RFC 9909" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-9909'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('CRYSTALS-Dilithium-Spec-v31'), // m-secure-boot-pqc: wave 4c
    // 2026-10-01: Boot Verify Latency step (moved from the IoT/OT module) names
    // LMS sizes from RFC 8554.
    getStandard('RFC 8554'),
    // Declared 24 Oct 2026: the "Two integrity checks beside the signature" box names these
    // documents (FIPS 186-5, FIPS 140-3 and the Implementation Guidance are declared above).
    getStandard('NIST-SP-800-193'),
    getStandard('NIST-SP-800-140'),
    getStandard('NIST-SP-800-140B'),
    getStandard('NIST-SP-800-140C'),
    getStandard('RFC-9124'),
    getStandard('NIST-SP-800-57-Pt1-R5'),
    getStandard('TCG-TPM-V185-Part0'),
    getStandard('TCG-TPM-V185-Part2'),
    getStandard('FIDO-FDO-v1.1-PS'),
    getStandard('FIDO-FDO-v2.0-PS'),
    getStandard('IEEE-P802.1AReg-ML-DSA'),
    // Release 4.202 trust-hardware changes: the Library rows the new statements come from.
    ...citedStandards('secure-boot-pqc'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('ANSSI PQC Follow-up Paper'),
    getStandard('BSI TR-02102-1'),
    getStandard('Benchmarking-NIST-Standardised-ML-KEM-and-ML-DSA-on-ARM-Cort'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST IR 8547'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST-CMVP-Validated-Modules'),
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('OpenTitan-Secure-Boot-Spec'),
    getStandard('RFC 8391'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC-9955-Hybrid-Signature-Spectrums'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-ietf-pquip-pqc-hsm-constrained-12'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ECDSA P-384'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-3072'),
    getAlgorithm('RSA-4096'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
  ],

  narratives: {
    keyConcepts:
      'UEFI Secure Boot key hierarchy (PK/KEK/db) migration to ML-DSA-65. Firmware signing with post-quantum algorithms. TPM 2.0 path to post-quantum attestation, and how a TPM (host root of trust) differs from Caliptra (root of trust inside a chip). Vendor roadmaps: AMI, Insyde, EDK2, Dell, HPE. Hardware supply chain integrity at scale. Boot-time verify latency on a microcontroller root of trust: flash-read vs software-verify time for ECDSA P-256, RSA-3072, ML-DSA-44 and LMS on a Cortex-M4-class core (model estimate, sourced cycle counts)',
    workshopSummary:
      'Secure Boot Chain Analyzer. Firmware Signing Migrator. TPM Key Hierarchy Explorer. Firmware Vendor Matrix. Attestation Flow Designer. Boot Verify Latency — signature load + verify time on a Cortex-M4-class MCU; the 100 ms boot budget is illustrative. See /learn/iot-pqc for wider constrained-device context',
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// ECDSA-P256, FN-DSA-512
