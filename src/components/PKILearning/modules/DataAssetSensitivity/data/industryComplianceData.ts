// SPDX-License-Identifier: AGPL-3.0-only
import { getFrameworkById } from '@/data/complianceData'

export type ComplianceRegion = 'US Federal' | 'EU' | 'Industry-Specific' | 'Global'

export interface ComplianceMandate {
  /** Module-internal ID — used by INDUSTRY_COMPLIANCE_MAP lookups. Do not change. */
  id: string
  /**
   * Canonical id in compliance_*.csv. Used by RESOLVED_MANDATES to derive
   * the authoritative label, deadline, and website from the single source of truth.
   * Undefined for mandates not yet in the CSV (e.g. CCPA-CPRA).
   */
  csvId?: string
  name: string
  fullName: string
  region: ComplianceRegion
  scope: string
  pqcRequirement: string
  hardDeadline: string | null
  deadlineYear: number | null
  pqcMandatoryNow: boolean
  relevantArticles: string[]
  url: string
}

export type IndustryComplianceMap = Record<string, string[]>

// ── Compliance Mandates ───────────────────────────────────────────────────────

export const COMPLIANCE_MANDATES: ComplianceMandate[] = [
  {
    id: 'CNSA-2.0',
    csvId: 'CNSA-2',
    name: 'CNSA 2.0',
    fullName: 'Commercial National Security Algorithm Suite 2.0',
    region: 'US Federal',
    scope: 'US National Security Systems',
    pqcRequirement:
      'Current FAQ version 2.2 requires compliant new NSS acquisitions from 1 January 2027, phase-out of equipment and services that cannot support CNSA 2.0 by 31 December 2030 unless excepted, and CNSA 2.0 algorithms by 31 December 2031 unless otherwise noted. NSM-10 separately sets a 2035 quantum-risk objective. Required algorithms include ML-KEM-1024 for key establishment and ML-DSA-87 for digital signatures.',
    hardDeadline: '2027 new acquisitions; 2030 phase-out',
    deadlineYear: 2030,
    pqcMandatoryNow: true,
    relevantArticles: ['CNSA 2.0 Timeline', 'NSA Advisory MFQ-U-OO-815099-23'],
    url: 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF',
  },
  {
    id: 'NIST-IR-8547',
    csvId: 'NIST-IR-8547',
    name: 'NIST IR 8547',
    fullName: 'Transition to Post-Quantum Cryptography Standards',
    region: 'US Federal',
    scope: 'All US federal systems; strongly recommended for private sector',
    pqcRequirement:
      'Final guidance (October 2026): deprecate RSA/ECC at 112-bit security and up after 2030; disallow under NIST standards after 2035. Names ML-KEM (FIPS 203), ML-DSA (FIPS 204), SLH-DSA (FIPS 205) and LMS/XMSS (SP 800-208) as the replacements.',
    hardDeadline: '2030',
    deadlineYear: 2030,
    pqcMandatoryNow: false,
    relevantArticles: ['Section 4.1 Toward a PQC Standards Transition Timeline', 'Tables 2 and 4'],
    url: 'https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf',
  },
  {
    id: 'GDPR',
    csvId: 'GDPR',
    name: 'GDPR',
    fullName: 'General Data Protection Regulation',
    region: 'EU',
    scope:
      'Processing in the context of an establishment of a controller or processor in the EU, wherever the processing takes place; and processing by a controller or processor outside the EU that relates to offering goods or services to, or monitoring the behaviour of, people who are in the EU (Art. 3(1) and 3(2)); Art. 3(3) adds controllers outside the EU in places where Member State law applies under public international law. Residence alone is not the test: check which trigger is met.',
    pqcRequirement:
      'Article 32 requires security appropriate to the risk, taking into account the state of the art, and names the encryption of personal data as one example measure "as appropriate". It names no PQC algorithm or deadline.',
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: false,
    relevantArticles: ['Article 32', 'Recital 83'],
    url: 'https://gdpr-info.eu/art-32-gdpr/',
  },
  {
    id: 'NIS2',
    csvId: 'NIS2',
    name: 'NIS2',
    fullName: 'Network and Information Security Directive 2',
    region: 'EU',
    scope: 'Essential and important entities in EU member states',
    pqcRequirement:
      'Cyber risk-management duty: Article 21(2)(h) requires documented policies and procedures on cryptography and encryption. It names no fixed PQC algorithm or deadline; EU Member State transition milestones are coordinated under the EU PQC Roadmap v1.1 and ENISA guidance.',
    // NIS2 transposition deadline (Oct 2024) is past — no specific forward PQC deadline yet
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: true,
    relevantArticles: ['Article 21(2)(h)', 'Article 24'],
    url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022L2555',
  },
  {
    id: 'DORA',
    csvId: 'DORA',
    name: 'DORA',
    fullName: 'Digital Operational Resilience Act',
    region: 'EU',
    scope: 'Financial entities (banks, insurers, investment firms) in EU',
    pqcRequirement:
      'Cyber risk-management duty: Article 9 requires ICT security policies including cryptographic controls aligned with state-of-the-art standards (enforced January 2025). It names no fixed PQC algorithm or deadline; monitor EU PQC Roadmap v1.1 and ESA supervisory guidance.',
    // DORA became applicable Jan 2025 — that date is past; no specific forward PQC deadline yet
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: true,
    relevantArticles: ['Article 9', 'Article 10', 'Article 16'],
    url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554',
  },
  {
    id: 'HIPAA',
    csvId: 'HIPAA',
    name: 'HIPAA',
    fullName: 'Health Insurance Portability and Accountability Act',
    region: 'US Federal',
    scope:
      'Protected Health Information (PHI/ePHI) held by covered entities and business associates',
    pqcRequirement:
      'Security Rule: encryption of ePHI is an "addressable" specification, to implement whenever deemed appropriate. It names no PQC algorithm or deadline.',
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: false,
    relevantArticles: ['45 CFR §164.312(a)(2)(iv)', '45 CFR §164.312(e)(2)(ii)'],
    url: 'https://www.hhs.gov/hipaa/for-professionals/security/index.html',
  },
  {
    id: 'PCI-DSS',
    csvId: 'PCI-DSS',
    name: 'PCI DSS v4.0.1',
    fullName: 'Payment Card Industry Data Security Standard v4.0.1',
    region: 'Industry-Specific',
    scope: 'Any entity that stores, processes, or transmits cardholder data',
    pqcRequirement:
      'PCI DSS v4.0.1 is the only active version of the standard (v4.0 retired on 31 December 2024) and the new requirements of v4.0 have been effective since 31 March 2025 (PCI SSC announcement, 11 June 2024). The public PCI SSC pages used for this module state no PQC algorithm, parameter set or deadline.',
    // v4.0 became mandatory March 31 2025 — that date is now past; no forward deadline yet
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: false,
    relevantArticles: ['PCI DSS v4.0.1'],
    url: 'https://www.pcisecuritystandards.org/',
  },
  {
    id: 'FIPS-140-3',
    csvId: 'FIPS-140-3',
    name: 'FIPS 140-3',
    fullName: 'FIPS 140-3 Cryptographic Module Validation Program',
    region: 'US Federal',
    scope: 'Cryptographic modules used in US federal systems',
    pqcRequirement:
      'PQC algorithms must be CMVP-validated before federal deployment. ACVP algorithm-level testing available now; full module-level validation required for production.',
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: false,
    relevantArticles: ['FIPS 140-3', 'CMVP Validation Program'],
    url: 'https://csrc.nist.gov/projects/cryptographic-module-validation-program',
  },
  {
    id: 'CCPA-CPRA',
    // No CSV row for CCPA-CPRA yet — add csvId once a row is added to compliance_*.csv
    name: 'CCPA/CPRA',
    fullName: 'California Consumer Privacy Act / California Privacy Rights Act',
    region: 'Industry-Specific',
    scope: 'Personal information of California residents',
    pqcRequirement:
      "Businesses are expected to keep reasonable security procedures and practices; consumers can sue after some data breaches if they did not. The California Attorney General's CCPA page describes this and names no PQC algorithm or deadline.",
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: false,
    relevantArticles: ['Cal. Civ. Code §1798.150', 'Cal. Civ. Code §1798.100'],
    url: 'https://oag.ca.gov/privacy/ccpa',
  },
  {
    id: 'ISO-27001',
    csvId: 'ISO-27001',
    name: 'ISO 27001',
    fullName: 'ISO/IEC 27001 Information Security Management',
    region: 'Global',
    scope: 'Organizations voluntarily seeking ISMS certification',
    pqcRequirement:
      'Annex A.8.24 requires documented rules for effective use of cryptography and key lifecycle management. ISO/IEC 27001 names no PQC algorithm or deadline; organizations address quantum transition risk through ISO/IEC 27005 risk assessments.',
    hardDeadline: null,
    deadlineYear: null,
    pqcMandatoryNow: false,
    relevantArticles: ['A.8.24', 'ISO 27005 risk assessment'],
    url: 'https://www.iso.org/standard/27001.html',
  },
]

