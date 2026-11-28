// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The takeaway and check slots at the end of a lesson section (UX grammar handoff v2.1, section 6.1,
 * point 11). They stay hidden until the text exists: `src/data/learnSectionSlots.json` holds the
 * written checks (and may hold a takeaway), `src/data/learnTakeaways.ts` holds the approved
 * takeaways, one per section, keyed by the section's record id in the knowledge file. Nothing here
 * writes text.
 */
import file from '@/data/learnSectionSlots.json'
import { LEARN_TAKEAWAYS } from '@/data/learnTakeaways'
import type { CheckQuestion } from '@/components/grammar'
import { LM_ID_MAP } from '../moduleData'

export interface SectionSlotText {
  takeaway?: string
  check?: CheckQuestion[]
}

export type SectionSlotTable = Record<string, Record<string, SectionSlotText>>

/**
 * The approved takeaways as a slot table: lesson id, then section id. A key is the section's record
 * id (`LM-001/s:algorithms`); the lesson id is the one that has that LM number. A key that names no
 * lesson is left out, never guessed at (a test lists every key that does not resolve).
 */
export function takeawaySlots(
  takeaways: Readonly<Record<string, string>> = LEARN_TAKEAWAYS,
  lmIds: Readonly<Record<string, string>> = LM_ID_MAP
): SectionSlotTable {
  const lessonOf = new Map(Object.entries(lmIds).map(([lesson, lm]) => [lm, lesson]))
  const table: SectionSlotTable = {}
  for (const [key, takeaway] of Object.entries(takeaways)) {
    const at = key.indexOf('/s:')
    const lesson = at > 0 ? lessonOf.get(key.slice(0, at)) : undefined
    const section = at > 0 ? key.slice(at + 3) : ''
    if (!lesson || !section) continue
    // eslint-disable-next-line security/detect-object-injection -- keys are lesson and section ids
    const forLesson = (table[lesson] ??= {})
    // eslint-disable-next-line security/detect-object-injection -- keys are lesson and section ids
    forLesson[section] = { takeaway }
  }
  return table
}

/** `higher` wins, section by section and slot by slot: a takeaway written in the slot file replaces the approved one. */
export function mergeSlotTables(
  lower: SectionSlotTable,
  higher: SectionSlotTable
): SectionSlotTable {
  const out: SectionSlotTable = {}
  for (const lesson of new Set([...Object.keys(lower), ...Object.keys(higher)])) {
    // eslint-disable-next-line security/detect-object-injection -- keys are lesson ids
    const low = lower[lesson] ?? {}
    // eslint-disable-next-line security/detect-object-injection -- keys are lesson ids
    const high = higher[lesson] ?? {}
    const sections: Record<string, SectionSlotText> = {}
    for (const section of new Set([...Object.keys(low), ...Object.keys(high)])) {
      // eslint-disable-next-line security/detect-object-injection -- keys are section ids
      sections[section] = { ...low[section], ...high[section] }
    }
    // eslint-disable-next-line security/detect-object-injection -- keys are lesson ids
    out[lesson] = sections
  }
  return out
}

export const SECTION_SLOTS: SectionSlotTable = mergeSlotTables(
  takeawaySlots(),
  file.sections as SectionSlotTable
)

/** The written slots of one section, or undefined when none exist (the section shows neither slot). */
export function sectionSlotsFor(
  moduleId: string,
  sectionId: string,
  table: SectionSlotTable = SECTION_SLOTS
): SectionSlotText | undefined {
  // eslint-disable-next-line security/detect-object-injection -- keys are module and section ids
  const slot = table[moduleId]?.[sectionId]
  if (!slot) return undefined
  const takeaway = slot.takeaway?.trim()
  const check = slot.check && slot.check.length > 0 ? slot.check : undefined
  return takeaway || check ? { takeaway: takeaway || undefined, check } : undefined
}
