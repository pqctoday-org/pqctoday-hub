// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the PKIWorkshop module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'pki-workshop',
  version: '1.1.1',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-27',

  standards: [
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('RFC 5280'),
    getStandard('RFC-6960'),
    getStandard('IETF RFC 8555'),
    getStandard('RFC 9881'),
    getStandard('RFC-9763'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NIST IR 8547'),
    getStandard('RFC 8017'),
    // DECLARED 2026-08-23: this module names SP 800-131A for algorithm transition guidance and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-131A" against a row filed as NIST-SP-800-131A-Rev3.
    getStandard('NIST-SP-800-131A-Rev3'),
    // DECLARED 2026-08-23: this module names "RFC 2986" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-2986-PKCS-10-Certification-Request-Syntax-Specification'),
    // DECLARED 2026-08-23: this module names "RFC 5480" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 5480'),
    // DECLARED 2026-08-23: this module names "RFC 6066" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-6066-Transport-Layer-Security-TLS-Extensions-Extension-D'),
    // DECLARED 2026-08-23: this module names "RFC 9909" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-9909'),
    getStandard('RFC-8410'),
    getStandard('RFC 9810'),
    getStandard('RFC-9935'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('Codes-for-the-representation-of-names-of-countries-and-their'), // m-pki-workshop: ISO 3166-1
    getStandard('Electronic-Signatures-and-Infrastructures-ESI-Certificate-Pr'), // m-pki-workshop: ETSI EN 319 412-2
    getStandard('RFC 4514'), // m-pki-workshop: RFC 4514 (obsoletes RFC 2253)
    getStandard('Network-Domain-Security-NDS-Authentication-Framework-AF'), // m-pki-workshop: 3GPP TS 33.310
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC-9964'),
    getStandard('RFC-7638'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('draft-ietf-plants-merkle-tree-certs'),
    getStandard('draft-ietf-lamps-pq-composite-kem-24'),
    getStandard('draft-bonnell-lamps-chameleon-certs-07'),
    getStandard('NSA CNSA 2.0'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('CA-Browser-Forum-Baseline-Requirements-for-TLS-Server-Certif'),
    getStandard('PKCS11-V32-OS-OASIS'),
    getStandard('BSI TR-02102-1'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('A-look-at-the-latest-post-quantum-signature-standardization'),
    getStandard('CAB-Forum-SC-081v3'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cloudflare-MTC-Blog'),
    getStandard('Commercial-National-Security-Algorithm-CNSA-Suite-2-0-Profil'),
    getStandard('Cryptographic-Algorithm-Plans-and-Recommendations-Let-s-Encr'),
    getStandard('ETSI-TS-119-312-V2-2-1-Electronic-Signatures-and-Trust-Infra'),
    getStandard('FIPS 203'),
    getStandard('IETF-RFC-7030-EST'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST-SP-800-63-3'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('OpenJDK-JEP-497-ML-DSA'),
    getStandard('Post-Quantum-Cryptography-Recommendations-for-TLS-based-Appl'),
    getStandard('RFC 8554'),
    getStandard('RFC 9794'),
    getStandard('RFC 9882'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-9955-Hybrid-Signature-Spectrums'),
    getStandard('RFC-9958'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('WebPKI PQC Timeline'),
    getStandard('draft-celi-wiggers-tls-authkem-08'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('RSA-4096'),
    getAlgorithm('SLH-DSA-SHA2-128f'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('SLH-DSA-SHA2-192f'),
    getAlgorithm('SLH-DSA-SHA2-192s'),
    getAlgorithm('SLH-DSA-SHA2-256f'),
    getAlgorithm('SLH-DSA-SHA2-256s'),
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    {
      label: CNSA_MANDATE_LABEL,
      year: CNSA_2_0.networkingExclusive,
      source: 'CNSA 2.0',
    },
  ],

  narratives: {
    rsa2048Size: '1.0 KB',
    ecdsaP256Size: '675 B',
    mlDsa65Size: '5,795 B',
    ecdsaMinSigSize: '72 B',
    // ML-DSA-44 leaf + intermediate (2 × 1,312 B keys) + 3 × 2,420 B signatures
    // (2 certificate signatures + CertificateVerify), no SCTs or metadata
    chainGrowthSize: '9.9 KB',
  },
}