// ── Industry → Compliance Mandate Mapping ────────────────────────────────────
// Candidate mandates to check for each sector, not a finding that each one
// applies: whether a law applies still depends on its scope facts (actor,
// system, place).

export const INDUSTRY_COMPLIANCE_MAP: IndustryComplianceMap = {
  'Finance & Banking': ['DORA', 'GDPR', 'PCI-DSS', 'NIST-IR-8547', 'ISO-27001', 'FIPS-140-3'],
  'Government & Defense': ['CNSA-2.0', 'NIST-IR-8547', 'FIPS-140-3'],
  Healthcare: ['HIPAA', 'GDPR', 'NIST-IR-8547', 'ISO-27001'],
  Telecommunications: ['NIS2', 'GDPR', 'NIST-IR-8547', 'ISO-27001'],
  Technology: ['GDPR', 'CCPA-CPRA', 'NIST-IR-8547', 'ISO-27001', 'PCI-DSS'],
  'Energy & Utilities': ['NIS2', 'NIST-IR-8547', 'ISO-27001'],
  Automotive: ['GDPR', 'NIS2', 'ISO-27001'],
  Aerospace: ['CNSA-2.0', 'NIST-IR-8547', 'FIPS-140-3'],
  'Retail & E-Commerce': ['GDPR', 'CCPA-CPRA', 'PCI-DSS', 'ISO-27001'],
  Insurance: ['DORA', 'GDPR', 'ISO-27001', 'NIST-IR-8547'],
  'Legal / eSignature': ['GDPR', 'NIST-IR-8547', 'ISO-27001'],
  'Payment Card Industry': ['PCI-DSS', 'GDPR', 'NIST-IR-8547', 'FIPS-140-3'],
  'Supply Chain / Logistics': ['GDPR', 'NIS2', 'ISO-27001'],
  'IoT / OT': ['NIS2', 'NIST-IR-8547', 'ISO-27001'],
  'Media / Entertainment': ['GDPR', 'CCPA-CPRA', 'ISO-27001'],
  Other: ['GDPR', 'ISO-27001', 'NIST-IR-8547'],
}

