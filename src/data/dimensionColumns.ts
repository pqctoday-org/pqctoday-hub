// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Two organising columns the UX grammar added (D9): a threat's `country` and a product's `industries`.
 * Both are optional: an older data file does not have the column, and a blank cell means "not mapped",
 * never a guess. The readers here are the only place a cell becomes a value.
 */
import { canonicalLeaderCountry } from './leaderCountry'
import { splitSemicolon } from './csvUtils'

/** The country a threat names, spelled as one name per country (D13: `US` reads United States), or undefined for a blank cell. */
export function parseCountry(raw: string | undefined | null): string | undefined {
  const t = (raw ?? '').trim()
  return t ? canonicalLeaderCountry(t) : undefined
}

/** The industries a product serves (`;`-separated, at most as written, no repeats), or undefined for a blank cell. */
export function parseIndustries(raw: string | undefined | null): string[] | undefined {
  const seen = new Set<string>()
  for (const v of splitSemicolon(raw ?? undefined)) seen.add(v)
  return seen.size > 0 ? [...seen] : undefined
}

/** The wording the Lens bar already uses for a dimension a record has no value for. */
export const NOT_MAPPED = 'Not mapped'

/**
 * One key fact for the record viewer. A record with a value shows it. A record with none shows
 * "Not mapped", but only once the data file carries the column for some other record, so a page
 * does not say "Not mapped" on every card before the column is filled at all.
 */
export function dimensionFact(
  key: string,
  value: string | string[] | undefined,
  columnInUse: boolean
): { key: string; value: string } | null {
  const text = Array.isArray(value) ? value.join('; ') : (value ?? '')
  if (text) return { key, value: text }
  return columnInUse ? { key, value: NOT_MAPPED } : null
}
