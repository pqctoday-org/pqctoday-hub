// SPDX-License-Identifier: AGPL-3.0-only
/**
 * R-Frame text quality for every Learn workshop step (owner decision 6 Dec 2026: every Learn
 * lesson follows the whole grammar). The guard in grammarGuards.test.ts checks a frame exists;
 * this checks the text is real: long enough, not boilerplate, not a copy of the step's own
 * title or description, and no sentence repeated anywhere in Learn.
 */
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { SRC_ROOT, sourceFiles, workshopFrameEntries } from './grammarGuards'

const MODULES = path.join(SRC_ROOT, 'components/PKILearning/modules')
const entries = sourceFiles(MODULES).flatMap(workshopFrameEntries)
const framed = entries.filter((e) => e.frame)

const FIELDS = ['shows', 'limits', 'withYourTools'] as const
const MIN = 30
const BANNED: [RegExp, string][] = [
  [
    /^this (tool|step|workshop|module|exercise|lesson) (helps|lets|allows|enables)/i,
    'opens with "This tool helps…"',
  ],
  [/educational (use|purposes) only/i, '"educational use only"'],
  [/^note:/i, 'starts with "Note:"'],
  [/!/, 'an exclamation mark'],
  [/\b(TBD|TODO|lorem)\b/i, 'a placeholder'],
]

const norm = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const sentences = (t: string) =>
  t
    .split(/(?<=[.?])\s+/)
    .map(norm)
    .filter((s) => s.split(' ').length >= 6)
const words = (t: string) =>
  new Set(
    norm(t)
      .split(' ')
      .filter((w) => w.length > 3)
  )
const jaccard = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0
  let inter = 0
  for (const w of a) if (b.has(w)) inter++
  return inter / (a.size + b.size - inter)
}
const where = (e: (typeof entries)[number]) => `${e.file}:${e.line} '${e.id}'`

describe('Learn workshop frames: the text is real (R-Frame)', () => {
  it('reads the frames (sanity: the CBOM pilot is found)', () => {
    expect(framed.some((e) => e.file.includes('/Cbom/') && e.id === 'source-coverage-mapper')).toBe(
      true
    )
  })

  it('every row is at least 30 characters and free of boilerplate', () => {
    const bad: string[] = []
    for (const e of framed)
      for (const f of FIELDS) {
        const t = e.frame![f].trim()
        if (t.length < MIN) bad.push(`${where(e)} ${f}: shorter than ${MIN} characters`)
        for (const [re, why] of BANNED) if (re.test(t)) bad.push(`${where(e)} ${f}: ${why}`)
      }
    expect(bad).toEqual([])
  })

  it("no row copies the step's own title or description", () => {
    const bad: string[] = []
    for (const e of framed) {
      const own = words(`${e.title} ${e.description}`)
      for (const f of FIELDS)
        if (jaccard(words(e.frame![f]), own) > 0.7)
          bad.push(`${where(e)} ${f}: repeats the step's description`)
    }
    expect(bad).toEqual([])
  })

  it('no sentence appears twice anywhere in Learn (no shared template text)', () => {
    const seen = new Map<string, string>()
    const bad: string[] = []
    for (const e of framed)
      for (const f of FIELDS)
        for (const s of sentences(e.frame![f])) {
          const first = seen.get(s)
          if (first && first !== `${where(e)} ${f}`)
            bad.push(`${where(e)} ${f} repeats ${first}: "${s}"`)
          else seen.set(s, `${where(e)} ${f}`)
        }
    expect(bad).toEqual([])
  })

  it("a step's three rows say different things", () => {
    const bad: string[] = []
    for (const e of framed) {
      const [a, b, c] = FIELDS.map((f) => words(e.frame![f]))
      if (jaccard(a, b) > 0.6 || jaccard(a, c) > 0.6 || jaccard(b, c) > 0.6)
        bad.push(`${where(e)}: two rows say nearly the same`)
    }
    expect(bad).toEqual([])
  })
})
