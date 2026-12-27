// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the Decommissioning & Program Closure module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'verification-closure',
  lastReviewed: '2026-10-28',
  version: '1.1.1',
  lastEdited: '2026-12-27',

  // CORRECTED 2026-08-23. This read that NCSC-UK's 2028/2031/2035 targets and ISO/IEC
  // 27001 "have no ACTIVE library row to cite". Both halves were wrong by the time it was
  // acted on: UK-NCSC-Migration-Timelines-2025 has been active all along and its cached PDF
  // carries the targets verbatim ("By 2028 ... Carry out a full discovery exercise", "By 2031
  // Carry out your early, highest-priority PQC migration activities", "By 2035 Complete
  // migration to PQC of all your systems"), and ISO-IEC-27001-2022 was reactivated the same
  // day — it had been hidden under a no-record-without-proof policy that a standard ISO sells
  // can never satisfy. A note explaining why something is uncitable goes stale silently; the
  // spot-check flagged the NCSC claim as resting on no sampled evidence, which is what
  // surfaced it. The AIVD/CWI/TNO Handbook genuinely has no row and stays prose-only.
  standards: [
    getStandard('NIST IR 8547'),
    getStandard('ETSI TR 103 619'),
    getStandard('ETSI-TR-104-016'),
    getStandard('NIST CSWP 48'),
    getStandard('NIST SP 800-37'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NIST SP 800-53'),
    // DECLARED 2026-08-23: this module names SP 800-131A for algorithm transition guidance and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-131A" against a row filed as NIST-SP-800-131A-Rev3.
    getStandard('NIST-SP-800-131A-Rev3'),
    // DECLARED 2026-08-23: this module names "ISO/IEC 27001" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('ISO-IEC-27001-2022'),
    // DECLARED 2026-08-23: the module states NCSC-UK's 2028/2031/2035 phased targets to a
    // reader. Verified against this row's own cached PDF before declaring.
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('ACVP-ML-DSA-JSON-Specification'),
    getStandard('ACVP-ML-KEM-JSON-Specification'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('ESAs-JC-2023-86-Final-report-on-draft-RTS-on-ICT-risk-manage'),
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('FIPS-200-Minimum-Security-Requirements-for-Federal-Informati'),
    getStandard('HHS-HIPAA-Security-Rule-NPRM-2025'),
    getStandard('NIST NCCoE SP 1800-38B'),
    getStandard('NIST SP 800-88'),
    getStandard('NIST-CMVP-MIP-List'),
    getStandard('NIST-CMVP-Validated-Modules'),
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-SP-800-57-Pt1-R5'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 4998'),
    getStandard('RFC 5280'),
    getStandard('RFC 9794'),
    getStandard('RFC 9881'),
    getStandard('RFC-10024'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('UK-BoE-PRA-FCA-Quantum-Effective-Practices-2026'),
  ],

  algorithms: [
    getAlgorithm('RSA-2048'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
  ],

  deadlines: [
    {
      label: 'Classical PKC (112-bit security and up) deprecated',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547',
    },
    {
      label: 'Classical PKC disallowed',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547',
    },
  ],

  narratives: {
    overview:
      'The end of a PQC migration is two distinct jobs that are routinely neglected: decommissioning the classical cryptography on a defensible schedule, and closing the program into business-as-usual. The schedule comes from the deprecation timeline (NIST IR 8547, final October 2026: deprecate quantum-vulnerable public-key at 112-bit security and up after 2030, disallow after 2035; alongside EO 14412 & OMB M-26-15 for federal civilian high value assets and high impact systems (the memo’s 2030 and 2031 phases also cover systems with highly sensitive data and others an agency finds particularly vulnerable; the EO also directs a proposed FAR contractor rule), CNSA 2.0 FAQ v2.2 for NSS, and EU PQC Roadmap v1.1 with DORA/NIS2 risk-management duties), executed via an inventory→plan→execute lifecycle drawn from ETSI TR 103 619 and TR 104 016 (ETSI TC CYBER) and the separate AIVD/CWI/TNO PQC Migration Handbook (2nd ed., 2024).',
    verification:
      'A system is "migrated" when its behavior shows it — the handshake negotiates ML-KEM, the certificate and handshake signature use ML-DSA, and classical-only fallback is verified removed — not when a change ticket or vendor marketing sheet says so. Distinguish ACVP algorithm conformance from active CMVP FIPS 140-3 module validation. This evidence-by-observed-behavior standard and the estate-scale sampling approach are practitioner guidance; NIST CSWP 48 (draft) maps the NCCoE project\'s discovery/inventory and interoperability/performance capabilities to CSF 2.0 and SP 800-53, and is not a test of retirement.',
    closure:
      "Close deliberately: define closure criteria in advance, accept residual risk with a named owner and re-evaluation date, and hand the standing capabilities (the cryptographic inventory (CBOM), continuous discovery, regular vendor reviews, security operations center (SOC) detection rules, key risk indicators (KRIs) and crypto-agility) to permanent owners with an archived evidence dossier. Distinguish business services (such as an archiving and retrieval service) from protected data assets (long-lived records). The generic governance hooks are ISO/IEC 27001 and the NIST Risk Management Framework (SP 800-37); ongoing procurement should follow CISA's product-category list for PQC-capable technologies (2026); the PQC-specific closure detail is practitioner guidance.",
  },
}
