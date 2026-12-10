// SPDX-License-Identifier: AGPL-3.0-only
// The Threats page's published records, joined to the city's buildings through the industries of
// the use cases each building holds. The join uses the Threats page's own industry name map, so a
// building shows exactly what the Threats page shows for the same industries.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { getThreatRecordType, type ThreatRecordType } from '@/data/threatRecordTypes'
import { canonicalThreatIndustry, type ReviewedThreatClass } from '@/data/threatRowRules'
import { threatsData, type ThreatData } from '@/data/threatsData'
import type { CityBuilding } from './cityBuildings'

/** Record types that describe an attack. Guidance, deadlines and milestones describe what is being done. */
const ATTACK_TYPES: ReadonlySet<ThreatRecordType> = new Set([
  'threat scenario',
  'implementation vulnerability',
])

export function isAttack(t: ThreatData): boolean {
  return ATTACK_TYPES.has(getThreatRecordType(t))
}

const CROSS_INDUSTRY = 'Cross-Industry'

export interface IndustryThreats {
  /** The industry name the Threats page uses. */
  industry: string
  useCaseIds: string[]
  attacks: ThreatData[]
  /** Published guidance, deadlines, milestones and constraints. */
  other: ThreatData[]
  /** True when this industry has a single use case in a building led by another industry: its
   *  threats belong to that use case, not to the whole building. */
  minor: boolean
}

export type ThreatStatus = 'attacks' | 'no-attack' | 'none'

export interface BuildingThreats {
  industries: IndustryThreats[]
  /** Attacks of the building's main industries (minor industries excluded). */
  attacks: ThreatData[]
  other: ThreatData[]
  /** attacks: at least one published attack; no-attack: only guidance or milestones; none: nothing published. */
  status: ThreatStatus
  hasCritical: boolean
  /** Harvest now, decrypt later. */
  decryptLater: boolean
  /** Harvest now, forge later. */
  forgeLater: boolean
}

/** A link to the Threats page: one record opened by its id (the page's `open` key, with no filter
 *  that could hide it), or an industry's records. */
export function threatsUrl(industry: string, threatId?: string): string {
  if (threatId) return `/threats?open=${encodeURIComponent(threatId)}`
  return `/threats?industry=${encodeURIComponent(industry)}`
}

const hasClass = (ts: ThreatData[], c: Exclude<ReviewedThreatClass, 'both'>) =>
  ts.some((t) => t.threatClass === c || t.threatClass === 'both')

export function buildingThreats(
  b: CityBuilding,
  cases: IndustryUseCase[],
  threats: readonly ThreatData[] = threatsData
): BuildingThreats {
  const byIndustry = new Map<string, string[]>()
  for (const u of cases) {
    const ind = canonicalThreatIndustry(u.industry)
    byIndustry.set(ind, [...(byIndustry.get(ind) ?? []), u.useCaseId])
  }
  // The shared trust-services building carries the cross-industry records.
  if (b.group === 'shared' && cases.length && !byIndustry.has(CROSS_INDUSTRY))
    byIndustry.set(CROSS_INDUSTRY, [])
  const largest = Math.max(0, ...[...byIndustry.values()].map((ids) => ids.length))

  const industries: IndustryThreats[] = [...byIndustry.entries()].map(([industry, ids]) => {
    const rows = threats.filter((t) => canonicalThreatIndustry(t.industry) === industry)
    return {
      industry,
      useCaseIds: ids,
      attacks: rows.filter(isAttack),
      other: rows.filter((t) => !isAttack(t)),
      minor: byIndustry.size > 1 && ids.length === 1 && largest > 1,
    }
  })
  const main = industries.filter((i) => !i.minor)
  const attacks = main.flatMap((i) => i.attacks)
  const other = main.flatMap((i) => i.other)
  return {
    industries,
    attacks,
    other,
    status: attacks.length ? 'attacks' : other.length ? 'no-attack' : 'none',
    hasCritical: attacks.some((t) => t.criticality === 'Critical'),
    decryptLater: hasClass(attacks, 'hndl'),
    forgeLater: hasClass(attacks, 'hnfl'),
  }
}

/** Threats of a minor industry, shown on its one use case instead of across the building. */
export function useCaseThreats(
  bt: BuildingThreats,
  useCaseId: string
): IndustryThreats | undefined {
  return bt.industries.find((i) => i.minor && i.useCaseIds.includes(useCaseId))
}

/** A short line for a threat: its title, or the start of its description. */
export function threatHeadline(t: ThreatData): string {
  if (t.title) return t.title
  const first = t.description.split(/(?<=\.)\s/)[0] ?? t.description
  return first.length > 110 ? `${first.slice(0, 107)}…` : first
}

/** The Threats page's own explanations of the two attack types. */
export const ATTACK_KIND_TEXT = {
  decryptLater: {
    label: 'Record now, read later',
    text: 'Attacker records encrypted traffic today and decrypts it once a CRQC exists.',
  },
  forgeLater: {
    label: 'Fake a signature later',
    text: 'Attacker waits for a CRQC, recovers a signing key, then forges signatures on new or old messages that verifiers still trusting that key will accept.',
  },
  /** The glossary's plain definition. */
  crqc: "Cryptographically Relevant Quantum Computer — a future quantum machine powerful enough to break today's public-key encryption and signatures (RSA, ECC).",
} as const
