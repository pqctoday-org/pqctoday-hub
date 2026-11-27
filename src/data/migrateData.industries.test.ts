// SPDX-License-Identifier: AGPL-3.0-only
// The catalog loader, run end to end over fixture CSVs: one carrying the
// `industries` column (UX grammar D9), one without it.
import { describe, it, expect, vi, beforeEach } from 'vitest'

const fixture = vi.hoisted(() => ({ csv: '' }))

vi.mock('./csvUtils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./csvUtils')>()
  return {
    ...actual,
    loadLatestCSV: ((modules, regex, transform, withPrevious, headers) =>
      regex.source.includes('catalog_')
        ? actual.loadLatestCSV(
            { './pqc_product_catalog_11012026.csv': fixture.csv },
            regex,
            transform,
            withPrevious,
            headers
          )
        : actual.loadLatestCSV(
            modules,
            regex,
            transform,
            withPrevious,
            headers
          )) as typeof actual.loadLatestCSV,
  }
})

const BASE =
  'product_id,software_name,category_id,category_name,infrastructure_layer,pqc_support,pqc_capability_description,verification_status,status'

async function load(csv: string) {
  fixture.csv = csv
  vi.resetModules()
  return (await import('./migrateData')).softwareData
}

describe('catalog loader — industries column', () => {
  beforeEach(() => {
    fixture.csv = ''
  })

  it('reads the column when present, leaving blank cells unmapped', async () => {
    const rows = await load(
      [
        `${BASE},industries,target_industries`,
        'p-a,Lib A,CSC-001,TLS,AppServers,Yes,,Needs Verification,active,Finance & Banking; Insurance,Banks',
        'p-b,Lib B,CSC-001,TLS,AppServers,Yes,,Needs Verification,active,,Banks',
      ].join('\n')
    )
    const by = new Map(rows.map((r) => [r.productId, r]))
    expect(by.get('p-a')?.industries).toEqual(['Finance & Banking', 'Insurance'])
    expect(by.get('p-a')?.targetIndustries).toBe('Banks')
    expect(by.get('p-b')?.industries).toBeUndefined()
  })

  it('loads a catalog without the column, with every product unmapped', async () => {
    const rows = await load(
      `${BASE}\np-a,Lib A,CSC-001,TLS,AppServers,Yes,,Needs Verification,active`
    )
    expect(rows).toHaveLength(1)
    expect(rows[0].industries).toBeUndefined()
  })
})
