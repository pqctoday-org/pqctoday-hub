// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
/**
 * Structured content for the FIPS 140-3 Certification deep dive (LM-067).
 *
 * SPLIT 2026-09-27 (twice: out of LM-065, then PCI out to LM-071): this
 * module lists exactly the references its own files cite (plus any that were
 * listed for its scheme but cited nowhere). The
 * four certification modules share some rows because the fundamentals'
 * shared-PQC sections cite scheme documents too.
 *
 * `standards[]` is the plan r2 §7 source set: the rows "already in" the
 * library plus the WS-1 rows added on 24 September 2026 (library_09242026.csv).
 * Every id below was checked against that CSV (status=active) — getStandard()
 * throws at module-init on an unknown id.
 *
 * Grouped policy/program first, then specifications, so the spot-check stride
 * sample (moduleStandardsOrdering.driftguard.test.ts) reads scheme documents.
 *
 * The six rows that were pending here (build spec §6.2) landed on 2026-09-25
 * and are now cited properly rather than in plain text.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'fips-140-3-certification',
  lastReviewed: '2026-11-01',
  // lastReviewed is the owner's sign-off of 1 November 2026 (moduleReviewHonesty.test.ts); the
  // revision record backs it. The on-page notice follows it (common/moduleReviewStatus.ts).
  version: '1.0.1',
  lastEdited: '2026-12-29',

  standards: [
    // ── FIPS 140-3 / CMVP (Path A) ──
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('CMVP-MGMT-MANUAL'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-CMVP-MIP-List'),
    getStandard('NIST-CMVP-Validated-Modules'),
    getStandard('NIST-CMVP-140-2-to-140-3-Transition-Timeline'),
    getStandard('EO-2026-06-22-Securing-the-Nation'), // EO 14412 §6(b)
    getStandard('NIST-SP-800-140'),
    getStandard('NIST-SP-800-140A'),
    getStandard('NIST-SP-800-140B'),
    getStandard('NIST-SP-800-140C'),
    getStandard('NIST-SP-800-140D'),
    getStandard('NIST-SP-800-140E'),
    getStandard('NIST-SP-800-140F'),
    getStandard('NIST-ACVP'),
    getStandard('NIST-CMVP-ESV'),
    getStandard('NIST-SP-1800-40B-IPD'),
    getStandard('NIST-SP-1800-40A-PD'),
    getStandard('NIST-CSWP-37A'),
    getStandard('NIST-CSWP-37B-Automation-of-the-NIST-Cryptographic-Module-Va'),
    // Validation automation (fips-automation section, 2026-09-27)
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('NIST-CMVP-ESV-Program'),
    getStandard('NIST-CMVP-ESV-Announcements'),
    getStandard('NIST-CMVP-MIS-SP800-140B'),
    getStandard('NIST-ACMVP-Protocol-Workstream'),
    getStandard('NCCoE-Automation-of-the-CMVP'),
    // Algorithm standards the shared PQC section cites (sharedData.ts SHARED_SOURCES)

    // PCI page the FIPS Level 3 callout cites (FipsSections.tsx): PTS approval is assigned and listed by PCI SSC
    getStandard('PCI-PTS-Listing-Field-Definitions'),
    getStandard('NIST-CMVP-FIPS-140-3-Standards-page'), // second source for claim:5be7a52c8654adee
    getStandard('ISO-IEC-19790-2025'), // second source for claim:e462fd5c6b804f37
    getStandard('ISO-IEC-24759-2025-Test-requirements-for-cryptographic-modul'),
    // Side-channel and fault attacks section (fips-attack-evidence)
    getStandard('CC-2022-PART3'),
    getStandard('NIST-PQC-Seminar-FaultInjection-Lattice'),
    getStandard('PROACT-2025-SCA-Lattice-PQC'),
    getStandard('ENISA-EUCC-HSM-PP-FPT-PHP-Interpretation'),
    getStandard('ENISA-EUCC-Assurance-Continuity-Change-Scenarios'),
    getStandard('NIST-CMVP-Programmatic-Transitions'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('45-CFR-164-312-Technical-safeguards'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('ENISA-EUCC-the-European-Common-Criteria-based-certification'),
    getStandard('NIST SP 800-53'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-SP-800-171-Rev-2-Protecting-Controlled-Unclassified-Inf'),
    getStandard('NIST-SP-800-90B'),
    getStandard('NIST-SP-800-90B-Entropy-Assessment-tool-usnistgov-GitHub'),
  ],

  // The anchor product's change (build spec §5): adding ML-KEM and ML-DSA. The
  // parameter sets are the ones EUCC ACM v2 recommends (plan r2 §5, Path C).
  algorithms: [getAlgorithm('ML-KEM-768'), getAlgorithm('ML-DSA-65')],

  deadlines: [
    // Deliberately empty. Market/policy deadlines are read at runtime from the
    // Hub timeline facts (build spec §5), never typed into this module; scheme
    // clocks (plan r2 §5.8) are cited to their library rows in the prose.
  ],

  narratives: {
    overview:
      'FIPS 140-3 Certification is a practitioner deep dive into NIST/CCCS Cryptographic Module Validation Program (CMVP) module validation: what a FIPS 140-3 certificate proves, how to cross-read CAVP/ACVP algorithm records against a module Security Policy, and what adding ML-KEM, ML-DSA, SLH-DSA, or stateful hash-based signatures changes for an evaluated hardware, firmware, or software boundary.',
    keyConcepts:
      'CAVP/ACVP algorithm certificates, voluntary Implementation Under Test / Modules In Process queue listings, Entropy Source Validation (ESV under SP 800-90B), and an issued FIPS 140-3 module certificate are distinct stages — only an active CMVP module certificate establishes module validation, and NIST’s CMVP transition timeline scheduled all remaining active FIPS 140-2 certificates to move to the Historical List on 21/22 September 2026. Verifying PQC coverage requires checking exact operations (such as KeyGen, SigGen, SigVer, Encap, Decap) and parameter sets on the linked CAVP algorithm certificate and confirming they appear in the module Security Policy’s approved services and tested operational environment. The module also covers CAST vs. PCT self-test rules (IG §10.3.A, including the August 2026 seed-reconstitution PCT update), key entry/output rules (IG §9.5.A), non-invasive side-channel status (SP 800-140F currently N/A by default alongside IG 12.A), and CMVP automation workstreams (ACVP, ESV, MIS/ACMVP, and EO 14412 §6(b)).',
    workshopSummary:
      'The workshop features two hands-on exercises: Level and boundary planner guides security-level and module-boundary decisions for appliance versus multi-tenant cloud HSM partitions; Read the algorithm records walks learners through real public CMVP/CAVP records and Security Policy tables (certificates #5497 and #5450) to verify operation-level PQC coverage, deterministic/hedged options, and where algorithm certificates and Security Policy tables can diverge.',
    relatedStandards:
      'FIPS 140-3, ISO/IEC 19790:2025, ISO/IEC 24759:2025, and NIST SP 800-140A through SP 800-140F; CMVP Management Manual and NIST FIPS 140-3 Implementation Guidance (including PQC IG D.S, C.O, §9.5.A, §10.3.A, and 12.A); NIST CAVP/ACVP, ESV, CMVP Validated Modules and MIP lists, FIPS 140-2 to 140-3 transition timeline, NIST SP 1800-40A/40B, CSWP 37A/37B, and Executive Order 14412 §6(b).',
  },
}
