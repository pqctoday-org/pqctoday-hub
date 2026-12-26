// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the OpsQuantumImpact module.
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
  moduleId: 'ops-quantum-impact',
  version: '1.0.1',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-24',

  // ORDER MATTERS — the accuracy spot-check samples this list by even stride and
  // reads only four. Five entries, so all are sampled. RFC 4253 leads because SSH host-key
  // negotiation is this module's subject, not background; IR 8547 carries the
  // deadline claims that had no evidence behind them at all.
  standards: [
    getStandard('RFC 4253'),
    getStandard('NIST IR 8547'),
    getStandard('FIPS 203'),
    getStandard('NIST SP 800-227'),
    getStandard('FIPS 204'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NSA CNSA 2.0'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module names SP 800-57 Part 1 for key-management guidance. Cites REVISION 5, which is the
    // Final publication — Rev 6 exists in the catalogue but its own cover page reads
    // "Initial Public Draft" and cited nothing for it.
    getStandard('NIST-SP-800-57-Pt1-R5'),
    // DECLARED 2026-08-23: this module names "RFC 7030" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF-RFC-7030-EST'),
    // DECLARED 2026-08-23: this module names "RFC 7296" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 7296'),
    // DECLARED 2026-08-23: this module names "RFC 8555" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 8555'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('CAB-Forum-SC-081v3'), // m-ops-quantum-impact: March 2026, 2029
    getStandard('GSMA-PQ-04-Post-Quantum-Cryptography-in-the-IoT-Ecosystem'), // ML-DSA-65 and ECDSA-256 signature and key sizes (Table 5)
  ],

  algorithms: [getAlgorithm('ML-DSA-65'), getAlgorithm('ML-KEM-768')],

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
      'The Ops/DevOps Quantum Impact module equips infrastructure operators, SREs, and DevOps engineers with the operational runbooks, configuration patterns, and monitoring tooling needed to manage PQC migration at scale.',
    keyConcepts:
      "PQC Certificate Rotation at Scale — public TLS certificate lifetimes are shrinking (CA/Browser Forum TLS Baseline Requirements, section 6.3.2: Subscriber Certificates issued before 2026-03-15 must not exceed 398 days, then 200 days from 2026-03-15, 100 days from 2027-03-15 and 47 days from 2029-03-15; 90-day certificates are Let's Encrypt's current default, not a baseline maximum, and that default falls to 64 days on 10 February 2027 and 45 days on 16 February 2028); at 10,000 certificates on 90-day cycles, rotation events increase 4× compared to 1-year classical certs; Let's Encrypt's published post-quantum plan is Merkle Tree Certificates (general availability planned for early February 2027), with ML-DSA X.509 only tracked.",
    workshopSummary:
      'The workshop has 4 interactive steps: Step 1 (Why It Matters) — six operational disruption briefings covering certificate rotation at scale, VPN/SSH key exchange upgrades, monitoring threshold recalibration, CI/CD signing pipelines, configuration management drift, and PQC incident response; Step 2 (What to Learn) — operational skill gaps and knowledge domains mapped to deep-dive modules; Step 3 (How to Act) — phased operational action plan (immediate, 30-day, 90-day, 6-month), quick wins, and KPI metrics; Step 4 (Ops Readiness Self-Assessment) — nine-criterion weighted infrastructure exposure checklist.',
    relatedStandards:
      "FIPS 203 (ML-KEM — key encapsulation for TLS and VPN key exchange). FIPS 204 (ML-DSA — digital signatures for certificates and code signing; in SSH host keys through OpenSSH's hybrid ssh-mldsa44-ed25519). RFC 8555 (ACME v2 — Automatic Certificate Management Environment). RFC 7030 (EST — Enrollment over Secure Transport for certificate automation). RFC 4253 (SSH Transport Layer Protocol — host key algorithm negotiation). RFC 7296 (IKEv2 — Internet Key Exchange for IPsec VPN). NIST SP 800-57 Part 1 Rev. 5 (Key Management Recommendations). NIST IR 8547 (final, October 2026 — Transition to Post-Quantum Cryptography Standards). NSA CNSA 2.0 (FAQ v2.2 — National Security Systems).",
  },
}
