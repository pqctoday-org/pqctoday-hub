// SPDX-License-Identifier: AGPL-3.0-only
/** A rejected algorithm is never listed as an equal of a standardized or selected one. */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { algorithmsData, type AlgorithmTransition } from '@/data/algorithmsData'
import { AlgorithmComparison } from './AlgorithmComparison'
import { transitionGroupKey } from './transitionGroups'
import { isRejectedPath, leadingPathNames, pathGroups, pqcNameOf } from './transitionPaths'

/** Straight from the data's own status text, not from the code under test. */
const REJECTED_STATUS = /^(not selected|did not advance|withdrawn|broken|eliminated)/i

const rows = new Map<string, AlgorithmTransition[]>()
for (const t of algorithmsData) {
  const key = transitionGroupKey(t)
  rows.set(key, [...(rows.get(key) ?? []), t])
}

describe('path groups', () => {
  it('agrees with the status text of every path in the data', () => {
    for (const t of algorithmsData)
      expect(isRejectedPath(t), `${t.pqc}: ${t.status}`).toBe(REJECTED_STATUS.test(t.status))
  })

  it('keeps rejected paths in groups of their own, after every other group', () => {
    for (const paths of rows.values()) {
      const groups = pathGroups(paths)
      const flags = groups.map((g) => g.rejected)
      expect(flags).toEqual([...flags].sort((a, b) => Number(a) - Number(b)))
      for (const g of groups) {
        expect(REJECTED_STATUS.test(g.label), g.label).toBe(g.rejected)
        for (const name of g.names)
          expect(
            paths.some((p) => pqcNameOf(p) === name && isRejectedPath(p) === g.rejected),
            `${name} in ${g.label}`
          ).toBe(true)
      }
      const rejectedOnly = paths.filter(isRejectedPath).map(pqcNameOf)
      const open = new Set(paths.filter((p) => !isRejectedPath(p)).map(pqcNameOf))
      for (const name of leadingPathNames(paths)) expect(open).toContain(name)
      for (const name of rejectedOnly)
        if (!open.has(name)) expect(leadingPathNames(paths)).not.toContain(name)
    }
  })

  it('shows the rejected ones under their own words in the closed row', () => {
    const mixed = [...rows.values()].find(
      (paths) => paths.some(isRejectedPath) && paths.some((p) => p.statusTier === 'final')
    )
    expect(mixed).toBeDefined()
    render(
      <MemoryRouter>
        <AlgorithmComparison
          filteredData={mixed ?? []}
          compareSet={new Set()}
          compareType={null}
          maxCompareReached={false}
          onToggleTransitionRow={() => {}}
        />
      </MemoryRouter>
    )
    const table = screen.getAllByRole('table')[0]
    const open = [...table.querySelectorAll('[data-path-group="open"]')].map((e) => e.textContent)
    const rejected = [...table.querySelectorAll('[data-path-group="rejected"]')].map(
      (e) => e.textContent ?? ''
    )
    expect(rejected.length).toBeGreaterThan(0)
    for (const text of rejected) expect(text).toMatch(REJECTED_STATUS)
    const out = (mixed ?? []).filter(isRejectedPath).map(pqcNameOf)
    for (const name of out) {
      expect(rejected.join('|')).toContain(name)
      expect(open.join('|')).not.toContain(name)
    }
  })
})
