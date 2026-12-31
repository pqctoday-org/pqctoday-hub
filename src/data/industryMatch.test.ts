// SPDX-License-Identifier: AGPL-3.0-only
//
// Guards for the sector-key industry join (vendor-risk remediation,
// 2026-08-27). The defect this replaces: raw substring joins between the
// Assess vocabulary and the threats CSV matched ZERO threats for most
// industries ('Finance & Banking' vs 'Financial Services / Banking'),
// silently emptying the supply-chain matrix's Impact axis, and Cross-Industry
// threats matched nobody at all.
import { describe, it, expect } from 'vitest'
import {
  matchesIndustry,
  sectorKeysFor,
  isCrossIndustry,
  rowSectorKeysFor,
  productMatchesIndustry,
} from './industryMatch'
import { getLandscapeIndustries } from './industryLandscapeData'
import { softwareData } from './migrateData'
import { threatsData } from './threatsData'
import { AVAILABLE_INDUSTRIES } from '@/hooks/assessmentData'

describe('industryMatch — sector-key join', () => {
  it('every Assess industry (except the Other baseline) matches at least one threat', () => {
    for (const industry of AVAILABLE_INDUSTRIES.filter((i) => i !== 'Other')) {
      const matched = threatsData.filter((t) => matchesIndustry(t.industry, industry))
      expect(matched.length, `industry "${industry}" matches no threats`).toBeGreaterThan(0)
    }
  })

  it("joins 'Finance & Banking' to 'Financial Services / Banking' via sector 52", () => {
    expect(matchesIndustry('Financial Services / Banking', 'Finance & Banking')).toBe(true)
    expect(sectorKeysFor('Finance & Banking')).toContain('52')
    expect(sectorKeysFor('Financial Services / Banking')).toContain('52')
  })

  it('does not join unrelated sectors', () => {
    expect(matchesIndustry('Healthcare / Pharmaceutical', 'Finance & Banking')).toBe(false)
  })

  it('Cross-Industry rows match every industry', () => {
    expect(isCrossIndustry('Cross-Industry')).toBe(true)
    expect(isCrossIndustry('Cross-Industry / HSM')).toBe(true)
    for (const industry of AVAILABLE_INDUSTRIES) {
      expect(matchesIndustry('Cross-Industry', industry)).toBe(true)
    }
  })

  it('falls back to the legacy substring test for unknown spellings', () => {
    expect(matchesIndustry('Underwater Basket Weaving Sector', 'Basket Weaving')).toBe(true)
    expect(matchesIndustry('Underwater Basket Weaving Sector', 'Quilting')).toBe(false)
  })

  it('returns null sector keys for empty or unknown tokens', () => {
    expect(sectorKeysFor('')).toBeNull()
    expect(sectorKeysFor('Not A Real Industry')).toBeNull()
  })
})

describe('Threats-page labels renamed by ruling R3 (2026-09-24)', () => {
  it('"Critical Infrastructure / Energy & OT" keeps the sector its predecessor label had', () => {
    expect(rowSectorKeysFor('Critical Infrastructure / Energy & OT')).toEqual(
      rowSectorKeysFor('Critical Infrastructure / Energy')
    )
    expect(matchesIndustry('Critical Infrastructure / Energy & OT', 'Energy & Utilities')).toBe(
      true
    )
    expect(matchesIndustry('Critical Infrastructure / Energy & OT', 'Finance & Banking')).toBe(
      false
    )
  })

  it('"Hardware Security Modules" stays its own threats sector and joins Technology, not everyone', () => {
    expect(isCrossIndustry('Hardware Security Modules')).toBe(false)
    expect(matchesIndustry('Hardware Security Modules', 'Technology')).toBe(true)
    expect(matchesIndustry('Hardware Security Modules', 'Healthcare')).toBe(false)
  })

  it('"Aerospace / Aviation / Space" matches the aerospace sector', () => {
    expect(matchesIndustry('Aerospace / Aviation / Space', 'Aerospace')).toBe(true)
  })
})

describe('product industries column (UX grammar D9, owner 27 Nov 2026)', () => {
  it('a product is found under every industry it states, with no cap', () => {
    const product = {
      industries: [
        'Finance & Banking',
        'Healthcare / Pharmaceutical',
        'Government & Defense',
        'Telecommunications',
        'Retail & E-Commerce',
        'Critical Manufacturing',
      ],
    }
    for (const industry of ['Finance & Banking', 'Healthcare', 'Government', 'Telecommunications'])
      expect(productMatchesIndustry(product, industry), industry).toBe(true)
    expect(productMatchesIndustry(product, 'Education')).toBe(false)
  })

  it('a Cross-Industry product is found under every industry', () => {
    for (const industry of AVAILABLE_INDUSTRIES)
      expect(productMatchesIndustry({ industries: ['Cross-Industry'] }, industry)).toBe(true)
  })

  it('a product with no value in the column is found under none, and a blank industry finds none', () => {
    expect(productMatchesIndustry({}, 'Finance & Banking')).toBe(false)
    expect(productMatchesIndustry({ industries: [] }, 'Finance & Banking')).toBe(false)
    expect(productMatchesIndustry({ industries: ['Insurance'] }, '')).toBe(false)
  })

  it('the free text a product also carries is not read', () => {
    const product = { industries: ['Insurance'], targetIndustries: 'Finance & Banking' }
    expect(productMatchesIndustry(product, 'Healthcare')).toBe(false)
  })

  it('the two names added to the industry list resolve to their own sectors', () => {
    expect(sectorKeysFor('Critical Manufacturing')).toEqual(['33'])
    expect(sectorKeysFor('Transportation Systems')).toEqual(['48'])
    expect(productMatchesIndustry({ industries: ['Critical Manufacturing'] }, 'Automotive')).toBe(
      true
    )
    expect(
      productMatchesIndustry({ industries: ['Transportation Systems'] }, 'Transportation')
    ).toBe(true)
    expect(productMatchesIndustry({ industries: ['Transportation Systems'] }, 'Education')).toBe(
      false
    )
  })

  it('every industry the bundled catalogue states is on the 26-name industry list', () => {
    const list = new Set([
      ...getLandscapeIndustries(),
      'Critical Manufacturing',
      'Transportation Systems',
    ])
    expect(list.size).toBe(26)
    for (const p of softwareData)
      for (const name of p.industries ?? [])
        expect(list.has(name), `${p.productId}: ${name}`).toBe(true)
  })
})
