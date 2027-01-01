// SPDX-License-Identifier: AGPL-3.0-only
// Keyboard and screen-reader access to the City's panels: focus in, Escape out, focus back; the list
// of places; and exposure that is said, not only coloured.
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { useCityProgressStore } from '@/store/useCityProgressStore'
import { CityPlacesList } from './CityPlacesList'
import { BuildingPanel, StoryViewer, TourCard } from './CityPanels'
import { CityPictureMap } from './CityPictureMap'
import { ALL_BUILDINGS, CITY_GROUPS, type CityBuilding } from './cityBuildings'
import { CITY_STORIES, storiesForBuilding, storiesForUseCase, type CityStory } from './cityStories'
import { buildingThreats } from './cityThreats'
import { storiesInBuilding } from './cityProgress'
import { isQuantumExposed, type BreakMode } from './worldCrypto'
import { WorldView } from './WorldView'

vi.mock('./worldScreen', () => ({
  WORLD_MIN_SCREEN_SIDE: 600,
  isWorldScreen: () => false,
  useWorldScreen: () => false,
}))
vi.mock('@/utils/analytics', async (original) => ({
  ...(await original<object>()),
  logWorldRoomOpened: vi.fn(),
  logWorldBuildingOpened: vi.fn(),
  logWorldStoryOpened: vi.fn(),
}))

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const casesOf = (b: CityBuilding) =>
  b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is NonNullable<typeof u> => !!u)
const building = (id: string) => ALL_BUILDINGS.find((b) => b.id === id)!
const escape = () => fireEvent.keyDown(document.body, { key: 'Escape' })

function Panel({
  id = 'bank',
  mode = 'normal',
  stories = [],
  onClose = () => {},
}: {
  id?: string
  mode?: BreakMode
  stories?: CityStory[]
  onClose?: () => void
}) {
  const b = building(id)
  return (
    <BuildingPanel
      building={b}
      cases={casesOf(b)}
      broken={isQuantumExposed}
      threats={buildingThreats(b, casesOf(b))}
      links={[]}
      nameOf={(x) => x}
      certificateCount={0}
      totalBuildings={1}
      unlisted={false}
      mode={mode}
      storiesFor={storiesForUseCase}
      buildingStories={stories}
      openUseCase={() => {}}
      openStory={() => {}}
      onClose={onClose}
    />
  )
}

function ListAndPanel() {
  const [list, setList] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  return (
    <MemoryRouter>
      <Button onClick={() => setList(true)}>opener</Button>
      {list && (
        <CityPlacesList
          buildings={ALL_BUILDINGS}
          casesOf={casesOf}
          selectedId={open}
          onSelect={setOpen}
          onClose={() => setList(false)}
        />
      )}
      {open && <Panel id={open} onClose={() => setOpen(null)} />}
    </MemoryRouter>
  )
}

describe('the list of places', () => {
  it('names every building in its group, with its exposure in words', () => {
    render(<ListAndPanel />)
    fireEvent.click(screen.getByText('opener'))
    const list = screen.getByRole('complementary', { name: 'All places in the City' })
    for (const g of CITY_GROUPS) {
      const group = within(list).getByRole('region', { name: g.label })
      expect(within(group).getAllByRole('button')).toHaveLength(
        ALL_BUILDINGS.filter((b) => b.group === g.id).length
      )
    }
    expect(
      within(list).getByRole('button', {
        name: /^Bank Up to \d+ of \d+ services exposed to a quantum computer$/,
      })
    ).toBeInTheDocument()
  })

  it('moves focus list → building → next building, and back out on Escape', () => {
    render(<ListAndPanel />)
    const opener = screen.getByText('opener')
    opener.focus()
    fireEvent.click(opener)
    expect(screen.getByRole('complementary', { name: 'All places in the City' })).toHaveFocus()
    for (const name of ['Bank', 'Airport']) {
      const place = screen.getByRole('button', { name: new RegExp(`^${name} `) })
      place.focus()
      fireEvent.click(place)
      expect(screen.getByRole('complementary', { name })).toHaveFocus()
    }
    escape()
    expect(screen.queryByRole('complementary', { name: 'Airport' })).toBeNull()
    expect(screen.getByRole('button', { name: /^Airport / })).toHaveFocus()
    escape()
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(opener).toHaveFocus()
  })
})

