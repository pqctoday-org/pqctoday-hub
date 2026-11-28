// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { NOT_MAPPED, dimensionFact, parseCountry, parseIndustries } from './dimensionColumns'
import { parseThreatsCSV, threatsData } from './threatsData'
import { softwareData } from './migrateData'
import { threatCountryFacts, productIndustryFacts } from './dimensionFacts'
import { labelFor } from './recordTypes'

describe('threat country and product industries columns (UX grammar D9)', () => {
  it('reads a country as one name per country, and a blank cell as nothing', () => {
    expect(parseCountry('United States')).toBe('United States')
    expect(parseCountry(' US ')).toBe('United States')
    expect(parseCountry('')).toBeUndefined()
    expect(parseCountry(undefined)).toBeUndefined()
  })

  it('reads industries as a trimmed list with no repeats, and a blank cell as nothing', () => {
    expect(
      parseIndustries('Finance & Banking; Healthcare / Pharmaceutical;Finance & Banking')
    ).toEqual(['Finance & Banking', 'Healthcare / Pharmaceutical'])
    expect(parseIndustries(' ; ')).toBeUndefined()
    expect(parseIndustries('')).toBeUndefined()
    expect(parseIndustries(undefined)).toBeUndefined()
  })

  it('a threat row carries its country when the column is there, and not otherwise', () => {
    const header =
      'industry,threat_id,threat_description,criticality,crypto_at_risk,pqc_replacement,main_source,source_url,status,deprecated_at,deprecated_reason'
    const withColumn = `${header},country\nInsurance,T-1,Stub,High,RSA,ML-KEM,Src,https://example.org,active,,,Australia\nInsurance,T-2,Stub,High,RSA,ML-KEM,Src,https://example.org,active,,,`
    const rows = parseThreatsCSV(withColumn)
    expect(rows.map((t) => t.country)).toEqual(['Australia', undefined])
    const without = `${header}\nInsurance,T-1,Stub,High,RSA,ML-KEM,Src,https://example.org,active,,`
    expect(parseThreatsCSV(without)[0].country).toBeUndefined()
  })

  it('the bundled data holds a clean value or nothing', () => {
    for (const t of threatsData)
      if (t.country !== undefined) expect(t.country).toBe(t.country.trim())
    for (const p of softwareData)
      if (p.industries !== undefined) {
        expect(p.industries.length).toBeGreaterThan(0)
        expect(new Set(p.industries).size).toBe(p.industries.length)
      }
  })

  it('a record with a value shows it; one without reads Not mapped only once the column is in use', () => {
    expect(dimensionFact('country', 'France', false)).toEqual({ key: 'country', value: 'France' })
    expect(dimensionFact('industries', ['Insurance', 'Finance & Banking'], false)).toEqual({
      key: 'industries',
      value: 'Insurance; Finance & Banking',
    })
    expect(dimensionFact('country', undefined, true)).toEqual({ key: 'country', value: NOT_MAPPED })
    expect(dimensionFact('country', undefined, false)).toBeNull()
    expect(dimensionFact('industries', [], false)).toBeNull()
  })

  it('the viewer facts follow the loaded data', () => {
    const live = threatsData.some((t) => t.country)
    expect(threatCountryFacts({ country: undefined })).toEqual(
      live ? [{ key: 'country', value: NOT_MAPPED }] : []
    )
    expect(threatCountryFacts({ country: 'Japan' })).toEqual([{ key: 'country', value: 'Japan' }])
    const liveP = softwareData.some((p) => p.industries?.length)
    expect(productIndustryFacts({})).toEqual(
      liveP ? [{ key: 'industries', value: NOT_MAPPED }] : []
    )
    expect(productIndustryFacts({ industries: ['Insurance'] })).toEqual([
      { key: 'industries', value: 'Insurance' },
    ])
  })

  it('the label dictionary names both fields', () => {
    expect(labelFor('country')).toBe('Country')
    expect(labelFor('industry')).toBe('Industry')
    expect(labelFor('industries')).toBe('Industry')
  })
})
