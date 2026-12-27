// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the ComplianceStrategy module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, EO_14412, NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'compliance-strategy',
  version: '1.0.4',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-27',
  // IR 8547 added 2026-08-22: relatedStandards asserts a date or version for it, so
  // nothing could check that deprecation-timeline claim without it being declared.

  standards: [
    getStandard('FIPS 203'),
    getStandard('NIST SP 800-227'),
    // The regulatory documents this module actually teaches. Cited here so the
    // accuracy spot-check grades its deadline claims against the orders and
    // advisories themselves rather than against two algorithm specifications.
    getStandard('NSA CNSA 2.0'),
    getStandard('NIST IR 8547'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('ETSI TR 103 619'),
    getStandard('ETSI TS 103 744'),
    getStandard('FIPS 199'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    // REPOINTED 2026-08-23: was getStandard('FIPS-140-3'), which captured only the
    // CSRC landing page. FIPS-140-3-STANDARD is the same document's actual PDF and is
    // now the surviving row; the landing-page row is deprecated with superseded_by.
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST SP 800-30'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('NSM-10'),
    // DECLARED 2026-08-23: this module names SP 800-131A for algorithm transition guidance and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-131A" against a row filed as NIST-SP-800-131A-Rev3.
    getStandard('NIST-SP-800-131A-Rev3'),
    // DECLARED 2026-08-23: this module names OMB M-23-02 as the source of the federal cryptographic-inventory duty and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "OMB M-23-02" against a row filed as OMB-M-23-02.
    getStandard('OMB-M-23-02'),
    // DECLARED 2026-08-23: this module names SP 800-161 as the supply-chain risk framework and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-161" against a row filed as NIST-SP-800-161r1-upd1-Cybersecurity-Supply-Chain-Risk-Manag.
    getStandard('NIST-SP-800-161r1-upd1-Cybersecurity-Supply-Chain-Risk-Manag'),
    // DECLARED 2026-08-23: this module names SP 800-57 Part 1 for key-management guidance. Cites REVISION 5, which is the
    // Final publication — Rev 6 exists in the catalogue but its own cover page reads
    // "Initial Public Draft" and cited nothing for it.
    getStandard('NIST-SP-800-57-Pt1-R5'),
    // DECLARED 2026-08-23: this module names "EO 14028" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('EO-14028'),
    // DECLARED 2026-08-23: this module names "EO 14306" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('EO-14306'),
    // DECLARED 2026-08-23: this module names "SP 800-128" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-128-Guide-for-Security-Focused-Configuration-Man'),
    // DECLARED 2026-08-23: this module names "SP 800-60" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-60-Vol-1-Rev-1-Guide-for-Mapping-Types-of-Inform'),
    // DECLARED 2026-08-23: this module names "SP 800-90B" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-90B'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('Canada CSE PQC Guidance'), // m-compliance-strategy: April 2026
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('Europol-QSFF-Call-to-Action-2025'), // m-compliance-strategy: wave 4c
    getStandard('HHS-HIPAA-Security-Rule-NPRM-2025'),
    // France, Singapore and DORA dates stated in the lesson
    getStandard('ANSSI-PQC-FAQ-2025'),
    getStandard('MAS-P019-2026-PQC-Consultation'),
    getStandard('Singapore IMDA Cyber Security Guide'), // Quantum-Safe Migration Handbook, V1
    getStandard('DORA-RTS-2024-1774'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('G7-Financial-PQC-Roadmap-2026'),
    getStandard('GSA-PQC-Buyers-Guide-2025'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-SP-800-171-Rev-2-Protecting-Controlled-Unclassified-Inf'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 8603'),
    getStandard('RFC-10024'),
    getStandard('RFC-9964'),
    getStandard('UK-DSIT-CNI-PQC-Perspectives-2025'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-becker-cnsa2-smime-profile'),
    getStandard('draft-guthrie-cnsa2-ipsec-profile-06'),
  ],

  algorithms: [getAlgorithm('ML-DSA-87'), getAlgorithm('ML-KEM-1024')],

  deadlines: [
    {
      label: 'ANSSI: quantum threat in qualification requirements for the most critical products',
      year: 2027,
      source: 'ANSSI notice, 4 December 2026',
    },
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    {
      label: 'NIST: deprecate quantum-vulnerable public-key crypto (RSA, ECC)',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547',
    },
    {
      label: 'NIST: disallow all classical public-key crypto',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547',
    },
    {
      label: 'EO 14412: federal civilian key establishment on PQC',
      year: EO_14412.keyEstablishment,
      source: 'EO 14412',
    },
    {
      label: 'EO 14412: federal civilian digital signatures on PQC',
      year: EO_14412.digitalSignatures,
      source: 'EO 14412',
    },
  ],

  narratives: {
    overview:
      'The Compliance & Regulatory Strategy module teaches executives how to navigate the complex and evolving landscape of PQC compliance requirements across jurisdictions. It covers jurisdiction mapping to identify applicable frameworks and deadline conflicts, audit-planning topic selection with 30 sample items across 6 categories (Cryptographic Inventory, Policy & Governance, Risk Assessment, Technical Controls, Vendor Management, Evidence & Documentation), and compliance timeline building that overlays organizational milestones on regulatory deadlines with gap analysis.',
    keyConcepts:
      'Major PQC Compliance Frameworks — CNSA 2.0 (NSA, US national security systems), EO 14412 (US federal civilian HVAs and high-impact systems: key establishment by 31 Dec 2030, digital signatures by 31 Dec 2031, implemented via OMB M-26-15; a directed FAR rule would require covered contractors to comply with NIST’s FIPS by 31 Dec 2030), NIST IR 8547 (US federal guidance; final, October 2026), EU PQC Roadmap v1.1, DORA and NIS2 (EU cyber risk-management duties), ETSI (European standards), ANSSI (French national agency; says its product qualification will take the quantum threat into account from 2027 for the most critical products), BSI (German federal office). NSA’s 2022 category guidance (older schedule) — software/firmware signing preferred 2025, exclusive 2030; new networking equipment 2026; web, cloud, servers and operating systems by 2033; NSM-10 targets all remaining NSS quantum-resistant by 2035. The three dates of NSA’s CNSA 2.0 FAQ (version 2.2) replace it for planning — ' +
      CNSA_ACQUISITION_LABEL +
      '; ' +
      CNSA_PHASE_OUT_LABEL +
      '; ' +
      CNSA_MANDATE_LABEL +
      '. Compliance-First vs. Risk-First Strategy — compliance-first sequences work by binding regulatory deadlines and certification queues (such as FIPS 140-3 CMVP), while risk-first prioritizes business services protecting long-lived HNDL-exposed records before earliest credible CRQC arrival.',
    workshopSummary:
      'The workshop has 4 interactive steps: Step 1: Jurisdiction Mapper — select from 24 jurisdictions across 4 regions (North America, Europe, Asia Pacific, Middle East) to inspect candidate frameworks, earliest dated milestones, and cross-jurisdiction conflicts, with Markdown/CSV export. Step 2: Audit Planning Topics — select sample audit-planning topics across 6 categories (30 items) and practice scoping what evidence establishes readiness. Step 3: Compliance Timeline Builder — overlay organizational migration milestones on framework and country deadlines with gap analysis. Step 4: Regulatory Gap Case — work through an editable fictional gap assessment and dependencies across selected jurisdictions.',
    relatedStandards:
      'NSA CNSA 2.0 FAQ v2.2 (Commercial National Security Algorithm Suite 2.0 — US National Security Systems). EO 14412 (Securing the Nation Against Advanced Cryptographic Attacks, signed 22 June 2026) and OMB M-26-15 (24 June 2026), the US federal civilian PQC mandate and its implementing guidance (plus directed FAR contractor rule). NIST IR 8547 (Transition to Post-Quantum Cryptography Standards; final, October 2026). NIST SP 800-227 (Recommendations for Key-Encapsulation Mechanisms, Sep 2025). EU Coordinated Implementation Roadmap for PQC (v1.1). DORA and NIS2 (EU cyber risk-management duties). ETSI TS 103 744 (Quantum-Safe Cryptography). ANSSI Technical Position on PQC (2022 initial, 2023 follow-up). BSI Technical Guideline TR-02102 (Cryptographic Mechanisms). NSM-10 (National Security Memorandum on Promoting U.S. Leadership in Quantum Computing, May 2022).',
  },
}
