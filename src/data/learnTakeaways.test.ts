// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The approved Learn takeaways: each key names a real section of a real lesson, so none is shown in
 * the wrong place and none is lost. A key that does not resolve is listed in the failure, never
 * mapped by guesswork.
 */
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LEARN_TAKEAWAYS } from './learnTakeaways'
import { LEARN_SECTIONS, LM_ID_MAP } from '@/components/PKILearning/moduleData'
import { takeawaySlots, SECTION_SLOTS } from '@/components/PKILearning/common/sectionSlots'

interface CoreRecord {
  id: string
  type: string
  link?: string
  parent?: string
}
const core = JSON.parse(
  readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
) as { records: CoreRecord[] }
const recordById = new Map(core.records.map((r) => [r.id, r]))
const lessonOfLm = new Map(Object.entries(LM_ID_MAP).map(([lesson, lm]) => [lm, lesson]))

const entries = Object.entries(LEARN_TAKEAWAYS)

describe('approved Learn takeaways', () => {
  it('has the 180 approved sentences', () => {
    expect(entries).toHaveLength(180)
  })

  it('every key names a section record of the knowledge file, in a lesson that has that section', () => {
    const unresolved: string[] = []
    for (const [key] of entries) {
      const [lm, section] = key.split('/s:')
      const lesson = lessonOfLm.get(lm)
      const record = recordById.get(key)
      const inManifest = lesson && (LEARN_SECTIONS[lesson] ?? []).some((s) => s.id === section)
      const linkOk = record?.link === `/learn/${lesson}?section=${section}`
      if (!lesson || !section || !record || record.type !== 'section' || !inManifest || !linkOk) {
        unresolved.push(key)
      }
    }
    expect(unresolved, 'takeaways whose section does not resolve').toEqual([])
  })

  it('each takeaway is one non-empty line of plain text', () => {
    for (const [key, text] of entries) {
      expect(text.trim(), key).toBe(text)
      expect(text.length, key).toBeGreaterThan(20)
      expect(text, key).not.toMatch(/[\r\n]/)
    }
  })

  it('reaches the reader: every takeaway is in the slot table under its lesson and section', () => {
    const slots = takeawaySlots()
    let count = 0
    for (const [key, text] of entries) {
      const [lm, section] = key.split('/s:')
      const lesson = lessonOfLm.get(lm) as string
      expect(slots[lesson]?.[section]?.takeaway, key).toBe(text)
      expect(SECTION_SLOTS[lesson]?.[section]?.takeaway, key).toBe(text)
      count++
    }
    expect(count).toBe(180)
  })

  it('a key that names no lesson is left out, never guessed at', () => {
    const slots = takeawaySlots({ 'LM-999/s:x': 'a', 'LM-001': 'b', 'LM-001/s:': 'c' })
    expect(slots).toEqual({})
  })
})
