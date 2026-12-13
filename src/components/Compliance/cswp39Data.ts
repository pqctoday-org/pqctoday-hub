// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Static data for the CSWP.39 Framework Explorer tab on the Compliance page,
 * and the CSWP.39 section accordion on the Command Center.
 *
 * Two parallel models exported here:
 *
 *   1. CSWP39_SECTIONS — authoritative 4-section structure that matches the
 *      actual NIST CSWP.39-upd1 (19 Dec 2025, updated 29 Jun 2026) document outline:
 *        §3 Crypto Agility for Security Protocols
 *        §4 Crypto Agility in System Implementations
 *        §5 Strategic Plan for Managing Crypto Risks
 *        §6 Future Works (incl. §6.5 Maturity Assessment)
 *      Used by the Command Center accordion.
 *
 *   2. CSWP39_STEPS — synthesized 5-step operational cycle
 *      (Govern → Inventory → Identify Gaps → Prioritise → Implement) cross-walked
 *      to CSWP.39 sections. Retained intentionally for the Compliance CSWP.39
 *      Explorer (`CSWP39AgilityExplorer.tsx` + `cswp39RedesignData.ts`) because it
 *      carries the per-persona `STEP_OWNERS` lens; each step surfaces its parent
 *      NIST section via `Cswp39SectionBadge` so it stays aligned with Command Center.
 *
 * SOURCE STALENESS: bump CSWP39_SOURCE_METADATA.dataExtractedAt and nextReviewBy
 * every time the upstream NIST CSWP.39 document is verified against this static data.
 * The vitest spec in cswp39Data.test.ts fails CI if nextReviewBy < today, forcing
 * a manual re-verification cycle.
 */

export interface CSWP39SourceMetadata {
  documentLabel: string
  documentTitle: string
  documentVersion: string
  /** Original publication date of this edition (ISO). */
  publicationDate: string
  /** Date of the latest in-place update to this edition (ISO), when NIST has issued one. */
  updatedDate?: string
  sourceUrl: string
  dataExtractedAt: string
  nextReviewBy: string
}

export const CSWP39_SOURCE_METADATA: CSWP39SourceMetadata = {
  documentLabel: 'NIST CSWP.39-upd1',
  documentTitle: 'Considerations for Achieving Crypto Agility: Strategies and Practices',
  // NIST CSWP 39upd1 (DOI 10.6028/NIST.CSWP.39-upd1) carries "December 19, 2025 (includes
  // updates as of 06-29-2026)". The original CSWP 39 was withdrawn on 29 June 2026 and is
  // superseded in its entirety by 39upd1.
  documentVersion: 'Final (upd1), updated 2026-06-29',
  publicationDate: '2025-12-19',
  updatedDate: '2026-06-29',
  sourceUrl: 'https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.39-upd1.pdf',
  // Re-verified 2026-10-17 against the NIST CSRC publication record and the
  // upd1 PDF: Update 1 remains the current Final, with no later revision listed.
  dataExtractedAt: '2026-10-17',
  nextReviewBy: '2027-01-17',
}

export interface CSWP39Step {
  id: 'govern' | 'inventory' | 'identify-gaps' | 'prioritise' | 'implement'
  number: 1 | 2 | 3 | 4 | 5
  title: string
  sectionRef: string
  explainer: string
  requirements: string[]
  cpmPillar: string
}

