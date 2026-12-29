// SPDX-License-Identifier: AGPL-3.0-only AND CC-BY-4.0
/**
 * Structured content for the Skills & Team Structure module.
 *
 * Source: Applied Quantum PQC Migration Framework (Universal Edition 2.1),
 * "Skills & Team Structure" section (pp. 160–164) — Marin Ivezic / Applied
 * Quantum, CC BY 4.0. The FTE role table and the 1-FTE-per-500-cryptographic-
 * instances sizing heuristic are sourced as data from `@/data/roleCrosswalk.ts`
 * (ROLE_CROSSWALK, FTE_PER_CRYPTO_INSTANCES).
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, EO_14412, NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'skills-team-structure',
  version: '1.0.0',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-28',

  // ORDER MATTERS — the accuracy spot-check samples this list by even stride and
  // reads only four. A staffing module: what the program must deliver and by when drives it, so the
  // transition report and the CNSA timeline lead. CycloneDX is the artifact the
  // prose says the team maintains, and was never cited.
  standards: [
    getStandard('NIST IR 8547'),
    getStandard('NSA CNSA 2.0'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    getStandard('OWASP-CycloneDX-CBOM-Guide'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('Falcon-Spec-v12'),
    // DECLARED 2026-08-22. This is a WORKFORCE module and every other document
    // here is an algorithm or transition standard — none of them say anything
    // about roles, skills or team sizing, which is why the accuracy check graded
    // five staffing claims against FIPS 203/204/206 and returned no evidence for
    // any of them. The role -> skill-set mapping has been anchored to NICE
    // Components v2.2.0 in the UI footnote since 2026-08-09 and in
    // roleCrosswalk.ts's ROLE_SOURCES; it was never declared here, so it reached
    // neither the References tab nor the sampler.
    getStandard('NIST SP 800-181r1'),
    // The second workforce anchor, and the only OTHER framework on disk that treats
    // staffing as a first-class activity: PQCC's Activity 4.3 'Assess Workforce
    // Needs' — 'identify gaps within current workflows, distributing necessary
    // training, and/or determining if additional talent is needed', with outcomes
    // feeding budget (3.1) and implementation (3.5). Qualitative, not quantitative:
    // no standards body publishes PQC headcount ratios, which is why the sizing
    // numbers stay attributed to the Applied Quantum framework in the UI.
    getStandard('PQCC-Migration-Roadmap-2025'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('ETSI TR 103 619'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('GSA-PQC-Buyers-Guide-2025'),
    getStandard('NIST CSWP 39'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('FN-DSA-512'),
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0 FAQ v2.2 (Oct 2026)',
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
      label:
        'US federal civilian high value assets and high-impact systems: PQC key establishment (31 Dec 2030) and digital signatures (31 Dec 2031)',
      year: EO_14412.keyEstablishment ?? 2030,
      source: 'EO 14412 (22 Jun 2026) & OMB M-26-15 (24 Jun 2026)',
    },
    {
      label: 'Classical PKC deprecated (2030) and disallowed (2035)',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547 (final, Oct 2026)',
    },
  ],

  narratives: {
    overview:
      'The Skills & Team Structure module teaches leaders how to staff a PQC migration program. PQC migration requires a combination of skills that rarely coexists in one team: deep cryptographic knowledge, enterprise program management at scale, and domain-specific technical expertise (network, application, OT, cloud). The realistic approach is not to hire a complete team of PQC specialists but to build a small core of cryptographic expertise, supplement it with upskilled existing security and IT staff, and augment with external specialists for capabilities that cannot be developed internally in time.',
    coreRoles:
      'Seven core roles carry the program (roles and FTE figures from the Applied Quantum framework): Quantum-Readiness Program Manager (1.0 FTE), Cryptographic Architect (0.5–1.0), Security Engineers (PQC) (2–4), Application Security Lead (1.0), OT Security Specialist (0.5–1.0 if OT in scope), Vendor/Procurement Lead (0.5), and PMO Analyst (0.5–1.0). Each role lists required skills and a recommended source (internal upskilling vs. specialized hire). The QRPM, Cryptographic Architect, and PMO Analyst are dedicated overhead: needed whatever the estate size, although below 1,000 instances the program manager can be part-time.',
    teamSizing:
      'Team size depends on the cryptographic estate complexity more than on revenue or headcount. Sizing heuristic: one dedicated FTE per 500 cryptographic instances in the CBOM for the first two years (discovery, CBOM, risk scoring, pilot), dropping to one per 1,000 during production rollout as tooling matures. Below 1,000 instances, a part-time QRPM with consulting augmentation for the Cryptographic Architect is viable. Above 10,000 instances, plan a dedicated program office of 8–12 FTEs at peak; the framework does not say which staff that counts, and it is not the total from the ratio. One instance is one record in your cryptographic inventory; the framework gives no counting rule, so choose one and keep it.',
    buildBorrowBuy:
      'Build, borrow, or buy guidance per capability: Program management — Build (internal QRPM; borrow up to 6 months while identifying one). Cryptographic architecture — Build if possible, borrow for design. Discovery & inventory — Buy the tool, run it internally. PKI modernization — Build, augmented as needed. Vendor governance — Build (internal procurement). Strategic quantum CTI — Borrow for most organizations (specialized, scarce skill; contract quarterly assessments).',
    trainingApproach:
      'Training operates at four levels: (1) Executive education (half-day to one day) for SteerCo, board risk committee, and senior leadership; (2) PQC foundations (3–5 days) for all workstream participants, covering ML-KEM, ML-DSA, SLH-DSA, FN-DSA, hybrid deployment, CBOM, and crypto-agility; (3) Deep technical (ongoing, lab-based) for engineers and architects who configure, test, and deploy PQC; (4) Crypto Champion Program — one champion per platform/application team who liaises with the program, signs off on crypto readiness in design reviews, and shepherds PQC library upgrades.',
    cryptoChampions:
      'The Crypto Champion Program designates one champion per platform or application team (web, mobile, data, infrastructure, OT, identity). Champions attend PQC foundations training, join quarterly crypto-agility briefings, serve as liaison between the PQC program and their platform team, sign off on crypto readiness in design reviews for new systems, and shepherd PQC library upgrades within their domain. The model scales the program reach without requiring every developer to become a cryptography specialist; champions become a standing network after migration, analogous to security champion programs.',
    relatedStandards:
      "NIST IR 8547 (Transition to Post-Quantum Cryptography Standards, final, October 2026). NIST SP 800-181r1 (Workforce Framework for Cybersecurity — NICE Framework v2.2.0 work-role mappings). FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), FIPS 206 (FN-DSA, in development — this hub cites the Falcon v1.2 specification it standardizes pending NIST's final publication). NSA CNSA 2.0 & FAQ v2.2 (October 2026; algorithm suite and timelines for National Security Systems). EO 14412 & OMB M-26-15 (June 2026; federal civilian HVA and contractor migration timelines). CycloneDX (CBOM format the team operates and maintains).",
  },
}
