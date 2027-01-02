// SPDX-License-Identifier: AGPL-3.0-only
import type { ArtifactFormData } from './ArtifactBuilder'
import { TIMELINE_COUNTRY_DEADLINE_YEAR } from '@/data/timelineFacts.generated'

export const CRYPTO_API_SAMPLE: ArtifactFormData = {
  stackInventory: {
    applicationType: 'server-side service',
    language: 'Java',
    currentCryptoApi: ['jce-provider', 'bouncycastle'],
    provider: ['software', 'hsm'],
  },
  refactorScope: {
    targetAlgorithms: ['ML-KEM', 'ML-DSA'],
    callSiteCount: 'medium',
    cryptoAgilityNow: 'partially-hardcoded',
    runtimeFallback: 'must-support',
    fallbackEvidence: 'unverified',
  },
  plan: {
    refactorPlan:
      'Introduce a signing/KEM facade over the JCE provider seam first; migrate the 30-odd direct BouncyCastle call sites behind it service by service, TLS termination before data-at-rest; wire algorithm selection to configuration so the ML-DSA-87 upgrade is a config change, not a refactor.',
  },
}

export const STAKEHOLDER_COMMS_SAMPLE: ArtifactFormData = {
  'stakeholder-map': {
    'key-stakeholders':
      'Board risk committee; CIO/CTO; platform engineering; procurement; external auditors',
    'stakeholder-concerns':
      'Cost and timing of migration; service stability during cutover; audit evidence',
    'influence-level': 'manage-closely',
  },
  'message-framework': {
    'decision-audience': 'board',
    'decision-initiative': 'PQC discovery and inventory (Phase 1)',
    'board-message':
      'Quantum risk is a dated, budgetable program — here is the roadmap, the gates, and the quarterly KPI pack.',
    'technical-leadership-message':
      'Two-track migration: confidentiality (KEM) first for HNDL exposure, signatures on the PKI refresh cycle.',
    'dev-teams-message':
      'Crypto goes behind the facade — algorithm choice becomes configuration, not code change.',
    'external-partners-message':
      'Dated PQC commitments enter contracts at renewal; interop testing windows published per wave.',
  },
  'communication-cadence': {
    'reporting-frequency': 'monthly',
    'status-report-format': 'dashboard',
  },
  'escalation-criteria': {
    'escalation-triggers':
      'Slip > 1 quarter against a regulatory buffer; a Tier-1 vendor dropping PQC support; a deployed-algorithm vulnerability.',
  },
}

export const HYBRID_TRANSITION_SAMPLE: ArtifactFormData = {
  inventory: {
    protocol: 'TLS 1.3',
    currentAlgorithm: 'X25519',
    function: 'kem',
    dataLifetime: '5-15y',
    deploymentMaturity: 'in-production-with-agility',
  },
  constraints: {
    interoperabilityRequirement: ['classical-peers', 'fips-validated'],
    peerCapability: 'hybrid',
    fallbackPolicy: 'block',
    bandwidthBudget: 'moderate',
    cryptoAgility: 'medium',
    complianceDeadline: String(TIMELINE_COUNTRY_DEADLINE_YEAR.US),
  },
  plan: {},
}

export const CLOUD_MATRIX_SAMPLE: ArtifactFormData = {
  cloudPosture: {
    cloudProviders: ['AWS', 'Azure'],
    serviceModelMix: ['IaaS', 'SaaS'],
    regulatoryOverlay: [],
  },
  cryptoInventory: {
    assetClasses: ['TLS termination', 'KMS-backed keys'],
    customerKeyControl: 'customer-managed',
    dataResidency: 'multi-region-within-jurisdiction',
    crqcExposureHorizon: '5-15y',
  },
  plan: {},
}

export const BOARD_SAMPLE_SUMMARY =
  'Fictional learning example. The initial mandate funds discovery and planning; the program proposal follows inventory, risk analysis and option comparison. These are proposed decisions, not approvals already obtained.'
export const BOARD_SAMPLE_SCOPE =
  'use the customer portal, records archiving and retrieval service, and software signing service to explain different confidentiality and trust requirements. Identify which services can pilot and which depend on legacy or supplier changes. Record unknowns rather than assuming estate-wide readiness.'
