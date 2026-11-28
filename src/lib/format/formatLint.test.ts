// SPDX-License-Identifier: AGPL-3.0-only
/**
 * CI lint for the one format module (UX grammar v2.1, section 2.4).
 *
 * Fails when text a reader can see uses an old notation (`32 bytes`, `32B`, `KB`, `[48ms]`,
 * `-$1`, `3yr`, `11/26/2026`, `NaN`, `undefined`) or when a date or time is built by hand
 * (`toLocaleDateString` and friends). Fix a failure with the function the message names.
 *
 * The baseline (formatLint.baseline.json) lists only what is left on purpose, per file, rule
 * and reason: text inside a quotation from a source document, a code listing, a test vector or
 * encoded data; things that only look like a size (a standard's part number, a model size, a
 * price in billions); developer error messages; tool registry entries (editing one needs a
 * tool version bump); and sizes written as "KB" where the source does not say whether it means
 * 1,000 or 1,024 bytes (listed, not guessed). A count may only go down. Edit the JSON by hand
 * when you rewrite one of them.
 */
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  RULE_FIX,
  countByFileAndRule,
  scanSource,
  type Baseline,
  type Finding,
  type RuleId,
} from './formatLint'

const ROOT = path.resolve(__dirname, '../../..')
const BASELINE_PATH = path.join(__dirname, 'formatLint.baseline.json')

/** { file: { rule: { reason: count } } } */
type ReasonBaseline = Record<string, Partial<Record<RuleId, Record<string, number>>>>

const REASONS = new Set([
  'ambiguous unit (KB, decimal or binary not stated; listed, not guessed)',
  'tool registry (changing it needs a tool version bump)',
  'quotation from a source document',
  'code listing',
  'test vector',
  'encoded data (base64 certificate)',
  'developer error message',
  'not bytes: model parameter count',
  'not bytes: money or count in billions',
  'not bytes: step or section label',
  'not bytes: standard part number (SP 800-90B)',
  'not bytes: colour code',
  'file pinned by a hash test (console log lines)',
])

function loadReasons(): ReasonBaseline {
  return JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8')) as ReasonBaseline
}

/** The allowed count per file and rule: the reasons added up. */
function loadBaseline(): Baseline {
  const out: Baseline = {}
  for (const [file, rules] of Object.entries(loadReasons())) {
    for (const [rule, reasons] of Object.entries(rules) as Array<
      [RuleId, Record<string, number>]
    >) {
      ;(out[file] ??= {})[rule] = Object.values(reasons).reduce((a, b) => a + b, 0)
    }
  }
  return out
}

function describeFindings(findings: Finding[]): string {
  return findings
    .map((f) => `  ${f.file}:${f.line}  [${f.rule}] "${f.text}"\n      use ${RULE_FIX[f.rule]}`)
    .join('\n')
}

describe('format lint: the old notations stay out of rendered text', () => {
  const findings = scanSource({ root: ROOT })

  it('every baseline entry has a known reason', () => {
    for (const [file, rules] of Object.entries(loadReasons())) {
      for (const [rule, reasons] of Object.entries(rules)) {
        for (const reason of Object.keys(reasons ?? {})) {
          expect(REASONS.has(reason), `${file} [${rule}]: unknown reason "${reason}"`).toBe(true)
        }
      }
    }
  })

  it('no file gains a finding beyond its baseline', () => {
    const baseline = loadBaseline()
    const counts = countByFileAndRule(findings)
    const over: Finding[] = []
    for (const [file, rules] of Object.entries(counts)) {
      for (const [rule, count] of Object.entries(rules) as Array<[RuleId, number]>) {
        const allowed = baseline[file]?.[rule] ?? 0
        if (count > allowed) {
          over.push(...findings.filter((f) => f.file === file && f.rule === rule))
        }
      }
    }
    expect(over.length, `New old-notation text (see section 2.4):\n${describeFindings(over)}`).toBe(
      0
    )
  }, 120_000)
})

describe('format lint: dates are never built by hand', () => {
  it('the baseline holds no hand-built date or time', () => {
    const withHandBuilt = Object.entries(loadBaseline())
      .filter(([, rules]) => (rules.handBuiltDate ?? 0) > 0)
      .map(([file]) => file)
    expect(withHandBuilt, 'use formatDate / formatDateTime / formatSessionTime').toEqual([])
  })
})

describe('format lint: the scanner itself', () => {
  const scanText = (name: string, code: string): Finding[] => {
    const dir = fs.mkdtempSync(path.join(ROOT, 'node_modules', '.format-lint-'))
    try {
      const file = path.join(dir, 'src', name)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, code)
      return scanSource({ root: dir })
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }

  it('catches each old notation in rendered text, computed or typed', () => {
    const found = scanText(
      'bad.tsx',
      [
        "export const a = '7856 bytes'",
        'export const b = `pk: ${n}B`',
        "export const c = '12 KB'",
        'export const d = `[${ms}ms]`',
        "export const e = 'Total -$1,500'",
        "export const f = 'over 3yr'",
        "export const g = 'on 11/26/2026'",
        "export const h = 'value NaN'",
        "export const i = 'is undefined'",
        'export const J = () => <p>{n} bytes</p>',
        'export const K = () => <p>2026-11-26T13:18:02Z</p>',
        'export const l = new Date().toLocaleDateString()',
        "export const m = d.toLocaleString('en-US', { month: 'short' })",
        'export const n2 = new Intl.DateTimeFormat("en-GB")',
      ].join('\n')
    )
    const rules = new Set(found.map((f) => f.rule))
    for (const r of [
      'bytes',
      'byteCount',
      'KB',
      'bracketMs',
      'minusMoney',
      'yrMo',
      'slashDate',
      'NaN',
      'undefined',
      'isoTimestamp',
      'handBuiltDate',
    ] as RuleId[]) {
      expect(rules.has(r), `rule ${r} did not fire`).toBe(true)
    }
    expect(found.filter((f) => f.rule === 'handBuiltDate')).toHaveLength(3)
  })

  it('leaves alone what is not rendered text or not the old notation', () => {
    const found = scanText(
      'good.tsx',
      [
        "import x from './32 bytes'",
        '// 7856 bytes in a comment, 11/26/2026, NaN',
        "export const a = typeof z === 'undefined'",
        "export const b = '0x1B'",
        "export const c = '$7.1B'",
        "export const d = 'USD 12.1B'",
        "export const e = 'duration-[2000ms]'",
        "export const f = 'dev-6mo-1'",
        "export const g = '7,856 B (7.7 KiB)'",
        "export const h = '48 ms'",
        "export const i = '\\u2212$1.5M'",
        "export const j = '3 yr'",
        "export const k = '26 Nov 2026'",
        "export const l = 'https://x.example/documents/2026/06/25/2026-12909/a'",
        "export const m = 'Intl.DateTimeFormatOptions'",
      ].join('\n')
    )
    expect(found).toEqual([])
  })
})
