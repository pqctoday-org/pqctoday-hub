// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { matchesIndustry } from '@/data/industryMatch'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'
import { BREACH_INDUSTRIES, BREACH_OWN_SECTOR_ONLY, breachThreatApplies } from './breachIndustries'

const highOrCritical = threatsData.filter(
  (t) => isThreatScenario(t) && (t.criticality === 'Critical' || t.criticality === 'High')
)
const count = (selected: string, rule: (t: string, s: string) => boolean) =>
  highOrCritical.filter((t) => rule(t.industry, selected)).length

describe('breach tool threat count', () => {
  it('counts Semiconductors / Secure Elements under its own sector only', () => {
    const semi = 'Semiconductors / Secure Elements'
    expect(BREACH_OWN_SECTOR_ONLY).toEqual([semi])
    // The site's sector groups still join it with Telecommunications; the tool does not.
    expect(matchesIndustry(semi, 'Telecommunications')).toBe(true)
    expect(breachThreatApplies(semi, 'Telecommunications', matchesIndustry)).toBe(false)
    expect(breachThreatApplies(semi, 'Technology', matchesIndustry)).toBe(false)
    expect(breachThreatApplies(semi, semi, matchesIndustry)).toBe(true)
  })

  it('takes the Semiconductors scenarios out of the Telecommunications count and nothing else', () => {
    const semi = highOrCritical.filter((t) => BREACH_OWN_SECTOR_ONLY.includes(t.industry))
    expect(count('Telecommunications', (t, s) => breachThreatApplies(t, s, matchesIndustry))).toBe(
      count('Telecommunications', matchesIndustry) - semi.length
    )
    for (const industry of BREACH_INDUSTRIES) {
      const before = count(industry, matchesIndustry)
      const after = count(industry, (t, s) => breachThreatApplies(t, s, matchesIndustry))
      const semiThere = semi.filter((t) => matchesIndustry(t.industry, industry)).length
      expect(after, industry).toBe(before - semiThere)
    }
  })

  it('leaves every other sector to the shared sector groups', () => {
    expect(breachThreatApplies('Telecommunications', 'Telecommunications', matchesIndustry)).toBe(
      true
    )
    expect(breachThreatApplies('Cross-Industry', 'Healthcare', matchesIndustry)).toBe(
      matchesIndustry('Cross-Industry', 'Healthcare')
    )
  })
})