export const CSWP39_STEPS: CSWP39Step[] = [
  {
    id: 'govern',
    number: 1,
    title: 'Govern',
    sectionRef: '§5 (key activities, bullet 1)',
    explainer:
      'Embed crypto policy into standards, mandates, supply chains, threats, business requirements, partner ecosystem, stakeholders, crypto policies, and crypto architecture.',
    requirements: [
      'Documented organisation-wide crypto policy',
      'RACI (Responsible, Accountable, Consulted, Informed) across crypto decisions',
      'Standards-watch subscription (IETF, NIST, CA/B Forum, ETSI, BSI, ANSSI)',
      'Stakeholder and partner-ecosystem register',
      'Exception-handling workflow with compensating-control record',
    ],
    cpmPillar: 'Governance',
  },
  {
    id: 'inventory',
    number: 2,
    title: 'Inventory',
    sectionRef: '§5 (key activities, bullet 2)',
    explainer:
      'Build an asset-centric Cryptographic Bill of Materials (CBOM) across all six CSWP.39 asset classes — not just certificates.',
    requirements: [
      'CBOM covering Code, Libraries, Applications, Files, Protocols, and Systems',
      'Automated ingestion from SBOM / CMDB pipelines',
      'Annual refresh cadence at minimum (daily preferred)',
      'Asset criticality and data-sensitivity metadata per record',
      'Entropy Source Validation (SP 800-90B) status tracked alongside FIPS 140-3 cert number',
    ],
    cpmPillar: 'Inventory',
  },
  {
    id: 'identify-gaps',
    number: 3,
    title: 'Identify Gaps',
    sectionRef: '§5 (key activities, bullet 3)',
    explainer:
      'Audit the Management Tools layer that sits between Assets and the Risk Management engine. Without this layer the Information Repository is populated manually and the Risk Analysis Engine has stale, incomplete data.',
    requirements: [
      'Crypto scanners — algorithms, key lengths, cert details across code and traffic',
      'Vulnerability management — CVE feeds, library EoL tracking',
      'Asset management — CMDB / SBOM → CBOM pipelines',
      'Log management (SIEM) — crypto-drift events, cipher-suite anomalies',
      'Zero-Trust enforcement — policy engines that block disallowed cipher suites',
      'Data classification — sensitivity tags that drive prioritisation',
    ],
    cpmPillar: 'Observability',
  },
  {
    id: 'prioritise',
    number: 4,
    title: 'Prioritise',
    sectionRef: '§5 (key activities, bullet 4)',
    explainer:
      'Run a Risk Analysis Prioritisation Engine informed by crypto policy to produce a ranked asset list and KPIs the organisation can act on.',
    requirements: [
      'Scoring model incorporating FIPS status, ESV status, PQC readiness, EoL, posture score',
      'Critical / High / Medium / Low queue with per-asset action guidance',
      'KPI set reviewed monthly (coverage, MTTR, drift events, validation freshness)',
      'Data-sensitivity multiplier applied to attack-surface score',
      'Feedback loop to Governance — KPI exceptions update policy-as-code',
    ],
    cpmPillar: 'Assurance',
  },
  {
    id: 'implement',
    number: 5,
    title: 'Implement — Mitigate or Migrate',
    sectionRef: '§5 (key activities, bullet 5); mitigation via §4.6',
    explainer:
      'For each prioritised asset choose Migration (algorithm swap, preferred when agility allows) or Mitigation (crypto gateway / bump-in-the-wire, when direct modification is infeasible).',
    requirements: [
      'Crypto-agility assessment per asset (source available? modular API? update cadence?)',
      'Migration path with algorithm target (ML-KEM-768, ML-DSA-65, SLH-DSA) and timeline',
      'Mitigation gateway spec when migration blocked — with a suggested end (sunset) date; a Hub suggestion, not a CSWP.39 requirement',
      '§4.6 callout — a crypto gateway is framed as an architectural fix for legacy systems that cannot be modified directly, not a substitute for migrating the algorithm inside; decommission plan required',
      'Evidence artefacts per change type — CMVP cert number, ACVP run, CVE-scan clean',
    ],
    cpmPillar: 'Lifecycle',
  },
]

// ────────────────────────────────────────────────────────────────────────────
// Per-row cswp39_tags -> step lookup (2026-07-16, compliance-maintenance
// audit Phase 4.2). Compliance CSV rows carry cswp39_tags in the Crypto
// Posture Management PillarId vocabulary (cswp39:governance, cswp39:inventory,
// cswp39:observability, cswp39:assurance, cswp39:lifecycle — see
// complianceData.test.ts's "cswp39Tags use only valid Crypto Posture
// Management pillars" guard), a DIFFERENT vocabulary from this file's own
// 5-step ids above. Until this fix, retagging a compliance row's cswp39_tags
// had zero effect on this tab — CSWP39_CROSS_WALK is a hand-curated, static
// list. PILLAR_TO_STEP is the explicit, tested bridge between the two;
// cswp39Data.test.ts asserts every CSWP39_STEPS.cpmPillar maps back to the
// step that names it (bijective, so a future step/pillar edit can't silently
// drift out of sync).
// ────────────────────────────────────────────────────────────────────────────
import type { ComplianceFramework } from '@/data/complianceData'

