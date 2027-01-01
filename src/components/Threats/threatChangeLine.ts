// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the New or Updated mark of a threat stands for: when, and which parts of the record differ
 * from the version before. The page data holds no reason for a change, so none is given.
 */
import { formatDate } from '@/lib/format'
import { threatsMetadata, type ThreatItem } from '@/data/threatsData'

/** The reader's word for a field. A field that is not here is not one that the record shows. */
const FIELD_WORDS = new Map<string, string>([
  ['industry', 'the sector'],
  ['description', 'the description'],
  ['criticality', 'the severity'],
  ['threatClass', 'the class'],
  ['cryptoAtRisk', 'the at-risk cryptography'],
  ['pqcReplacement', 'the candidate response'],
  ['country', 'the country'],
  ['mainSource', 'the cited source'],
  ['sourceUrl', 'the cited source'],
  ['sourceMirrorOf', 'the cited source'],
  ['secondarySources', 'the other documents that state it'],
  ['relatedStandards', 'the related standards'],
  ['relatedModules', 'the lessons'],
])

/** "a, b and c" from the changed fields, each part once, in the order of the list above. */
function changedParts(fields: readonly string[]): string {
  const words = [...FIELD_WORDS].filter(([f]) => fields.includes(f)).map(([, w]) => w)
  const once = [...new Set(words)]
  return once.length > 1 ? `${once.slice(0, -1).join(', ')} and ${once.at(-1)}` : (once[0] ?? '')
}

export function threatChangeLine(
  threat: Pick<ThreatItem, 'status' | 'changedFields'>,
  updated: Date | undefined = threatsMetadata?.lastUpdate
): string | null {
  if (!threat.status || !updated) return null
  const on = formatDate(updated, 'day', { relative: false })
  if (threat.status === 'New') return `New in our update of ${on}.`
  const parts = changedParts(threat.changedFields ?? [])
  return parts ? `Updated on ${on}. What changed: ${parts}.` : `Updated on ${on}.`
}
