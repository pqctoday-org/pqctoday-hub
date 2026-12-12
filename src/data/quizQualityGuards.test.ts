// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Data-quality and accuracy regression guards for the PQC Quiz bank.
 * Enforces canonical industry tags, bans positional option references (which break
 * under option shuffling), bans leaked editorial/session meta-notes, and locks in
 * targeted accuracy fixes.
 */
import { describe, it, expect } from 'vitest'
import { quizQuestions } from './quizDataLoader'
import { REMEDIATION_CHECKS } from '@/components/PKILearning/modules/Quiz/components/remediationChecksData'

const CANONICAL_QUIZ_INDUSTRIES = new Set([
  'Finance & Banking',
  'Government & Defense',
  'Technology',
  'Healthcare',
  'Energy & Utilities',
  'Telecommunications',
  'Aerospace',
  'Automotive',
  'Critical Infrastructure',
  'Education',
  'Retail & E-Commerce',
  'Media / Entertainment / DRM',
])

const q = (id: string) => quizQuestions.find((x) => x.id === id)

describe('Quiz bank structural and clarity guards', () => {
  it('uses only canonical industry names so Quiz industry filters never silently drop rows', () => {
    const invalid: string[] = []
    for (const item of quizQuestions) {
      for (const ind of item.industries) {
        if (!CANONICAL_QUIZ_INDUSTRIES.has(ind)) {
          invalid.push(`${item.id}: ${ind}`)
        }
      }
    }
    expect(invalid).toEqual([])
  })

  it('contains no leaked internal editorial or session meta-notes', () => {
    const leakRe =
      /(this session|current row|not re-?verified|kept from the|previous row|\bTODO\b|\bFIXME\b|\bTBD\b)/i
    const hits: string[] = []
    for (const item of quizQuestions) {
      const fields = [item.question, item.explanation, ...item.options.map((o) => o.text)]
      if (fields.some((f) => leakRe.test(f))) {
        hits.push(item.id)
      }
    }
    expect(hits).toEqual([])
  })

  it('contains no positional option references that break under option shuffling', () => {
    const positionalRe = /\b(all of the above|none of the above|both [a-d] and [a-d])\b/i
    const hits: string[] = []
    for (const item of quizQuestions) {
      if (item.options.some((o) => positionalRe.test(o.text))) {
        hits.push(item.id)
      }
    }
    expect(hits).toEqual([])
  })

  it('does not leave a dangling "(1)" without "(2)" in prose explanations', () => {
    const hits: string[] = []
    for (const item of quizQuestions) {
      // Match list-item " (1) " rather than legal citations like "Article 4(1)".
      if (/(?:^|\s)\(1\)\s/.test(item.explanation) && !/(?:^|\s)\(2\)\s/.test(item.explanation)) {
        hits.push(item.id)
      }
    }
    expect(hits).toEqual([])
  })

  it('includes a multi-select cue in every multi-select question stem', () => {
    const cueRe =
      /select all|which (two|three|of the following).*apply|choose (two|three|all)|multiple/i
    const hits: string[] = []
    for (const item of quizQuestions) {
      if (item.type === 'multi-select' && !cueRe.test(item.question)) {
        hits.push(item.id)
      }
    }
    expect(hits).toEqual([])
  })
})

