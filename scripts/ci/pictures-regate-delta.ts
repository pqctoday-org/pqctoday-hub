// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pictures-only delta check: does a new head differ from a head that passed the full
 * `gate:release` ONLY in City story or room pictures and the lines that name them?
 *
 * Usage, from a Hub checkout:  tsx scripts/ci/pictures-regate-delta.ts <gated-sha> <new-sha>
 * Exit 0 = pictures-only; 3 = some other change (run the full gate); 4 = a bad picture.
 *
 * Allowed, each checked mechanically:
 *   P  added or replaced WebP files in public/images/world/stories/ or public/images/world/rooms/,
 *      each a real WebP, 960x640, at most 150,000 bytes;
 *   R  in cityPlaces.ts: only new names added to ROOM_PICTURES, each with its room picture added in
 *      the diff;
 *   I  in cityStories.data.ts: only added `image: '<file>.webp',` lines, inside a story step, each
 *      naming a picture added in the diff;
 *   A  in cityStories.test.ts: only names removed from AWAITING_PICTURES, each a story that has at
 *      least one picture added in the diff and a picture for every step (fix included) at the new head.
 * A new story picture must be named by an image field at the new head; a new room picture by
 * ROOM_PICTURES. Anything else, including deletions, renames and place pictures, means the full gate.
 */
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

export const STORIES = 'public/images/world/stories/'
export const ROOMS = 'public/images/world/rooms/'
const PIC = /^public\/images\/world\/(stories|rooms)\/[a-z0-9_-]+\.webp$/
export const PLACES = 'src/components/World/cityPlaces.ts'
export const DATA = 'src/components/World/cityStories.data.ts'
export const TEST = 'src/components/World/cityStories.test.ts'
/** No Hub test caps a picture; this is the release cap for a picture-only change. */
export const MAX_BYTES = 150_000

export class DeltaVerdict extends Error {
  constructor(
    readonly code: 3 | 4,
    message: string
  ) {
    super(message)
  }
}
const fullGate = (msg: string): never => {
  throw new DeltaVerdict(3, `NOT pictures-only, run the full gate: ${msg}`)
}
const badPicture = (msg: string): never => {
  throw new DeltaVerdict(4, `bad picture: ${msg}`)
}

type Git = (args: string[]) => Buffer
const gitIn =
  (cwd: string): Git =>
  (args) =>
    execFileSync('git', args, { cwd, maxBuffer: 1 << 30 })

/** (removed, added) content lines of a -U0 diff of one file. */
function changedLines(git: Git, gated: string, next: string, file: string) {
  const rem: string[] = []
  const add: string[] = []
  for (const ln of git(['diff', '-U0', gated, next, '--', file]).toString().split('\n')) {
    if (!ln || /^(diff |index |--- |\+\+\+ |@@)/.test(ln)) continue
    if (ln.startsWith('-')) rem.push(ln.slice(1))
    else if (ln.startsWith('+')) add.push(ln.slice(1))
    else fullGate(`${file}: unexpected diff line ${JSON.stringify(ln)}`)
  }
  return { rem, add }
}

export function setNames(text: string, constName: string): Set<string> {
  const m = new RegExp(
    `const ${constName}\\s*=\\s*new Set(?:<string>)?\\(\\[([\\s\\S]*?)\\]\\)`
  ).exec(text)
  if (!m) return fullGate(`${constName} not found`)
  return new Set([...m[1].matchAll(/'([a-z0-9_-]+)'/g)].map((x) => x[1]))
}

/** story id -> its steps as [phase, image or null], read from cityStories.data.ts. */
export function stories(text: string): Map<string, [string, string | null][]> {
  const out = new Map<string, [string, string | null][]>()
  let sid: string | null = null
  let step: [string, string | null] | null = null
  for (const ln of text.split('\n')) {
    let m = /^ {4}id: '([a-z0-9_-]+)',$/.exec(ln)
    if (m) {
      sid = m[1]
      out.set(sid, [])
      step = null
      continue
    }
    m = /^ {8}phase: '([a-z]+)',$/.exec(ln)
    if (m && sid) {
      step = [m[1], null]
      out.get(sid)!.push(step)
      continue
    }
    m = /^ {8}image: '([a-z0-9_-]+\.webp)',$/.exec(ln)
    if (m && step) step[1] = m[1]
  }
  return out
}

