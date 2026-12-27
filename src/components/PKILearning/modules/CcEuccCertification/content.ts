// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
/**
 * Structured content for the Cryptographic Product Certification module — Common Criteria, EUCC & eIDAS deep dive (LM-068).
 *
 * SPLIT 2026-09-27: this module lists exactly the references its own files
 * cite (plus any that were listed for its scheme but cited nowhere). The
 * three certification modules share some rows because the fundamentals'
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
  moduleId: 'cc-eucc-certification',
  lastReviewed: '2026-12-19',
  // lastReviewed is the owner's sign-off of 19 December 2026 (moduleReviewHonesty.test.ts); the
  // revision record backs it. The on-page notice follows it (common/moduleReviewStatus.ts).
  version: '1.0.1',
  lastEdited: '2026-12-27',

  standards: [
    // ── FIPS 140-3 / CMVP (Path A) ──
    // Algorithm standards the shared PQC section cites (sharedData.ts SHARED_SOURCES)
    // ── Common Criteria / CCRA (Path B) ──
    getStandard('CCMC-2023-04-001-CC2022-Transition-Policy'),
    getStandard('CCDB-014-Assurance-Continuity-v3-1'),
    getStandard('CCMC-011-CCRA-EUCC-Coexistence'),
    getStandard('COMMON-CRITERIA'),
    getStandard('CC-2022-PART2'),
    getStandard('CC-2022-PART3'),
    getStandard('CC-2022-PART4'),
    getStandard('CC-2022-PART5'),
    getStandard('CC-2022-CEM'),

    // ── EUCC, eIDAS and Protection Profiles (Path C) ──
    getStandard('CIR-EU-2024-482-EUCC-Cybersecurity-Certification-Scheme'),
    getStandard('CIR-EU-2024-3144-EUCC-Amendment'),
    getStandard('CIR-EU-2025-2462-EUCC-Amendment'),
    getStandard('EUCC v2.0 ACM'), // not the duplicate row ECCG-ACM-v2 (same PDF)
    getStandard('ECCG-Agreed-Cryptographic-Mechanisms-version-3'),
    getStandard('ENISA-Hybridization-Standardisation-Status'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('EIDAS-REG-910-2014'),
    getStandard('eIDAS-2-Regulation'),
    getStandard('CIR-EU-2025-1567-Remote-QSCD-Management'),
    getStandard('CIR-EU-2025-1570-QSCD-Certification-Notification'),
    getStandard('CID-EU-2016-650-QSCD-Security-Assessment'),
    getStandard('ANSSI-CC-PP-2016-05-EN-419221-5'),
    getStandard('ANSSI-CC-PP-2016-05-M01'),
    getStandard('ANSSI-CC-PP-2018-02-EN-419241-2'),
    getStandard('BSI-CC-PP-0084-V2-2026'),
    getStandard('ENISA-EUCC-HSM-PP-FPT-PHP-Interpretation'),
    getStandard('ENISA-EUCC-Assurance-Continuity-Change-Scenarios'),
    getStandard('ENISA-EUCC-Product-Series-Methodology'),

    // ── PCI (Path D; public documents only, plan r2 D4) ──
    getStandard('CMVP-MGMT-MANUAL'), // second source for claim:3a3eeed3b35cd08b
    getStandard('ENISA-State-of-Cybersecurity-2024'), // second source for claim:aa6c2717399a14ad
    getStandard('NIAP-CCEVS-POLICY-33'), // second source for claim:e08838c7dd690915
    getStandard('NIAP-CCEVS-MANUAL'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('NSA CSfC PQC Guidance Addendum'),
    getStandard('CNSSP-11-IA-Product-Acquisition-Policy'),
    getStandard('CNSSP 15'),
    getStandard('BSI-CC-PP-0114-V2X-HSM'),
    getStandard('CAR-2-CAR-Communication-Consortium-HSM-Protection-Profile'),
    getStandard('NIAP-Protection-Profile-for-Application-Software-Version-2-0'),
    getStandard('NIAP-cPP-Dedicated-Security-Component-Version-2-1'),
    getStandard('NIAP-cPP-Network-Devices-Version-4-0'),
    getStandard('NIAP-PP-General-Purpose-Computing-Platforms-Version-2-0'),
    getStandard('NIAP-PP-Virtualization-Version-2-0'),
    getStandard('NIAP-cPP-Full-Drive-Encryption-Authorization-Acquisition-Version-3-0'),
    getStandard('NIAP-cPP-Full-Drive-Encryption-Encryption-Engine-Version-3-0'),
    getStandard('NIAP-cPP-Hardcopy-Devices-Version-2-0'),
    getStandard('NIAP-PP-Module-VPN-Client-Version-3-0'),
    getStandard('NIAP-PP-Module-File-Encryption-Version-2-0'),
    getStandard('NIAP-PP-Module-File-Encryption-Enterprise-Management-Version-2-0'),
    getStandard('NIAP-cPP-DSC-Supporting-Document-Version-2-1'),
    getStandard('NIAP-TD1010-Network-Devices-v4-0-Endorsement'),
    getStandard('NIAP-TD1011-DSC-v2-1-Endorsement'),
    getStandard('NIAP-Announcements-Policy-33-Technical-Decisions-Notice'),
    getStandard('EUCC-Guidelines-on-Cryptography'), // second source for claim:48f91fd0621d1352
    getStandard('SOGIS-Certificate-Issuance-Ceased-2026'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('BSI TR-02102-1'),
    getStandard('NSA CNSA 2.0'),
    getStandard('AU-ASD-ISM-Crypto-2024'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST SP 800-227'),
    getStandard('NIST-SP-800-56B'),
    getStandard('RFC 5869'),
    getStandard('RFC 7748'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('AICPA-SOC-2-Trust-Services-Criteria'),
    getStandard('Application-of-Attack-Potential-to-Smartcards-and-Similar-De'),
    getStandard('BSI-AIS-20-31'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('ENISA-About-EU-cybersecurity-certification'),
    getStandard('ENISA-EU-regulatory-context-for-cybersecurity-certification'),
    getStandard('ENISA-EUCC-Accreditation-of-ITSEFs-for-the-EUCC-scheme-v1-6c'),
    getStandard('ENISA-EUCC-Composite-product-evaluation-and-certification-fo'),
    getStandard('ENISA-EUCC-Guidelines-on-vulnerability-management-and-disclo'),
    getStandard('ENISA-EUCC-Minimum-ITSEF-requirements-for-security-evaluatio'),
    getStandard('ENISA-EUCC-the-European-Common-Criteria-based-certification'),
    getStandard('ENISA-Security-evaluation-and-certification-of-qualified-ele'),
    getStandard('European-Commission-EU-cybersecurity-certification-framework'),
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('Federal-Office-for-Information-Security-BSI-Germany-Product'),
    getStandard('NIS2-DIRECTIVE-2022-2555'),
    getStandard('NIST SP 800-53'),
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('NIST-SP-800-90B'),
  ],

  // The anchor product's change (build spec §5): adding ML-KEM and ML-DSA. The
  // parameter sets are the ones EUCC ACM v3 recommends (plan r2 §5, Path C).
  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('LMS-SHA256 (H20/W8)'),
    getAlgorithm('XMSS-SHA2_20'),
  ],

  deadlines: [
    // Deliberately empty. Market/policy deadlines are read at runtime from the
    // Hub timeline facts (build spec §5), never typed into this module; scheme
    // clocks (plan r2 §5.8) are cited to their library rows in the prose.
  ],

  narratives: {
    overview:
      'Common Criteria, EUCC & eIDAS Certification examines product evaluation criteria and European/international certification schemes across three focused paths: Common Criteria (ISO/IEC 15408 / CC:2022) evaluation criteria and regional CCRA schemes (including NIAP cPPs and Policy #33), the EUCC cybersecurity certification scheme under Commission Implementing Regulation (EU) 2024/482, and eIDAS conformity chains for Qualified Signature/Seal Creation Devices (QSCDs) and trust services.',
    keyConcepts:
      'Common Criteria defines evaluation criteria (Security Targets, Protection Profiles, SFRs such as FCS_CKM and FCS_COP, and EAL plus named augmentations like AVA_VAN.5 — "EAL4+" alone is meaningless without its augmentations). EUCC applies CC:2022 under EU law with substantial and high assurance levels, five-year maximum validity, CIR 2025/2462 minor/major change rules, and ECCG Agreed Cryptographic Mechanisms (ACM v3, published 3 December 2026; v2 is archived), which says lattice-based ML-KEM shall and ML-DSA should be combined with a classical mechanism, while hash-based signatures may be standalone. Under US NIAP, cPPs such as Dedicated Security Component v2.1 and Technical Decisions TD1010/TD1011 offer PQC algorithms alongside CNSA 1.0 choices. Under Policy #33, products that do not meet CNSA 2.0 for every cryptographic function are not accepted into NIAP evaluation from 1 January 2028 and not posted to the Product Compliant List from 1 January 2029. eIDAS remains a separate legal framework distinguishing HSM component certificates from complete QSCD certification and qualified trust-service status.',
    workshopSummary:
      'The workshop provides two evidence-reading exercises: Decode the certificate claim walks through real Common Criteria and EUCC certificate records and Security Target excerpts (including global vs. sub-TSF EAL claims and exact evaluated PQC/LMS parameter sets) to separate supported claims from overclaims; Regulation-to-certificate trace maps remote and card-held qualified signing scenarios from eIDAS articles down to designated assessment bodies, Protection Profiles (such as EN 419 221-5 and BSI-CC-PP-0084), and certificate scope.',
    relatedStandards:
      'Common Criteria CC:2022 Parts 1–5 and CEM, CCMC CC:2022 Transition Policy, CCDB-015 Assurance Continuity, and CCMC-011 CCRA/EUCC Coexistence; EUCC Implementing Regulation (EU) 2024/482 (with amendments 2024/3144 and 2025/2462), ECCG ACM v3 (published 3 December 2026; v2 archived), and SOG-IS cessation notice; eIDAS Regulation (EU) 910/2014 and eIDAS 2.0 (EU) 2024/1183, Implementing Regulations 2025/1567 and 2025/1570, ANSSI EN 419 221-5 / 419 241-2 PPs, and BSI-CC-PP-0084; NIAP CCEVS Policy #33, DSC cPP v2.1, Network Devices cPP v4.0, Application Software PP v2.0, TD1010, and TD1011.',
  },
}
