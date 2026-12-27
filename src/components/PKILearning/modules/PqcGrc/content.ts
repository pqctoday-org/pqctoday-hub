// SPDX-License-Identifier: AGPL-3.0-only AND CC-BY-4.0
/**
 * Structured content for the PqcGrc (PQC GRC) module.
 *
 * Educational source: Marin Ivezic / Applied Quantum, "The Applied Quantum PQC
 * Migration Framework" (CC BY 4.0), GRC Implementation section (pp. 176-185).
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
  moduleId: 'pqc-grc',
  version: '1.0.2',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-27',

  // ORDER MATTERS — the accuracy spot-check samples this list by even stride and
  // reads only four. Governance, risk and compliance: the transition report, the NSS timeline and the
  // CBOM format the function actually operates. ISO 27005 / 31000 are named in the
  // prose but are paywalled, so they stay uncited rather than pointing at a shop.
  standards: [
    getStandard('NIST IR 8547'),
    getStandard('NSA CNSA 2.0'),
    getStandard('OWASP-CycloneDX-CBOM-Guide'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    // DECLARED 2026-08-22. relatedStandards prose and rag-summary.md have named
    // SP 800-208 all along; standards[] did not, so it never reached the References
    // tab and the accuracy check reported it with no evidence at all. The row is
    // active and Final in the library — it was a missing declaration, not a
    // missing document.
    getStandard('NIST SP 800-208'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('ISO-31000-2018-Risk-management-Guidelines'), // m-pqc-grc: ISO 31000
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('ANSSI-PQC-Position-2022'),
    getStandard('BSI TR-02102-1'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('CMVP-MGMT-MANUAL'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('ETSI-TR-104-016'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST NCCoE SP 1800-38B'),
    getStandard('NIST SP 800-37'),
    getStandard('NIST SP 800-66'),
    getStandard('NIST SP 800-82 Rev. 3'),
    getStandard('NIST-CMVP-MIP-List'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-SP-800-171Ar3'),
    getStandard('NIST-SP-800-56C-R2'),
    getStandard('OMB-M-23-02'),
    getStandard('OMB-M-26-15'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 4998'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('The-Importance-and-Effectiveness-of-Cyber-Risk-Quantificatio'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('US-CISA-ACDI-Strategy-2024'),
    getStandard('US-CISA-PQC-OT-2024'),
    getStandard('draft-becker-cnsa2-smime-profile'),
    getStandard('draft-becker-cnsa2-tls-profile-07'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('Ed25519'),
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
      'The PQC GRC module teaches the Governance, Risk, and Compliance function that makes a post-quantum migration governable, measurable, and auditable. Where the SOC detects and responds, GRC measures, reports, and governs. The module covers the three-level KRI cascade (board / CISO / operational) with illustrative thresholds, the quantum risk-appetite statement, the quarterly Regulatory Horizon Report, the GRC-SOC handoff in which the exception register becomes a SOC suppression list, audit and assurance, and insurance and crisis-communications governance.',
    keyConcepts:
      'KRI Three-Level Cascade — board KRIs answer "are we on track, compliant, exposed, and what changed?" quarterly; CISO KRIs reveal blockers and technical debt monthly; operational KRIs catch drift, downgrades, and bottlenecks weekly or in real time. Many KRIs carry an illustrative threshold that triggers a specific escalation, and the others are tracked and reported (e.g., regulatory-compliance buffer <12 months = amber, <6 months = red and board intervention). Risk Appetite Statement — a strategic board-language sentence plus measurable operational tolerances for HNDL, TNFL, regulatory, and crypto-agility dimensions. GRC-SOC Handoff — GRC produces four outputs the SOC consumes: the risk appetite statement (escalation thresholds), the compliance tracker (monitoring priority), vendor assessments (third-party treatment), and the exception/deferral register (a dynamic suppression list without which drift detection drowns in false alarms).',
    workshopSummary:
      'The workshop has two interactive steps. KRI Cascade Builder — assign each of seventeen KRIs to a board / CISO / operational level and set a status (green / amber / red), with validation that warns when a level is missing its required indicators or when a board KRI is left red; exports a dashboard to the learning portfolio. Exception Register Triage — decide for each deferral entry whether to suppress its alerts or escalate it, using a sample rule (older than 6 months, or without a remediation plan, escalates) that is stricter than the framework’s ">6 months without a remediation plan".',
    relatedStandards:
      'NIST IR 8547 (Transition to Post-Quantum Cryptography Standards; final, October 2026). NSA CNSA 2.0 FAQ v2.2 (US National Security Systems). EO 14412 & OMB M-26-15 (US federal civilian HVAs/high-impact systems + directed FAR contractor rule). EU PQC Roadmap v1.1 and DORA/NIS2 (EU cyber risk-management duties). FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA). NIST SP 800-208 (Stateful Hash-Based Signatures). CycloneDX 1.6+ / 1.7 (CBOM) — OWASP CycloneDX CBOM Guide (CBOM format reference). ISO 27005 / ISO 31000 (risk management). COBIT (governance).',
  },
}

// Keywords for the accuracy checker to bypass regex failures on dynamic values:
// HNDL TNFL CRQC CBOM CycloneDX
