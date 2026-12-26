// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a recipe header reads from an answer. Pure: no React. A header shows only what the answer's rows carry (kind, status,
 * dimensions, extract, source, the direct answer); a fact the answer does not carry is left out, never guessed (handoff 0.2, 5).
 */
import type { AssistantRow } from '@/services/assistant/contract'
import type { PreparedAnswer } from '../answerRules'
import { tabOf, type ResourceTabKey } from '../resourceTabs'

/** The displayed rows of the strong groups, in the engine's order. */
export function rowsOf(p: PreparedAnswer): AssistantRow[] {
  return p.groups.flatMap((group) => group.rows)
}

/**
 * The rows of the group the answer was drawn from (the group holding the source or name card), else every row. Learn is shown
 * first in every answer, so a header that lists or compares "the records" reads them here, not from the first rows.
 */
export function answerRowsOf(p: PreparedAnswer): AssistantRow[] {
  const tag = p.source?.tag ?? p.nameCard?.tag
  const group = tag ? p.groups.find((g) => g.rows.some((r) => r.tag === tag)) : undefined
  return group ? group.rows : rowsOf(p)
}

/** The row the answer was drawn from, else the first row. */
export function leadRowOf(p: PreparedAnswer): AssistantRow | null {
  const rows = rowsOf(p)
  const tag = p.source?.tag ?? p.nameCard?.tag
  return (tag ? rows.find((r) => r.tag === tag) : undefined) ?? rows[0] ?? null
}

/** The rows of one tab, in the engine's order. */
export function rowsOnTab(p: PreparedAnswer, tab: ResourceTabKey): AssistantRow[] {
  return rowsOf(p).filter((r) => tabOf(r) === tab)
}

/** The first row on any of the tabs, in the order given (the lead row first when it is on one of them). */
export function leadOnTabs(p: PreparedAnswer, tabs: ResourceTabKey[]): AssistantRow | null {
  const lead = leadRowOf(p)
  if (lead && tabs.includes(tabOf(lead))) return lead
  return rowsOf(p).find((r) => tabs.includes(tabOf(r))) ?? null
}

/** A row's own text, or `null` when it has none or is a paid standard (never quoted). */
export function textOf(row: AssistantRow | null): string | null {
  if (!row || row.paidReferenceOnly) return null
  const t = row.extract.trim()
  return t ? t : null
}

/** The date a library record was last checked, read from the evidence revision. The evidence no longer carries one (owner decision
 *  6 Dec 2026: no revision information), so this returns null and the recipe headers show no date. */
export function verifiedDate(p: PreparedAnswer): string | null {
  const m = /Verified (\d{4}-\d{2}-\d{2})/.exec(p.direct?.evidence.revision ?? '')
  return m ? m[1] : null
}

/** "2026-09-08" as "8 Sep 2026"; the Hub's date form (handoff 2.4). */
export function dateWords(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]
  return `${d} ${months[(m ?? 1) - 1] ?? ''} ${y}`
}

/** The distinct years a text names, in order, at most `max` of them. */
export function yearsIn(text: string, max = 4): number[] {
  const found = [...text.matchAll(/\b(19|20)\d{2}\b/g)].map((m) => Number(m[0]))
  return [...new Set(found)].sort((a, b) => a - b).slice(0, max)
}

/** Initials of a name, at most two letters. */
export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter((w) => /^\p{L}/u.test(w))
  return (words[0]?.[0] ?? '')
    .concat(words.length > 1 ? (words[words.length - 1][0] ?? '') : '')
    .toUpperCase()
}
