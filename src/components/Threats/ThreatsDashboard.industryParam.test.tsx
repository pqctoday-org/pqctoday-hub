// SPDX-License-Identifier: AGPL-3.0-only
/**
 * NAV-1 (4.208): removing ?industry= on the same route (Back, or a link to
 * plain /threats) clears the industry filter, while a sector seeded from the
 * persona store on mount — which never writes the URL — is left alone.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { useEffect } from 'react'
import { render, screen, act, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import '@testing-library/jest-dom'
import { knownThreatIndustries, threatsData } from '@/data/threatsData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { usePersonaStore } from '@/store/usePersonaStore'
import { INDUSTRY_TO_THREATS_MAP } from '@/data/personaConfig'
import { ThreatsDashboard } from './ThreatsDashboard'

vi.mock('./ThreatViewerHost', () => ({ ThreatViewerHost: () => null }))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))
vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: vi.fn(() => ({ hits: [], mode: 'idle' as const, loading: false })),
}))

let navigate: ReturnType<typeof useNavigate> | null = null
function Probe() {
  const nav = useNavigate()
  useEffect(() => {
    navigate = nav
  }, [nav])
  return null
}

// The first line of the list states what is shown and of how many: "Showing 5 of 51 threat scenarios".
const statusLine = () => screen.getByTestId('threat-list-status')
const shownCount = () =>
  Number(
    /^Showing ([\d,]+) of /.exec(statusLine().textContent ?? '')?.[1]?.replace(/,/g, '') ?? NaN
  )
const rowCount = () => within(screen.getByRole('table')).getAllByRole('row').length - 1

const scenarioThreats = threatsData.filter(isThreatScenario)

describe('ThreatsDashboard ?industry= sync (NAV-1)', () => {
  afterEach(() => {
    act(() => {
      usePersonaStore.getState().setPersona(null)
      usePersonaStore.getState().setIndustries([])
    })
  })

  it('clears the industry filter when a same-route navigation drops ?industry=', async () => {
    const industry = scenarioThreats[0].industry
    const inIndustry = scenarioThreats.filter((t) => t.industry === industry).length
    render(
      <MemoryRouter initialEntries={[`/threats?industry=${encodeURIComponent(industry)}`]}>
        <ThreatsDashboard />
        <Probe />
      </MemoryRouter>
    )
    expect(shownCount()).toBe(inIndustry)
    await act(async () => {
      navigate?.('/threats')
    })
    expect(shownCount()).toBe(scenarioThreats.length)
  })
})

describe('ThreatsDashboard sectors awaiting a source (NAV-2)', () => {
  const awaiting = [...knownThreatIndustries].filter(
    (ind) => !threatsData.some((t) => t.industry === ind)
  )

  it('shows all sectors, and says so, for a mistyped sector from outside the site', async () => {
    render(
      <MemoryRouter initialEntries={['/threats?industry=Nonsense']}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    expect(
      await screen.findByText('We could not find that sector, so all sectors are shown.')
    ).toBeInTheDocument()
  })

  it.runIf(awaiting.length > 0)(
    'a link to a sector with no published threat says so instead of silently showing all',
    () => {
      render(
        <MemoryRouter initialEntries={[`/threats?industry=${encodeURIComponent(awaiting[0])}`]}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent(
        `No published threats for ${awaiting[0]} yet`
      )
      expect(shownCount()).toBe(scenarioThreats.length)
    }
  )

  it('a link to a sector with published threats shows no such notice', () => {
    render(
      <MemoryRouter
        initialEntries={[`/threats?industry=${encodeURIComponent(scenarioThreats[0].industry)}`]}
      >
        <ThreatsDashboard />
      </MemoryRouter>
    )
    expect(screen.queryByTestId('deeplink-notice-not-found')).toBeNull()
  })
})

describe('ThreatsDashboard Cross-Industry toggle (UX-4)', () => {
  const sector = scenarioThreats.find((t) => t.industry !== 'Cross-Industry')!.industry
  const inSector = scenarioThreats.filter((t) => t.industry === sector).length
  const crossScenarios = scenarioThreats.filter((t) => t.industry === 'Cross-Industry').length

  it.runIf(crossScenarios > 0)(
    'adds the Cross-Industry records to a sector view, and ?cross=1 keeps it',
    () => {
      render(
        <MemoryRouter initialEntries={[`/threats?industry=${encodeURIComponent(sector)}`]}>
          <ThreatsDashboard />
        </MemoryRouter>
      )
      expect(shownCount()).toBe(inSector)
      act(() => {
        screen
          .getByRole('button', { name: new RegExp(`Include ${crossScenarios} Cross-Industry`) })
          .click()
      })
      expect(shownCount()).toBe(inSector + crossScenarios)
    }
  )

  it.runIf(crossScenarios > 0)('?cross=1 on arrival includes them', () => {
    render(
      <MemoryRouter initialEntries={[`/threats?industry=${encodeURIComponent(sector)}&cross=1`]}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    expect(shownCount()).toBe(inSector + crossScenarios)
  })
})

describe('ThreatsDashboard follows the top-bar sector (UX-2)', () => {
  it('narrows to a sector picked in the store after load', () => {
    const [sector, mapped] = Object.entries(INDUSTRY_TO_THREATS_MAP).find(([, inds]) =>
      inds.some((ind) => scenarioThreats.some((t) => t.industry === ind))
    )!
    const expected = scenarioThreats.filter((t) => mapped.includes(t.industry)).length
    render(
      <MemoryRouter initialEntries={['/threats']}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    expect(shownCount()).toBe(scenarioThreats.length)
    act(() => usePersonaStore.getState().setIndustries([sector]))
    expect(shownCount()).toBe(expected)
  })
})

describe('ThreatsDashboard review fixes', () => {
  afterEach(() => act(() => usePersonaStore.getState().setIndustries([])))

  it('a mixed ?industry= list filters to the published sector with no notice', () => {
    const awaiting = [...knownThreatIndustries].find(
      (ind) => !threatsData.some((t) => t.industry === ind)
    )
    if (!awaiting) return
    const published = scenarioThreats[0].industry
    render(
      <MemoryRouter
        initialEntries={[`/threats?industry=${encodeURIComponent(`${published},${awaiting}`)}`]}
      >
        <ThreatsDashboard />
      </MemoryRouter>
    )
    expect(screen.queryByTestId('deeplink-notice-not-found')).toBeNull()
    expect(shownCount()).toBe(scenarioThreats.filter((t) => t.industry === published).length)
  })

  it('a ?cross=1 link to a Cross-Industry threat is not "widened"', () => {
    const crossThreat = scenarioThreats.find((t) => t.industry === 'Cross-Industry')
    const sector = scenarioThreats.find((t) => t.industry !== 'Cross-Industry')!.industry
    if (!crossThreat) return
    render(
      <MemoryRouter
        initialEntries={[
          `/threats?industry=${encodeURIComponent(sector)}&cross=1&id=${crossThreat.threatId}`,
        ]}
      >
        <ThreatsDashboard />
      </MemoryRouter>
    )
    expect(screen.queryByTestId('deeplink-notice-widened')).toBeNull()
  })

  it('Undo after a deep-link widen keeps a sector seeded from the store', async () => {
    const [sector, mapped] = Object.entries(INDUSTRY_TO_THREATS_MAP).find(([, inds]) =>
      inds.some((ind) => scenarioThreats.some((t) => t.industry === ind))
    )!
    const outside = scenarioThreats.find((t) => !mapped.includes(t.industry))!
    const seeded = scenarioThreats.filter((t) => mapped.includes(t.industry)).length
    act(() => usePersonaStore.getState().setIndustries([sector]))
    render(
      <MemoryRouter initialEntries={[`/threats?id=${outside.threatId}`]}>
        <ThreatsDashboard />
      </MemoryRouter>
    )
    const undo = await screen.findByRole('button', { name: 'Undo' })
    act(() => undo.click())
    expect(shownCount()).toBe(seeded)
  })
})

describe('ThreatsDashboard sectors with records but no threat scenario', () => {
  const published = [...new Set(threatsData.map((t) => t.industry))]
  const without = published.filter((ind) => !scenarioThreats.some((t) => t.industry === ind))
  const open = (qs: string) =>
    render(
      <MemoryRouter initialEntries={[`/threats?${qs}`]}>
        <ThreatsDashboard />
      </MemoryRouter>
    )

  it('no published industry opens an empty list, and the ones without a scenario say why', () => {
    for (const ind of published) {
      const { unmount } = open(`industry=${encodeURIComponent(ind)}`)
      const lacks = without.includes(ind)
      const rows = (lacks ? threatsData : scenarioThreats).filter((t) => t.industry === ind)
      expect(shownCount(), ind).toBe(rows.length)
      expect(rows.length, ind).toBeGreaterThan(0)
      const notice = screen.queryByTestId('all-record-types-notice')
      if (lacks) expect(notice, ind).toHaveTextContent(ind)
      else expect(notice, ind).toBeNull()
      unmount()
    }
  }, 60_000)

  it('shows no notice without an industry, or when the link itself asks for every type', () => {
    const { unmount } = open('')
    expect(screen.queryByTestId('all-record-types-notice')).toBeNull()
    unmount()
    open(`industry=${encodeURIComponent(published[0])}&type=all`)
    expect(screen.queryByTestId('all-record-types-notice')).toBeNull()
  })
})

describe('the first line of the list', () => {
  afterEach(() => act(() => usePersonaStore.getState().setIndustries([])))
  const open = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <ThreatsDashboard />
      </MemoryRouter>
    )

  it('shows every record at once when nothing is filtered, and says how many', () => {
    open('/threats')
    const n = scenarioThreats.length
    expect(statusLine()).toHaveTextContent(`Showing ${n} of ${n} threat scenarios`)
    expect(rowCount()).toBe(n)
    expect(within(statusLine()).queryByRole('button', { name: 'Clear filters' })).toBeNull()
  })

  it('names an industry saved with the role on a fresh visit, and Clear filters shows all', () => {
    const [sector, mapped] = Object.entries(INDUSTRY_TO_THREATS_MAP).find(([, inds]) =>
      inds.some((ind) => scenarioThreats.some((t) => t.industry === ind))
    )!
    const own = scenarioThreats.filter((t) => mapped.includes(t.industry))
    act(() => {
      usePersonaStore.getState().setPersona('executive')
      usePersonaStore.getState().setIndustries([sector])
    })
    open('/threats')
    expect(statusLine()).toHaveTextContent(
      `Showing ${own.length} of ${scenarioThreats.length} threat scenarios, filtered by:`
    )
    expect(statusLine()).toHaveTextContent(`From your saved industry: ${own[0].industry}`)
    expect(rowCount()).toBe(own.length)
    // The one list of active filters on the page.
    expect(screen.getAllByRole('group', { name: 'Active filters' })).toHaveLength(1)
    fireEvent.click(within(statusLine()).getByRole('button', { name: 'Clear filters' }))
    expect(rowCount()).toBe(scenarioThreats.length)
    act(() => usePersonaStore.getState().setPersona(null))
  })

  it('names a filter that came with the link, and a trust tier, in words', () => {
    open('/threats?severity=critical&tier=Low')
    expect(statusLine()).toHaveTextContent('Severity: Critical')
    expect(statusLine()).toHaveTextContent('Trust tier: Low')
    fireEvent.click(within(statusLine()).getByRole('button', { name: 'Clear filters' }))
    expect(shownCount()).toBe(scenarioThreats.length)
  })
})
