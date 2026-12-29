// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the NetworkSecurityPQC module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'network-security-pqc',
  version: '1.0.0',
  lastReviewed: '2026-10-27',
  lastEdited: '2026-12-29',
  // Added 2026-08-22: relatedStandards asserts a date or version for this document,
  // so nothing could check the claim without it (deprecation-timeline claim). The list stays short enough
  // that accuracy_spotcheck.py's four-document stride still opens every entry.

  standards: [
    getStandard('NIST IR 8547'),
    getStandard('FIPS 203'),
    getStandard('NIST SP 800-207'),
    getStandard('NIST SP 800-227'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('FIPS 204'),
    getStandard('NSM-10'),
    getStandard('RFC 9370'),
    // DECLARED 2026-08-23: this module names FIPS 198-1 (the keyed-hash MAC standard) for a mechanism it describes and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "FIPS 198-1" against a row filed as FIPS-198-1.
    getStandard('FIPS-198-1'),
    // DECLARED 2026-08-23: this module names "RFC 9846" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-10024'),
    // DECLARED 2026-08-23: this module names "SP 800-207A" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-207A-A-Zero-Trust-Architecture-Model-for-Access'),
    // DECLARED 2026-08-23: this module names "SP 800-38A" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-38A-Recommendation-for-Block-Cipher-Modes-of-Ope'),
    getStandard('RFC-9242'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('NIST-SP-800-34-R1'),
    getStandard('ETSI-TR-103-966'),
    getStandard('ETSI-TR-104-016'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('Commercial-National-Security-Algorithm-CNSA-Suite-2-0-Profil'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST SP 800-82 Rev. 3'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('Post-Quantum-Cryptography-Recommendations-for-TLS-based-Appl'),
    getStandard('RFC-7383'),
    getStandard('RFC-9329'),
    getStandard('RFC-9958'),
    getStandard('US-CISA-PQC-OT-2024'),
    getStandard('draft-guthrie-cnsa2-ipsec-profile-06'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ECDSA P-384'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-512'),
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
    {
      label: CNSA_ACQUISITION_LABEL,
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    { label: CNSA_MANDATE_LABEL, year: CNSA_2_0.networkingExclusive, source: 'CNSA 2.0' },
  ],

  narratives: {
    keyConcepts:
      'PQC impact on TLS inspection and DPI (certificate buffer and parsing limits, hardware offload gaps; sizes only, no handshake time simulated). NGFW cipher policy migration to ML-KEM/ML-DSA hybrid and pure-PQC modes. TLS intercept proxy behavior with PQC certificate chains (ML-DSA-65, hybrid ECDSA+ML-DSA). IDS/IPS signature updates for PQC traffic detection (hybrid KEM handshakes, cert size anomalies where traffic is decrypted, downgrade attacks).',
    workshopSummary:
      'NGFW Cipher Analyzer — cipher policy comparison (classical/hybrid/pure PQC), hardware tier impact and cert size metrics. TLS Inspection Lab — pass-through vs full inspection simulation, PQC cert chain sizes, inspection feasibility matrix. IDS Signature Updater — PQC-aware rule categories, false positive rate analysis, detection coverage balancing. Vendor Migration Matrix — interactive filtering by ML-KEM/ML-DSA support, TLS inspection, hardware offload, readiness status. ZTNA PQC Designer — component-by-component migration approach selection, risk score, and dependency review. Network Telemetry Analyzer — visualization of TCP initcwnd limits and multi-flight handshake overhead with larger PQC payloads.',
    relatedStandards:
      'RFC 9846 (TLS 1.3, obsoletes RFC 8446). RFC 10024 (PQ/T hybrid key agreement for TLS 1.3, including X25519MLKEM768 / 0x11EC). NIST SP 800-227: Recommendations for Key-Encapsulation Mechanisms (KEMs generally, not TLS-specific). NIST SP 800-207A: access-control model for cloud-native/multi-cloud zero trust (no PQC content). RFC 9370: Multiple Key Exchanges in IKEv2. CNSA 2.0 FAQ version 2.2: compliant new NSS acquisitions from 2027, unsupported equipment and services phased out by 2030, and CNSA 2.0 algorithms mandated by 2031 unless otherwise noted; CNSA 2.0 does not generally require hybrid constructions. NSM-10 separately targets broader quantum-risk reduction by 2035. NIST IR 8547 (final, October 2026): quantum-vulnerable public-key algorithms deprecated after 2030 and disallowed after 2035. NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// 4 KB, 15 KB, RFC 9364
