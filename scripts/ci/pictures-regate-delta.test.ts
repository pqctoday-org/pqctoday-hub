// SPDX-License-Identifier: AGPL-3.0-only
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  DATA,
  DeltaVerdict,
  PLACES,
  ROOMS,
  STORIES,
  TEST,
  checkPicturesOnly,
  webpSize,
} from './pictures-regate-delta'

/**
 * The pictures-only delta check, run for real on a throwaway git repo built from the Hub's own City
 * files. The base sets two stories back to "awaiting pictures": satellite-q with no pictures and
 * bank_archive without its fix picture. Each case commits one change on top of the base and expects
 * 0 (pictures-only), 3 (run the full gate) or 4 (a bad picture).
 */

const ROOT = path.resolve(__dirname, '../..')
const REAL = readFileSync(path.join(ROOT, STORIES, 'power-normal.webp'))
const REAL2 = readFileSync(path.join(ROOT, STORIES, 'power-breach.webp'))
const PHASES = ['normal', 'breach', 'attacker', 'impact', 'fix']

let repo = ''
let base = ''
const git = (...a: string[]) => execFileSync('git', a, { cwd: repo }).toString().trim()
const rd = (f: string) => readFileSync(path.join(repo, f), 'utf8')
const wr = (f: string, s: string) => writeFileSync(path.join(repo, f), s)
const put = (f: string, b: Buffer) => writeFileSync(path.join(repo, f), b)

function setAwaiting(names: string[]) {
  const t = rd(TEST)
  const list = names.length ? `[\n${names.map((n) => `  '${n}',\n`).join('')}]` : '[]'
  wr(
    TEST,
    t.replace(
      /const AWAITING_PICTURES = new Set<string>\(\[[\s\S]*?\]\)/,
      `const AWAITING_PICTURES = new Set<string>(${list})`
    )
  )
}
function dropImages(sid: string, phases: string[]) {
  wr(
    DATA,
    rd(DATA)
      .split('\n')
      .filter((ln) => !phases.some((p) => ln === `        image: '${sid}-${p}.webp',`))
      .join('\n')
  )
}
/** Add `image: '<sid>-<phase>.webp',` to the given steps of a story, before each step's close. */
function addImages(sid: string, phases: string[]) {
  const s = rd(DATA).split('\n')
  let i = s.indexOf(`    id: '${sid}',`)
  let phase = ''
  let left = [...phases]
  while (left.length) {
    i += 1
    const m = /^ {8}phase: '([a-z]+)',$/.exec(s[i])
    if (m) phase = m[1]
    if (s[i] === '      },' && left.includes(phase)) {
      s.splice(i, 0, `        image: '${sid}-${phase}.webp',`)
      i += 1
      left = left.filter((p) => p !== phase)
    }
  }
  wr(DATA, s.join('\n'))
}
function unawait(sid: string) {
  const t = rd(TEST)
  expect(t).toContain(`\n  '${sid}',\n`)
  wr(TEST, t.replace(`\n  '${sid}',\n`, '\n'))
}
function webpDims(w: number, h: number) {
  const body = Buffer.concat([
    Buffer.from('VP8X'),
    Buffer.from([10, 0, 0, 0, 0, 0, 0, 0]),
    Buffer.from([(w - 1) & 255, ((w - 1) >> 8) & 255, 0, (h - 1) & 255, ((h - 1) >> 8) & 255, 0]),
  ])
  const size = Buffer.alloc(4)
  size.writeUInt32LE(body.length + 4)
  return Buffer.concat([Buffer.from('RIFF'), size, Buffer.from('WEBP'), body])
}
function fullStory(sid = 'satellite-q') {
  for (const p of PHASES) put(`${STORIES}${sid}-${p}.webp`, REAL)
  addImages(sid, PHASES)
  unawait(sid)
}

beforeAll(() => {
  repo = mkdtempSync(path.join(tmpdir(), 'pictures-regate-'))
  git('init', '-q')
  git('config', 'user.email', 'test@example.invalid')
  git('config', 'user.name', 'test')
  for (const d of ['src/components/World', STORIES, ROOMS])
    mkdirSync(path.join(repo, d), { recursive: true })
  for (const f of [PLACES, DATA, TEST]) copyFileSync(path.join(ROOT, f), path.join(repo, f))
  for (const f of ['power-normal.webp', 'power-breach.webp'])
    copyFileSync(path.join(ROOT, STORIES, f), path.join(repo, STORIES, f))
  writeFileSync(path.join(repo, ROOMS, '.keep'), '')
  dropImages('satellite-q', PHASES)
  dropImages('bank_archive', ['fix'])
  setAwaiting(['bank_archive', 'satellite-q'])
  git('add', '-A')
  git('commit', '-qm', 'base')
  base = git('rev-parse', 'HEAD')
})
afterAll(() => {
  if (repo) rmSync(repo, { recursive: true, force: true })
})

