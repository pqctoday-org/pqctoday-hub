// SPDX-License-Identifier: AGPL-3.0-only
//
// The optional classical_parameters / pqc_parameters columns: parsed when
// present, empty when the column is absent. Uses a small fixture CSV.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { landscapeFixtureCsv } from '../components/Algorithms/landscapeParamFixture'

async function loadWith(withParams: boolean) {
  vi.resetModules()
  vi.doMock('./csvUtils', async (importOriginal) => {
    const actual = await importOriginal<typeof import('./csvUtils')>()
    return {
      ...actual,
      loadLatestCSV: (modules: Record<string, unknown>, ...rest: unknown[]) => {
        const isLandscape = Object.keys(modules).some((k) => k.includes('industry_landscape_'))
        const swapped = isLandscape
          ? { './industry_landscape_01012030.csv': landscapeFixtureCsv(withParams) }
          : modules
        return (actual.loadLatestCSV as (...a: unknown[]) => unknown)(swapped, ...rest)
      },
    }
  })
  const mod = await import('./industryLandscapeData')
  return mod.loadIndustryLandscape().useCases
}

afterEach(() => vi.doUnmock('./csvUtils'))

describe('landscape parameter-set columns', () => {
  it('parses both columns as lists', async () => {
    const rows = await loadWith(true)
    const tls = rows.find((u) => u.useCaseId === 'fx-tls')!
    expect(tls.classicalParameters).toEqual(['ECDSA P-256', 'RSA-2048'])
    expect(tls.pqcParameters).toEqual(['ML-KEM-768'])
  })

  it('reads an empty cell as an empty list', async () => {
    const rows = await loadWith(true)
    const plain = rows.find((u) => u.useCaseId === 'fx-plain')!
    expect(plain.classicalParameters).toEqual([])
    expect(plain.pqcParameters).toEqual([])
  })

  it('tolerates the columns being absent', async () => {
    const rows = await loadWith(false)
    expect(rows.length).toBeGreaterThan(0)
    for (const u of rows) {
      expect(u.classicalParameters).toEqual([])
      expect(u.pqcParameters).toEqual([])
    }
  })
})
