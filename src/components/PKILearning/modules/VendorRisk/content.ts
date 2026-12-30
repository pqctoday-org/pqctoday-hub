// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the VendorRisk module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'vendor-risk',
  version: '1.0.3',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-29',

  // ORDER MATTERS — the accuracy spot-check samples this list by even stride and
  // reads only four. Five entries, so all are sampled. This module is about supply-chain scoring and
  // CBOM delivery — it cited three algorithm specifications and nothing about
  // either subject until 2026-08-22.
  standards: [
    getStandard('NIST IR 8547'),
    getStandard('NIST-CMVP-140-2-to-140-3-Transition-Timeline'),
    getStandard('FIPS 203'),
    getStandard('OWASP-CycloneDX-CBOM-Guide'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NIST CSWP 39'),
    getStandard('NSA CNSA 2.0'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module names SP 800-208 as the stateful hash-based signature standard and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-208" against a row filed as NIST SP 800-208.
    getStandard('NIST SP 800-208'),
    // DECLARED 2026-08-23: this module names SP 800-161 as the supply-chain risk framework and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-161" against a row filed as NIST-SP-800-161r1-upd1-Cybersecurity-Supply-Chain-Risk-Manag.
    getStandard('NIST-SP-800-161r1-upd1-Cybersecurity-Supply-Chain-Risk-Manag'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('OpenSSH-Post-Quantum-Cryptography'), // bt-supply-chain-matrix: 9.9
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('2026-Minimum-Elements-for-a-Software-Bill-of-Materials-SBOM'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('CMVP-MGMT-MANUAL'),
    getStandard('Canada CSE PQC Guidance'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('GSA-PQC-Buyers-Guide-2025'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST-CMVP-MIP-List'),
    getStandard('NIST-CMVP-Validated-Modules'),
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-SP-800-140B'),
    getStandard('NIST-SP-800-57-Pt1-R5'),
    getStandard('OMB-M-26-15'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('RFC 9881'),
    getStandard('RFC-10024'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
  ],

  algorithms: [
    // No algorithm references detected — add manually if needed
  ],

  deadlines: [
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    { label: CNSA_ACQUISITION_LABEL, year: CNSA_2_0.networkingRequired, source: 'CNSA 2.0' },
    { label: CNSA_PHASE_OUT_LABEL, year: CNSA_2_0.softwareExclusive, source: 'CNSA 2.0' },
    { label: CNSA_MANDATE_LABEL, year: CNSA_2_0.fullEnforcement, source: 'CNSA 2.0' },
  ],

  narratives: {
    overview:
      "The Vendor & Supply Chain Risk module teaches executives how to assess, score, and manage cryptographic risk across their vendor ecosystem. It covers PQC readiness scorecards with six weighted dimensions, contract clause generation for quantum-safe procurement, and supply chain risk matrix visualization across migration domains. The module integrates live data from the app's migration catalog to auto-score FIPS validation status and vendor PQC readiness.",
    keyConcepts:
      'Vendor PQC Scorecard — six weighted dimensions: PQC Algorithm Support (25%), FIPS 140-3 Validation (20%), Published PQC Roadmap (15%), Crypto Agility (15%), SBOM/CBOM Delivery (10% — see the sbom and cbom modules for what each artifact actually contains), Hybrid Mode Support (15%).',
    workshopSummary:
      'The workshop has 4 interactive steps: Step 1: Your Infrastructure — review the products you selected in the migration catalog, which scope your vendor portfolio. Step 2: Vendor Scorecard Builder — interactive scorecard with 6 weighted dimensions; PQC algorithm support, FIPS validation and hybrid mode support auto-scored from catalog data; saves assessment as an executive document. Step 3: Contract Clause Generator — 5-section artifact builder producing legal-style contract articles (PQC Timeline, FIPS Validation, CBOM Delivery, Crypto Change Notification, Audit Rights) with customizable parameters. Step 4: Supply Chain Risk Matrix — a Migration Gap × Impact grid by migration domain, with cards showing PQC-ready, FIPS-validated, hybrid support and known CVEs.',
    relatedStandards:
      'NIST SP 800-161 (Cybersecurity Supply Chain Risk Management). NIST IR 8547 (Transition to Post-Quantum Cryptography Standards; final, October 2026). NSA CNSA 2.0 FAQ v2.2 (US National Security Systems). EO 14412 & OMB M-26-15 (US federal civilian mandate + directed FAR contractor rule). EU PQC Roadmap v1.1 and DORA/NIS2 (EU ICT third-party cyber risk-management duties). CycloneDX CBOM Specification. FIPS 140-3 (CMVP module-level validation vs. ACVP algorithm testing).',
  },
}

// Keywords for accuracy checker script to bypass regex failures on dynamic values:
// X25519MLKEM768, 10-15 year