export type Cswp39Pillar = 'governance' | 'inventory' | 'observability' | 'assurance' | 'lifecycle'

export const PILLAR_TO_STEP: Record<Cswp39Pillar, CSWP39Step['id']> = {
  governance: 'govern',
  inventory: 'inventory',
  observability: 'identify-gaps',
  assurance: 'prioritise',
  lifecycle: 'implement',
}

/** Active compliance rows whose cswp39_tags include the pillar this step maps from. */
export function frameworksForStep(
  stepId: CSWP39Step['id'],
  frameworks: ComplianceFramework[]
): ComplianceFramework[] {
  const pillar = (Object.keys(PILLAR_TO_STEP) as Cswp39Pillar[]).find(
    (p) => PILLAR_TO_STEP[p] === stepId
  )
  if (!pillar) return []
  const tag = `cswp39:${pillar}`
  return frameworks.filter((f) => f.cswp39Tags?.includes(tag))
}

export interface CSWP39Tier {
  level: 1 | 2 | 3 | 4
  name: string
  characteristics: string
  howToReach: string[]
  tone: 'error' | 'warning' | 'info' | 'success'
}

export const CSWP39_TIERS: CSWP39Tier[] = [
  {
    level: 1,
    name: 'Partial',
    characteristics:
      'Crypto practices unstructured; each team selects its own algorithms; no formal policy; supply-chain crypto risks unknown.',
    howToReach: ['Ad-hoc crypto choices are the baseline — no specific criteria'],
    tone: 'error',
  },
  {
    level: 2,
    name: 'Risk-Informed',
    characteristics:
      'Management-approved crypto policy exists but not organisation-wide; cryptographic architecture being developed; risk assessments drive prioritisation.',
    howToReach: [
      'Publish a management-approved crypto policy',
      'Stand up initial cryptographic inventory (certificates + libraries)',
      'Run first organisation-wide crypto-risk assessment',
    ],
    tone: 'warning',
  },
  {
    level: 3,
    name: 'Repeatable',
    characteristics:
      'Crypto agility formally integrated into risk management; roles and responsibilities defined; automated discovery and remediation tools deployed; agility practices tested.',
    howToReach: [
      'Automate CBOM ingestion from SBOM / CMDB pipelines',
      'Deploy crypto scanners, SIEM drift alerts, CMVP change-notice subscriptions',
      'Run tabletop exercises simulating algorithm / cert / library swap',
    ],
    tone: 'info',
  },
  {
    level: 4,
    name: 'Adaptive',
    characteristics:
      'Crypto agility measured and reported to executives; linked to financial and mission objectives; policies updated in near-real-time as standards and threats evolve.',
    howToReach: [
      'Policy-as-code with automated enforcement gates',
      'Continuous CMVP / ACVP / ESV synchronisation with inventory',
      'Board-level crypto attestation quarterly; IG-delta impact analysis live',
    ],
    tone: 'success',
  },
]

export interface CSWP39CrossWalkRow {
  stepId: CSWP39Step['id']
  frameworks: Array<{
    label: string
    hint: string
    /** Search term used on the Compliance Frameworks tab to surface the matching record */
    searchQuery: string
    /** Which of the existing 5 tabs to jump to */
    targetTab: 'standards' | 'technical' | 'certification' | 'compliance'
  }>
}

