// SPDX-License-Identifier: AGPL-3.0-only
/** What sectors a `/threats?industry=` link names, read the same way by both sides of the page. */
import { INDUSTRY_TO_THREATS_MAP } from '@/data/assessmentReferenceData'
import { THREAT_SECTORS } from '@/data/threatRowRules'
import { resolveIndustryParam } from './threatsUrlParams'

const SECTOR_ROWS = THREAT_SECTORS.map((industry) => ({ industry }))

const ASSESS_SECTORS = new Map(
  Object.entries(INDUSTRY_TO_THREATS_MAP).map(([name, sectors]) => [name.toLowerCase(), sectors])
)

/**
 * The sectors of the shared list a link names, whether or not either side has a record for them:
 * by today's name, an older name, a slug, or the Assess page's name ("Healthcare"). `unknown` holds
 * what names none of these: a link typed or shortened outside the site.
 */
export function sectorsFromLink(param: string | null): { sectors: string[]; unknown: string[] } {
  const sectors: string[] = []
  const unknown: string[] = []
  for (const part of (param ?? '').split(',')) {
    const name = part.trim()
    if (!name) continue
    const own = resolveIndustryParam(name, SECTOR_ROWS)
    const named = own.length ? own : (ASSESS_SECTORS.get(name.toLowerCase()) ?? [])
    if (named.length === 0) unknown.push(name)
    for (const s of named) if (!sectors.includes(s)) sectors.push(s)
  }
  return { sectors, unknown }
}

/** The last resort, for an address that did not come from this site. */
export const UNKNOWN_SECTOR_MESSAGE = 'We could not find that sector, so all sectors are shown.'

/**
 * The filter pill of an industry saved with the reader's role: the name they chose, and how many
 * sectors of this page it stands for ("From your saved industry: Finance & Banking (5 sectors)").
 */
export function savedIndustryLabel(saved: readonly string[], sectors: readonly string[]): string {
  const same = saved.length === 1 && sectors.length === 1 && saved[0] === sectors[0]
  const many = sectors.length === 1 ? sectors[0] : `${sectors.length} sectors`
  return `From your saved ${saved.length === 1 ? 'industry' : 'industries'}: ${saved.join(', ')}${
    same ? '' : ` (${many})`
  }`
}

/** The sectors of this page the saved industries stand for, among those `present` on it. */
export const savedSectors = (saved: readonly string[], present: readonly string[]): string[] =>
  [
    // eslint-disable-next-line security/detect-object-injection -- lookup by the saved industry's name
    ...new Set(saved.flatMap((ind) => INDUSTRY_TO_THREATS_MAP[ind] ?? [])),
  ].filter((s) => present.includes(s))