describe('Quiz P0 accuracy and distractor fixes', () => {
  it('thrt-017 has clean BLS12-381 explanation without leaked session note', () => {
    const item = q('thrt-017')
    expect(item?.explanation).not.toMatch(/this session|kept from/i)
    expect(item?.explanation).toMatch(/BLS12-381/)
  })

  it('comp-019 distractors are actions, not leftover dates', () => {
    const item = q('comp-019')
    expect(item?.options.every((o) => !/^End of 20\d\d$/i.test(o.text))).toBe(true)
  })

  it('nsp-008 has a complete explanation and no Both-B-and-C option', () => {
    const item = q('nsp-008')
    expect(item?.correctAnswer).toBe('b')
    expect(item?.explanation).toContain('3,309-byte')
    expect(item?.explanation).not.toMatch(/\(1\)/)
  })

  it('qt-008 distinguishes Grover preimage bound from BHT collision bound', () => {
    const item = q('qt-008')
    expect(item?.explanation).toMatch(/preimage/i)
    expect(item?.explanation).toMatch(/BHT/)
  })

  it('fivg-010 explains AES-128 Grover resistance via serial circuit depth rather than claiming 64-bit is infeasible', () => {
    const item = q('fivg-010')
    expect(item?.explanation).not.toMatch(/64 bits.*infeasible/i)
    expect(item?.explanation).toMatch(/MAXDEPTH|serial/i)
  })

  it('smp-009 is a shuffle-safe multi-select question', () => {
    const item = q('smp-009')
    expect(item?.type).toBe('multi-select')
    expect(item?.correctAnswer).toEqual(['a', 'b', 'c'])
  })

  it('wgp-013 tests durable hybrid-TLS gateway evaluation criteria', () => {
    const item = q('wgp-013')
    expect(item?.question).not.toMatch(/Q1 2026/i)
    expect(item?.question).toMatch(/Select all that apply/i)
  })
})

describe('Quiz Phase 2 & Phase 3 quality ratchets', () => {
  it('contains zero self-referential "in this module / workshop / lesson" stems', () => {
    const selfRefRe =
      /\b(in this module|per this module|this module['’]s|this lesson|the workshop|in the module|per playbook \d+)\b/i
    const hits = quizQuestions
      .filter((item) => selfRefRe.test(item.question))
      .map((item) => item.id)
    expect(hits).toEqual([])
  })

  it('contains zero ultra-brief (<80 character) explanations', () => {
    const hits = quizQuestions
      .filter((item) => item.explanation.trim().length < 80)
      .map((item) => `${item.id} (${item.explanation.trim().length})`)
    expect(hits).toEqual([])
  })

  it('does not qualify exact standardized FIPS byte sizes with "approximately"', () => {
    const approxExactRe = /approximately\s+(1,184|1,088|2,420|3,309)\s+bytes/i
    const hits = quizQuestions
      .filter((item) => approxExactRe.test(item.explanation))
      .map((item) => item.id)
    expect(hits).toEqual([])
  })

  it('ratchets extreme MC option-length bias (zero >=4.2x, <=280 >=2.2x)', () => {
    let ge42 = 0
    let ge22 = 0
    for (const item of quizQuestions) {
      if (item.type !== 'multiple-choice' || item.options.length < 2) continue
      const correct = item.options.find((o) => o.id === item.correctAnswer)
      if (!correct) continue
      const others = item.options.filter((o) => o.id !== item.correctAnswer)
      const avgOther = others.reduce((acc, o) => acc + o.text.trim().length, 0) / others.length
      const ratio = correct.text.trim().length / Math.max(avgOther, 1)
      if (ratio >= 4.2) ge42++
      if (ratio >= 2.2) ge22++
    }
    expect(ge42).toBe(0)
    expect(ge22).toBeLessThanOrEqual(280)
  })

  it('scales RemediationCheck to >=50 valid transfer checks covering all 8 personas', () => {
    expect(REMEDIATION_CHECKS.size).toBeGreaterThanOrEqual(50)
    const byId = new Map(quizQuestions.map((item) => [item.id, item]))
    const coveredPersonas = new Set<string>()
    for (const [id, check] of REMEDIATION_CHECKS.entries()) {
      const parent = byId.get(id)
      expect(parent, `RemediationCheck id ${id} must exist in quizQuestions`).toBeDefined()
      expect(check.options.length).toBe(2)
      expect([0, 1]).toContain(check.correctIndex)
      for (const p of parent?.personas ?? []) coveredPersonas.add(p)
    }
    expect(coveredPersonas.size).toBeGreaterThanOrEqual(8)
  })
})
