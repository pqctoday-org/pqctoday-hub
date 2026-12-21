// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import {
  LESSON_GRAMMAR_COPY,
  QUIZ_GRAMMAR_COPY,
  SPONSOR_GRAMMAR_COPY,
} from '@/data/lessonGrammarCopy'

describe('LESSON_GRAMMAR_COPY (Wave 4 coverage)', () => {
  const nonQuizModules = LEARN_MODULES.filter((m) => m.id !== 'quiz')

  it('covers every non-custom Learn module with decision, takeaway, and nextAction', () => {
    const missing = nonQuizModules.filter((m) => !Object.hasOwn(LESSON_GRAMMAR_COPY, m.id))
    expect(missing.map((m) => m.id)).toEqual([])
  })

  it('has no orphaned entries for removed module IDs', () => {
    const validIds = new Set(nonQuizModules.map((m) => m.id))
    const extra = Object.keys(LESSON_GRAMMAR_COPY).filter((id) => !validIds.has(id))
    expect(extra).toEqual([])
  })

  it('uses real decision/takeaway/own-tools copy on every lesson', () => {
    for (const [id, entry] of Object.entries(LESSON_GRAMMAR_COPY)) {
      expect(entry.decision, `${id} decision`).toMatch(/^[A-Z][^:]{0,12}\b.{25,}/)
      expect(entry.takeaway.length, `${id} takeaway`).toBeGreaterThan(25)
      expect(entry.nextAction.hubStep.label.length, `${id} hubStep label`).toBeGreaterThan(5)
      expect(entry.nextAction.hubStep.href, `${id} hubStep href`).toMatch(/^\//)
      expect(entry.nextAction.ownToolsStep.length, `${id} ownToolsStep`).toBeGreaterThan(25)
    }
  })

  it('provides Quiz and Sponsor grammar copy', () => {
    expect(QUIZ_GRAMMAR_COPY.decision).toMatch(/^[A-Z][^:]{0,12}\b.{25,}/)
    expect(QUIZ_GRAMMAR_COPY.takeaway.length).toBeGreaterThan(25)
    expect(SPONSOR_GRAMMAR_COPY.decision).toMatch(/^[A-Z][^:]{0,12}\b.{25,}/)
    expect(SPONSOR_GRAMMAR_COPY.takeaway.length).toBeGreaterThan(25)
  })
})
