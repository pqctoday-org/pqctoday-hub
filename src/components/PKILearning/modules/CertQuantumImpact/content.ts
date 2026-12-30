// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the CertQuantumImpact module (cert-quantum-impact / LM-079).
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, EO_14412, NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'
import {
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '../PQCRiskManagement/data/cnsaLabels'

export const content: ModuleContent = {
  moduleId: 'cert-quantum-impact',
  lastReviewed: '2026-12-24',
  version: '1.0.0',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-CMVP-140-2-to-140-3-Transition-Timeline'),
    getStandard('NIST-ACVP'),
    getStandard('NIST-CMVP-ESV-Program'),
    getStandard('NIST-SP-800-90B'),
    getStandard('NIST-SP-800-90C'),
    getStandard('NIST IR 8547'),
    getStandard('NSA CNSA 2.0'),
    getStandard('NSA CNSA 2.0 FAQ'),
    getStandard('EO-2026-06-22-Securing-the-Nation'),
    getStandard('OMB-M-26-15'),
    getStandard('CIR-EU-2024-482-EUCC-Cybersecurity-Certification-Scheme'),
    getStandard('ECCG-Agreed-Cryptographic-Mechanisms-version-3'),
    getStandard('NIAP-CCEVS-POLICY-33'),
    getStandard('PCI-SSC-Blog-Publishes-PTS-HSM-v5-0'),
    getStandard('PCI-DSS-v4-0-1-Requirements-and-Testing-Procedures'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('ACVP-ML-DSA-JSON-Specification'),
    getStandard('ACVP-ML-KEM-JSON-Specification'),
    getStandard('ACVP-SLH-DSA-JSON-Specification'),
    getStandard('ANSSI-CC-PP-2016-05-EN-419221-5'),
    getStandard('Application-of-Attack-Potential-to-Smartcards-and-Similar-De'),
    getStandard('BSI TR-02102-1'),
    getStandard('BSI-CC-PP-0084-V2-2026'),
    getStandard('CMVP-MGMT-MANUAL'),
    getStandard('COMMON-CRITERIA'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('ETSI-TS-119-312-V2-2-1-Electronic-Signatures-and-Trust-Infra'),
    getStandard('Exploiting-Determinism-in-Lattice-based-Signatures-Practical'),
    getStandard('NIST IR 8545'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST SP 800-37'),
    getStandard('NIST-CMVP-MIP-List'),
    getStandard('NIST-CMVP-Validated-Modules'),
    getStandard('NIST-CSWP-37B-Automation-of-the-NIST-Cryptographic-Module-Va'),
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-Handbook-150-NVLAP-Procedures-and-General-Requirements'),
    getStandard('NIST-SP-800-140B'),
    getStandard('NIST-SP-800-140F'),
    getStandard('RFC-9909'),
    getStandard('SPHINCS-Plus-Spec-v31'),
    getStandard('User-Guide-for-the-CVP-Certification-Exam-Version-1-2'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
  ],

  deadlines: [
    {
      label: 'FIPS 140-2 certificates moved to CMVP Historical List',
      year: 2026,
      source: 'NIST CMVP',
    },
    {
      label: CNSA_ACQUISITION_LABEL,
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0 FAQ v2.2',
    },
    {
      label: CNSA_PHASE_OUT_LABEL,
      year: CNSA_2_0.softwareExclusive,
      source: 'CNSA 2.0 FAQ v2.2',
    },
    {
      label: CNSA_MANDATE_LABEL,
      year: CNSA_2_0.networkingExclusive,
      source: 'CNSA 2.0 FAQ v2.2',
    },
    {
      label: 'EO 14412: federal civilian HVA and high-impact system key establishment on PQC',
      year: EO_14412.keyEstablishment ?? 2030,
      source: 'EO 14412',
    },
    {
      label: 'EO 14412: federal civilian HVA and high-impact system digital signatures on PQC',
      year: EO_14412.digitalSignatures,
      source: 'EO 14412',
    },
    {
      label: 'NIST IR 8547: quantum-vulnerable public-key algorithms deprecated',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547',
    },
    {
      label: 'NIST IR 8547: quantum-vulnerable public-key algorithms disallowed',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547',
    },
  ],

  narratives: {
    overview:
      'The Certification Engineer Quantum Impact module equips CSTL lab testers, cryptographic module vendor engineers, and scheme reviewers with the decision framework needed to plan, scope, and verify post-quantum product certifications. It covers six validation-engineering impacts (FIPS 140-2 Historical transition and CMVP queue pressure, ACVP seed-driven AFT keyGen and CAST/PCT under IG 10.3.A, Entropy Source Validation under SP 800-90B, EUCC and NIAP Policy #33 cut-offs, PCI PTS HSM v5.0 vs. PCI DSS v4.0.1 boundaries, and avoiding ACVP-vs.-CMVP claim conflation), a nine-criterion certification evidence-scope checklist, and a phased action plan.',
    keyConcepts:
      'Algorithm validation (ACVP/CAVP) is not module validation (CMVP) — an ACVP validation record proves only that an algorithm implementation passed automated test vectors on a specific OE, not that the surrounding cryptographic module satisfies FIPS 140-3 physical, firmware, SSP, or self-test requirements. Post-quantum schemes add seed-driven AFT keyGen vectors, conditional CASTs (run before first operational use) and conditional PCTs (IG 10.3.A), and an SP 800-90B ESV certificate where the module claims entropy from a source inside its TOEPP (SP 800-90C RBG certificates are required for new submissions from 20 May 2028). Multi-scheme products must map separate evidence boundaries across FIPS 140-3, EUCC (CIR (EU) 2024/482 and EUCC ACM v3), NIAP Policy #33, and PCI PTS HSM v5.0.',
    workshopSummary:
      'The workshop has 4 interactive steps: review six certification-engineering impact drivers; identify priority learning gaps across CMVP, ACVP, ESV, EUCC, and PCI; build a phased validation-readiness plan; and complete a nine-item Certification Evidence Scope checklist with Yes, No, or Unknown. Unanswered items are never treated as low exposure.',
    relatedStandards:
      'FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA) — August 2024 NIST PQC standards. FIPS 140-3 and FIPS 140-3 Implementation Guidance (IG 10.3.A for CAST/PCT; CMVP FIPS 140-2 Historical List transition September 2026). NIST ACVP (Automated Cryptographic Validation Protocol) and CMVP ESV (Entropy Source Validation) backed by NIST SP 800-90B; NIST SP 800-90C (final, September 2025) for random bit generator constructions. NIST IR 8547 (final, October 2026 — 2030 deprecation, post-2035 disallowance). NSA CNSA 2.0 FAQ v2.2 (October 2026 — 2027/2030/2031 NSS milestones). EO 14412 (22 June 2026) and OMB M-26-15 (24 June 2026 — 2030 key establishment, 2031 signatures for federal civilian HVAs/high-impact systems). EUCC Commission Implementing Regulation (EU) 2024/482 and EUCC ACM v3. NIAP CCEVS Policy Letter #33 (CNSA 2.0 cut-offs). PCI PTS HSM v5.0 and PCI DSS v4.0.1.',
  },
}
