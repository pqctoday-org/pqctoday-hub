// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, within, act } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { ThreatsDashboard } from './ThreatsDashboard'
import type { ThreatData } from '../../data/threatsData'
import '@testing-library/jest-dom'
import { Button } from '@/components/ui/button'
import * as useSemanticSearchModule from '@/services/search/useSemanticSearch'
import { usePersonaStore } from '@/store/usePersonaStore'
import { checkFirstScreen } from '@/components/grammar'
import * as endorsement from '@/utils/endorsement'

vi.mock('@/services/search/useSemanticSearch', async () => {
  const actual = await vi.importActual<typeof useSemanticSearchModule>(
    '@/services/search/useSemanticSearch'
  )
  return {
    ...actual,
    useSemanticSearch: vi.fn(() => ({ hits: [], mode: 'idle' as const, loading: false })),
  }
})

// Mock dependencies
vi.mock('../../data/threatsData', () => ({
  threatsData: [
    {
      industry: 'Finance',
      threatId: 'THR-001',
      description: 'Quantum attack on banking legacy systems',
      criticality: 'Critical',
      cryptoAtRisk: 'RSA-2048',
      pqcReplacement: 'ML-KEM',
      mainSource: 'NIST Report',
    },
    {
      industry: 'Healthcare',
      threatId: 'THR-002',
      description: 'Decryption of patient records',
      criticality: 'High',
      cryptoAtRisk: 'ECC',
      pqcReplacement: 'ML-DSA',
      mainSource: 'HIPAA Guidance',
      recordType: 'policy/deadline signal',
    },
    {
      industry: 'Automotive',
      threatId: 'THR-003',
      description: 'Vehicle V2X communication intercept',
      criticality: 'Medium',
      cryptoAtRisk: 'ECDSA',
      pqcReplacement: 'ML-DSA',
      mainSource: 'Auto-ISAC',
    },
    {
      // A live stub with a blank criticality / crypto / PQC (the CROS-008 shape).
      industry: 'Insurance',
      threatId: 'THR-004',
      description: 'Underwriting archive exposure',
      criticality: 'Unrated',
      cryptoAtRisk: '',
      pqcReplacement: '',
      mainSource: 'Stub Source',
    },
  ] as ThreatData[],
  draftThreatIndustries: new Map([['DRAFT-001', 'Healthcare']]),
  knownThreatIndustries: new Set(['Finance', 'Automotive', 'Healthcare']),
  retiredThreats: new Map([
    [
      'OLD-001',
      {
        threatId: 'OLD-001',
        deprecatedAt: '2026-07-16',
        deprecatedReason: 'Removed in consolidation',
      },
    ],
  ]),
  threatsMetadata: {
    filename: 'test_file.csv',
    lastUpdate: new Date('2025-01-01'),
  },
}))

