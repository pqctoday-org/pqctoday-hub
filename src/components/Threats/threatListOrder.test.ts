// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Threats list opens in severity order, most urgent first (owner decision 54), the Medium or Low
 * tile is a choice of the severity filter, and the lens takes its NICE area and proficiency from the
 * lessons a threat links to.
 */
import { describe, it, expect } from 'vitest'
import { threatsData } from '@/data/threatsData'
import {
  compareThreats,
  DEFAULT_SORT,
  threatSortDirParam,
  threatSortFieldParam,
} from './threatSort'
import {
  criticalityMatches,
  MEDIUM_OR_LOW,
  severityFromParam,
  severitySlug,
} from './threatsUrlParams'
import { threatInLens, threatLensIds, threatLensOptions } from './threatLens'

describe('the default order', () => {
  it('is severity, most urgent first, when neither ?sort= nor ?dir= is given', () => {
    expect(DEFAULT_SORT).toEqual({ field: 'criticality', dir: 'desc' })
    expect(threatSortFieldParam(null)).toBe('criticality')
    expect(threatSortDirParam(null, null)).toBe('desc')
  })

  it('keeps the older meaning of a link that names a sort: ascending unless it says desc', () => {
    expect(threatSortFieldParam('industry')).toBe('industry')
    expect(threatSortDirParam(null, 'industry')).toBe('asc')
    expect(threatSortDirParam('desc', 'industry')).toBe('desc')
    expect(threatSortDirParam('asc', null)).toBe('asc')
  })

  it('lists the most urgent first and breaks ties by ID, so the order never depends on the file', () => {
    const sorted = [...threatsData].sort((a, b) => compareThreats(a, b, 'criticality', 'desc'))
    const firstOther = sorted.findIndex((t) => t.criticality !== sorted[0].criticality)
    const top = sorted.slice(0, firstOther).map((t) => t.threatId)
    expect(top).toEqual([...top].sort((a, b) => a.localeCompare(b)))
  })
})

describe('?severity=medium-or-low', () => {
  const present = ['Critical', 'High', 'Medium', 'Low']
  it('names the Medium or Low choice, and spells it with hyphens', () => {
    expect(severitySlug(MEDIUM_OR_LOW)).toBe('medium-or-low')
    expect(severityFromParam('medium-or-low', present)).toBe(MEDIUM_OR_LOW)
  })

  it('is off when no Medium or Low record exists', () => {
    expect(severityFromParam('medium-or-low', ['Critical', 'High'])).toBeNull()
  })

  it('matches the two levels and nothing else', () => {
    expect(criticalityMatches(MEDIUM_OR_LOW, 'Medium')).toBe(true)
    expect(criticalityMatches(MEDIUM_OR_LOW, 'Low')).toBe(true)
    expect(criticalityMatches(MEDIUM_OR_LOW, 'High')).toBe(false)
    expect(criticalityMatches('All', 'Unrated')).toBe(true)
    expect(criticalityMatches('High', 'High')).toBe(true)
  })
})

describe('the lens', () => {
  it('offers only the NICE areas and proficiencies some threat has, and filters by them', () => {
    const nice = threatLensOptions(threatsData, 'nice')
    const prof = threatLensOptions(threatsData, 'prof')
    expect(nice.length).toBeGreaterThan(0)
    for (const o of nice)
      expect(threatsData.some((t) => threatLensIds(t, 'nice').includes(o.id))).toBe(true)
    expect(prof.map((o) => o.id)).toEqual(
      ['awareness', 'practitioner', 'expert'].filter((id) => prof.some((o) => o.id === id))
    )
    const withArea = threatsData.find((t) => threatLensIds(t, 'nice').length > 0)!
    const area = threatLensIds(withArea, 'nice')[0]
    expect(threatInLens(withArea, 'nice', area)).toBe(true)
    expect(threatInLens(withArea, 'nice', null)).toBe(true)
    // A threat with no lesson has no area: choosing one leaves it out, never guesses it in.
    const none = threatsData.find((t) => threatLensIds(t, 'nice').length === 0)
    if (none) expect(threatInLens(none, 'nice', area)).toBe(false)
  })
})
