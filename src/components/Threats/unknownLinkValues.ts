// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A link can carry a filter value that the page does not have: mistyped, or from an older page. The
 * list then shows as if the filter were not there, so one line names the value and says so.
 */
import { BACKGROUND_RECORDS, parseThreatRecordType } from '@/data/threatRecordTypes'

export interface LinkValue {
  /** The key in the address. */
  key: string
  /** What the reader knows the filter as: "protocol", "kind of attack". */
  name: string
  /** Whether the page has this value. Asked only for a value that is there. */
  known: (value: string) => boolean
  /** The part of the value that is not known, when the rest is. */
  unknownPart?: string
  /** What happens instead; else the filter is simply off. */
  instead?: string
}

/** Values that mean "no filter" on every key. */
const isAll = (value: string) => value.trim().toLowerCase() === 'all'

/** Whether `?type=` names a list or a record type of the page. */
export const knownRecordType = (value: string): boolean =>
  value.trim().toLowerCase() === BACKGROUND_RECORDS || parseThreatRecordType(value) !== null

/** One sentence per unknown value of the link, and the keys they stand on; null when all are known. */
export function unknownLinkValues(
  params: URLSearchParams,
  checks: readonly LinkValue[]
): { keys: string[]; message: string } | null {
  const keys: string[] = []
  const lines: string[] = []
  for (const c of checks) {
    const value = params.get(c.key)?.trim()
    if (!value || isAll(value) || c.known(value)) continue
    const word = c.unknownPart ?? value
    const shown = word.length > 40 ? `${word.slice(0, 40)}…` : word
    keys.push(c.key)
    lines.push(
      `No ${c.name} called "${shown}" in this list, so ${c.instead ?? 'that filter is off'}.`
    )
  }
  return keys.length > 0 ? { keys, message: lines.join(' ') } : null
}

/** What to write to the address to drop the unknown values; the known sectors of a list stay. */
export const withoutUnknown = (
  keys: readonly string[],
  sectors: readonly string[]
): Record<string, string | null> =>
  Object.fromEntries(keys.map((k) => [k, k === 'industry' ? sectors.join(',') || null : null]))
