// SPDX-License-Identifier: AGPL-3.0-only
/**
 * R-Frame text quality for every Learn workshop step (owner decision 6 Dec 2026: every Learn
 * lesson follows the whole grammar). The guard in grammarGuards.test.ts checks a frame exists;
 * this checks the text is real: long enough, not boilerplate, not a copy of the step's own
 * title or description, and no sentence repeated anywhere in Learn.
 */
import fs from 'node:fs'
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
    /^this (tool|step|workshop|module|exercise|lesson|demo) (helps|lets|allows|enables|shows|demonstrates|teaches)/i,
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
    .filter((s) => s.split(' ').length >= 4)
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

  it('no two steps share a template (near-identical rows that swap a word or two)', () => {
    const rows = framed.flatMap((e) =>
      FIELDS.map((f) => ({ at: `${where(e)} ${f}`, f, w: words(e.frame![f]) }))
    )
    const bad: string[] = []
    for (let i = 0; i < rows.length; i++)
      for (let j = i + 1; j < rows.length; j++)
        if (rows[i].f === rows[j].f && rows[i].w.size >= 6 && jaccard(rows[i].w, rows[j].w) > 0.75)
          bad.push(`${rows[j].at} is a near copy of ${rows[i].at}`)
    expect(bad).toEqual([])
  })
})

/**
 * Completeness from the other side: every workshop step a lesson's manifest lists has a framed
 * step with that id somewhere in the lesson's folder, whatever shape its step list takes. A lesson
 * still being framed is listed in learnWorkshopFrames.pending.json, which may only shrink.
 */
describe('Learn workshop frames: every manifest step is framed', () => {
  const PENDING = path.join(__dirname, 'learnWorkshopFrames.pending.json')
  const missing: Record<string, string[]> = {}
  const customNoFrame: string[] = []
  for (const dir of fs.readdirSync(MODULES)) {
    const manifest = path.join(MODULES, dir, 'manifest.ts')
    if (!fs.existsSync(manifest)) continue
    const text = fs.readFileSync(manifest, 'utf8')
    // The field itself, not a comment that names it (IoTPQC and MerkleTreeCerts mention it above).
    const at = text.search(/\bworkshopSteps\s*:/)
    if (at < 0) continue
    // The whole array: steps carry their own `paths: [...]`, so the first ']' is not the end.
    const open = text.indexOf('[', at)
    let end = open
    for (let depth = 0; end < text.length; end++) {
      if (text[end] === '[') depth++
      else if (text[end] === ']' && --depth === 0) break
    }
    const block = text.slice(at, end + 1)
    // Step ids only: a step object opens with `{` and its id, while nested objects have none.
    const ids = [...block.matchAll(/\{\s*id:\s*['"]([^'"]+)['"]/g)].map((r) => r[1])
    const files = sourceFiles(path.join(MODULES, dir))
    const here = files.flatMap(workshopFrameEntries)
    const framedIds = new Set(
      here
        .filter(
          (e) =>
            e.frame && e.frame.shows.trim() && e.frame.limits.trim() && e.frame.withYourTools.trim()
        )
        .map((e) => e.id)
    )
    const gaps = ids.filter((id) => !framedIds.has(id))
    if (gaps.length) missing[dir] = gaps
    // A lesson with its own workshop layout (no shared stepper) must draw the frame itself.
    const src = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n')
    if (
      framedIds.size > 0 &&
      !/workshopParts=\{/.test(src) &&
      /\bworkshop=\{/.test(src) &&
      !/<LearningFrame\b/.test(src)
    )
      customNoFrame.push(dir)
  }

  it('a lesson with its own workshop layout draws the frame', () => {
    expect(customNoFrame).toEqual([])
  })

  it('no manifest step lacks a frame beyond the pending list, and the list only shrinks', () => {
    if (process.env.UPDATE_FRAMES_PENDING)
      fs.writeFileSync(PENDING, JSON.stringify(missing, null, 2) + '\n')
    const pending = JSON.parse(fs.readFileSync(PENDING, 'utf8')) as Record<string, string[]>
    const over: string[] = []
    for (const [dir, ids] of Object.entries(missing))
      for (const id of ids)
        if (!(pending[dir] ?? []).includes(id)) over.push(`${dir}: step '${id}' has no frame`)
    expect(over).toEqual([])
  })
})
