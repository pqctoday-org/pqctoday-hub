// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { AI_ATTACK_RECORDS, type AiAttackRecord } from '@/data/aiAttackRecords'
import { checkFirstScreen } from '@/components/grammar'
import { AiAttacksView } from './AiAttacksView'
import { ThreatsDashboard } from './ThreatsDashboard'
import { usePersonaStore } from '@/store/usePersonaStore'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

/** Made-up records that exist in this test only. */
const record = (over: Partial<AiAttackRecord>): AiAttackRecord => ({
  id: 'TEST-1',
  title: 'First test attack',
  industry: 'Finance & Banking',
  date: '2026',
  attackSummary: 'Summary.',
  impact: 'Impact.',
  sourceTitle: 'Source',
  sourceUrl: 'https://example.org/source',
  libraryRecordId: 'LIB-1',
  aiPart: 'method',
  basis: 'incident',
  sourceKind: 'vendor',
  severity: 'High',
  buildingIds: ['bank'],
  storyIds: [],
  ...over,
})
const RECORDS = [
  record({}),
  record({
    id: 'TEST-2',
    title: 'Second test attack',
    industry: 'Telecommunications',
    basis: 'research',
    sourceKind: undefined,
    severity: 'Critical',
  }),
]

function Probe() {
  return <span data-testid="probe">{useLocation().search}</span>
}
const query = () => new URLSearchParams(screen.getByTestId('probe').textContent ?? '')
const show = (qs: string, records?: AiAttackRecord[]) =>
  render(
    <MemoryRouter initialEntries={[`/threats${qs}`]}>
      {records ? <AiAttacksView records={records} /> : <ThreatsDashboard />}
      <Probe />
    </MemoryRouter>
  )
const tags = () =>
  within(screen.getByRole('table'))
    .getAllByRole('row')
    .slice(1)
    .map((r) => r.getAttribute('data-record-tag'))

describe('the Quantum / AI switch', () => {
  it('is a radio group that moves by arrow key, keeps focus and writes the address', async () => {
    show('')
    const quantum = screen.getByRole('radio', { name: 'Quantum' })
    expect(quantum).toHaveAttribute('aria-checked', 'true')
    quantum.focus()
    fireEvent.keyDown(quantum, { key: 'ArrowRight' })
    const ai = await screen.findByRole('radio', { name: 'AI', checked: true })
    expect(query().get('side')).toBe('ai')
    await waitFor(() => expect(ai).toHaveFocus())
    fireEvent.keyDown(ai, { key: 'ArrowLeft' })
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Quantum' })).toHaveFocus())
    expect(query().has('side')).toBe(false)
  })

  it('is not in the simulation, which shows the quantum side only', () => {
    render(
      <MemoryRouter initialEntries={['/threats?side=ai']}>
        <ThreatsDashboard simEmbed />
      </MemoryRouter>
    )
    expect(screen.queryByRole('radiogroup', { name: 'Kind of threat' })).not.toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
  })
})