describe('the tour card', () => {
  it('takes focus and leaves the tour on Escape', () => {
    const leave = vi.fn()
    render(
      <MemoryRouter>
        <TourCard
          index={0}
          total={1}
          threatCount={1}
          underwayCount={0}
          leftOut={0}
          untold={[]}
          nameOf={(id) => id}
          panelOpen={false}
          onBack={() => {}}
          onNext={() => {}}
          onLeave={leave}
          openStory={() => {}}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('region', { name: 'Critical threats tour' })).toHaveFocus()
    escape()
    expect(leave).toHaveBeenCalledOnce()
  })

  it('leaves Back and Next to an open story, and keeps its own text and way out', () => {
    const card = (storyOpen: boolean) => (
      <MemoryRouter>
        <TourCard
          index={1}
          total={3}
          threatCount={3}
          underwayCount={0}
          leftOut={0}
          untold={[]}
          nameOf={(id) => id}
          stop={{ buildingId: 'bank', threats: [], underway: [] }}
          buildingName="Bank"
          panelOpen="story"
          storyOpen={storyOpen}
          onBack={() => {}}
          onNext={() => {}}
          onSelectStop={() => {}}
          onLeave={() => {}}
          openStory={() => {}}
        />
      </MemoryRouter>
    )
    const { rerender } = render(card(false))
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next stop' })).toBeInTheDocument()
    rerender(card(true))
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Next stop' })).toBeNull()
    expect(screen.queryByRole('group', { name: 'Tour stops' })).toBeNull()
    expect(screen.getByText(/stop 2 of 3/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Leave tour' })).toBeInTheDocument()
  })
})

describe('the building panel', () => {
  const show = (props: Parameters<typeof Panel>[0]) =>
    render(
      <MemoryRouter>
        <Panel {...props} />
      </MemoryRouter>
    )

  it('puts one story at the top, above the services, with the full list behind a count', () => {
    show({})
    const services = screen.getByRole('heading', { name: /What cryptography protects here/ })
    const [first, ...others] = screen.getAllByRole('button', { name: /^See what happens/ })
    expect(others).toHaveLength(0)
    expect(first.compareDocumentPosition(services) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const toggle = screen.getByRole('button', { name: /^Stories \(\d+\)/ })
    const total = Number(toggle.textContent!.match(/\((\d+)\)/)![1])
    expect(total).toBeGreaterThan(1)
    fireEvent.click(toggle)
    expect(screen.getAllByRole('button', { name: /^See what happens/ })).toHaveLength(total + 1)
  })

  it('says plainly that a place has no AI story, and links the reported cases for it', () => {
    for (const mode of ['normal', 'quantum', 'ai'] as const) {
      const { unmount } = show({ id: 'cinema-broadcaster', mode })
      const note = screen.getByRole('region', { name: 'AI attacks at a place like this' })
      expect(note).toHaveTextContent('We have no story about an AI-assisted attack at this place.')
      const links = within(note).getAllByRole('link')
      expect(links).toHaveLength(2)
      for (const l of links)
        expect(l).toHaveAttribute('href', expect.stringMatching(/side=ai&open=AI-MEDI-/))
      unmount()
    }
    show({ id: 'launch-site' })
    expect(
      screen.getByRole('region', { name: 'AI attacks at a place like this' })
    ).toHaveTextContent('lists no reported AI case')
  })

  it('says nothing of the kind where there is an AI story', () => {
    show({ mode: 'ai' })
    expect(screen.queryByRole('region', { name: 'AI attacks at a place like this' })).toBeNull()
  })

  it('says on the cinema’s own attack why no story tells it', () => {
    show({ id: 'cinema-broadcaster', mode: 'quantum' })
    expect(screen.getByText(/^We tell no story about this attack\./)).toBeInTheDocument()
  })

  it('offers a story at the top of every building that has one, in every view', () => {
    for (const b of ALL_BUILDINGS) {
      if (storiesInBuilding(b).length === 0) continue
      for (const mode of ['normal', 'quantum', 'ai'] as const) {
        const { unmount } = show({ id: b.id, mode, stories: storiesForBuilding(b.id) })
        expect(
          document.querySelector('[data-story-entry] button')?.textContent,
          `${b.id} ${mode}`
        ).toMatch(/^\s*See what happens: /)
        unmount()
      }
    }
  })

  it('says which services a quantum computer breaks, in their names', () => {
    show({ mode: 'quantum' })
    const exposed = casesOf(building('bank')).filter(
      (u) => isQuantumExposed(u) && !['pilot', 'production'].includes(u.migrationStatus)
    )
    expect(exposed.length).toBeGreaterThan(0)
    expect(screen.getAllByRole('button', { name: /^Broken by a quantum computer/ })).toHaveLength(
      exposed.length
    )
  })
})

describe('the flat map', () => {
  it('says and marks an exposed building, and leaves the others plain', () => {
    render(
      <CityPictureMap
        buildings={[building('bank'), building('airport')]}
        links={[]}
        exposure={new Map([['bank', 1]])}
        mode="quantum"
        selectedId={null}
        isFaded={() => false}
        onSelectBuilding={() => {}}
        onSelectMachine={() => {}}
        onHover={() => {}}
        flyToRef={{ current: null }}
        cameraActionRef={{ current: null }}
      />
    )
    expect(
      screen.getByRole('button', { name: 'Inspect Bank, exposed to a quantum computer' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Inspect Airport' })).toBeInTheDocument()
  })

  it('tells a named scenario from exposure alone, in words and in the drawing', () => {
    render(
      <CityPictureMap
        buildings={[building('bank'), building('airport'), building('notary-law-office')]}
        links={[]}
        exposure={new Map([['bank', 1]])}
        mode="quantum"
        focusLevels={{
          focus: 'hndl',
          sets: { scenario: new Set(['bank']), exposed: new Set(['airport']) },
        }}
        selectedId={null}
        isFaded={(b) => b.id === 'notary-law-office'}
        onSelectBuilding={() => {}}
        onSelectMachine={() => {}}
        flyToRef={{ current: null }}
        cameraActionRef={{ current: null }}
      />
    )
    expect(
      screen.getByRole('button', { name: 'Inspect Bank, Decrypt later: named attack scenario' })
    ).toHaveAttribute('data-map-level', 'scenario')
    expect(
      screen.getByRole('button', {
        name: 'Inspect Airport, Decrypt later: exposed, no named scenario',
      })
    ).toHaveAttribute('data-map-level', 'exposed')
    expect(screen.getByRole('button', { name: /^Inspect Notary/ })).not.toHaveAttribute(
      'data-map-level'
    )
    const plots = [...document.querySelectorAll<HTMLElement>('[data-map-plot]')]
    expect(plots.map((p) => p.dataset.mapPlot)).toEqual(['scenario', 'exposed'])
    expect(plots.map((p) => p.style.borderStyle)).toEqual(['solid', ''])
  })
})

describe('a story', () => {
  beforeEach(() => useCityProgressStore.setState({ answeredStoryIds: [], answers: {} }))

  it('keeps the answer when the visitor steps away and back, and copies its own link', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(
      <MemoryRouter>
        <StoryViewer
          story={CITY_STORIES.find((s) => s.id === 'bank-ai')!}
          mode="normal"
          onClose={() => {}}
        />
      </MemoryRouter>
    )
    const steps = within(screen.getByRole('group', { name: 'Story phases' })).getAllByRole('button')
    const last = steps[steps.length - 1]
    fireEvent.click(last)
    fireEvent.click(screen.getAllByRole('radio')[1])
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    fireEvent.click(steps[0])
    expect(screen.queryByRole('radio')).toBeNull()
    fireEvent.click(last)
    expect(screen.getAllByRole('radio')[1]).toBeChecked()
    expect(screen.getByRole('status')).toHaveTextContent(/^(Correct|Not quite)\./)

    fireEvent.click(screen.getByRole('button', { name: 'Copy link to this story' }))
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        expect.stringMatching(/\/world\?level=city&building=bank&mode=ai&story=bank-ai$/)
      )
    )
  })
})

describe('the phone tabs', () => {
  it('move with the arrow keys and stay in the address, with the tour stop', async () => {
    const Address = () => <output data-testid="address">{useLocation().search}</output>
    const address = () => screen.getByTestId('address').textContent
    render(
      <MemoryRouter initialEntries={['/world?level=city&tab=map']}>
        <WorldView />
        <Address />
      </MemoryRouter>
    )
    const map = await screen.findByRole('tab', { name: 'Map', selected: true })
    fireEvent.keyDown(map, { key: 'ArrowRight' })
    const tour = screen.getByRole('tab', { name: 'Tour', selected: true })
    expect(tour).toHaveFocus()
    expect(tour).toHaveAttribute('tabindex', '0')
    fireEvent.click(screen.getByRole('button', { name: /^Jump to stop 3/ }))
    await waitFor(() =>
      expect(address()).toBe('?level=city&tab=tour&stop=government-defence-building')
    )
    fireEvent.keyDown(tour, { key: 'Home' })
    await waitFor(() => expect(address()).toBe('?level=city&stop=government-defence-building'))
    expect(screen.getByRole('tab', { name: 'Places', selected: true })).toHaveFocus()
  })
})
