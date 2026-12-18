// SPDX-License-Identifier: AGPL-3.0-only
// Role Personalization for World: derives priority buildings for all 8 Hub personas from
// curriculum essentials & recommended paths, story role assignments, certification regimes, and
// shared dependency hubs, and generates role-specific decision prompts that distinguish business
// services from protected assets and teach concrete production tool evidence.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import type { CityBuilding } from './cityBuildings'
import { CITY_STORIES } from './cityStories'
import { storyBuilding } from './cityTour'
import {
  classifyUseCaseSubjectKind,
  hasAuthenticityExposure,
  hasConfidentialityExposure,
} from './worldCrypto'

/** Natural sector noun phrase per building so prose never says "trust services everyone uses services". */
export const BUILDING_SECTOR_NOUN: Record<string, string> = {
  airport: 'civil aviation and air-traffic',
  'container-port': 'maritime port, eBL and customs',
  'launch-site': 'satellite and space-ground link',
  bank: 'banking, payment and archive',
  'digital-asset-exchange-custody-vault': 'digital-asset custody and on-chain signing',
  'office-tower-every-organisation': 'shared enterprise PKI, TLS, VPN and messaging',
  'data-centre': 'cloud, KMS, backup and HSM',
  'government-defence-building': 'government, defence and national-security',
  'hospital-pharmacy': 'clinical EHR, medical-device and pharmaceutical',
  'shop-till-card': 'payment-card, POS terminal and retail checkout',
  'software-company': 'software supply-chain, SSH and crypto-library',
  'street-car': 'connected-vehicle OTA, V2X and EV-charging',
  'chip-factory': 'secure-element, TPM and silicon root-of-trust',
  'smart-home-factory-floor': 'IoT firmware, Matter and industrial OT',
  'cinema-broadcaster': 'broadcast, streaming DRM and content-provenance',
  'passport-office-border-gate': 'ePassport, national eID and digital-wallet',
  'telecom-mast-exchange': '5G core, roaming, subscriber-privacy and BGP/RPKI',
  'insurance-office': 'insurance claims archive and cyber-underwriting',
  'notary-law-office': 'qualified e-signature, timestamping and legal-archive',
  'power-plant-substation': 'grid SCADA, nuclear I&C and pipeline OT',
  'train-station-railway': 'rail signaling (ETCS/PTC), FRMCS and transit-card',
  'university-campus': 'campus identity, diploma and research-data',
  'water-treatment-plant-dam': 'water-utility SCADA, dam control and metering',
  'pqc-today': 'PQC migration team',
}

export function sectorNounForBuilding(buildingId: string, fallbackName: string): string {
  return BUILDING_SECTOR_NOUN[buildingId] ?? fallbackName.toLowerCase()
}

const REGULATED_GOVERNANCE_SECTORS: ReadonlySet<string> = new Set([
  'bank',
  'hospital-pharmacy',
  'power-plant-substation',
  'shop-till-card',
  'government-defence-building',
  'insurance-office',
  'notary-law-office',
  'passport-office-border-gate',
])

const SHARED_DEPENDENCY_HUBS: ReadonlySet<string> = new Set([
  'office-tower-every-organisation',
  'data-centre',
  'telecom-mast-exchange',
])

function hasAssessedCertificationRequirement(u: IndustryUseCase): boolean {
  const active = (v: string) => v === 'mandated' || v === 'de-facto'
  return (
    active(u.fipsCertification) ||
    active(u.ccCertification) ||
    active(u.pciCertification) ||
    active(u.nationalCertification) ||
    Boolean(u.certificationFuture)
  )
}

