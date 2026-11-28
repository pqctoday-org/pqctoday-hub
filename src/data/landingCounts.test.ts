// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Home's counts name the pages they count (Algorithms, Timeline, Library), so they come from the
 * same lists those pages list. The build-time seed Home paints first must equal what each page's
 * own loader returns; a drift fails here instead of showing two numbers for one thing.
 */
import { describe, it, expect } from 'vitest'
import {
  ALGORITHM_COUNT_ESTIMATE,
  TIMELINE_EVENT_COUNT_ESTIMATE,
  LIBRARY_COUNT_ESTIMATE,
} from './landingCounts.generated'
import { loadPQCAlgorithmsData } from './pqcAlgorithmsData'
import { timelineData, transformToGanttData } from './timelineData'
import { eventsInView, filterGanttView } from './timelineViewFilter'
import { libraryData } from './libraryData'

describe('Home counts equal the page counts', () => {
  it('Algorithms: the rows the Algorithms page lists', async () => {
    expect(ALGORITHM_COUNT_ESTIMATE).toBe((await loadPQCAlgorithmsData()).length)
  })

  it('Timeline: the events the Timeline page lists with no filter', () => {
    const listed = eventsInView(filterGanttView(transformToGanttData(timelineData), {}))
    expect(TIMELINE_EVENT_COUNT_ESTIMATE).toBe(listed.length)
  })

  it('Library: the documents the Library page lists with no filter', () => {
    expect(LIBRARY_COUNT_ESTIMATE).toBe(libraryData.length)
  })
})
