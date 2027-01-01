// SPDX-License-Identifier: AGPL-3.0-only
/** New and Updated marks on the quantum side: the badge, the filter, and the newest-first order. */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { threatsData } from '@/data/threatsData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { changeChipProps } from './threatGrammar'
import { compareThreats, threatSortDirParam } from './threatSort'
import { matchesThreatChange, threatChangeParam } from './threatsUrlParams'
import { ThreatsDashboard } from './ThreatsDashboard'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

const scenarios = threatsData.filter(isThreatScenario)
const show = (qs: string) =>
  render(
    <MemoryRouter initialEntries={[`/threats${qs}`]}>
      <ThreatsDashboard />
    </MemoryRouter>
  )
const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)

describe('New and Updated threats', () => {
  it('reads ?change=, and ignores a value the page does not have', () => {
    expect(threatChangeParam(new URLSearchParams('change=New'))).toBe('new')
    expect(threatChangeParam(new URLSearchParams('change=updated'))).toBe('updated')
    expect(threatChangeParam(new URLSearchParams('change=old'))).toBeNull()
    expect(matchesThreatChange({ status: 'New' }, 'new')).toBe(true)
    expect(matchesThreatChange({ status: 'Updated' }, 'new')).toBe(false)
    expect(matchesThreatChange({ status: undefined }, null)).toBe(true)
  })

  it('marks exactly the records the update brought in or changed', () => {
    show('')
    for (const row of rows()) {
      const t = threatsData.find((x) => x.threatId === row.getAttribute('data-record-tag'))!
      const chip = changeChipProps(t)
      if (chip) expect(within(row).getByText(chip.word)).toBeInTheDocument()
      else expect(within(row).queryByText(/^(New|Updated)$/)).not.toBeInTheDocument()
    }
  })

  it('?change=new shows the new records only', () => {
    const fresh = scenarios.filter((t) => t.status === 'New')
    if (fresh.length === 0) return
    show('?change=new')
    expect(
      rows()
        .map((r) => r.getAttribute('data-record-tag'))
        .sort()
    ).toEqual(fresh.map((t) => t.threatId).sort())
  })

  it('"Newest first" puts New before Updated before the rest, also from a link without a direction', () => {
    expect(threatSortDirParam(null, 'newest')).toBe('desc')
    const rank = { New: 0, Updated: 1 } as Record<string, number>
    const order = [...scenarios]
      .sort((a, b) => compareThreats(a, b, 'newest', 'desc'))
      .map((t) => rank[t.status ?? ''] ?? 2)
    expect(order).toEqual([...order].sort())
  })
})