/** Buildings relevant to a persona across curriculum modules, story roles, certifications, and shared hubs. */
export function personaBuildingIds(
  persona: PersonaId,
  buildings: readonly CityBuilding[],
  casesOf: (b: CityBuilding) => IndustryUseCase[]
): Set<string> {
  const curriculum = new Set([
    ...PERSONAS[persona].essentials,
    ...PERSONAS[persona].recommendedPath,
  ])
  const matched = new Set<string>()
  const cityOnly = buildings.filter((b) => b.id !== 'pqc-today')

  // Always keep the PQC Today role tower & shared trust services visible when filtering for a role.
  for (const b of buildings) {
    if (b.id === 'pqc-today' || b.group === 'shared') matched.add(b.id)
  }

  if (persona === 'curious') {
    for (const b of cityOnly) {
      if (b.group === 'life') matched.add(b.id)
    }
    return matched
  }

  // Shared city dependency hubs underpin technical, operational, and governance decisions.
  for (const b of cityOnly) {
    if (SHARED_DEPENDENCY_HUBS.has(b.id)) matched.add(b.id)
  }

  // Match buildings whose use cases map to the persona's curriculum (essentials + recommendedPath).
  for (const b of cityOnly) {
    const cases = casesOf(b)
    if (cases.some((u) => u.learnModuleId && curriculum.has(u.learnModuleId))) {
      matched.add(b.id)
    }
  }

  // Match buildings whose picture stories explicitly assign this role on their fix step.
  for (const s of CITY_STORIES) {
    if (s.steps.some((st) => st.role === persona)) {
      const home = storyBuilding(s, cityOnly)
      if (home) matched.add(home)
    }
  }

  // Executive & GRC oversee regulated, long-retention, and critical-infrastructure sectors.
  if (persona === 'executive' || persona === 'grc') {
    for (const b of cityOnly) {
      if (REGULATED_GOVERNANCE_SECTORS.has(b.id)) matched.add(b.id)
    }
  }

  // Certification engineers evaluate every sector carrying FIPS, Common Criteria, PCI, or national module rules.
  if (persona === 'cert-engineer') {
    for (const b of cityOnly) {
      if (casesOf(b).some(hasAssessedCertificationRequirement)) matched.add(b.id)
    }
  }

  return matched
}

export interface RoleDecisionPrompt {
  roleLabel: string
  decision: string
}

function summarizeBuildingCertSchemes(cases: readonly IndustryUseCase[]): string | null {
  const schemes: string[] = []
  const fipsLevels = [
    ...new Set(
      cases
        .filter((u) => u.fipsCertification === 'mandated' || u.fipsCertification === 'de-facto')
        .map((u) =>
          u.fipsCertificationLevel && u.fipsCertificationLevel !== 'not-specified'
            ? `FIPS ${u.fipsCertificationLevel}`
            : 'FIPS 140-3'
        )
    ),
  ]
  if (fipsLevels.length) schemes.push(fipsLevels[0])
  if (cases.some((u) => u.ccCertification === 'mandated' || u.ccCertification === 'de-facto')) {
    const ccScheme = cases.find((u) => u.ccScheme)?.ccScheme
    schemes.push(ccScheme ? `Common Criteria (${ccScheme})` : 'Common Criteria')
  }
  if (cases.some((u) => u.pciCertification === 'mandated' || u.pciCertification === 'de-facto')) {
    schemes.push('PCI PTS / HSM')
  }
  if (
    cases.some(
      (u) => u.nationalCertification === 'mandated' || u.nationalCertification === 'de-facto'
    )
  ) {
    schemes.push('national crypto-module approval')
  }
  return schemes.length ? schemes.join(', ') : null
}

