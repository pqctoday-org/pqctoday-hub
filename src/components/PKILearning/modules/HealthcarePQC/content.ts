// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the HealthcarePQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'healthcare-pqc',
  version: '1.0.2',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('NIST SP 800-111'),
    getStandard('NIST SP 800-66'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NIST IR 8547'),
    // DECLARED 2026-08-23: this module labels an AES-GCM mechanism it describes as conforming to SP 800-38D
    // and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "SP 800-38D" against a row filed as NIST-SP-800-38D.
    getStandard('NIST-SP-800-38D'),
    // DECLARED 2026-08-23: this module names "ISO/IEC 19794" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('ISO-IEC-19794-2-2011-Biometric-data-interchange-formats-Part'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('FDA-Cybersecurity-in-Medical-Devices-Premarket-Guidance-2023'), // m-healthcare-pqc: current edition 3 February 2026 (first issued September 2023)
    getStandard('IEC-62443-4-2-2019-Security-for-industrial-automation-and-co'), // m-healthcare-pqc: IEC 62443-4
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('ICS-Medical-Advisory-ICSMA-17-241-01-Abbott-Laboratories-Acc'), // m-healthcare-pqc: wave 4c
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'), // m-healthcare-pqc: TLS 1.3 for telehealth and FHIR API transport
    getStandard('RFC-10024'), // m-healthcare-pqc: ML-KEM hybrid key agreement for TLS 1.3
    getStandard('ONC-Health-IT-Certification-Criterion-170-315-d-7-End-User-D'), // m-healthcare-pqc: ONC certification, end-user device encryption
    getStandard('ONC-Health-IT-Certification-Criterion-170-315-d-8-Integrity'), // m-healthcare-pqc: ONC certification, integrity
    getStandard('ONC-Health-IT-Certification-Criterion-170-315-d-9-Trusted-Co'), // m-healthcare-pqc: ONC certification, trusted connection
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST-SP-1800-8'),
    getStandard('NIST-SP-800-193'),
    getStandard('NIST-SP-800-63B-4'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('RFC 9881'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC-9909'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('SMART-App-Launch'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('draft-ietf-pquip-pqc-hsm-constrained-12'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDH P-384'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ECDSA P-384'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-4096'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    {
      label: 'NIST IR 8547: quantum-vulnerable public-key cryptography deprecated after 2030',
      year: 2030,
      source: 'NIST IR 8547',
    },
    {
      label: 'NIST IR 8547: quantum-vulnerable public-key cryptography disallowed after 2035',
      year: 2035,
      source: 'NIST IR 8547',
    },
  ],

  narratives: {
    overview:
      'Intermediate-level module (60 min, 5 workshop steps) covering post-quantum cryptography migration for the healthcare industry — a sector with the highest density of irreplaceable biometric data, long data retention requirements (PHI, genomic records), life-critical medical device security, and complex regulatory obligations under HIPAA, GDPR Article 9, and FDA cybersecurity guidance.',
    keyConcepts:
      'Biometric data profiles and irreplaceability: Healthcare holds uniquely irreplaceable biometric data — unlike passwords, biometrics cannot be rotated when compromised. PQC protection priority is driven by replaceability and lifetime sensitivity: Fingerprint (512 B template, irreplaceable — unique ridge patterns, recommend ML-KEM-768 + ML-DSA-65). Iris (256 B template, irreplaceable — stable for life, unique per person, ML-KEM-768 + ML-DSA-65).',
    workshopSummary:
      'BiometricVaultAssessor — Inventory biometric data types by replaceability tier, template size, and storage system; map each to recommended ML-KEM/ML-DSA variant; calculate harvest-now-decrypt-later exposure from record count, template size and a selectable CRQC year. PharmaIPCalculator — compare key-protection paths and the value tied to the vulnerable path for fictional compounds. PatientPrivacyMapper — map HNDL windows for pediatric, genomic and other patient data categories. DeviceSafetySimulator — evaluate attack scenarios and PQC feasibility on constrained medical devices. HospitalMigrationPlanner — prioritize seven hospital layers, estimate illustrative budgets and compare against compliance milestones.',
    relatedStandards:
      'HIPAA Security Rule (45 CFR Part 164) — encryption of electronic PHI as an addressable specification, and administrative safeguards. GDPR Articles 9, 17, 32 — Special category data, Right to Erasure, technical security measures. FDA Cybersecurity in Medical Devices guidance (current edition 3 February 2026, first issued September 2023) — nonbinding recommendations for the cybersecurity information in premarket submissions, including a cybersecurity management plan for vulnerabilities found after release; FD&C Act section 524B sets the mandatory cybersecurity documentation for cyber devices. IEC 62443-4-2 — Security for Industrial Automation and Control Systems: Component Requirements. HL7 FHIR R4/R5 — Fast Healthcare Interoperability Resources (API security). TLS 1.3 (RFC 9846) and hybrid ML-KEM key agreement for TLS 1.3 (RFC 10024) — telehealth and FHIR API transport. ONC health IT certification criteria § 170.315(d)(7)–(d)(9) — encryption, integrity and trusted connection for certified EHR software; they name no post-quantum algorithm.',
  },
}
