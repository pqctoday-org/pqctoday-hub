// SPDX-License-Identifier: AGPL-3.0-only
/** Beside an open record the list keeps only the columns that fit, so nothing is cut at the edge. */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AI_ATTACK_RECORDS } from '@/data/aiAttackRecords'
import { threatsData } from '@/data/threatsData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { ThreatsDashboard } from './ThreatsDashboard'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

const headers = async (qs: string) => {
  render(
    <MemoryRouter initialEntries={[`/threats${qs}`]}>
      <ThreatsDashboard />
    </MemoryRouter>
  )
  const [table] = await screen.findAllByRole('table')
  return within(table)
    .getAllByRole('columnheader')
    .map((h) => h.textContent?.trim())
}

describe('the list beside an open record', () => {
  it('keeps the title, the industry and the severity on the quantum side', async () => {
    const open = threatsData.find(isThreatScenario)!.threatId
    expect(await headers(`?open=${open}`)).toEqual(['Threat', 'Industry', 'Severity'])
  })

  it('keeps the case, the industry and the severity on the AI side', async () => {
    expect(await headers(`?side=ai&open=${AI_ATTACK_RECORDS[0].id}`)).toEqual([
      'Case',
      'Industry',
      'Severity',
    ])
  })

  it('shows the basis and the date of each case when no record is open', async () => {
    const all = await headers('?side=ai')
    expect(all).toContain('Basis and source')
    expect(all).toContain('Date')
  })
})