export const BOARD_PITCH_SAMPLE: ArtifactFormData = {
  'executive-summary': { summary: BOARD_SAMPLE_SUMMARY },
  tldr: { summary: BOARD_SAMPLE_SUMMARY },
  'risk-overview': { risks: BOARD_SAMPLE_SCOPE },
  'quantum-urgency': {
    urgency:
      'Fictional scenario: records archiving and retrieval service protects customer records with 15-year secrecy requirements (HNDL exposure if encrypted transit is captured), while software signing service relies on long-lived root trust anchors (TNFL lead time to distribute PQC-capable verifiers before retiring classical roots).',
  },
  'crypto-inventory': {
    inventory:
      'Fictional Tier-1 scope: customer portal (TLS 1.3 ECDHE/RSA-2048), records archiving and retrieval service (envelope KEK wrapping + TLS), and software signing service (RSA-3072 code-signing pipeline). Discovery Phase 1 produces a CycloneDX 1.7 CBOM across internal and supplier components.',
  },
  'category-drivers': {
    drivers:
      'Fictional drivers: Quantum Exposure driven by >10-year record secrecy and long-lived signing roots; Migration Complexity driven by HSM firmware dependencies and partner TLS endpoints; Regulatory Pressure driven by sector transition milestones; Readiness gated on Phase-1 CBOM completion.',
  },
  'algorithm-migrations': {
    migrations:
      '- TLS 1.3 key exchange: X25519 / ECDHE P-256 -> X25519MLKEM768 hybrid (RFC 10024)\n- Software and firmware signing: RSA-3072 -> ML-DSA-65 / ML-DSA-87 (FIPS 204) with dual-signature transition\n- Archive key wrapping: RSA-2048 KEK transport -> ML-KEM-768 + AES-256 KW (SP 800-38F)',
  },
  'migration-effort': {
    effort:
      'Fictional effort estimate: customer portal hybrid TLS pilot (quick-win, 1 quarter); records archiving and retrieval service KEK re-wrap (moderate, 2 quarters); software signing service HSM + verifier trust-store rollout (multi-year, tied to CA refresh cycle).',
  },
  timeline: {
    timeline:
      'Fictional phased schedule:\n- Phase 1 (2027 Q1-Q2): Discovery, CycloneDX 1.7 CBOM baseline, and supplier readiness inquiry.\n- Phase 2 (2027 Q3-Q4): Customer portal X25519MLKEM768 canary pilot and HSM firmware lab qualification.\n- Phase 3 (2028-2030): Production rollout across archiving and software signing services ahead of 2030 deprecation milestones.',
  },
  'cost-benefit': {
    analysis:
      'Compare Phase-1 discovery + refresh-aligned migration against ad-hoc emergency replacement. Separate direct program outlays (discovery tooling, engineering effort, HSM upgrades) from scenario-modeled avoided loss; review assumptions at Gate G1 after CBOM completion.',
  },
  budget: {
    amount: '$420,000 Phase-1 discovery & pilot tranche (fictional sample)',
    breakdown:
      'Fictional sample request:\n- Program horizon and currency: 2027 Phase-1 tranche (USD)\n- Discovery & CBOM tooling allowance: $140,000\n- Internal & specialist engineering (120 days @ $1,500/day): $180,000\n- Lab HSM firmware test capacity & contingency reserve: $100,000\n- Release gate: Phase-2 implementation budget contingent on Gate G1 CBOM & pilot review.',
  },
  governance: {
    governance:
      'Fictional governance proposal: CISO as Executive Sponsor (Accountable); Head of Cryptographic Engineering as QRPM (Responsible); Legal/Compliance, Enterprise Architecture, and Procurement Consulted; quarterly risk-committee reporting and 12-month cap on approved policy exceptions.',
  },
  'peer-benchmark': {
    benchmark:
      'Fictional benchmark note: regulated sector peers are baselining CBOM inventories and piloting RFC 10024 hybrid TLS in 2027 while inserting FIPS 203/204 and FIPS 140-3 CMVP module requirements into 2027-2028 supplier renewals.',
  },
  actions: {
    recommendations:
      '1. [IMMEDIATE] Approve Phase-1 discovery mandate, scope boundary, and QRPM appointment.\n2. [IMMEDIATE] Baseline Tier-1 CBOM for customer portal, records archiving and retrieval service, and software signing service.\n3. [SHORT-TERM] Execute hybrid TLS 1.3 pilot and issue PQC questionnaire/contract clauses to Tier-1 HSM and cloud vendors.',
  },
  'sources-assumptions': {
    basis:
      'Fictional learning sample: 120 engineering days at $1,500/day + $140k sample discovery-tooling allowance + $100k lab/contingency reserve for 3 named fictional services. Not an organization inventory or supplier quote.',
  },
}

