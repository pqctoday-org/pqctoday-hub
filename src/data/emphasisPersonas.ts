// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared parser and ranking helper for the `emphasis_personas` CSV column
 * (`persona:rank;persona2:rank2`), used by Compliance, Library and Timeline
 * to power R-Sort ("Most relevant to <role>, then newest") with Q5 fallback
 * to newest-first when a catalogue has no role tags yet.
 */
import { splitSemicolon } from './csvUtils'

export interface EmphasisPersona {
  persona: string
  rank: number
}

/** Parses a semicolon-delimited `persona:rank` cell into sorted entries, or undefined when blank. */
export function parseEmphasisPersonas(raw: string | undefined): EmphasisPersona[] | undefined {
  if (!raw || !raw.trim()) return undefined
  const found = splitSemicolon(raw).flatMap((token) => {
    const [persona, rank] = token.split(':')
    const cleanPersona = persona?.trim()
    const n = Number(rank)
    return cleanPersona && Number.isFinite(n) ? [{ persona: cleanPersona, rank: n }] : []
  })
  return found.length > 0 ? found : undefined
}

/** Returns the numeric rank for `personaId` (lower = more relevant), or null when untagged. */
export function emphasisRankFor(
  entries: readonly EmphasisPersona[] | undefined,
  personaId: string | null | undefined
): number | null {
  if (!entries || !personaId) return null
  let best: number | null = null
  for (const entry of entries) {
    if (entry.persona === personaId && (best === null || entry.rank < best)) {
      best = entry.rank
    }
  }
  return best
}

/** True iff at least one record carries an `emphasis_personas` tag for `personaId`. */
export function hasEmphasisPersonaData(
  items: readonly { emphasisPersonas?: readonly EmphasisPersona[] }[],
  personaId: string | null | undefined
): boolean {
  if (!personaId) return false
  return items.some((item) => emphasisRankFor(item.emphasisPersonas, personaId) !== null)
}