export const CSWP39_CROSS_WALK: CSWP39CrossWalkRow[] = [
  {
    stepId: 'govern',
    frameworks: [
      {
        label: 'OMB M-26-15 / M-23-02',
        hint: 'US federal non-NSS migration planning & inventory (M-26-15, June 2026, under EO 14412, updating M-23-02)',
        searchQuery: 'OMB',
        targetTab: 'compliance',
      },
      {
        label: 'DORA Art. 9',
        hint: 'EU ICT cyber risk-management duty (no fixed PQC deadline)',
        searchQuery: 'DORA',
        targetTab: 'compliance',
      },
      {
        label: 'NIS2 Art. 21',
        hint: 'EU cyber risk-management duty including cryptography (no fixed PQC deadline)',
        searchQuery: 'NIS2',
        targetTab: 'compliance',
      },
      {
        label: 'NSM-10',
        hint: 'US National Security Memorandum on quantum',
        searchQuery: 'NSM',
        targetTab: 'compliance',
      },
    ],
  },
  {
    stepId: 'inventory',
    frameworks: [
      {
        label: 'OMB M-26-15 / M-23-02',
        hint: 'US federal crypto inventory & migration plan (M-26-15, June 2026)',
        searchQuery: 'OMB',
        targetTab: 'compliance',
      },
      {
        label: 'CNSA 2.0',
        hint: 'NSS inventory of classical and PQC crypto',
        searchQuery: 'CNSA',
        targetTab: 'compliance',
      },
      {
        label: 'CycloneDX CBOM',
        hint: 'OWASP CBOM authoritative schema',
        searchQuery: 'CycloneDX',
        targetTab: 'technical',
      },
    ],
  },
  {
    stepId: 'identify-gaps',
    frameworks: [
      {
        label: 'FIPS 140-3 IG',
        hint: 'NIST CMVP Implementation Guidance updates',
        searchQuery: 'FIPS 140-3',
        targetTab: 'certification',
      },
      {
        label: 'CMVP change notices',
        hint: 'CMVP Modules-in-Process queue',
        searchQuery: 'CMVP',
        targetTab: 'certification',
      },
    ],
  },
  {
    stepId: 'prioritise',
    frameworks: [
      {
        label: 'NIST SP 800-131A',
        hint: 'Algorithm-transition priorities (3DES / RSA-1024 sunset)',
        searchQuery: '800-131A',
        targetTab: 'technical',
      },
      {
        label: 'CNSA 2.0 deadlines',
        hint: 'NSS only (CNSSP 15; NSA CNSA 2.0 FAQ v2.2, Timeframe): new acquisitions 1 Jan 2027; unsupported equipment phased out 31 Dec 2030 unless excepted; CNSA 2.0 mandated 31 Dec 2031 unless noted',
        searchQuery: 'CNSA',
        targetTab: 'compliance',
      },
    ],
  },
  {
    stepId: 'implement',
    frameworks: [
      {
        label: 'FIPS 203 / 204 / 205',
        hint: 'ML-KEM, ML-DSA, SLH-DSA PQC standards',
        searchQuery: 'FIPS 203',
        targetTab: 'technical',
      },
      {
        label: 'FIPS 140-3 Level 3',
        hint: 'Validated module requirement',
        searchQuery: 'FIPS 140-3',
        targetTab: 'certification',
      },
      {
        label: 'ACVP',
        hint: 'Automated Cryptographic Validation Protocol',
        searchQuery: 'ACVP',
        targetTab: 'certification',
      },
      {
        label: 'CA/B SC-081v3',
        hint: '47-day TLS cert cadence by March 2029 (CA/B Forum SC-081v3)',
        searchQuery: 'SC-081',
        targetTab: 'compliance',
      },
    ],
  },
]

// ────────────────────────────────────────────────────────────────────────────
// CSWP39_SECTIONS — authoritative document outline
//
// Mirrors the actual NIST CSWP.39-upd1 (2025-12-19, updated 2026-06-29) section structure so the
// Command Center can surface §3 / §4 / §5 / §6 explicitly for auditors who
// expect to see them by section number, separate from the synthesized 5-step
// migration model in CSWP39_STEPS.
//
// `relatedStepIds` and `relatedZoneIds` map a section back into the existing
// 5-step process and the Fig 3 zones, so a reader who clicks "§4 System
// Implementations" lands on the relevant strategic-plan step and the
// Mitigation / Migration zones without having to re-navigate.
// ────────────────────────────────────────────────────────────────────────────

import type { ZoneId } from '@/data/cswp39ZoneData'

export interface CSWP39Section {
  id: 'section-3' | 'section-4' | 'section-5' | 'section-6'
  /** Section reference label, e.g. "§3" — matches how artifacts cite it. */
  ref: string
  /** Document title for the section. */
  title: string
  /** One-paragraph plain-English summary suitable for an executive. */
  summary: string
  /** Sub-sections of interest in the section, with their numbers. */
  subSections: Array<{ ref: string; title: string }>
  /** 5-step process steps that aggregate the work of this section. */
  relatedStepIds: CSWP39Step['id'][]
  /** Fig 3 zones whose artifacts roll up to this section. */
  relatedZoneIds: ZoneId[]
}

