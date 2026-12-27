// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the ExecQuantumImpact module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, EO_14412 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'exec-quantum-impact',
  version: '1.3.0',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-27',

  standards: [
    getStandard('NSA CNSA 2.0'),
    getStandard('NIST IR 8547'),
    getStandard('NSM-10'),
    getStandard('EO-14306'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('DORA-REG-2022-2554'),
    getStandard('eIDAS-2-Regulation'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('FIPS 203'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('CCCS-ITSAP40018'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('G7-Financial-PQC-Roadmap-2026'),
    getStandard('GSA-PQC-Buyers-Guide-2025'),
    getStandard('NIS2-DIRECTIVE-2022-2555'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST NCCoE SP 1800-38B'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST-Selects-HQC-as-Fifth-Algorithm-for-Post-Quantum-Encrypt'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('Post-Quantum-Cryptography-Recommendations-for-Key-Fragmentat'),
    getStandard('RFC-10024'),
    getStandard('RFC-9155'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('US-CISA-PQC-OT-2024'),
    getStandard('WH-PQC-Report-2024'),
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
      label: 'EO 14412 / OMB M-26-15: federal civilian agency key establishment on PQC',
      year: EO_14412.keyEstablishment,
      source: 'EO 14412 / OMB M-26-15',
    },
    {
      label: 'EO 14412 / OMB M-26-15: federal civilian agency digital signatures on PQC',
      year: EO_14412.digitalSignatures,
      source: 'EO 14412 / OMB M-26-15',
    },
  ],

  narratives: {
    overview:
      'The Executive Quantum Impact module equips C-suite leaders, CISOs, and board members with the strategic context and decision-making tools needed to act on the quantum computing threat. It addresses the six most material business risks (HNDL data exposure, regulatory milestones, board oversight, vendor supply chain, competitive disadvantage, and cyber insurance questions), provides a nine-criterion organizational evidence-scope checklist, and walks through building an actionable PQC migration roadmap framed for executive and board oversight.',
    keyConcepts:
      'Harvest Now, Decrypt Later (HNDL) — adversaries may be recording encrypted traffic today to decrypt once a cryptographically relevant quantum computer (CRQC) arrives; data that must stay confidential for a long time (health records, IP, state secrets) is exposed when its confidentiality period plus the time your migration takes is longer than the time until a CRQC arrives.',
    workshopSummary:
      'The workshop has 4 interactive steps: review executive decision drivers; identify priority learning needs; build a phased action plan; then answer an organizational evidence-scope checklist with Yes, No, or Unknown. The final step reports applicable drivers and unanswered questions rather than claiming to calculate organizational risk.',
    relatedStandards:
      "NSA CNSA 2.0 (Commercial National Security Algorithm Suite 2.0 — 2022 advisory; FAQ v2.2 October 2026). NIST IR 8547 (Transition to Post-Quantum Cryptography Standards — final, October 2026). NSM-10 (National Security Memorandum on Promoting U.S. Leadership in Quantum Computing, May 2022). EO 14306 (Presidential order sustaining PQC migration, June 2025). EO 14412, 'Securing the Nation Against Advanced Cryptographic Attacks' (signed 22 June 2026) — the operative US federal civilian PQC mandate: key establishment by 31 December 2030 and digital signatures by 31 December 2031 for agency High Value Assets and high-impact systems (National Security Systems excluded, staying under CNSA 2.0), plus a direction to the FAR Council to propose a contractor rule by December 2026. OMB M-26-15 (24 June 2026) — its implementing guidance, setting the five-phase agency migration schedule and requiring agency PQC migration plans at OMB. EU Coordinated Implementation Roadmap for PQC (v1.1, June 2025). DORA (EU Digital Operational Resilience Act, enforcement January 2025).",
  },
}
