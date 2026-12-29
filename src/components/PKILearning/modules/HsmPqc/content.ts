// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the HsmPqc module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'
import { citedStandards } from '../trustHardwareCitations'

export const content: ModuleContent = {
  moduleId: 'hsm-pqc',
  version: '1.0.4',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-27',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    // Repointed 2026-08-22: this declared the DEPRECATED row `NIST SP 800-108`,
    // whose superseded_by names this one. A module pointing the accuracy check at a
    // retired row is worse than pointing it nowhere — the check runs, reads a
    // superseded document, and reports success.
    getStandard('NIST-SP-800-108-R1'),
    getStandard('NIST SP 800-208'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('RFC 3394'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels an AES-GCM mechanism it describes as conforming to SP 800-38D
    // and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "SP 800-38D" against a row filed as NIST-SP-800-38D.
    getStandard('NIST-SP-800-38D'),
    // DECLARED 2026-08-23: this module names "SP 800-90A" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-90A-R1'),
    // Declared 23 Oct 2026: the "What the lab tests" panel (Learn > HSM Firmware Migration), the
    // hedged-signing and side-channel notes and the PKCS#11 v3.2 statements quote these.
    getStandard('NIST-FIPS140-3-IG-PQC'), // IG 10.3.A self-tests, IG D.S KEM, IG C.N, IG 12.A
    getStandard('CMVP-MGMT-MANUAL'), // submission scenarios: FS, UPDT, ALG, CVE
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'), // CAVP vs CMVP
    getStandard('PKCS11-V32-OS-OASIS'), // OASIS Standard, 3 June 2026
    getStandard('NIST-SP-800-140F'), // section 6.2: no approved non-invasive test metrics
    // Declared 19 Nov 2026: the regulatory notes name "NIST IR 8547 (final October 2026)"
    // and cited nothing for it (library row: Final, last updated 2026-10-27).
    getStandard('NIST IR 8547'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('What-is-Azure-Dedicated-HSM'), // m-hsm-pqc: wave 4c
    // Hardware maintenance section (hardwareMaintenanceSection.ts) active Library sources:
    getStandard('NIST SP 800-53'),
    getStandard('PCI-PTS-HSM-Modular-Security-Requirements-v4-0'),
    getStandard('NIST SP 800-88'),
    getStandard('ENISA-EUCC-Assurance-Continuity-Change-Scenarios'),
    getStandard('NIST-SP-800-57-Pt1-R6'),
    // Release 4.202 trust-hardware changes: the Library rows the new statements come from.
    ...citedStandards('hsm-pqc'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('Raccoon-A-Side-Channel-Secure-Signature-Scheme'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-512'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('SLH-DSA-SHA2-128f'),
    getAlgorithm('RSA-2048'),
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
      'HSM architecture for PQC (FIPS 140-3 levels, on-prem vs cloud side-by-side). PKCS#11 v3.2 PQC mechanisms (CKM_ML_KEM_KEY_PAIR_GEN, CKM_ML_KEM, CKM_ML_DSA_KEY_PAIR_GEN, CKM_ML_DSA, CKM_HASH_ML_DSA, CKM_SLH_DSA_KEY_PAIR_GEN, CKM_SLH_DSA, plus CKK_ML_KEM, CKK_ML_DSA, and CKK_SLH_DSA key types). On-prem HSM deep dive (Thales Luna, Entrust nShield, Utimaco Quantum Protect, Securosys Primus HSM CyberVault). Cloud HSM deep dive (AWS CloudHSM, Azure Cloud HSM, Azure Managed HSM, Azure Dedicated HSM, Google Cloud HSM) and Tessera as a specification with no product or certificate yet. Side-channel attack surfaces (NTT power analysis, EM emanation, fault injection, ML-DSA hedged signing). What the lab tests for an HSM (CAVP algorithm certificates, the CMVP module certificate and its Security Policy, FIPS 140-3 IG 10.3.A self-tests and pairwise tests, and which CMVP submission scenario a firmware update falls under).',
    workshopSummary:
      'Five interactive steps: (1) PKCS#11 PQC Simulator — 8 operations with classical comparison and on-prem vs cloud notes; (2) Vendor Comparison — Interactive matrix with PQC support status filters and per-vendor details; (3) HSM Migration Planner — 4-phase firmware migration wizard; (4) FIPS Validation Tracker — CMVP/CAVP PQC validation status per vendor; (5) Capacity Calculator — Size an HSM fleet across enterprise use cases and compare classical vs next-gen HSM throughput and quantum-crypto impact.',
    relatedStandards:
      'FIPS 140-3 (Cryptographic Module Validation) and FIPS 140-2 Historical transition (September 2026). PKCS#11 v3.2 (ratified OASIS Standard, 3 June 2026 — adds ML-KEM, ML-DSA, SLH-DSA mechanisms; supersedes v3.1 from 2023). FIPS 203/204/205 (ML-KEM, ML-DSA, SLH-DSA). NIST SP 800-208 (Stateful Hash-Based Signatures). NIST IR 8547 (final October 2026). CNSA 2.0 (NSA FAQ v2.2 for NSS). EO 14412 & OMB M-26-15 (US federal civilian). EU PQC Roadmap v1.1.',
  },
}
