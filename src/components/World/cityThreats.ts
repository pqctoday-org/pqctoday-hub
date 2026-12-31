// SPDX-License-Identifier: AGPL-3.0-only
// The Threats page's published records, joined to the city's buildings through the industries of
// the use cases each building holds. The join uses the Threats page's own industry name map, so a
// building shows exactly what the Threats page shows for the same industries.
import { threatMatchesClass } from '@/components/Threats/threatClassification'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import { threatsData, type ThreatData } from '@/data/threatsData'
import type { CityBuilding } from './cityBuildings'

/** The attack scenarios of the Threats page. Guidance, deadlines and milestones describe what is being done. */
export const isAttack = (t: ThreatData): boolean => isThreatScenario(t)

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
    decryptLater: attacks.some((t) => threatMatchesClass(t, 'hndl')),
    forgeLater: attacks.some((t) => threatMatchesClass(t, 'hnfl')),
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

/**
 * The City's two names for what a quantum computer makes possible, each with one plain sentence and
 * the term the Threats page and the glossary use, once. `crqc` says first what such a computer is.
 */
export const ATTACK_KIND_TEXT = {
  decryptLater: {
    label: 'Decrypt later',
    text: 'Someone copies encrypted data today, keeps it, and reads it once such a computer exists (“harvest now, decrypt later”).',
  },
  forgeLater: {
    label: 'Forge later',
    text: 'Once such a computer exists, someone uses it to work out a secret signing key. They can then sign a false document or update, and everyone who still trusts that key accepts it (“harvest now, forge later”).',
  },
  crqc: 'A quantum computer works in a different way from today’s computers. A large enough one does not exist yet. It could work out the secret keys behind much of today’s encryption and most digital signatures. Specialists call it a cryptographically relevant quantum computer (CRQC).',
} as const
