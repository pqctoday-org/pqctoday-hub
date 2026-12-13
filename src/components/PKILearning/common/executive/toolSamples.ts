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
    'decision-audience': 'Board risk committee',
    'decision-initiative': 'Approve Phase 1 PQC discovery and inventory budget',
  },
  'message-framework': {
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
  'Fictional learning example. The initial mandate funds discovery and planning; the programme proposal follows inventory, risk analysis and option comparison. These are proposed decisions, not approvals already obtained.'
export const BOARD_SAMPLE_SCOPE =
  'use the customer portal, records archiving and retrieval service, and software signing service to explain different confidentiality and trust requirements. Identify which services can pilot and which depend on legacy or supplier changes. Record unknowns rather than assuming estate-wide readiness.'
export const BOARD_PITCH_SAMPLE: ArtifactFormData = {
  'executive-summary': { summary: BOARD_SAMPLE_SUMMARY },
  tldr: { summary: BOARD_SAMPLE_SUMMARY },
  'risk-overview': { risks: BOARD_SAMPLE_SCOPE },
}

export function policySample(sector: string, organization: string): ArtifactFormData {
  return {
    general: {
      'org-name': organization,
      jurisdiction: sector === 'healthcare' ? 'Germany / EU' : 'United States',
      industry: sector,
      'policy-owner': 'Head of Cryptographic Engineering',
      'policy-version': '1.0',
      'effective-date': '2027-01-01',
      'review-cadence': 'Annually',
      approver: 'CISO',
      frameworks: [],
    },
  }
}

export const GENERAL_POLICY_SAMPLE = policySample('general', 'mid-size technology company (US)')

/** Carry an explicitly loaded example through downloads and saved worksheet inputs. */
export function markSampleReport(data: ArtifactFormData, markdown: string): string {
  return data.__worksheet?.source === 'sample' ? 'Sample data\n\n' + markdown : markdown
}
