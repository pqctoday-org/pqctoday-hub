// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { timelineData, transformToGanttData } from '@/data/timelineData'
import { eventsInView } from '@/data/timelineViewFilter'
import {
  countryRows,
  fractionalYear,
  laneRows,
  relativeYear,
  sortEvents,
  timelineTag,
  yearWindow,
} from './timelinePresenter'

const ALL = timelineData.flatMap((c) => c.bodies.flatMap((b) => b.events))
const LANES = transformToGanttData(timelineData)
const countryData = (name: string) => timelineData.find((c) => c.countryName === name)
const eventsOf = (lane: (typeof LANES)[number]) => eventsInView([lane])

describe('timelinePresenter', () => {
  it('spans the data years with two years to spare', () => {
    const { from, to } = yearWindow(ALL)
    expect(from).toBe(Math.min(...ALL.map((e) => e.startYear)))
    expect(to).toBe(Math.max(...ALL.map((e) => Math.max(e.endYear, e.startYear))) + 2)
  })

  it('says what a year means from today', () => {
    expect(relativeYear(2026, 2026)).toBe('This year')
    expect(relativeYear(2027, 2026)).toBe('In 1 year')
    expect(relativeYear(2035, 2026)).toBe('In 9 years')
    expect(relativeYear(2024, 2026)).toBe('Passed')
  })

  it('reads today as a fractional year inside its own year', () => {
    const y = fractionalYear(new Date(Date.UTC(2026, 10, 27)))
    expect(Math.floor(y)).toBe(2026)
    expect(y).toBeGreaterThan(2026.8)
    expect(y).toBeLessThan(2026.95)
  })

  it('tags a record as the viewer reads it', () => {
    const e = ALL[0]
    expect(timelineTag(e)).toBe(`TL:${e.eventId || e.title}`)
  })

  it('sorts the list newest first by default, and by country or organisation on request', () => {
    const sorted = sortEvents(ALL, 'newest')
    for (let i = 1; i < sorted.length; i += 1)
      expect(sorted[i - 1].startYear).toBeGreaterThanOrEqual(sorted[i].startYear)
    const byCountry = sortEvents(ALL, 'country')
    for (let i = 1; i < byCountry.length; i += 1)
      expect(
        byCountry[i - 1].countryName.localeCompare(byCountry[i].countryName)
      ).toBeLessThanOrEqual(0)
    const oldest = sortEvents(ALL, 'oldest')
    expect(oldest[0].startYear).toBe(Math.min(...ALL.map((e) => e.startYear)))
  })

  it('draws one country row per lane with events, most events first', () => {
    const rows = countryRows(LANES, eventsOf, countryData)
    expect(rows.length).toBe(LANES.length)
    for (let i = 1; i < rows.length; i += 1)
      expect(rows[i - 1].count).toBeGreaterThanOrEqual(rows[i].count)
    const us = rows.find((r) => r.label === 'United States')
    expect(us?.count).toBe(
      eventsOf(LANES.find((l) => l.country.countryName === 'United States')!).length
    )
    expect(us?.sub).toMatch(/Sources checked \d{1,2} \w+ 2026/)
  })

  it('draws the eight phase lanes in order, each with its own events', () => {
    const rows = laneRows(ALL)
    expect(rows.map((r) => r.id)).toEqual([
      'lane:Discovery',
      'lane:Testing',
      'lane:Migration',
      'lane:Standardization',
      'lane:Guidance',
      'lane:Policy',
      'lane:Research',
      'lane:Deadline',
    ])
    expect(rows.reduce((n, r) => n + r.count, 0)).toBe(ALL.length)
  })
})
