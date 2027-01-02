// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { securedBudgetShare } from './securedShare'
import { SIM_TREES } from './index'
import { flattenTree } from './types'

describe('securedBudgetShare', () => {
  const none = { done: 0, total: 40 }

  it('lets any seat secure funding by doing Executive Mandate itself', () => {
    expect(securedBudgetShare(none, { done: 15, total: 20 }, false)).toBe(0.75)
  })

  it('still counts the work of the phases the seat owns', () => {
    expect(securedBudgetShare({ done: 30, total: 40 }, { done: 0, total: 20 }, false)).toBe(0.75)
  })

  it('earns nothing from a mandate handed to the AI team', () => {
    expect(securedBudgetShare(none, { done: 20, total: 20 }, true)).toBe(0)
  })

  it('reads an empty tally as nothing secured', () => {
    expect(securedBudgetShare({ done: 0, total: 0 }, { done: 0, total: 0 }, false)).toBe(0)
  })

  it('keeps every funding target within reach of the tasks open at that point', () => {
    const tree = SIM_TREES.p0!
    const total = flattenTree(tree).filter((s) => s.kind !== 'measure').length
    let open = 0
    for (const band of tree.levels) {
      const steps = band.activities.flatMap((a) => a.steps)
      open += steps.filter((s) => s.kind !== 'measure').length
      for (const s of steps)
        if (s.metricId === 'budget-secured-pct')
          expect(
            securedBudgetShare(none, { done: open, total }, false) * 100
          ).toBeGreaterThanOrEqual(s.minValue!)
    }
  })
})