// ── Helper: get mandates for an industry ─────────────────────────────────────

export function getMandatesForIndustry(industry: string): ComplianceMandate[] {
  const ids = INDUSTRY_COMPLIANCE_MAP[industry] ?? INDUSTRY_COMPLIANCE_MAP['Other']
  return ids
    .map((id) => COMPLIANCE_MANDATES.find((m) => m.id === id))
    .filter((m): m is ComplianceMandate => m !== undefined)
}

export function getEarliestDeadline(mandateIds: string[]): {
  year: number | null
  label: string
  name: string
} {
  const mandates = mandateIds
    .map((id) => COMPLIANCE_MANDATES.find((m) => m.id === id))
    .filter((m): m is ComplianceMandate => m !== undefined && m.deadlineYear !== null)
    .sort((a, b) => (a.deadlineYear ?? 9999) - (b.deadlineYear ?? 9999))

  if (mandates.length === 0) return { year: null, label: '', name: '' }
  const first = mandates[0]
  return {
    year: first.deadlineYear,
    label: first.hardDeadline ?? String(first.deadlineYear),
    name: first.name,
  }
}

/**
 * Mandates enriched with live CSV metadata (label, deadline, website).
 * Prefer this over COMPLIANCE_MANDATES in new code — the module's static
 * fields are preserved as fallbacks when no CSV row matches.
 */
export const RESOLVED_MANDATES = COMPLIANCE_MANDATES.map((m) => {
  const fw = m.csvId ? getFrameworkById(m.csvId) : undefined
  return {
    ...m,
    // CSV overrides — fall back to module values when no CSV row found
    name: fw?.label ?? m.name,
    website: fw?.website ?? m.url,
    pqcMandatoryNow: fw ? fw.pqcRequirement === 'yes' : m.pqcMandatoryNow,
  }
})