/** [width, height] of a WebP, or null. */
export function webpSize(b: Buffer): [number, number] | null {
  if (
    b.length < 30 ||
    b.toString('latin1', 0, 4) !== 'RIFF' ||
    b.toString('latin1', 8, 12) !== 'WEBP'
  )
    return null
  const kind = b.toString('latin1', 12, 16)
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  if (kind === 'VP8L') {
    const v = b.readUInt32LE(21)
    return [(v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1]
  }
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
  return null
}

/** Throws DeltaVerdict (3 or 4) unless the change is pictures-only; returns a summary line. */
export function checkPicturesOnly(cwd: string, gated: string, next: string): string {
  const git = gitIn(cwd)
  const show = (sha: string, file: string) => git(['show', `${sha}:${file}`])
  const status = git(['diff', '--name-status', '--no-renames', gated, next])
    .toString()
    .split('\n')
    .filter(Boolean)
    .map((ln) => ln.split('\t'))
  const picsAdded = new Set<string>()
  const picsReplaced = new Set<string>()
  const code = new Set<string>()
  for (const [st, file] of status) {
    if (PIC.test(file) && (st === 'A' || st === 'M'))
      (st === 'A' ? picsAdded : picsReplaced).add(file)
    else if ((file === PLACES || file === DATA || file === TEST) && st === 'M') code.add(file)
    else fullGate(`${st} ${file}`)
  }

  // P: every picture in the diff
  for (const file of [...picsAdded, ...picsReplaced].sort()) {
    const b = show(next, file)
    if (b.length > MAX_BYTES) badPicture(`${file} is ${b.length} bytes, over ${MAX_BYTES}`)
    const size = webpSize(b)
    if (!size || size[0] !== 960 || size[1] !== 640)
      badPicture(`${file} is not a 960x640 WebP (${size ? size.join('x') : 'not a WebP'})`)
  }

  const newData = show(next, DATA).toString()
  const addedStoryFiles = new Set(
    [...picsAdded].filter((p) => p.startsWith(STORIES)).map((p) => p.slice(STORIES.length))
  )
  const addedRoomKeys = new Set(
    [...picsAdded].filter((p) => p.startsWith(ROOMS)).map((p) => p.slice(ROOMS.length, -5))
  )

  // R: ROOM_PICTURES additions only
  const gatedRooms = setNames(show(gated, PLACES).toString(), 'ROOM_PICTURES')
  const roomAdds = new Set<string>()
  if (code.has(PLACES)) {
    const { rem, add } = changedLines(git, gated, next, PLACES)
    if (rem.length) fullGate(`${PLACES}: lines removed or changed: ${rem.slice(0, 3).join(' | ')}`)
    for (const ln of add) {
      const m = /^ {2}'([a-z0-9_-]+)',$/.exec(ln)
      if (!m) fullGate(`${PLACES}: added line is not a ROOM_PICTURES name: ${JSON.stringify(ln)}`)
      roomAdds.add(m![1])
    }
    const after = setNames(show(next, PLACES).toString(), 'ROOM_PICTURES')
    const grown = [...after].filter((k) => !gatedRooms.has(k))
    if (
      [...gatedRooms].some((k) => !after.has(k)) ||
      grown.length !== roomAdds.size ||
      grown.some((k) => !roomAdds.has(k))
    )
      fullGate(`${PLACES}: the added names are not exactly the new ROOM_PICTURES entries`)
    for (const k of roomAdds)
      if (!addedRoomKeys.has(k))
        fullGate(`ROOM_PICTURES name ${k} has no room picture added in the diff`)
  }
  for (const k of addedRoomKeys)
    if (!roomAdds.has(k) && !gatedRooms.has(k))
      badPicture(`new room picture ${k}.webp is not named in ROOM_PICTURES`)

  // I: image field additions only, each naming a picture added in the diff, inside a step
  if (code.has(DATA)) {
    const { rem, add } = changedLines(git, gated, next, DATA)
    if (rem.length) fullGate(`${DATA}: lines removed or changed: ${rem.slice(0, 3).join(' | ')}`)
    for (const ln of add) {
      const m = /^ {8}image: '([a-z0-9_-]+\.webp)',$/.exec(ln)
      if (!m) fullGate(`${DATA}: added line is not an image field: ${JSON.stringify(ln)}`)
      if (!addedStoryFiles.has(m![1]))
        fullGate(`${DATA}: image field ${m![1]} names no picture added in the diff`)
    }
    const oldS = stories(show(gated, DATA).toString())
    const newS = stories(newData)
    const shape = (s: Map<string, [string, string | null][]>) =>
      JSON.stringify([...s].map(([k, steps]) => [k, steps.map(([p]) => p)]))
    if (shape(oldS) !== shape(newS)) fullGate(`${DATA}: the stories or their steps changed shape`)
    for (const [k, steps] of oldS)
      steps.forEach(([, oi], i) => {
        if (oi !== null && oi !== newS.get(k)![i][1])
          fullGate(`${DATA}: story ${k} had image ${oi} changed`)
      })
  }
  const named = new Set(
    [...stories(newData).values()]
      .flat()
      .map(([, img]) => img)
      .filter(Boolean)
  )
  for (const f of addedStoryFiles)
    if (!named.has(f)) badPicture(`new story picture ${f} is not named by an image field`)

  // A: names removed from AWAITING_PICTURES only
  if (code.has(TEST)) {
    const { rem, add } = changedLines(git, gated, next, TEST)
    if (add.length) fullGate(`${TEST}: lines added or changed: ${add.slice(0, 3).join(' | ')}`)
    const removed = new Set<string>()
    for (const ln of rem) {
      const m = /^ {2}'([a-z0-9_-]+)',$/.exec(ln)
      if (!m) fullGate(`${TEST}: removed line is not an awaiting name: ${JSON.stringify(ln)}`)
      removed.add(m![1])
    }
    const before = setNames(show(gated, TEST).toString(), 'AWAITING_PICTURES')
    const after = setNames(show(next, TEST).toString(), 'AWAITING_PICTURES')
    const gone = [...before].filter((k) => !after.has(k))
    if (
      [...after].some((k) => !before.has(k)) ||
      gone.length !== removed.size ||
      gone.some((k) => !removed.has(k))
    )
      fullGate(`${TEST}: the removed lines are not exactly AWAITING_PICTURES names`)
    const newS = stories(newData)
    for (const sid of removed) {
      const steps = newS.get(sid)
      if (!steps?.length) fullGate(`awaiting name ${sid} is not a story`)
      if (!steps!.some(([, img]) => img && addedStoryFiles.has(img)))
        fullGate(`awaiting name ${sid} has no picture added in the diff`)
      const missing = steps!.filter(([, img]) => !img).map(([p]) => p)
      if (missing.length)
        fullGate(`awaiting name ${sid} still lacks pictures for ${missing.join(', ')}`)
    }
  }

  const changed =
    [...code]
      .map((c) => c.split('/').pop())
      .sort()
      .join(', ') || 'none'
  return `allow-list OK: ${picsAdded.size} new and ${picsReplaced.size} replaced picture(s); code changes: ${changed}`
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [gated, next] = process.argv.slice(2)
  if (!gated || !next) {
    console.error('usage: pictures-regate-delta.ts <gated-sha> <new-sha>')
    process.exit(2)
  }
  try {
    console.warn(checkPicturesOnly(process.cwd(), gated, next))
  } catch (e) {
    if (e instanceof DeltaVerdict) {
      console.error(e.message)
      process.exit(e.code)
    }
    throw e
  }
}