describe('the AI side', () => {
  it('labels who reports a case, and marks a recent one', () => {
    show('?side=ai', [record({ developing: true }), RECORDS[1]])
    const [vendor, research] = within(screen.getByRole('table'))
      .getAllByRole('row')
      .slice(1)
      .reverse()
    expect(vendor).toHaveTextContent('Vendor report')
    expect(vendor).toHaveTextContent('Recent case, details may change')
    expect(research).toHaveTextContent('Research paper')
    expect(research).not.toHaveTextContent('details may change')
  })

  it('lists the published records', async () => {
    show('?side=ai')
    await screen.findByRole('table')
    expect(tags()).toHaveLength(AI_ATTACK_RECORDS.length)
    expect(screen.getByTestId('threat-list-status')).toHaveTextContent(
      `Showing ${AI_ATTACK_RECORDS.length} of ${AI_ATTACK_RECORDS.length} AI cases`
    )
    expect(document.querySelector('[data-count]')).toHaveTextContent(
      `${AI_ATTACK_RECORDS.length} AI cases`
    )
    expect(screen.getByText(/Not a complete list/)).toBeInTheDocument()
  })

  it('says that nothing is published when there is no record, and shows no list and no filters', async () => {
    show('?side=ai', [])
    const empty = await screen.findByTestId('ai-attacks-empty')
    expect(empty).toHaveTextContent('AI cases are being reviewed; none are published yet.')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Filter' })).not.toBeInTheDocument()
    expect(document.querySelector('[data-count]')).toHaveTextContent('0 AI cases')
  })

  it('always says that AI does not break the mathematics, and keeps the first-screen order', () => {
    for (const records of [[], RECORDS]) {
      const { unmount } = show('?side=ai', records)
      expect(screen.getByRole('heading', { level: 1, name: 'Threats' })).toBeInTheDocument()
      expect(
        screen.getByText(
          'AI helps attackers succeed without breaking the mathematics of cryptography.'
        )
      ).toBeInTheDocument()
      expect(checkFirstScreen(document.querySelector('[data-page-shape]')!, 'list')).toEqual([])
      unmount()
    }
  })

  it('lists records most urgent first and filters by basis and industry', () => {
    show('?side=ai', RECORDS)
    expect(tags()).toEqual(['TEST-2', 'TEST-1'])
    fireEvent.click(screen.getByRole('button', { name: /Reported incident/ }))
    expect(tags()).toEqual(['TEST-1'])
    expect(query().get('basis')).toBe('incident')
    expect(query().get('side')).toBe('ai')
  })

  it('reads its filters from the address', () => {
    show('?side=ai&industry=telecommunications', RECORDS)
    expect(tags()).toEqual(['TEST-2'])
  })

  it('opens a record from its row or its link, with the building it concerns', async () => {
    show('?side=ai', RECORDS)
    fireEvent.click(within(screen.getByRole('table')).getByText('First test attack'))
    const viewer = await screen.findByLabelText(/^Record:/, {}, { timeout: 15_000 })
    expect(query().get('open')).toBe('TEST-1')
    expect(within(viewer).getByRole('link', { name: /^See the building/ })).toHaveAttribute(
      'href',
      '/world?level=city&building=bank&mode=ai'
    )
  })

  it('says so when a link names a record that is not published', () => {
    show('?side=ai&open=NOPE-1', RECORDS)
    expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('NOPE-1')
  })
})

describe('links into the AI side', () => {
  it('filters by a sector link, in the current name, an old name or a slug', () => {
    const records = [
      record({ id: 'OT', industry: 'Critical Infrastructure / Energy & OT' }),
      record({ id: 'BANK' }),
    ]
    for (const sector of [
      'Critical Infrastructure / Energy & OT',
      'Critical Infrastructure / OT',
      'Critical Infrastructure / Energy',
      'critical-infrastructure-ot',
    ]) {
      const { unmount } = show(`?side=ai&industry=${encodeURIComponent(sector)}`, records)
      expect(tags(), sector).toEqual(['OT'])
      unmount()
    }
  })

  it('says so when a sector has no case, instead of silently showing every sector', () => {
    show('?side=ai&industry=Water%20%2F%20Wastewater', RECORDS)
    expect(screen.getByText(/No AI case for Water \/ Wastewater yet/)).toBeInTheDocument()
    expect(tags()).toHaveLength(RECORDS.length)
  })

  it.each(['open', 'id', 'threat'])(
    'opens the record a ?%s= link names, and closes it',
    async (key) => {
      show(`?side=ai&${key}=TEST-1`, RECORDS)
      const viewer = await screen.findByLabelText('Record: First test attack')
      fireEvent.click(within(viewer).getByRole('button', { name: 'Close' }))
      await waitFor(() =>
        expect(screen.queryByLabelText('Record: First test attack')).not.toBeInTheDocument()
      )
      for (const k of ['open', 'id', 'threat']) expect(query().has(k)).toBe(false)
    }
  )

  it('tells a case in which AI was the target from one in which it was the method', async () => {
    const records = [
      record({ id: 'M' }),
      record({ id: 'T', aiPart: 'target' }),
      record({ id: 'B', aiPart: 'both' }),
    ]
    show('?side=ai&part=target', records)
    expect(tags().sort()).toEqual(['B', 'T'])
    expect(screen.getAllByText('AI was the target').length).toBeGreaterThan(0)
  })

  it('links the source on the page that has it, and lists it as related', async () => {
    show('?side=ai&open=AI-SEMI-001')
    const viewer = await screen.findByLabelText(/^Record: Engineer convicted/)
    expect(
      within(viewer).getByRole('link', {
        name: /^Record of this source on our AI in cybersecurity page: /,
      })
    ).toHaveAttribute('href', '/ai?id=AI%3AAI-0042')
    expect(within(viewer).queryByText(/No linked records yet/)).not.toBeInTheDocument()
    expect(within(viewer).getByText('AI was the target')).toBeInTheDocument()
  })
})