export function policySample(
  sector: string,
  organization: string,
  policyType:
    | 'crypto-algorithm'
    | 'key-management'
    | 'vendor-requirements'
    | 'migration-timeline' = 'crypto-algorithm'
): ArtifactFormData {
  const baseGeneral = {
    'org-name': organization,
    jurisdiction: sector === 'healthcare' ? 'Germany / EU' : 'United States',
    industry: sector,
    'policy-owner': 'Head of Cryptographic Engineering',
    'policy-version': '1.0',
    'effective-date': '2027-01-15',
    'review-cadence': 'Annually',
    approver: 'Chief Information Security Officer',
    frameworks: ['FIPS 203 (ML-KEM)', 'FIPS 204 (ML-DSA)', 'FIPS 205 (SLH-DSA)', 'NIST IR 8547'],
  }
  switch (policyType) {
    case 'key-management':
      return {
        general: baseGeneral,
        'key-lifecycle': {
          generation:
            'Fictional sample: Generate production PQC and hybrid keys inside FIPS 140-3 Level 2+ validated HSMs using SP 800-90A DRBGs seeded by SP 800-90B ESV-validated entropy sources.',
          'rotation-period': '1-year',
          storage:
            'Fictional sample: Store private signing and decapsulation keys in hardware security modules; wrap exported key material with AES-256-KWP (NIST SP 800-38F) under keys established via ML-KEM-768 or ML-KEM-1024.',
          'stateful-sig':
            'Fictional sample: Restrict LMS/HSS and XMSS (SP 800-208) to monotonic HSM-enforced state counters for firmware signing; prohibit VM snapshots or cloning of active signing-key state.',
          destruction:
            'Fictional sample: Zeroize retired private keys per organizational key-destruction procedures (aligned with SP 800-88 purge/destroy controls) and withdraw verifier trust anchors separately for signing keys.',
        },
        'hsm-requirements': {
          'hsm-pqc': ['fips-140-3', 'ml-kem', 'ml-dsa', 'hybrid', 'firmware-update', 'pkcs11-v32'],
        },
        exceptions: {
          'exception-process':
            'Fictional sample: Time-bounded exceptions (maximum 12 months) require CISO and Crypto Review Board approval, documented compensating controls, and a scheduled remediation milestone.',
        },
      }
    case 'vendor-requirements':
      return {
        general: baseGeneral,
        'vendor-crypto': {
          'pqc-readiness': [
            'pqc-roadmap',
            'ml-kem-support',
            'ml-dsa-support',
            'hybrid-support',
            'fips-validated',
            'crypto-agile',
            'cbom',
          ],
          'contract-clauses':
            'Fictional sample: Suppliers in Tier-1 data and trust paths deliver a CycloneDX 1.7 CBOM per major release, cite Active FIPS 140-3 CMVP module certificates where validated cryptography is required, support RFC 10024 hybrid TLS by 2028, and report cryptographic CVEs within 15 business days.',
          'assessment-frequency': 'annual',
        },
        exceptions: {
          'exception-process':
            'Fictional sample: Suppliers unable to meet PQC readiness milestones require a 12-month risk-accepted waiver, gateway/compensating-control review, and exit or replacement evaluation before renewal.',
        },
      }
    case 'migration-timeline':
      return {
        general: baseGeneral,
        deadlines: {
          'transition-deadline': '2030-12-31',
          'phase-0-deadline': 'Q2 2027',
          'phase-1-deadline': 'Q4 2027',
          'phase-2-deadline': 'Q4 2028',
          'phase-3-deadline': 'Q4 2030',
        },
        prioritization: {
          'priority-criteria': [
            'data-sensitivity',
            'compliance',
            'internet-facing',
            'data-retention',
          ],
          'hybrid-requirement':
            'Fictional sample: Deploy hybrid key exchange (X25519MLKEM768 / SecP256r1MLKEM768 per RFC 10024) on external TLS endpoints by Q4 2028 while retaining monitored fallback rules during partner transition.',
        },
        exceptions: {
          'exception-process':
            'Fictional sample: Phase-deadline extension requests must be submitted 90 days before the gate with CBOM scope, blocker evidence, compensating controls, and a revised sunset date.',
        },
      }
    case 'crypto-algorithm':
    default:
      return {
        general: baseGeneral,
        'approved-algorithms': {
          'approved-kem': ['ML-KEM-768', 'ML-KEM-1024', 'X25519MLKEM768'],
          'approved-sig': ['ML-DSA-65', 'ML-DSA-87', 'SLH-DSA-SHA2-256s'],
        },
        'prohibited-algorithms': {
          'prohibited-list': ['rsa-lt-3072', 'dsa', 'classical-asym'],
          'migration-required': ['ed25519', 'rsa-ge-3072'],
        },
        exceptions: {
          'exception-process':
            'Fictional sample: Temporary exceptions (maximum 12 months, renewable once) require Crypto Review Board evaluation, CISO risk acceptance, and compensating controls.',
        },
      }
  }
}

export const GENERAL_POLICY_SAMPLE = policySample('general', 'mid-size technology company (US)')

/** Carry an explicitly loaded example through downloads and saved worksheet inputs. */
export function markSampleReport(data: ArtifactFormData, markdown: string): string {
  return data.__worksheet?.source === 'sample' ? 'Sample data\n\n' + markdown : markdown
}
