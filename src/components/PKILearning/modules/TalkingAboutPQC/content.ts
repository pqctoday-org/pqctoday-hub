// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the TalkingAboutPQC module.
 *
 * Every date here is read from regulatoryTimelines.ts rather than retyped, so
 * this module cannot drift from the Timeline and the other role guides.
 * Status facts as of the last review: FIPS 203/204/205 final (13 Aug 2024);
 * NIST IR 8547 final, 27 October 2026 (csrc.nist.gov/pubs/ir/8547/final);
 * FIPS 206 not yet published. ETSI is cited for its "quantum-safe" wording
 * (GR QSC 001; TS 103 774's library row is deprecated).
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, EO_14412, NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import { CNSA_PHASE_OUT_LABEL } from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getStandard } from '@/data/standardsRegistry'
import { getAlgorithm } from '@/data/algorithmProperties'

export const content: ModuleContent = {
  moduleId: 'talking-about-pqc',
  lastReviewed: '2026-10-27',
  version: '1.1.0',
  // lastReviewed set by record_module_review.py: owner review, 1 Oct 2026,
  // clean (revisions.jsonl review_only entry). Never edit it by hand.
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('NIST IR 8547'),
    getStandard('NSA CNSA 2.0'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('NIST-CMVP-MIP-List'),
    getStandard('NIST-CMVP-Validated-Modules'),
    getStandard('ETSI-GR-QSC-001'),
    getStandard('RFC-10024'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('A-look-at-the-latest-post-quantum-signature-standardization'),
    getStandard('ANSSI-PQC-Position-2022'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('CMVP-MGMT-MANUAL'),
    getStandard('Cloudflare-MTC-Blog'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('EU-BSI-PQC-Joint-Statement-2024'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('Google-Security-Blog-A-new-path-for-Kyber-on-the-web'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST IR 8105'),
    getStandard('NIST IR 8545'),
    getStandard('NIST SP 800-207'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST SP 800-227'),
    getStandard('NIST SP 800-66'),
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-Selects-HQC-as-Fifth-Algorithm-for-Post-Quantum-Encrypt'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('Regev-LWE-Survey'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('US-CISA-PQC-OT-2024'),
    getStandard('draft-ietf-pquip-pqc-hsm-constrained-12'),
    getStandard('ref-obrien-chrome-hybrid'),
  ],

  algorithms: [getAlgorithm('ML-KEM-768')],

  deadlines: [
    { label: 'FIPS 203, 204 and 205 published', year: 2024, source: 'NIST' },
    {
      label: 'US federal civilian key establishment (EO 14412)',
      year: EO_14412.keyEstablishment ?? 2030,
      source: 'EO 14412 & OMB M-26-15 (Jun 2026)',
    },
    {
      label: 'US federal civilian digital signatures (EO 14412)',
      year: EO_14412.digitalSignatures,
      source: 'EO 14412 & OMB M-26-15 (Jun 2026)',
    },
    {
      label: CNSA_PHASE_OUT_LABEL,
      year: CNSA_2_0.softwareExclusive,
      source: 'CNSA 2.0 FAQ v2.2 (Oct 2026)',
    },
    {
      label: 'CNSA 2.0 mandated for National Security Systems (31 Dec 2031)',
      year: CNSA_2_0.fullEnforcement,
      source: 'CNSA 2.0 FAQ v2.2 (Oct 2026)',
    },
    {
      label: 'Deprecation of quantum-vulnerable algorithms',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547 (final, Oct 2026)',
    },
    {
      label: 'Disallowance of quantum-vulnerable algorithms',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547 (final, Oct 2026)',
    },
  ],

  narratives: {
    oneMinute:
      'Most online security relies on mathematics a large quantum computer could undo. No such computer exists yet, but data copied today could be read once one does. NIST published the replacements in August 2024 (FIPS 203, 204 and 205). The slow part now is fitting them into every product and system.',
    dates:
      'Every real date belongs to someone and applies to specific systems. CNSA 2.0 (FAQ v2.2, October 2026) covers US National Security Systems; EO 14412 and OMB M-26-15 cover US federal civilian high-value and high-impact systems; NIST IR 8547 (final, October 2026) is NIST guidance for systems that follow NIST standards. When a quantum computer will arrive is an estimate, and experts disagree.',
    certificates:
      'Read what a certificate covers before its level. Under FIPS 140-3, algorithm testing (CAVP), Modules In Process (MIP), and full module validation are three distinct stages — and a validated certificate covers only the specific module version and tested operational environment listed on it, not PQC algorithms added in a later release.',
    words:
      'Avoid "quantum-proof" and "unbreakable": no public-key cryptography is proven unbreakable. NIST approves algorithms, not products. Say which standard a product implements, from which version, and point to the evidence.',
  },
}
