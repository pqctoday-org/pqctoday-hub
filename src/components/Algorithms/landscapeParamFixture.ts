// SPDX-License-Identifier: AGPL-3.0-only
//
// Test helper: a small landscape CSV fixture with (or without) the optional
// classical_parameters / pqc_parameters columns, injected in place of the
// newest landscape CSV so the tests do not depend on the live data.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const DATA_DIR = join(process.cwd(), 'src', 'data')

function liveHeader(): string[] {
  const files = readdirSync(DATA_DIR).filter((f) => /^industry_landscape_.*\.csv$/.test(f))
  const text = readFileSync(join(DATA_DIR, files.sort().pop()!), 'utf8')
  return text.split('\n')[0].trim().split(',')
}

export interface FixtureRow {
  id: string
  industry: string
  classical?: string
  pqc?: string
  classicalParameters?: string
  pqcParameters?: string
}

export const FIXTURE_ROWS: FixtureRow[] = [
  {
    id: 'fx-signing',
    industry: 'Finance & Banking',
    classical: 'ECDSA',
    pqc: 'ML-DSA',
    classicalParameters: 'ECDSA P-256',
    pqcParameters: 'ML-DSA-65',
  },
  {
    id: 'fx-tls',
    industry: 'Finance & Banking',
    classical: 'ECDH',
    pqc: 'ML-KEM',
    classicalParameters: 'ECDSA P-256;RSA-2048',
    pqcParameters: 'ML-KEM-768',
  },
  { id: 'fx-plain', industry: 'Energy & Utilities', classical: 'RSA-sig', pqc: 'ML-DSA' },
]

/** The fixture CSV text. `withParams: false` omits both columns entirely. */
export function landscapeFixtureCsv(withParams: boolean): string {
  const base = liveHeader().filter((h) => !/_parameters$/.test(h))
  const header = withParams ? [...base, 'classical_parameters', 'pqc_parameters'] : base
  const q = (v: string) => `"${v.replace(/"/g, '""')}"`
  const lines = FIXTURE_ROWS.map((r) => {
    const cells: Record<string, string> = {
      industry: r.industry,
      use_case_id: r.id,
      use_case_label: `Fixture ${r.id}`,
      use_case_icon: 'Lock',
      pqc_claim_basis: 'none',
      classical_mechanisms: r.classical ?? '',
      pqc_mechanisms: r.pqc ?? '',
      migration_status: 'draft',
      summary: `Summary of ${r.id}`,
      status: 'active',
      classical_parameters: r.classicalParameters ?? '',
      pqc_parameters: r.pqcParameters ?? '',
    }
    return header.map((h) => q(cells[h] ?? '')).join(',')
  })
  return [header.join(','), ...lines].join('\n') + '\n'
}
