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
import { classifyUseCaseSubjectKind, hasConfidentialityExposure } from './worldCrypto'

/** Natural sector noun phrase per building so prose never says "trust services everyone uses services". */
export const BUILDING_SECTOR_NOUN: Record<string, string> = {
  airport: 'civil aviation and air-traffic',
  'container-port': 'maritime port, eBL and customs',
  'launch-site': 'satellite and space-ground link',
  bank: 'banking, payment and archive',
  'digital-asset-exchange-custody-vault': 'digital-asset custody and on-chain signing',
  'office-tower-every-organisation': 'shared enterprise PKI, TLS, VPN and messaging',
  'data-centre': 'cloud, KMS, backup and HSM',
  'government-defence-building': 'government, defense and national-security',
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
            ? `FIPS ${u.fipsCertificationLevel.replace(/ L(\d)/, ' Level $1')}`
            : 'FIPS 140-3'
        )
    ),
  ]
  if (fipsLevels.length) schemes.push(fipsLevels[0])
  if (cases.some((u) => u.ccCertification === 'mandated' || u.ccCertification === 'de-facto')) {
    const ccScheme = cases.find(
      (u) => u.ccScheme && !/^not[ -]specified$/i.test(u.ccScheme)
    )?.ccScheme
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

/** What one role can do about a place, in plain words. */
export function roleDecisionForBuilding(
  persona: PersonaId | null | undefined,
  cases: readonly IndustryUseCase[],
  threats: { decryptLater: boolean; forgeLater: boolean } | undefined,
  inboundCount: number
): RoleDecisionPrompt | null {
  if (!persona || cases.length === 0) return null
  const roleLabel = PERSONAS[persona].label
  const pqc =
    [...new Set(cases.flatMap((u) => u.pqcMechanisms))].slice(0, 2).join(' and ') ||
    'post-quantum cryptography'
  const hasRecords = cases.some((u) => classifyUseCaseSubjectKind(u) === 'Long-lived records')
  const hasHardware = cases.some((u) => classifyUseCaseSubjectKind(u) === 'Hardware / ID')
  const readLater = Boolean(threats?.decryptLater) || hasConfidentialityExposure(cases)
  const certSchemes = summarizeBuildingCertSchemes(cases)
  const ruleChange = cases.find((u) => u.certificationFutureDate)?.certificationFutureDate
  const ruleNote = ruleChange ? ` (a rule change is dated ${ruleChange})` : ''
  return { roleLabel, decision: decision() }

  function decision(): string {
    switch (persona) {
      case 'executive':
        return hasRecords || readLater
          ? 'Name an owner for the services here that send or keep confidential records, and ask each supplier for a dated plan for post-quantum cryptography.'
          : 'Set a budget, an owner and supplier deadlines for replacing the signatures these services rely on.'
      case 'grc':
        if (certSchemes)
          return `Check that the certificates asked for here are in place: ${certSchemes}${ruleNote}. Compare how long records must be kept with when a quantum computer may arrive.`
        return readLater
          ? 'Compare how long records here must be kept with when a quantum computer may arrive, and ask suppliers for proof of post-quantum support.'
          : 'List which records and approvals here depend on digital signatures, and decide when the old signatures stop being accepted.'
      case 'architect':
        if (inboundCount >= 3)
          return `${inboundCount} other places rely on this one: plan its move to ${pqc} early, and check that certificates and key hardware can hold the larger keys.`
        return hasHardware
          ? `Check whether the devices here can be updated and have room for larger keys before you choose ${pqc}.`
          : `Plan the move to ${pqc} in two parts: first what keeps data secret, then what proves identity.`
      case 'developer':
        return `Find the cryptography libraries these services use, try the larger ${pqc} keys and signatures, and check your code against the test values NIST publishes.`
      case 'ops':
        return `Check on live connections that ${pqc} is really used, rehearse going back, and watch for connections that quietly return to the old cryptography.`
      case 'cert-engineer':
        return certSchemes
          ? `Check products here against ${certSchemes}${ruleNote}, and tell a tested algorithm apart from a validated product.`
          : `Test ${pqc} against known answers, and check the quality of its random numbers and where the tested product begins and ends.`
      case 'researcher':
        return `Compare the post-quantum options recorded for these ${cases.length} services: key sizes, how finished each standard is, and what its security rests on.`
      default:
        return 'Open a story to see which of two things can go wrong here: secrets recorded today and read later, or signatures faked later.'
    }
  }
}
