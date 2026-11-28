// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { canonicalizeAssignees, normalizeAssigneeKey, patentsData } from './patentsData'
import { leadersData } from './leadersData'
import { canonicalLeaderCountry, isLeaderCountryOnList } from './leaderCountry'
import { COUNTRY_CODE_TO_NAME } from './jurisdictionsData'

/** UX grammar D3 and D13 (owner, 26 Nov 2026: "Keep the Hub's merge"): no stored key; the load-time merge decides. */
describe('assignee merge at load', () => {
  it('joins case, punctuation, accent and apostrophe variants of one name', () => {
    const k = normalizeAssigneeKey
    expect(k('Intel Corporation')).toBe(k('INTEL CORPORATION'))
    expect(k("Commissariat à l'énergie atomique et aux énergies alternatives")).toBe(
      k('COMMISSARIAT A L’ENERGIE ATOMIQUE ET AUX ENERGIES ALTERNATIVES')
    )
    expect(k('The Arizona Board of Regents on behalf of Northern Arizona University')).toBe(
      k('Arizona Board Of Regents On Behalf Of Northern Arizona University')
    )
    expect(k('VMware, Inc.')).toBe(k('VMware LLC'))
  })

  it('keeps different companies apart', () => {
    const k = normalizeAssigneeKey
    expect(k('Samsung Electronics Co., Ltd.')).not.toBe(k('Samsung SDS Co., Ltd.'))
    expect(k('Circle Internet Group, Inc.')).not.toBe(k('Circle Internet Financial Limited'))
    expect(k('Microsoft Technology Licensing, LLC')).not.toBe(k('Microsoft Corporation'))
    expect(k('Zama SAS')).not.toBe(k('Zama SA'))
  })

  it('canonicalizeAssignees gives each group one displayed spelling, the most common', () => {
    const mk = (assignee: string) =>
      ({ assignee }) as Parameters<typeof canonicalizeAssignees>[0][number]
    const out = canonicalizeAssignees([
      mk('VMware, Inc.'),
      mk('VMware, Inc.'),
      mk('VMware LLC'),
      mk('Intel Corporation'),
    ])
    expect(out.map((p) => p.assignee)).toEqual([
      'VMware, Inc.',
      'VMware, Inc.',
      'VMware, Inc.',
      'Intel Corporation',
    ])
  })

  it('leaves no two displayed spellings with the same key in the loaded patents', () => {
    const byKey = new Map<string, Set<string>>()
    for (const p of patentsData) {
      if (!p.assignee) continue
      const key = normalizeAssigneeKey(p.assignee)
      byKey.set(key, (byKey.get(key) ?? new Set()).add(p.assignee))
    }
    const split = [...byKey.entries()].filter(([, v]) => v.size > 1)
    expect(split).toEqual([])
  })
})

describe('leader countries fold to one value per country', () => {
  it('every loaded leader country is a list of country names, never a code', () => {
    const codes = new Set(Object.keys(COUNTRY_CODE_TO_NAME))
    for (const l of leadersData) {
      if (!l.country) continue
      for (const part of l.country.split('/'))
        expect(codes.has(part), `${l.name}: ${part}`).toBe(false)
    }
  })

  it('folds a code, a name, and the old USA / UK spellings onto one name', () => {
    expect(canonicalLeaderCountry('US')).toBe('United States')
    expect(canonicalLeaderCountry('United States')).toBe('United States')
    expect(canonicalLeaderCountry('USA')).toBe('United States')
    expect(canonicalLeaderCountry('GB')).toBe('United Kingdom')
    expect(canonicalLeaderCountry('UK')).toBe('United Kingdom')
    expect(canonicalLeaderCountry('NL;US')).toBe('Netherlands/United States')
  })

  it('the loaded leaders carry one entry per country in the Country filter', () => {
    const names = new Set(leadersData.map((l) => l.country).filter(Boolean))
    // the same country is never present under two spellings
    expect(names.has('US')).toBe(false)
    expect(names.has('GB')).toBe(false)
    expect(names.has('United States')).toBe(true)
    expect(isLeaderCountryOnList('US')).toBe(true)
  })
})
