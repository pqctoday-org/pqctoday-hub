// SPDX-License-Identifier: AGPL-3.0-only
import type { ComplianceFramework } from '../data/complianceData'

export function isIndustryUniversal(industries: string[]): boolean {
  return industries.length === 0 || industries.length >= 3
}

/**
 * Records reviewed as covering every sector by their own scope clause, used only while the
 * compliance catalogue's reviewed all-sector cell is blank (a filled cell, yes or no, decides
 * on its own). GDPR: Regulation (EU) 2016/679, Article 2(1), defines its material scope by the
 * processing of personal data, not by sector. Add a record only after reading its scope clause.
 */
const REVIEWED_ALL_SECTOR_IDS: ReadonlySet<string> = new Set(['GDPR'])

/**
 * The reviewed all-sector answer for a framework: the catalogue cell when it is filled in
 * (`true` for yes, `false` for no), else `true` for a record on the reviewed list above, else
 * `undefined` (not yet reviewed).
 */
export function reviewedAllSectorAnswer(
  fw: Pick<ComplianceFramework, 'id' | 'allSectorsReviewed'>
): boolean | undefined {
  if (fw.allSectorsReviewed !== undefined) return fw.allSectorsReviewed
  return REVIEWED_ALL_SECTOR_IDS.has(fw.id) ? true : undefined
}

/**
 * Whether a framework is shown to readers in every sector. A reviewed answer decides: `yes`
 * covers every sector, `no` covers only the sectors it names, however many tags it carries.
 * A blank (not yet reviewed) answer falls back to the older sector-tag count, unless the
 * record is on the reviewed list above. The Assess wizard, the report filter, the Business
 * Center and the applicability engine all read this one function.
 */
export function coversEverySector(
  fw: Pick<ComplianceFramework, 'id' | 'industries' | 'allSectorsReviewed'>
): boolean {
  const reviewed = reviewedAllSectorAnswer(fw)
  if (reviewed !== undefined) return reviewed
  return isIndustryUniversal(fw.industries)
}
