// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The takeaway and check slots at the end of a lesson section (UX grammar handoff v2.1, section 6.1,
 * point 11). They stay hidden until the text exists: `src/data/learnSectionSlots.json` holds the
 * written ones, and it can be empty. Nothing here writes text.
 */
import file from '@/data/learnSectionSlots.json'
import type { CheckQuestion } from '@/components/grammar'

export interface SectionSlotText {
  takeaway?: string
  check?: CheckQuestion[]
}

export type SectionSlotTable = Record<string, Record<string, SectionSlotText>>

export const SECTION_SLOTS: SectionSlotTable = file.sections as SectionSlotTable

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