const CASES: [string, 0 | 3 | 4, () => void][] = [
  ['awaiting story drawn: pictures, image fields, and the list shrinks', 0, () => fullStory()],
  ['an existing story picture replaced', 0, () => put(`${STORIES}power-normal.webp`, REAL2)],
  [
    'room picture added with its ROOM_PICTURES name',
    0,
    () => {
      put(`${ROOMS}zz-test-normal.webp`, REAL)
      wr(
        PLACES,
        rd(PLACES).replace(
          "  'persona-researcher-normal',\n",
          "  'persona-researcher-normal',\n  'zz-test-normal',\n"
        )
      )
    },
  ],
  [
    'fix picture added, story stays awaiting',
    0,
    () => {
      put(`${STORIES}satellite-q-fix.webp`, REAL)
      addImages('satellite-q', ['fix'])
    },
  ],
  [
    'fix picture added and story leaves the list',
    0,
    () => {
      put(`${STORIES}bank_archive-fix.webp`, REAL)
      addImages('bank_archive', ['fix'])
      unawait('bank_archive')
    },
  ],
  [
    'story leaves the list with its fix picture still missing',
    3,
    () => {
      const four = PHASES.slice(0, 4)
      for (const p of four) put(`${STORIES}satellite-q-${p}.webp`, REAL)
      addImages('satellite-q', four)
      unawait('satellite-q')
    },
  ],
  ['image field naming no picture in the diff', 3, () => addImages('satellite-q', ['normal'])],
  ['awaiting name removed with no picture', 3, () => unawait('satellite-q')],
  [
    'awaiting name removed with one of five pictures',
    3,
    () => {
      put(`${STORIES}satellite-q-normal.webp`, REAL)
      addImages('satellite-q', ['normal'])
      unawait('satellite-q')
    },
  ],
  [
    'story text edited',
    3,
    () => {
      fullStory()
      wr(DATA, rd(DATA).replace('Homes and streetlights', 'Homes and street lights'))
    },
  ],
  [
    'line added to the test file',
    3,
    () => {
      fullStory()
      wr(TEST, rd(TEST) + '// x\n')
    },
  ],
  [
    'existing image field renamed',
    3,
    () => {
      put(`${STORIES}power-normal2.webp`, REAL)
      wr(DATA, rd(DATA).replace("image: 'power-normal.webp'", "image: 'power-normal2.webp'"))
    },
  ],
  [
    'new story picture with no image field',
    4,
    () => put(`${STORIES}satellite-q-normal.webp`, REAL),
  ],
  [
    'picture at 142,012 bytes',
    0,
    () =>
      put(
        `${STORIES}power-normal.webp`,
        Buffer.concat([REAL, Buffer.alloc(142_012 - REAL.length)])
      ),
  ],
  [
    'oversized picture',
    4,
    () => put(`${STORIES}power-normal.webp`, Buffer.concat([REAL, Buffer.alloc(130_000)])),
  ],
  ['wrong size picture (800x600)', 4, () => put(`${STORIES}power-normal.webp`, webpDims(800, 600))],
  [
    'not a WebP',
    4,
    () =>
      put(
        `${STORIES}power-normal.webp`,
        Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(100)])
      ),
  ],
  ['picture deleted', 3, () => unlinkSync(path.join(repo, STORIES, 'power-breach.webp'))],
  [
    'place picture added',
    3,
    () => {
      mkdirSync(path.join(repo, 'public/images/world/places'), { recursive: true })
      put('public/images/world/places/bank.webp', REAL)
    },
  ],
]

describe('pictures-only delta check', () => {
  it('reads the size of a real story picture', () => {
    expect(webpSize(REAL)).toEqual([960, 640])
  })

  it.each(CASES)('%s → %i', (_name, want, act) => {
    git('switch', '-q', '--detach', base)
    act()
    git('add', '-A')
    git('commit', '-qm', 'case', '--allow-empty')
    const next = git('rev-parse', 'HEAD')
    let got: number = 0
    try {
      checkPicturesOnly(repo, base, next)
    } catch (e) {
      if (!(e instanceof DeltaVerdict)) throw e
      got = e.code
    }
    expect(got).toBe(want)
  })
})
