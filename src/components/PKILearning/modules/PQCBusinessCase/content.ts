// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the PQCBusinessCase module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import {
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'pqc-business-case',
  version: '1.0.2',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-27',

  standards: [
    getStandard('NIST IR 8547'),
    getStandard('NSA CNSA 2.0'),
    // DECLARED 2026-08-23: this module states the EO 14412 deadlines to a reader
    // (key establishment 2030, digital signatures 2031) and cited no document for
    // them. audit_module_undeclared_citations.py could not see it — the row's
    // reference_id is EO-2026-06-22-Securing-the-Nation and the module writes
    // "Executive Order 14412", so the literal-id match never fired.
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('Cyentia IRIS 2025'),
    // REPOINTED 2026-08-23: was getStandard('FIPS-140-3'), which captured only the
    // CSRC landing page. FIPS-140-3-STANDARD is the same document's actual PDF and is
    // now the surviving row; the landing-page row is deprecated with superseded_by.
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('NIST CSWP 39'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('NetDiligence Cyber Claims Study 2025'), // bt-board-pitch: 8,936; bt-breach-simulator: 8,936; bt-cost-of-inaction: 8,936; bt-roi-calculator: 8,936
    getStandard('GRI-Quantum-Threat-Timeline-2025'), // bt-board-pitch: 70%
    getStandard('PSD2-Directive-EU-2015-2366'), // bt-cost-of-inaction: EUR 20M
    getStandard('HIPAA-Administrative-Simplification-Enforcement-Interim-Fina'), // bt-breach-simulator: $1.5M; bt-roi-calculator: $1.5M
    getStandard('Regulation-EU-2016-679-General-Data-Protection-Regulation'), // bt-board-pitch: EUR 20M; bt-breach-simulator: EUR 20M; bt-roi-calculator: EUR 20M
    getStandard('Summary-of-the-HIPAA-Privacy-Rule'), // bt-board-pitch: $1.9M; bt-breach-simulator: $1.9M; bt-cost-of-inaction: $1.9M; bt-roi-calculator: $1.9M
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('ETSI TR 103 619'),
    getStandard('G7-Financial-PQC-Roadmap-2026'),
    getStandard('GSA-PQC-Buyers-Guide-2025'),
    getStandard('NIST SP 800-66'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('OMB-M-23-02'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 9794'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('WH-PQC-Report-2024'),
  ],

  algorithms: [
    // No algorithm references detected — add manually if needed
  ],

  deadlines: [
    {
      label: CNSA_ACQUISITION_LABEL,
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0',
    },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    {
      label: CNSA_MANDATE_LABEL,
      year: CNSA_2_0.networkingExclusive,
      source: 'CNSA 2.0',
    },
    {
      label: 'NIST: covered quantum-vulnerable public-key parameters deprecated after 2030',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547',
    },
    {
      label:
        'NIST: covered quantum-vulnerable public-key parameters disallowed after 2035 under NIST standards/guidelines',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547',
    },
  ],

  narratives: {
    overview:
      'The PQC Business Case module helps CISOs and executives build a compelling financial justification for post-quantum cryptography migration. It covers ROI calculation with weighted cost dimensions, breach scenario simulation comparing classical vs. quantum-enabled breach costs, and a structured board pitch builder that produces exportable executive presentations. The tools use your inputs and example defaults; some fields are pre-filled from your assessment. They do not measure your infrastructure.',
    keyConcepts:
      'PQC Migration Cost Categories — four dimensions: migration costs (infrastructure layer upgrades), breach avoidance (quantum-enabled attack prevention), compliance penalties (regulatory fine avoidance), and operational/competitive advantages. ROI Calculation — computed from three inputs rather than a fixed weighted scorecard: migration cost (products to migrate × cost per product, plus annual opex), breach-avoidance savings (industry breach baseline × (quantum multiplier − 1) × breach probability, the quantum-added loss only), and compliance savings (framework count × penalty per incident × incident rate) — combined into a payback period and multi-year ROI percentage.',
    workshopSummary:
      'The workshop has 5 interactive steps: Cost Model Explorer — compares five costing models on one scenario, with the cost of inaction as a reference line, before committing to a number. ROI Calculator — computes migration cost, annual benefit, payback period, and 3-year ROI percentage from the product count and per-product cost you enter. Breach Scenario Simulator — adjustable inputs for severity multiplier, corpus years, organization size, breach probability, HNDL factor, data sensitivity, planning horizon, discount rate, migration duration, and region; compares classical vs. quantum breach costs with industry-specific baselines. Cost of Inaction — compares start-now and delayed-migration scenarios over the same 10-year horizon. Board Pitch Builder — assembles a board-ready executive brief populated from the earlier steps.',
    relatedStandards:
      'NIST IR 8547 (Transition to Post-Quantum Cryptography Standards, final October 2026). NSA CNSA 2.0 (FAQ v2.2, National Security Systems only). EO 14412 & OMB M-26-15 (U.S. federal civilian agencies). EU PQC Coordinated Implementation Roadmap v1.1 (advisory; DORA/NIS2 impose cyber risk-management duties rather than fixed PQC dates). NIST CSWP 39. Ponemon Institute / IBM Cost of a Data Breach methodology.',
  },
}
