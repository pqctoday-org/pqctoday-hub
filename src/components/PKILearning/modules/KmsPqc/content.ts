// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the KmsPqc module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'
import { citedStandards } from '../trustHardwareCitations'

export const content: ModuleContent = {
  moduleId: 'kms-pqc',
  version: '1.1.0',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('NIST SP 800-227'), // hybrid combiner + KEM recommendations, cited throughout
    // PKCS#11 v3.2 adds the C_EncapsulateKey/C_DecapsulateKey mechanisms the live
    // HSM demo (EnvelopeEncryptionDemo) calls for the ML-KEM envelope flow.
    getStandard('PKCS11-V32-OS-OASIS'),
    // Governs the HKDF salt/derivation step (cited "SP 800-56C Rev 2 §4.1") that
    // turns the ML-KEM shared secret into a wrapping key.
    getStandard('NIST-SP-800-56C-R2'),
    // AES-GCM wrap mechanism option, cited with IV/tag guidance (§5.2.1.1, §8).
    getStandard('NIST-SP-800-38D'),
    // AES-KW — default DEK wrap mechanism in the envelope encryption demo.
    getStandard('RFC 3394'),
    // AES-KWP — alternate wrap mechanism for non-block-aligned key lengths.
    getStandard('IETF RFC 5649'),
    // HKDF — derives the wrapping key from the KEM shared secret and combines
    // classical + PQC secrets in the hybrid combiner modes.
    getStandard('RFC 5869'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('CSA-PQC-Guide-2025'),
    getStandard('KMIP-V2-1-OASIS'),
    getStandard('NIST IR 8547'),
    getStandard('NIST-SP-800-210-General-Access-Control-Guidance-for-Cloud-Sy'),
    getStandard('RFC 8017'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module names SP 800-57 Part 1 for key-management guidance. Cites REVISION 5, which is the
    // Final publication — Rev 6 exists in the catalogue but its own cover page reads
    // "Initial Public Draft" and cited nothing for it.
    getStandard('NIST-SP-800-57-Pt1-R5'),
    // DECLARED 2026-08-23: this module names "SP 800-108" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-108-R1'),
    // DECLARED 2026-08-23: this module names "SP 800-38F" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-38F-Recommendation-for-Block-Cipher-Modes-of-Ope'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('NSA CNSA 2.0 FAQ'), // pt-envelope-encrypt: January 1, 2027
    getStandard('Chosen-Ciphertext-Attacks-Against-Protocols-Based-on-the-RSA'), // m-kms-pqc: 1998; pt-envelope-encrypt: 1998
    getStandard('Key-encapsulation-mechanisms'), // m-kms-pqc: 1,120 bytes
    // Key exchange with a third-party HSM or KMS (November 2026). Each id backs the sentence of the
    // same name in KmsPqcIntroduction; the AWS, Google and Azure pages are held in the Library.
    getStandard('AWS-KMS-Post-Quantum-Keys'),
    getStandard('AWS-KMS-ML-KEM-Launch-2026-10'),
    getStandard('AWS-KMS-Import-Wrapping-Keys'),
    getStandard('AWS-KMS-API-Decapsulate'),
    getStandard('AWS-KMS-API-Encapsulate'),
    getStandard('AWS-KMS-API-GenerateDataKeyPair'),
    getStandard('AWS-KMS-Hybrid-PQ-TLS'),
    getStandard('AWS-PQ-Readiness-Confidentiality'),
    getStandard('Google-Cloud-KMS-Quantum-Safe-Key-Import'),
    getStandard('Google-Cloud-KMS-Key-Import'),
    getStandard('Google-Cloud-KMS-Release-Notes'),
    getStandard('Azure-Key-Vault-BYOK-Specification'),
    getStandard('Azure-Managed-HSM-BYOK'),
    // The migration runbook's Vault commands follow HashiCorp's Transit API; the provider
    // lifecycle and KMIP-explorer examples run OpenBao 2.7.2 Transit commands.
    getStandard('HashiCorp-Vault-Transit-API'),
    getStandard('OpenBao-Transit-Secrets-Engine'),
    // HPKE (RFC 9180) is the wrapping format of Google's quantum-safe import; RFC 10024 names the
    // TLS hybrid groups the lesson separates from the KMS key-wrap combiners.
    getStandard('RFC 9180'),
    getStandard('RFC-10024'),
    // ML-KEM-aware cryptoperiods in the draft revision; Revision 5 stays the final publication.
    getStandard('NIST-SP-800-57-Pt1-R6'),
    // CMVP implementation guidance for ML-KEM and hybrid schemes in the approved mode.
    getStandard('NIST-FIPS140-3-IG-PQC'),
    // Enterprise key escrow & recovery section (keyEscrowSection.ts) active Library sources:
    getStandard('PCI-PIN-v3-1-ROC-Reporting-Template'),
    getStandard('NIST-SP-800-152'),
    getStandard('NIST-SP-800-131A-Rev3'),
    getStandard('RFC-9936'),
    // Interim PQC key-wrapping around classical HSM operations (v3.0; v2.1 is superseded).
    // Release 4.202 trust-hardware changes: the Library rows the new statements come from.
    ...citedStandards('kms-pqc'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('BSI TR-02102-1'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Commercial-National-Security-Algorithm-CNSA-Suite-2-0-Profil'),
    getStandard('ESAs-JC-2023-86-Final-report-on-draft-RTS-on-ICT-risk-manage'),
    getStandard('ETSI-GR-QSC-004'),
    getStandard('EU-BSI-PQC-Joint-Statement-2024'),
    getStandard('Key-Management-Interoperability-Protocol-Specification-Versi'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST SP 800-66'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 9629'),
    getStandard('RFC 9794'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-connolly-cfrg-xwing-kem-11'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ECDSA P-384'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-3072'),
    getAlgorithm('RSA-4096'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('SLH-DSA-SHA2-192s'),
    getAlgorithm('SLH-DSA-SHA2-256s'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    {
      // Matches ENTERPRISE_SCENARIO.complianceDeadlines' "CNSA 2.0 (NSA)" row,
      // rendered in both KmsPqcIntroduction and KmsRotationPlanner.
      label: 'CNSA 2.0 required in new NSS acquisitions',
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    {
      label: 'NIST: deprecate quantum-vulnerable public-key crypto (RSA, ECC)',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547',
    },
    {
      // Current FAQ v2.2 general NSS algorithm mandate.
      label: 'CNSA 2.0 algorithms mandated for NSS unless otherwise noted',
      year: CNSA_2_0.networkingExclusive,
      source: 'CNSA 2.0',
    },
    {
      label: 'NIST: disallow all classical public-key crypto',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547',
    },
  ],

  narratives: {
    primaryHybridCombiner: 'X25519MLKEM768',
    mlKemPrivateKeySize: '2,400 B',
    hybridCertOverhead: '2,017 B',
    workshopSummary:
      'Seven interactive steps: (1) Key Hierarchy Designer; (2) Envelope Encryption Demo (ML-KEM vs. RSA-OAEP); (3) Hybrid Key Wrapping; (4) KMS Rotation Planner; (5) KMIP Protocol Explorer and Migration Runbook; (6) AWS Policy Lab; (7) Cloud KMS Key Exchange (classical RSA vs. HPKE import simulation).',
    relatedStandards:
      'FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), NIST SP 800-227 (KEM recommendations), NIST SP 800-57 Part 1 (Rev. 5 final; Rev. 6 IPD), NIST IR 8547 (final Oct 2026), NSA CNSA 2.0 FAQ v2.2 (NSS), EO 14412 & OMB M-26-15 (US federal civilian), EU PQC Roadmap v1.1, FIPS 140-3 (CMVP; FIPS 140-2 Historical Sept 2026), PKCS#11 v3.2 (OASIS Standard, June 2026), KMIP 2.1 / v3.0 draft, RFC 9180 (HPKE), RFC 10024.',
  },
}