vi.mock('../common/FilterDropdown', () => ({
  FilterDropdown: ({
    items,
    onSelect,
    onMultiSelect,
    multiSelectedIds,
    label,
    defaultLabel,
    selectedId,
  }: {
    items: { id: string; label: string }[]
    onSelect: (id: string) => void
    onMultiSelect?: (ids: string[]) => void
    multiSelectedIds?: string[]
    label?: string
    defaultLabel?: string
    selectedId: string
  }) => {
    const effectiveLabel = label || defaultLabel || 'dropdown'
    const isMulti = onMultiSelect !== undefined && multiSelectedIds !== undefined
    return (
      <div data-testid={`filter-${effectiveLabel}`}>
        <Button
          onClick={() => (isMulti ? onMultiSelect!([]) : onSelect('All'))}
          aria-label={effectiveLabel}
        >
          {effectiveLabel}: {items.find((i) => i.id === selectedId)?.label || selectedId}
        </Button>
        <ul>
          {items.map((item, index) => (
            <li key={`${item.id}-${index}`}>
              <Button
                onClick={() => {
                  if (isMulti) {
                    const current = multiSelectedIds ?? []
                    const next = current.includes(item.id)
                      ? current.filter((x: string) => x !== item.id)
                      : [...current, item.id]
                    onMultiSelect!(next)
                  } else {
                    onSelect(item.id)
                  }
                }}
              >
                {item.label}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    )
  },
}))

// Pass-through spies: lets a test read every Endorse/Flag pageUrl the page builds.
vi.mock('@/utils/endorsement', async () => {
  const actual = await vi.importActual<typeof import('@/utils/endorsement')>('@/utils/endorsement')
  return {
    ...actual,
    buildEndorsementUrl: vi.fn(actual.buildEndorsementUrl),
    buildFlagUrl: vi.fn(actual.buildFlagUrl),
  }
})

// Mock Analytics
vi.mock('../../utils/analytics', () => ({
  logEvent: vi.fn(),
  logEndorsementGiven: vi.fn(),
}))

// Mock Framer Motion to avoid animation issues in tests
vi.mock(
  'framer-motion',
  async () => (await import('../../test/mocks/framer-motion')).framerMotionMock
)

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({
  useIsMobileShell: mockUseIsMobileShell,
}))

function LocationProbe() {
  return <span data-testid="probe">{useLocation().search}</span>
}

describe('ThreatsDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the dashboard with title and description', () => {
    render(
      <MemoryRouter>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Threats' })).toBeInTheDocument()
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
  })

  it('is one list page and keeps the first-screen order (decision 114)', () => {
    render(
      <MemoryRouter>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    const root = document.querySelector('[data-page-shape="list"]')!
    expect(root).not.toBeNull()
    expect(checkFirstScreen(root, 'list')).toEqual([])
    // The closed sections after the list hold what the page used to stack above it.
    for (const id of ['exposure-clocks', 'your-exposure', 'crqc-threat-horizon'])
      expect(root.querySelector(`[data-closed-section="${id}"]`)).not.toBeNull()
  })

  it('lists and counts threat scenarios only, with the background records one labelled step away', () => {
    render(
      <MemoryRouter>
        <ThreatsDashboard />
        <LocationProbe />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    // THR-002 is a policy record: not in the list, the header count or At a glance.
    expect(within(table).getAllByText('Finance')[0]).toBeInTheDocument()
    expect(within(table).getByText('THR-001')).toBeInTheDocument()
    expect(within(table).queryByText('THR-002')).not.toBeInTheDocument()

    expect(document.querySelector('[data-count]')).toHaveTextContent('3 threat scenarios')
    expect(glanceTile(/threat scenarios/)).toHaveTextContent('3')

    const control = () => within(screen.getByTestId('background-records-control'))
    fireEvent.click(
      control().getByRole('button', {
        name: 'Background records (policy, guidance, milestones)',
      })
    )
    expect(rowTags()).toEqual(['THR-002'])
    expect(screen.getByTestId('probe').textContent).toContain('type=background')
    // Nothing calls these records threats: no tiles count them, and the list says what they are.
    expect(screen.queryByRole('region', { name: 'At a glance' })).not.toBeInTheDocument()
    expect(control().getByText(/not attack scenarios/)).toBeInTheDocument()

    fireEvent.click(control().getByRole('button', { name: 'Back to the threat scenarios' }))
    expect(rowTags()).not.toContain('THR-002')
    expect(screen.getByTestId('probe').textContent).not.toContain('type=')
  })

  it('says what the severity levels mean, and that no score stands behind them', () => {
    render(
      <MemoryRouter>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    const note = screen.getByTestId('severity-criteria')
    for (const word of ['Critical', 'High', 'Medium', 'Low']) expect(note).toHaveTextContent(word)
    expect(note).toHaveTextContent(/no score or fixed threshold/)
  })

  it('filters by Industry using dropdown', () => {
    render(
      <MemoryRouter>
        <ThreatsDashboard />
      </MemoryRouter>
    )

    // Check initial state (all present)
    const table = screen.getByRole('table')
    expect(within(table).getAllByText('Finance')[0]).toBeInTheDocument()
    expect(within(table).getAllByText('Automotive')[0]).toBeInTheDocument()

    // Interact with Industry dropdown
    const dropdown = screen.getByTestId('filter-Industry') // defaultLabel="Industry"
    const financeOption = within(dropdown).getByText('Finance')

    fireEvent.click(financeOption)

    // Check filtered state
    expect(within(table).getAllByText('Finance')[0]).toBeInTheDocument()
    expect(within(table).queryByText('Automotive')).not.toBeInTheDocument()
  })

  it('filters by Criticality (severity filter, via its URL param)', () => {
    // The old ?criticality= link still filters (it is rewritten to ?severity=); assert the
    // filtering behavior through that contract under ?type=all so High policy row THR-002 is in scope.
    render(
      <MemoryRouter initialEntries={['/threats?criticality=High&type=all']}>
        <ThreatsDashboard />
      </MemoryRouter>
    )

    // Check filtered state (Healthcare is High, Finance is Critical)
    const table = screen.getByRole('table')
    expect(within(table).getAllByText('Healthcare')[0]).toBeInTheDocument()
    expect(within(table).queryByText('Finance')).not.toBeInTheDocument()
  })

  it('searches threats by text', () => {
    render(
      <MemoryRouter>
        <ThreatsDashboard />
      </MemoryRouter>
    )

    const searchInput = screen.getByRole('searchbox', { name: 'Search threats' })
    fireEvent.change(searchInput, { target: { value: 'banking' } }) // matches "Quantum attack on banking..."

    const table = screen.getByRole('table')
    expect(within(table).getAllByText('Finance')[0]).toBeInTheDocument() // The row with "banking" description
    expect(within(table).queryByText('Healthcare')).not.toBeInTheDocument()
  })

  const rowTags = () =>
    within(screen.getByRole('table'))
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.getAttribute('data-record-tag'))

  /** One choice of the Sort control (a view tool beside the list heading). */
  const chooseSort = (name: string) => {
    fireEvent.click(screen.getByRole('button', { name: /^Sort:/ }))
    fireEvent.click(screen.getByRole('option', { name }))
  }

  it('opens in severity order, most urgent first, and Industry is a sort choice (both ways)', () => {
    render(
      <MemoryRouter initialEntries={['/threats?type=all']}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    // Critical, High, Medium, then the unrated record.
    expect(rowTags()).toEqual(['THR-001', 'THR-002', 'THR-003', 'THR-004'])
    chooseSort('Industry A–Z')
    // Automotive, Finance, Healthcare, Insurance
    expect(rowTags()).toEqual(['THR-003', 'THR-001', 'THR-002', 'THR-004'])
    chooseSort('Industry Z–A')
    expect(rowTags()).toEqual(['THR-004', 'THR-002', 'THR-001', 'THR-003'])
  })

  it('sorts by severity from the Sort control, least urgent first, and back', () => {
    render(
      <MemoryRouter initialEntries={['/threats?type=all']}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    chooseSort('Severity, least urgent first')
    // Ascending runs from the lowest rank (Unrated) up to Critical.
    expect(rowTags()).toEqual(['THR-004', 'THR-003', 'THR-002', 'THR-001'])
    chooseSort('Severity, most urgent first')
    expect(rowTags()).toEqual(['THR-001', 'THR-002', 'THR-003', 'THR-004'])
  })

  it('displays "No threats found" message when filter returns empty', () => {
    render(
      <MemoryRouter>
        <ThreatsDashboard />
      </MemoryRouter>
    )

    const searchInput = screen.getByRole('searchbox', { name: 'Search threats' })
    fireEvent.change(searchInput, { target: { value: 'NonExistentTermXYZ' } })

    // The table block's empty state names what is missing, the active filter in words, and offers
    // Clear filters.
    expect(screen.getByText('No threats match these filters.')).toBeInTheDocument()
    // The filter in words: in the empty note and as the removable pill of the filters in force.
    expect(screen.getAllByText(/Search: NonExistentTermXYZ/).length).toBeGreaterThan(0)
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    expect(within(screen.getByRole('table')).getByText('THR-001')).toBeInTheDocument()
  })

  /** A tile of the At a glance block (the doors into the list). */
  const glanceTile = (name: RegExp) =>
    within(screen.getByRole('region', { name: 'At a glance' })).getByRole('button', { name })

  it('the Medium or Low tile is a quick view of the less urgent records, and writes its own ?severity=', () => {
    render(
      <MemoryRouter initialEntries={['/threats']}>
        <ThreatsDashboard />
        <LocationProbe />
      </MemoryRouter>
    )
    const tile = glanceTile(/Medium or Low/)
    expect(tile).toHaveTextContent('1')
    fireEvent.click(tile)
    expect(rowTags()).toEqual(['THR-003'])
    expect(screen.getByTestId('probe').textContent).toContain('severity=medium-or-low')
    // A link carrying it narrows the same way.
  })

  it('a class or industry facet shows the rows it would leave, counted over the other filters', () => {
    render(
      <MemoryRouter initialEntries={['/threats?type=all']}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    const column = within(screen.getByRole('complementary', { name: 'Filter the threats' }))
    expect(column.getByRole('button', { name: /^Finance/ })).toHaveTextContent('1')
    fireEvent.click(column.getByRole('button', { name: /^Finance/ }))
    expect(rowTags()).toEqual(['THR-001'])
    // The industry facet counts leave its own filter out: the other sectors keep their numbers.
    expect(column.getByRole('button', { name: /^Healthcare/ })).toHaveTextContent('1')
  })

  describe('criticality and blank fields (UX-5 / UX-6)', () => {
    it('offers only the criticality levels some row has — no Medium-High — plus Unrated', () => {
      render(
        <MemoryRouter>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      // The severity pills of the filter row are the facet: one pill per level, with its count.
      const row = within(screen.getByRole('group', { name: 'Filter' }))
      expect(row.queryByRole('button', { name: /Medium-High/ })).not.toBeInTheDocument()
      expect(row.getByRole('button', { name: /Unrated/ })).toHaveTextContent('1')
      expect(row.getByRole('button', { name: /Critical/ })).toHaveTextContent('1')
    })

    it('pressing a severity tile filters to it, writes ?severity=, and pressing it again clears it', () => {
      render(
        <MemoryRouter initialEntries={['/threats?type=all']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      const tile = glanceTile(/High/)
      expect(tile).toHaveAttribute('aria-pressed', 'false')
      fireEvent.click(tile)
      expect(tile).toHaveAttribute('aria-pressed', 'true')
      expect(rowTags()).toEqual(['THR-002'])
      fireEvent.click(tile)
      expect(rowTags()).toHaveLength(4)
    })

    it('?severity= filters; the tiles keep the totals of the whole list and say so', () => {
      render(
        <MemoryRouter initialEntries={['/threats?severity=critical&type=all']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(rowTags()).toEqual(['THR-001'])
      expect(glanceTile(/Critical/)).toHaveAttribute('aria-pressed', 'true')
      expect(glanceTile(/High/)).toHaveTextContent('1')
      expect(
        screen.getByText(/^All \d+ records, before your filters\. The list shows 1\.$/)
      ).toBeInTheDocument()
    })

    it('?criticality=Unrated filters to the blank-criticality row', () => {
      render(
        <MemoryRouter initialEntries={['/threats?criticality=Unrated']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      const table = screen.getByRole('table')
      expect(within(table).getByText('THR-004')).toBeInTheDocument()
      expect(within(table).queryByText('THR-001')).not.toBeInTheDocument()
    })

    it('a link to a retired threat says it was retired, with date and reason', () => {
      render(
        <MemoryRouter initialEntries={['/threats?id=OLD-001']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(
        screen.getByText(/This entry was retired on 2026-07-16: Removed in consolidation/)
      ).toBeInTheDocument()
      expect(screen.queryByLabelText(/^Record:/)).not.toBeInTheDocument()
    })
  })

  it('filters unlike educational record types without treating them as one severity list', () => {
    render(
      <MemoryRouter initialEntries={['/threats?type=policy%2Fdeadline%20signal']}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    expect(within(table).getByText('THR-002')).toBeInTheDocument()
    expect(within(table).queryByText('THR-001')).not.toBeInTheDocument()
    // The record type is a group of the left column, with its count; the chosen one is pressed.
    const column = within(screen.getByRole('complementary', { name: 'Filter the threats' }))
    expect(column.getByRole('button', { name: /Policy \/ deadline signal/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  describe('deep links (UX-3)', () => {
    // The dialog is React.lazy() and pulls in the implementation-attack and
    // enrichment data; in a loaded full-suite run its first import can take
    // well over findBy*'s 1s default (seen at ~1.1s), so wait longer. This is
    // a wait, not a masked assertion.
    const LAZY_DIALOG = { timeout: 15_000 }

    it('?open= opens the threat in the record viewer', async () => {
      render(
        <MemoryRouter initialEntries={['/threats?open=THR-002']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      const viewer = await screen.findByLabelText(/^Record:/, {}, LAZY_DIALOG)
      expect(within(viewer).getByText('THR-002')).toBeInTheDocument()
    })

    it('accepts the old ?id= and ?threat= keys, rewrites them to ?open=, and shows the background records when the record is one', async () => {
      for (const key of ['id', 'threat']) {
        const { unmount } = render(
          <MemoryRouter initialEntries={[`/threats?${key}=THR-002`]}>
            <ThreatsDashboard />
            <LocationProbe />
          </MemoryRouter>
        )
        const viewer = await screen.findByLabelText(/^Record:/, {}, LAZY_DIALOG)
        expect(within(viewer).getByText('THR-002')).toBeInTheDocument()
        await vi.waitFor(() => {
          const qs = new URLSearchParams(screen.getByTestId('probe').textContent ?? '')
          expect(qs.get('open')).toBe('THR-002')
          expect(qs.get('type')).toBe('background')
        })
        unmount()
      }
    })

    it('opening a row writes ?open= (a new history entry) and closing removes it', async () => {
      render(
        <MemoryRouter initialEntries={['/threats']}>
          <ThreatsDashboard />
          <LocationProbe />
        </MemoryRouter>
      )
      fireEvent.click(within(screen.getByRole('table')).getByText('THR-001'))
      expect(screen.getByTestId('probe').textContent).toBe('?open=THR-001')
      const viewer = await screen.findByLabelText(/^Record:/, {}, LAZY_DIALOG)
      fireEvent.click(within(viewer).getByRole('button', { name: /Close/ }))
      await vi.waitFor(() => expect(screen.getByTestId('probe').textContent).toBe(''))
    })

    // jsdom has no scrollIntoView; install a recording stub per test.
    function stubScrollIntoView() {
      const original = Element.prototype.scrollIntoView
      const scrolled: string[] = []
      Element.prototype.scrollIntoView = function (this: Element) {
        scrolled.push(this.id)
      }
      return { scrolled, restore: () => (Element.prototype.scrollIntoView = original) }
    }

    it('?view=horizon scrolls to the CRQC Threat Horizon section', () => {
      const stub = stubScrollIntoView()
      render(
        <MemoryRouter initialEntries={['/threats?view=horizon']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(stub.scrolled).toContain('crqc-threat-horizon')
      stub.restore()
    })

    it('every per-threat Endorse/Flag link uses ?open=, never ?id= or ?threat=', async () => {
      const open = vi.spyOn(window, 'open').mockImplementation(() => null)
      render(
        <MemoryRouter initialEntries={['/threats?open=THR-002']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      const viewer = await screen.findByLabelText(/^Record:/, {}, LAZY_DIALOG)
      fireEvent.click(within(viewer).getByRole('button', { name: 'More actions' }))
      fireEvent.click(within(viewer).getByRole('menuitem', { name: 'Endorse' }))
      fireEvent.click(within(viewer).getByRole('menuitem', { name: 'Flag' }))
      const perThreat = [
        ...vi.mocked(endorsement.buildEndorsementUrl).mock.calls,
        ...vi.mocked(endorsement.buildFlagUrl).mock.calls,
      ]
        .map(([opts]) => opts.pageUrl)
        .filter((u): u is string => !!u && u !== '/threats')
      expect(perThreat.length).toBeGreaterThan(0)
      for (const url of perThreat) expect(url).toMatch(/^\/threats\?open=/)
      open.mockRestore()
    })

    it('does not scroll to the Horizon without ?view=horizon', () => {
      const stub = stubScrollIntoView()
      render(
        <MemoryRouter initialEntries={['/threats']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(stub.scrolled).not.toContain('crqc-threat-horizon')
      stub.restore()
    })
  })

  describe('Phase 3 — semantic search supplement', () => {
    it('falls back to pure lexical when the runtime is not ready', () => {
      vi.mocked(useSemanticSearchModule.useSemanticSearch).mockReturnValue({
        hits: [],
        mode: 'lexical',
        loading: false,
      })
      render(
        <MemoryRouter>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      const searchInput = screen.getByRole('searchbox', { name: 'Search threats' })
      fireEvent.change(searchInput, { target: { value: 'NonExistentTermXYZ' } })
      // No semantic hits → empty state remains.
      expect(screen.getByText('No threats match these filters.')).toBeInTheDocument()
    })

    it('includes a semantic-only threat in the result set via union', () => {
      // THR-003 (Automotive, threat scenario) does not match 'paraphrase-only' lexically.
      vi.mocked(useSemanticSearchModule.useSemanticSearch).mockReturnValue({
        hits: [{ id: 'THR-003', score: 0.88 }],
        mode: 'semantic',
        loading: false,
      })
      render(
        <MemoryRouter>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      const searchInput = screen.getByRole('searchbox', { name: 'Search threats' })
      fireEvent.change(searchInput, { target: { value: 'paraphrase-only' } })
      // The semantic-only row should render in the table or card view.
      expect(screen.getAllByText('THR-003').length).toBeGreaterThan(0)
    })
  })

  describe('Curious persona orientation card', () => {
    beforeEach(() => {
      usePersonaStore.getState().clearPersona()
    })

    afterEach(() => {
      act(() => usePersonaStore.getState().clearPersona())
    })

    it('renders a plain-language orientation card for the curious persona — even with no industries selected', () => {
      usePersonaStore.getState().setPersona('curious')
      render(
        <MemoryRouter>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      // The curious branch in personaSummary fires regardless of industry selection.
      expect(
        screen.getByText(/scenarios of what an attacker with a large quantum computer could do/)
      ).toBeInTheDocument()
    })

    it('does NOT render the curious orientation card for other personas without industry selection', () => {
      usePersonaStore.getState().setPersona('developer')
      render(
        <MemoryRouter>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      // The curious-specific copy must not leak to other personas.
      expect(
        screen.queryByText(/scenarios of what an attacker with a large quantum computer could do/)
      ).not.toBeInTheDocument()
    })
  })

  describe('Geography lens (?country=)', () => {
    it('narrows the list by ?country= and shows the active Geography filter pill without touching ?prof=', () => {
      render(
        <MemoryRouter initialEntries={['/threats?country=United%20States']}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(screen.getAllByText(/Geography: United States/).length).toBeGreaterThan(0)
      expect(screen.queryByText(/Proficiency:/)).not.toBeInTheDocument()
      expect(screen.getByText(/No threats/i)).toBeInTheDocument()
    })
  })

  // The phone shows this same page (one composition at every width); the simulation embed
  // (simEmbed prop) stays headless at any width.
  describe('phone shell', () => {
    afterEach(() => {
      mockUseIsMobileShell.mockReturnValue(false)
    })

    it('shows the same page, with its title, when the phone shell is on', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      render(
        <MemoryRouter>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(screen.getByRole('heading', { level: 1, name: 'Threats' })).toBeInTheDocument()
    })

    it('shows no page header when simEmbed is true, even if the phone shell is on', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      render(
        <MemoryRouter>
          <ThreatsDashboard simEmbed />
        </MemoryRouter>
      )
      expect(screen.queryByRole('heading', { level: 1, name: 'Threats' })).not.toBeInTheDocument()
    })
  })
})