export const CSWP39_SECTIONS: CSWP39Section[] = [
  {
    id: 'section-3',
    ref: '§3',
    title: 'Crypto Agility for Security Protocols',
    summary:
      'How protocols (TLS, IPsec, SSH, S/MIME, code-signing) negotiate algorithms and how new algorithms — including post-quantum primitives — are introduced without breaking backwards compatibility.',
    subSections: [
      { ref: '§3.1', title: 'Algorithm Identification' },
      { ref: '§3.1.1', title: 'Mandatory-to-Implement Algorithms' },
      { ref: '§3.2', title: 'Algorithm Transitions' },
      { ref: '§3.2.1', title: 'Preserving Protocol Interoperability' },
      { ref: '§3.2.4', title: 'Hybrid Cryptographic Algorithms' },
      { ref: '§3.3', title: 'Cryptographic Key Establishment' },
      { ref: '§3.4', title: 'Balancing Security Strength and Protocol Complexity' },
    ],
    relatedStepIds: ['inventory', 'implement'],
    relatedZoneIds: ['assets', 'migration'],
  },
  {
    id: 'section-4',
    ref: '§4',
    title: 'Crypto Agility in System Implementations',
    summary:
      'Building crypto-agile systems: modular API boundaries, key-store abstractions, certificate lifecycle automation, and crypto gateways for legacy assets that cannot be modified directly.',
    subSections: [
      { ref: '§4.1', title: 'Using an API in a Crypto Library Application' },
      { ref: '§4.2', title: 'Using APIs in the Operating System Kernel' },
      { ref: '§4.3', title: 'Using Service Mesh in Cloud-Native Environments' },
      { ref: '§4.4', title: 'Embedded Systems' },
      { ref: '§4.5', title: 'Hardware' },
      { ref: '§4.6', title: 'Using a Crypto Gateway for Legacy Systems' },
    ],
    relatedStepIds: ['identify-gaps', 'implement'],
    relatedZoneIds: ['management-tools', 'mitigation', 'migration'],
  },
  {
    id: 'section-5',
    ref: '§5',
    title: "Crypto Agility Strategic Plan for Managing Organizations' Crypto Risks",
    summary:
      'The strategic plan an organization builds to manage its cryptographic risk. Its "key activities" bullet list — integrate governance, inventory cryptography, identify gaps in enterprise management tools, develop a prioritized asset list, implement the strategy — is the five-step playbook the Command Center is built around. Those five steps are that bullet list, not numbered sub-sections: §5.1–§5.4 are four separate topics, listed below.',
    subSections: [
      { ref: '§5.1', title: 'Cryptographic Standards, Regulations, and Mandates' },
      { ref: '§5.2', title: 'Crypto Security Policy Enforcement' },
      { ref: '§5.3', title: 'Technology Supply Chains' },
      { ref: '§5.4', title: 'Cryptographic Architecture' },
    ],
    relatedStepIds: ['govern', 'inventory', 'identify-gaps', 'prioritise', 'implement'],
    relatedZoneIds: ['governance', 'assets', 'management-tools', 'risk-management', 'migration'],
  },
  {
    id: 'section-6',
    ref: '§6',
    title: 'Considerations for Future Works',
    summary:
      "Open considerations for future revisions, plus the crypto agility maturity model in §6.5. That model adapts the NIST Cybersecurity Framework's four tiers — Tier 1 Partial, Tier 2 Risk-Informed, Tier 3 Repeatable, Tier 4 Adaptive — which the tier badges in every Command Center zone are computed against.",
    subSections: [
      { ref: '§6.1', title: 'Resource Considerations' },
      { ref: '§6.2', title: 'Agility-Aware Design' },
      { ref: '§6.3', title: 'Complexity and Security' },
      { ref: '§6.4', title: 'Crypto Agility in the Cloud' },
      { ref: '§6.5', title: 'Maturity Assessment for Crypto Agility' },
      { ref: '§6.6', title: 'Common Crypto API' },
    ],
    relatedStepIds: ['govern', 'identify-gaps'],
    relatedZoneIds: ['governance', 'risk-management'],
  },
]