describe('the first line of the AI list', () => {
  it('says what is shown, names the filter, and Clear filters shows every case', () => {
    show('?side=ai&industry=Telecommunications', RECORDS)
    const line = screen.getByTestId('threat-list-status')
    expect(line).toHaveTextContent('Showing 1 of 2 AI cases, filtered by:')
    expect(line).toHaveTextContent('Industry: Telecommunications')
    fireEvent.click(within(line).getByRole('button', { name: 'Clear filters' }))
    expect(tags()).toHaveLength(2)
    expect(line).toHaveTextContent('Showing 2 of 2 AI cases')
  })
})

describe('finding a case on the AI side', () => {
  const cases = [
    record({ id: 'A', title: 'Voice clone call', date: '2025-03', severity: 'Medium' }),
    record({ id: 'B', title: 'Poisoned model', date: '2026-08', severity: 'High' }),
    record({
      id: 'C',
      title: 'Leaked prompt',
      date: '2024',
      severity: 'High',
      industry: 'Telecommunications',
    }),
  ]

  it('searches every word, and names the search among the filters', () => {
    show('?side=ai', cases)
    fireEvent.change(screen.getByLabelText('Search AI cases'), { target: { value: 'call voice' } })
    expect(tags()).toEqual(['A'])
    expect(query().get('q')).toBe('call voice')
    expect(screen.getByTestId('threat-list-status')).toHaveTextContent('Search: call voice')
  })

  it('filters by severity, and an unknown severity filters nothing', () => {
    const { unmount } = show('?side=ai&severity=medium', cases)
    expect(tags()).toEqual(['A'])
    unmount()
    show('?side=ai&severity=nonsense', cases)
    expect(tags()).toHaveLength(3)
  })

  it('puts the newest case first on request', () => {
    show('?side=ai&sort=newest', cases)
    expect(tags()).toEqual(['B', 'A', 'C'])
  })

  it('opens a case with Space on its row', async () => {
    show('?side=ai', cases)
    const row = within(screen.getByRole('table'))
      .getAllByRole('row')
      .find((r) => r.getAttribute('data-record-tag') === 'B')!
    fireEvent.keyDown(row, { key: ' ' })
    expect(await screen.findByLabelText('Record: Poisoned model')).toBeInTheDocument()
  })

  it('narrows to the saved industry as the quantum side does, until the reader clears it', () => {
    act(() => usePersonaStore.getState().setIndustries(['Telecommunications']))
    try {
      show('?side=ai', cases)
      expect(tags()).toEqual(['C'])
      const status = screen.getByTestId('threat-list-status')
      expect(status).toHaveTextContent('From your saved industry: Telecommunications')
      fireEvent.click(within(status).getByRole('button', { name: 'Clear filters' }))
      expect(tags()).toHaveLength(3)
    } finally {
      act(() => usePersonaStore.getState().setIndustries([]))
    }
  })
})

describe('the kind of attack', () => {
  const KINDS = [
    record({ kinds: ['copied-person'] }),
    record({ id: 'TEST-2', title: 'Second', kinds: ['copied-person', 'hacking'] }),
    record({ id: 'TEST-3', title: 'Third' }),
  ]
  const facet = (name: RegExp) => screen.queryByRole('button', { name })

  it('shows no filter and ignores the key while no case has a kind', () => {
    show('?side=ai&kind=hacking', RECORDS)
    expect(screen.queryByText('Kind of attack')).not.toBeInTheDocument()
    expect(tags()).toHaveLength(2)
  })

  it('counts a case of two kinds under both, and the total stays the number of cases', () => {
    show('?side=ai', KINDS)
    expect(facet(/^Copied voice or face\s*2$/)).toBeInTheDocument()
    expect(facet(/^AI-assisted hacking\s*1$/)).toBeInTheDocument()
    expect(facet(/^Misled AI system/)).not.toBeInTheDocument()
    expect(screen.getByText('A case of two kinds is counted in both.')).toBeInTheDocument()
    expect(tags()).toHaveLength(3)
  })

  it('filters through the address, and back', () => {
    show('?side=ai&kind=hacking', KINDS)
    expect(tags()).toEqual(['TEST-2'])
    fireEvent.click(facet(/^Copied voice or face\s*2$/)!)
    expect(query().get('kind')).toBe('copied-person')
    expect(tags()).toHaveLength(2)
  })
})