/** Concise role-specific decision prompt for BuildingPanel Level 1. */
export function roleDecisionForBuilding(
  persona: PersonaId | null | undefined,
  buildingName: string,
  cases: readonly IndustryUseCase[],
  threats: { decryptLater: boolean; forgeLater: boolean } | undefined,
  inboundCount: number,
  brokenCount: number,
  buildingId = ''
): RoleDecisionPrompt | null {
  if (!persona || cases.length === 0) return null
  const roleLabel = PERSONAS[persona].label
  const sector = sectorNounForBuilding(buildingId, buildingName)
  const protocols = [...new Set(cases.flatMap((u) => u.protocolsCurrent))].slice(0, 2).join(', ')
  const pqc = [...new Set(cases.flatMap((u) => u.pqcMechanisms))].slice(0, 2).join(', ')
  const hasRecords = cases.some((u) => classifyUseCaseSubjectKind(u) === 'Long-lived records')
  const hasHardware = cases.some((u) => classifyUseCaseSubjectKind(u) === 'Hardware / ID')
  const hndl = Boolean(threats?.decryptLater) || hasConfidentialityExposure(cases)
  const hnfl = Boolean(threats?.forgeLater) || hasAuthenticityExposure(cases)
  const certSchemes = summarizeBuildingCertSchemes(cases)
  const futureCert = cases.find((u) => u.certificationFutureDate)?.certificationFutureDate

  switch (persona) {
    case 'executive':
      return {
        roleLabel,
        decision:
          hasRecords || hndl
            ? `Assign an owner to inventory ${sector} services that transmit or archive confidential records (Decrypt Later risk) and require dated PQC deliverables and signing safeguards from vendors.`
            : `Confirm budget, accountable ownership, and vendor contract milestones for upgrading signature and identity trust across ${brokenCount} exposed ${sector} item${brokenCount === 1 ? '' : 's'}.`,
      }
    case 'grc':
      return {
        roleLabel,
        decision: certSchemes
          ? `Verify ${certSchemes} certificate numbers${futureCert ? ` (noting the ${futureCert} scheme transition)` : ''}, map retention horizons where records outlive CRQC forecasts, and retain vendor CBOM/PQC evidence.`
          : hndl
            ? `Compare data-retention periods for ${sector} services against CRQC timelines, scope applicable regulatory mandates, and require verifiable vendor PQC evidence.`
            : `Scope signature-integrity and audit-trail obligations for ${sector} operations, and set exit criteria for retiring classical RSA/ECC trust anchors.`,
      }
    case 'architect':
      return {
        roleLabel,
        decision:
          inboundCount >= 3
            ? `Sequence ${protocols || 'core protocol'} upgrades to ${pqc || 'PQC'} early — ${inboundCount} other city sectors depend on this infrastructure — and size HSM/certificate capacity before cutover.`
            : hasHardware
              ? `Evaluate hardware lifecycle limits, key-store memory, and crypto-agility for ${sector} devices before committing to ${pqc || 'post-quantum'} parameter sets.`
              : `Design hybrid-to-PQC transition paths for ${protocols || 'these services'} toward ${pqc || 'post-quantum primitives'}, separating session confidentiality from certificate authentication.`,
      }
    case 'developer':
      return {
        roleLabel,
        decision: `Audit ${protocols || 'application'} libraries and CBOM dependencies for ${sector} workloads, test ${pqc || 'PQC'} key/signature sizes against packet and token limits, and validate against NIST KAT vectors.`,
      }
    case 'ops':
      return {
        roleLabel,
        decision: `Verify live ${protocols || 'endpoint'} negotiation for ${pqc || 'PQC'} in ${sector} environments using packet/handshake telemetry, rehearse rollback, and monitor for silent classical downgrades.`,
      }
    case 'cert-engineer':
      return {
        roleLabel,
        decision: certSchemes
          ? `Validate ${pqc || 'target PQC'} implementations under ${certSchemes}${futureCert ? ` (tracking the ${futureCert} rule change)` : ''}, distinguishing ACVP algorithm certs from full module validation and checking Any-Of vs. All-Of scheme rules.`
          : `Run ACVP known-answer tests, entropy health checks, and interface boundary reviews for ${pqc || 'target PQC algorithms'} in ${sector} cryptographic modules.`,
      }
    case 'researcher':
      return {
        roleLabel,
        decision: `Compare ${pqc || 'candidate PQC'} parameter trade-offs, draft maturity, and ${hnfl && !hndl ? 'forgery-resistance assumptions' : 'hybrid security proofs'} across ${cases.length} ${sector} record${cases.length === 1 ? '' : 's'}.`,
      }
    case 'curious':
      return {
        roleLabel,
        decision: `Open a ${sector} item or picture story below to see whether the risk is secret data recorded today (Decrypt Later) or forged digital signatures later (Forge Later).`,
      }
  }
}
