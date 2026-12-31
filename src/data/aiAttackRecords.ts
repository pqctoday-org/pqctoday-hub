// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The AI side of the Threats page: attacks in which AI helped the attacker, or in which the AI
 * inside a machine was the target. A record is published only when a saved source states it, so the
 * list may be empty; the page says so rather than showing examples.
 */

/** A reported event, or something shown in research and not reported as an attack. */
export const AI_ATTACK_BASES = ['incident', 'research'] as const
export type AiAttackBasis = (typeof AI_ATTACK_BASES)[number]

/** The same four words the quantum side uses, most urgent first. */
export const AI_ATTACK_SEVERITIES = ['Critical', 'High', 'Medium', 'Low'] as const
export type AiAttackSeverity = (typeof AI_ATTACK_SEVERITIES)[number]

export interface AiAttackRecord {
  id: string
  title: string
  industry: string
  /** When it happened or was published: YYYY, YYYY-MM or YYYY-MM-DD, as precise as the source is. */
  date: string
  /** What the attacker did, and what AI added. */
  attackSummary: string
  impact: string
  sourceTitle: string
  sourceUrl: string
  /** The Library (or AI library) record of the source. */
  libraryRecordId: string
  basis: AiAttackBasis
  severity: AiAttackSeverity
  /** City buildings this attack concerns. */
  buildingIds: string[]
  /** City stories that retell it. */
  storyIds: string[]
}

export const AI_ATTACK_RECORDS: readonly AiAttackRecord[] = []

const DATE_RE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/

/** What is wrong with a set of records, in words; empty when every record can be shown. */
export function aiAttackProblems(records: readonly AiAttackRecord[]): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const r of records) {
    const name = r.id || '(no id)'
    if (seen.has(r.id)) out.push(`${name}: used twice`)
    seen.add(r.id)
    const required = {
      id: r.id,
      title: r.title,
      industry: r.industry,
      'attack summary': r.attackSummary,
      impact: r.impact,
      'source title': r.sourceTitle,
      'library record': r.libraryRecordId,
    }
    for (const [field, value] of Object.entries(required))
      if (!value?.trim()) out.push(`${name}: no ${field}`)
    if (!/^https:\/\//.test(r.sourceUrl)) out.push(`${name}: the source address is not https`)
    if (!DATE_RE.test(r.date)) out.push(`${name}: the date is not YYYY, YYYY-MM or YYYY-MM-DD`)
    if (!AI_ATTACK_BASES.includes(r.basis)) out.push(`${name}: unknown basis`)
    if (!AI_ATTACK_SEVERITIES.includes(r.severity)) out.push(`${name}: unknown severity`)
  }
  return out
}

/** The records in list order: most urgent first, then newest, then by id. */
export function loadAiAttackRecords(
  records: readonly AiAttackRecord[] = AI_ATTACK_RECORDS
): AiAttackRecord[] {
  const rank = (r: AiAttackRecord) => AI_ATTACK_SEVERITIES.indexOf(r.severity)
  return [...records].sort(
    (a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date) || a.id.localeCompare(b.id)
  )
}

export function aiAttackById(id: string): AiAttackRecord | undefined {
  return AI_ATTACK_RECORDS.find((r) => r.id === id)
}

/** The records that retell or are retold by a City story: named by the record, or the same source. */
export function aiAttacksForStory(
  story: { id: string; kind: string; recordId?: string },
  records: readonly AiAttackRecord[] = AI_ATTACK_RECORDS
): AiAttackRecord[] {
  if (story.kind !== 'ai') return []
  return records.filter(
    (r) =>
      r.storyIds.includes(story.id) || (!!story.recordId && r.libraryRecordId === story.recordId)
  )
}
