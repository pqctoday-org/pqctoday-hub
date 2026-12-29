// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the CBOM module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import { getStandard } from '@/data/standardsRegistry'
import { getAlgorithm } from '@/data/algorithmProperties'

export const content: ModuleContent = {
  moduleId: 'cbom',
  version: '1.0.2',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-28',

  standards: [
    getStandard('OWASP-CycloneDX-CBOM-Guide'),
    getStandard('CycloneDX-Cryptography-Registry'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    getStandard('PKI-Consortium-Launches-the-CBOM-Profiles-Working-Group'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NIST IR 8547'),
    getStandard('RFC 9881'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module names "ISO/IEC 5962" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('SPDX-Spec-ISO-5962'),
    // DECLARED 2026-08-23: this module names "RFC 7512" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-7512-The-PKCS-11-URI-Scheme'),
    // DECLARED 2026-08-23: this module names "RFC 7638" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-7638'),
    getStandard('RFC 5280'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('CryptoGuard-High-Precision-Detection-of-Cryptographic-Vulner'),
    getStandard('ESAs-JC-2023-86-Final-report-on-draft-RTS-on-ICT-risk-manage'),
    getStandard('GSA-PQC-Buyers-Guide-2025'),
    getStandard('IETF RFC 7296'),
    getStandard('Keyfactor-Introducing-CBOM'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST NCCoE SP 1800-38B'),
    getStandard('NIST SP 800-207'),
    getStandard('NIST SP 800-82 Rev. 3'),
    getStandard('NIST-SP-1800-16-Securing-Web-Transactions-TLS-Server-Certifi'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('OMB-M-23-02'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PCI-DSS-v4-0-1-Requirements-and-Testing-Procedures'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 4253'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('US-CISA-ACDI-Strategy-2024'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('Ed25519'),
    getAlgorithm('RSA-2048'),
  ],

  deadlines: [
    {
      // NOT a requirement, and not on organizations — corrected 2026-08-22 against the
      // cached document. The NIS CG roadmap sets Milestone 1 at 31.12.2026 for MEMBER
      // STATES, whose First Steps include "Support mature cryptographic asset
      // management"; on inventories it says Member States "should promote and support"
      // their creation, and that using a standardized format "like CBOM ... is
      // recommended". The date was wrong too: the document is dated 11.06.2025.
      label:
        'EU milestone: Member States complete First Steps (incl. support for cryptographic inventories)',
      year: 2026,
      source: 'EU NIS CG Coordinated Implementation Roadmap v1.1 (11 Jun 2025)',
    },
    {
      label: 'CISA guidance on minimum CBOM elements due (19 March 2027, EO +270 days)',
      year: 2027,
      source: 'EO 14412 (22 Jun 2026), Section 5(d)',
    },
    {
      label: 'Classical PKC deprecated (RSA/ECC)',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547 (final, Oct 2026)',
    },
    {
      label: 'Classical PKC disallowed',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547 (final, Oct 2026)',
    },
  ],

  narratives: {
    overview:
      'A Cryptography Bill of Materials (CBOM) is a machine-readable inventory of every cryptographic asset — algorithms, keys, certificates, protocols and their configurations — and how they relate to software components. It extends the SBOM and sits as Phase 2 of the migration lifecycle: discovery (Phase 1) feeds it, risk scoring (Phase 3) consumes it.',
    formats:
      'CycloneDX v1.7 (ECMA-424, 2nd edition) is the more complete released CBOM specification today, with a native cryptographic-asset model and Cryptography Registry. Released SPDX 3.0.1 has no comparable dedicated cryptographic-asset model; SPDX 3.1 is still a release candidate and its community Cryptographic Algorithms List is not itself a CBOM schema. Confirm the target specification and tool support before selecting a format. The PKI Consortium CBOM-Profiles Working Group, launched 8 June 2026, is building a neutral, open methodology for profiles that map onto SPDX, CycloneDX and other BOM standards.',
    ghost:
      'Ghost crypto is every cryptographic usage that is not in any inventory: shadow-IT services, forgotten-but-live certificates, hardcoded algorithms, embedded/OT crypto and default library crypto. You cannot migrate what you cannot find, so discovery layers (source, binary, network, infrastructure, cloud) must be combined.',
  },
}
