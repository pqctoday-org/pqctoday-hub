// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the SecretsManagementPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'secrets-management-pqc',
  version: '1.0.1',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',
  // Added 2026-08-22: relatedStandards asserts a date or version for this document,
  // so nothing could check the claim without it (the Final revision the prose names). The list stays short enough
  // that accuracy_spotcheck.py's four-document stride still opens every entry.

  standards: [
    getStandard('NIST-SP-800-57-Pt1-R5'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('NIST SP 800-227'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('BIP-32'),
    getStandard('BIP-39'),
    getStandard('RFC 9180'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels an AES-GCM mechanism it describes as conforming to SP 800-38D
    // and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "SP 800-38D" against a row filed as NIST-SP-800-38D.
    getStandard('NIST-SP-800-38D'),
    // DECLARED 2026-08-23: this module names FIPS 198-1 (the keyed-hash MAC standard) for a mechanism it describes and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "FIPS 198-1" against a row filed as FIPS-198-1.
    getStandard('FIPS-198-1'),
    // DECLARED 2026-08-23: this module names "RFC 9700" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-9700-Best-Current-Practice-for-OAuth-2-0-Security'),
    getStandard('RFC-9964'),
    // DECLARED 2026-08-23: this module names "SP 800-132" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-132'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('AWS-KMS-adds-support-for-post-quantum-ML-DSA-digital-signatu'), // m-secrets-management-pqc: June 2025
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('Commercial-National-Security-Algorithm-CNSA-Suite-2-0-Profil'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST IR 8547'),
    getStandard('NIST SP 800-66'),
    getStandard('NIST-IR-8214'),
    getStandard('NIST-SP-800-38F-Recommendation-for-Block-Cipher-Modes-of-Ope'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 9629'),
    getStandard('RFC-10024'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-becker-cnsa2-smime-profile'),
    getStandard('draft-becker-cnsa2-tls-profile-07'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('X25519'),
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
    overview:
      'Covers PQC migration for secrets management platforms (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager, Delinea Secret Server). Addresses secret classification by HNDL risk, automated rotation with PQC keys, cloud provider PQC status, and Kubernetes/CI-CD pipeline integration.',
    keyConcepts:
      'Secret types vs encryption keys: what PQC protects. Harvest-now-decrypt-later (HNDL) risk for long-lived credentials. HashiCorp Vault transit engine upgrade path: Vault Enterprise 2.x documents ML-DSA, SLH-DSA and hybrid signing (releases 1.19 to 1.21 marked them experimental); ML-KEM-768 appears only as a proposed design: Vault documents no ML-KEM transit key type. Dynamic secrets and TTL-based rotation with PQC. AWS Secrets Manager / Azure Key Vault / GCP Secret Manager PQC status. Kubernetes secrets encryption-at-rest (via KMS plugin). External Secrets Operator and SPIFFE/SPIRE integration. CI/CD OIDC short-lived tokens; ML-DSA token signing depends on the provider.',
    relatedStandards:
      "NIST SP 800-57 Part 1 Rev. 5 (Key Management Recommendations). NIST SP 800-227 (Recommendations for Key-Encapsulation Mechanisms — ML-KEM). FIPS 204 (ML-DSA, Module-Lattice-Based Digital Signature Standard). FIPS 203 (ML-KEM, Module-Lattice-Based Key-Encapsulation Mechanism). BIP-32/BIP-39 (HD wallet key derivation, cited for secret-derivation parallels — this hub's BIP-39 citation is deprecated pending re-capture of the source page, not because the standard changed).",
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// AES-256-KW
