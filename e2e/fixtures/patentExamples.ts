// SPDX-License-Identifier: AGPL-3.0-only
// Example patents for the patents page specs, read from the newest patents
// CSV so that a patents refresh never breaks a spec by retiring the record it
// named. A preferred record is used while it is active and in the PQC scope;
// otherwise the first such record of the same document type is taken.
import fs from 'node:fs'
import path from 'node:path'
import Papa from 'papaparse'

export type PatentKind = 'published_application' | 'granted_patent'

export interface PatentExample {
  /** "US20260189535" */
  id: string
  /** As a reader types it: "US 2026 0189535" or "US 12,470,376". */
  formatted: string
  title: string
  kind: PatentKind
}

const DATA_DIR = path.join(process.cwd(), 'src', 'data')
const NAME = /^patents_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/

function newestPatentsCsv(): string {
  const stamp = (f: string): string => {
    const m = NAME.exec(f)
    return m ? `${m[3]}${m[1]}${m[2]}${(m[4] ?? '0').padStart(4, '0')}` : ''
  }
  const files = fs.readdirSync(DATA_DIR).filter((f) => stamp(f))
  if (files.length === 0) throw new Error('no patents_*.csv in src/data')
  return files.sort((a, b) => stamp(a).localeCompare(stamp(b))).at(-1) as string
}

function kindOf(digits: string): PatentKind {
  return /^(19|20)\d{9}$/.test(digits) ? 'published_application' : 'granted_patent'
}

function formatted(digits: string, kind: PatentKind): string {
  return kind === 'published_application'
    ? `US ${digits.slice(0, 4)} ${digits.slice(4)}`
    : `US ${Number(digits).toLocaleString('en-US')}`
}

function inPqcScope(r: Record<string, string>): boolean {
  const mode = (r.crypto_agility_mode ?? '').trim()
  return (r.pqc_algorithms ?? '').trim() !== '' || mode === 'pqc_only' || mode === 'hybrid'
}

let cache: PatentExample[] | null = null

function examples(): PatentExample[] {
  if (cache) return cache
  const text = fs.readFileSync(path.join(DATA_DIR, newestPatentsCsv()), 'utf8')
  const rows = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true }).data
  cache = rows
    .filter((r) => (r.patent_number ?? '').trim() !== '')
    .filter((r) => {
      const s = (r.status ?? '').trim().toLowerCase()
      return s === '' || s === 'active'
    })
    .filter(inPqcScope)
    .map((r) => {
      const digits = r.patent_number.trim()
      const kind = kindOf(digits)
      return {
        id: `US${digits}`,
        formatted: formatted(digits, kind),
        title: (r.title ?? '')
          .replace(/<\/?b>/gi, '')
          .replace(/\s+/g, ' ')
          .trim(),
        kind,
      }
    })
    .filter((e) => e.title !== '')
    .sort((a, b) => a.id.localeCompare(b.id))
  return cache
}

/** An active, in-scope example of `kind`: `preferred` while it qualifies. */
export function patentExample(kind: PatentKind, preferred?: string): PatentExample {
  const all = examples().filter((e) => e.kind === kind)
  const titleCount = (t: string) => all.filter((e) => e.title === t).length
  const pick =
    all.find((e) => e.id === preferred) ?? all.find((e) => titleCount(e.title) === 1) ?? all[0]
  if (!pick) throw new Error(`no active in-scope ${kind} in the newest patents CSV`)
  return pick
}
