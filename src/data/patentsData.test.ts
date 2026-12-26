// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import Papa from 'papaparse'
import { isPqcPatent } from '@/components/Patents/patentColumns'
import { patentsData, transformRow } from './patentsData'

// The newest patents CSV, read straight from disk: the counts below are taken
// from it rather than pinned, so a patents refresh never has to edit this file.
function newestPatentsRows(): Array<Record<string, string>> {
  const re = /^patents_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/
  const stamp = (f: string): string => {
    const m = re.exec(f)
    return m ? `${m[3]}${m[1]}${m[2]}${(m[4] ?? '0').padStart(4, '0')}` : ''
  }
  const files = fs.readdirSync(__dirname).filter((f) => stamp(f))
  const newest = files.sort((a, b) => stamp(a).localeCompare(stamp(b))).at(-1) as string
  const text = fs.readFileSync(path.join(__dirname, newest), 'utf8')
  return Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true }).data
}

describe('patentsData — pqc_migration_score honesty', () => {
  it('preserves null for unscored patents instead of coercing to 0', () => {
    const unscored = patentsData.filter((p) => p.pqcMigrationScore === null)
    const zeroScored = patentsData.filter((p) => p.pqcMigrationScore === 0)
    // Until 2026-09-17 the corpus carried 460 unscored rows; every one was
    // outside the page scope and is deprecated since patents_09172026.csv,
    // so the loaded population may hold none. The invariant is pinned on
    // transformRow directly instead of on a population that no longer exists.
    const raw = { patent_number: '1', pqc_migration_score: '' } as Parameters<
      typeof transformRow
    >[0]
    expect(transformRow(raw)?.pqcMigrationScore).toBeNull()
    // A patent whose raw score is null must never be indistinguishable from
    // one genuinely scored at 0 by the loader.
    for (const p of unscored) {
      expect(p.pqcMigrationScore).toBeNull()
    }
    for (const p of zeroScored) {
      expect(p.pqcMigrationScore).toBe(0)
    }
  })

  it('parses decimal score strings float-safely', () => {
    const scored = patentsData.filter((p) => p.pqcMigrationScore !== null)
    expect(scored.length).toBeGreaterThan(0)
    for (const p of scored) {
      expect(Number.isFinite(p.pqcMigrationScore)).toBe(true)
    }
  })
})

describe('patentsData — McEliece taxonomy', () => {
  it('never maps a McEliece-family algorithm to the classical status', () => {
    const offenders = patentsData.filter((p) =>
      p.nistRoundStatus.some(
        (n) => n.algorithm.toLowerCase().includes('mceliece') && n.status === 'classical'
      )
    )
    expect(offenders).toEqual([])
  })
})

describe('patentsData — lifecycle (patents_09172026.csv prunes the out-of-scope rows)', () => {
  it('loads no deprecated patent and every loaded patent is in the page scope', () => {
    // 1,133 rows outside isPqcPatent() were deprecated on 2026-09-17; the
    // loader drops them on the raw status column. Some active rows are outside
    // isPqcPatent() too: their quantum resistance comes from AES-256, lattice
    // FHE or QKD rather than a NIST PQC algorithm, so they load and the
    // "All crypto" scope shows them. Counts come from the newest CSV itself.
    const active = newestPatentsRows().filter((r) => {
      const s = (r.status ?? '').trim().toLowerCase()
      return (r.patent_number ?? '').trim() !== '' && (s === '' || s === 'active')
    })
    expect(active.length).toBeGreaterThan(0)
    expect(patentsData.length).toBe(active.length)
    const inScope = patentsData.filter(isPqcPatent)
    expect(inScope.length).toBeGreaterThan(0)
    expect(inScope.length).toBeLessThanOrEqual(patentsData.length)
    const rawInScope = active.filter(
      (r) =>
        (r.pqc_algorithms ?? '').trim() !== '' ||
        ['pqc_only', 'hybrid'].includes((r.crypto_agility_mode ?? '').trim())
    )
    expect(inScope.length).toBe(rawInScope.length)
  })
})

describe('patentsData — quantum-safe basis (2026-09-22)', () => {
  it('says WHY a patent outside the PQC scope is still quantum-safe', () => {
    // A patent whose quantum resistance comes from AES-256 (~128-bit
    // security against Grover, which NIST treats as post-quantum adequate),
    // from a lattice FHE scheme, or from QKD, and whose pqcAlgorithms is
    // empty, used to read as purely classical and silently leave the page.
    // Each now says which. pqcAlgorithms holds what the patent's own document
    // names, which since 2026-11-15 includes FHE schemes (CKKS, BFV, FHE) and
    // one symmetric cipher (eAES); such a patent is in scope and labelled
    // pqc_algorithm, so it is not among the ones checked here.
    const outside = patentsData.filter((p) => !isPqcPatent(p))
    expect(outside.length).toBeGreaterThan(0)
    const explained = outside.filter((p) => p.quantumSafeBasis !== '')
    // A few name no basis at all (code-sign white listing claims none; two
    // reviewed agility corrections moved patents out of scope on 2026-11-15).
    // They stay a small minority, and none of them names a PQC algorithm.
    const unexplained = outside.filter((p) => p.quantumSafeBasis === '')
    expect(unexplained.length).toBeLessThan(outside.length)
    expect(unexplained.every((p) => p.pqcAlgorithms.length === 0)).toBe(true)
    expect(explained.length + unexplained.length).toBe(outside.length)
    for (const p of explained) {
      expect(['symmetric_strength', 'lattice_fhe', 'qkd']).toContain(p.quantumSafeBasis)
    }
    // a patent that names a PQC algorithm is labelled as such, not left blank
    const pqc = patentsData.filter((p) => p.pqcAlgorithms.length > 0)
    expect(pqc.every((p) => p.quantumSafeBasis === 'pqc_algorithm')).toBe(true)
  })

  it('keeps constructions built ON a post-quantum assumption in scope', () => {
    // The 2026-09-22 re-enrichment labelled two of them classical_only with an
    // empty algorithm list while its own summary said "using a
    // learning-with-error (LWE) assumption". LWE and LPN are the
    // post-quantum hardness assumptions; that was a regression, now restored.
    for (const num of ['US11101991', 'US20220405372']) {
      const p = patentsData.find((x) => x.patentNumber === num)
      expect(p, `${num} missing`).toBeTruthy()
      expect(isPqcPatent(p!)).toBe(true)
      expect(p!.pqcAlgorithms.length).toBeGreaterThan(0)
    }
  })
})
