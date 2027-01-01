// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ALL_BUILDINGS } from '../cityBuildings'
import { storiesForUseCase } from '../cityStories'
import { WorldView } from '../WorldView'
import { MAP_MACHINES } from '../mapMachines'
import { matchesCountry } from '../globePlaceNames'
import { shownWorldRoutes, shownWorldSites } from '@/data/worldSourcesData'

vi.mock('../worldScreen', () => ({
  WORLD_MIN_SCREEN_SIDE: 600,
  isWorldScreen: () => false,
  useWorldScreen: () => false,
}))

vi.mock('@/utils/analytics', () => ({
  logWorldBuildingOpened: vi.fn(),
  logWorldStoryOpened: vi.fn(),
  logWorldGlobeSiteOpened: vi.fn(),
}))

function renderMobileWorld(initialEntry = '/world') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <WorldView />
    </MemoryRouter>
  )
}

describe('MobileWorldView (phone World UX)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders MobileWorldView on phone screens without mounting the Globe iframe', async () => {
    renderMobileWorld('/world')
    expect(
      await screen.findByRole('tablist', { name: 'World views' }, { timeout: 10000 })
    ).toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByRole('tab', { name: 'Places' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Bank')).toBeInTheDocument()
  })

  it('switches cryptography mode between Protected, Quantum, and AI-assisted', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })

    fireEvent.click(screen.getByRole('radio', { name: 'Quantum' }))
    expect(screen.getByRole('radio', { name: 'Quantum' })).toHaveAttribute('aria-checked', 'true')
    expect(
      screen.getByText(
        /services exposed · Places: Decrypt later, \d+ with a named scenario.* · Forge later, \d+/
      )
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Decrypt later' })).toBeInTheDocument()

    // A chosen filter says both numbers in a sentence, and every place left says its own level.
    fireEvent.click(screen.getByRole('radio', { name: 'Decrypt later' }))
    expect(screen.getByText(/have a named attack scenario; \d+ more use/)).toBeInTheDocument()
    for (const place of document.querySelectorAll('[data-place]'))
      expect(place, place.textContent ?? '').toHaveTextContent(
        /Decrypt later: (named attack scenario|exposed, no named scenario)/
      )

    fireEvent.click(screen.getByRole('radio', { name: 'AI-assisted' }))
    expect(screen.getByRole('radio', { name: 'AI-assisted' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    expect(screen.getByText(/AI gets around cryptography/i)).toBeInTheDocument()
  })

  it('opens a building MobileSheet from Places and supports closing', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })

    fireEvent.click(screen.getByRole('button', { name: /Bank/i }))
    expect(await screen.findByTestId('mobile-world-building-sheet')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Close/i }))
    await waitFor(() => {
      expect(screen.queryByTestId('mobile-world-building-sheet')).not.toBeInTheDocument()
    })
  })

  it('renders every building on the Map and opens the sheet on marker tap', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })

    fireEvent.click(screen.getByRole('tab', { name: 'Map' }))
    const markers = document.querySelectorAll('[data-map-building]')
    expect(markers.length).toBe(ALL_BUILDINGS.length)

    const bankMarker = document.querySelector('[data-map-building="bank"]')
    expect(bankMarker).not.toBeNull()
    fireEvent.click(bankMarker!)
    expect(await screen.findByTestId('mobile-world-building-sheet')).toBeInTheDocument()
  })

  it('opens a machine at its own use case, and hides machines on request', async () => {
    renderMobileWorld('/world?level=city&mode=quantum')
    await screen.findByRole('tablist', { name: 'World views' })
    fireEvent.click(screen.getByRole('tab', { name: 'Map' }))

    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    const toggle = screen.getByRole('button', { name: 'Machines' })
    expect(document.querySelectorAll('[data-map-machine]').length).toBe(MAP_MACHINES.length)
    fireEvent.click(toggle)
    expect(document.querySelectorAll('[data-map-machine]').length).toBe(0)
    fireEvent.click(toggle)

    fireEvent.click(screen.getByRole('button', { name: /^Drones/ }))
    const sheet = await screen.findByTestId('mobile-world-building-sheet')
    expect(sheet).toHaveTextContent('Airport')
    expect(
      await screen.findByRole('button', { name: 'See what happens: Quantum break' })
    ).toBeInTheDocument()
  })

  it('draws the two levels of a quantum filter on the Map, with the key in words', async () => {
    renderMobileWorld('/world?level=city&mode=quantum&focus=hndl&tab=map')
    await screen.findByRole('tablist', { name: 'World views' })
    for (const level of ['scenario', 'exposed'])
      expect(document.querySelectorAll(`[data-map-level="${level}"]`).length).toBeGreaterThan(0)
    expect(document.querySelector('[data-focus-legend]')).toHaveTextContent(
      'strong colour and a ring = named scenario; pale, no ring = exposed only'
    )
  })

  it('hides a machine when its building is filtered out', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })
    fireEvent.click(screen.getByRole('tab', { name: 'Map' }))
    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Shared by everyone' }))
    // The folded button goes on saying what is chosen.
    expect(screen.getByRole('button', { name: 'Filters: Shared by everyone' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-map-machine]').length).toBe(0)
  })

  it('gives every machine on the map a story', () => {
    for (const m of MAP_MACHINES)
      expect(storiesForUseCase(m.opens.useCaseId).length, m.id).toBeGreaterThan(0)
  })

  it('opens on the whole City with every place numbered and named, and zooms to the names', async () => {
    renderMobileWorld('/world?level=city&tab=map')
    await screen.findByRole('tablist', { name: 'World views' })
    const bank = () => document.querySelector('[data-map-building="bank"]')!
    const list = () => document.querySelectorAll('[data-map-legend]')
    expect(list()).toHaveLength(ALL_BUILDINGS.length)
    for (const row of list()) {
      const n = row.querySelector('[data-map-number]')!.textContent
      expect(n).toMatch(/^\d+$/)
      const pin = document.querySelector(
        `[data-map-building="${row.getAttribute('data-map-legend')}"] [data-map-number]`
      )
      expect(pin).toHaveTextContent(n!)
    }
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(list()).toHaveLength(0)
    expect(bank()).toHaveTextContent('Bank')

    // Zooming out goes back to the whole City; a tap away from every place comes closer there.
    fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }))
    expect(list()).toHaveLength(ALL_BUILDINGS.length)
    fireEvent.click(document.querySelector('[data-city-picture-map]')!, {
      detail: 1,
      clientX: 5000,
      clientY: 5000,
    })
    expect(screen.queryByTestId('mobile-world-building-sheet')).not.toBeInTheDocument()
    expect(list()).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Show the whole City' }))
    fireEvent.click(document.querySelector('[data-map-legend="bank"]')!, { detail: 1 })
    expect(await screen.findByTestId('mobile-world-building-sheet')).toHaveTextContent('Bank')
  })

  it('steps through the Critical Threats Tour with its 2D CityPictureMap route overlay', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })

    fireEvent.click(screen.getByRole('tab', { name: 'Tour' }))
    expect(
      screen.getByRole('img', { name: /Route progress through the city/i })
    ).toBeInTheDocument()
    expect(
      document.querySelector('[data-mobile-world-tour] [data-city-picture-map]')
    ).not.toBeNull()
    expect(document.querySelector('[data-mobile-world-tour] [data-tour-route]')).not.toBeNull()
    expect(screen.getAllByText(/Stop 1 of/i).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /Next stop/i }))
    expect(screen.getAllByText(/Stop 2 of/i).length).toBeGreaterThan(0)

    // The tour shows quantum attacks, and the view switch says so; afterwards the view is as before.
    expect(screen.getByRole('radio', { name: 'Quantum' })).toBeChecked()
    fireEvent.click(screen.getByRole('tab', { name: 'Places' }))
    expect(screen.getByRole('radio', { name: 'Protected' })).toBeChecked()
  })

  it('honors Globe & Sites deep links (?level=globe&sites=bank) and resets filter', async () => {
    renderMobileWorld('/world?level=globe&sites=bank&mode=quantum')
    await screen.findByRole('tablist', { name: 'World views' })

    expect(screen.getByRole('tab', { name: 'Sites' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText(/Showing sites like/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Show everything/i }))
    await waitFor(() => {
      expect(screen.queryByText(/Showing sites like/i)).not.toBeInTheDocument()
    })
  })

  it('honors Globe ?country= deep link with individual sites and Hub links', async () => {
    renderMobileWorld('/world?level=globe&country=France')
    await screen.findByRole('tablist', { name: 'World views' })

    expect(screen.getByRole('tab', { name: 'Sites' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByTestId('mobile-world-sites-filter-banner')).toHaveTextContent(
      /Showing sites in France/i
    )
    expect(screen.getByTestId('mobile-world-individual-sites')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Timeline' })).toHaveAttribute(
      'href',
      '/timeline?country=France'
    )
    expect(screen.getByRole('link', { name: 'Compliance' })).toHaveAttribute(
      'href',
      '/compliance?country=France'
    )
  })

  it('honors Globe ?vendor= and ?layer= deep links with canonical layer labels', async () => {
    const { unmount } = renderMobileWorld('/world?level=globe&vendor=VND-007')
    await screen.findByRole('tablist', { name: 'World views' })
    expect(screen.getByTestId('mobile-world-sites-filter-banner')).toHaveTextContent(
      /Showing sites for/i
    )
    expect(screen.getByRole('link', { name: 'Open vendor in Migrate' })).toHaveAttribute(
      'href',
      '/migrate?vendor=VND-007'
    )
    unmount()

    renderMobileWorld('/world?level=globe&layer=migrate-hq')
    await screen.findByRole('tablist', { name: 'World views' })
    expect(screen.getByTestId('mobile-world-sites-filter-banner')).toBeInTheDocument()
    expect(screen.queryByText('Migrate Hq')).not.toBeInTheDocument()
  })

  it('starts a place with the scene of the chosen mode', async () => {
    const t2 = 'site=banking-payments-t2-eurosystem-frankfurt-germany'
    for (const [mode, heading, title] of [
      ['normal', 'Protected by cryptography', 'While the cryptography holds'],
      ['quantum', 'What a quantum computer could break', 'If a quantum computer breaks it'],
      ['ai', 'How attackers could use AI', 'In an AI-assisted attack'],
    ]) {
      const { unmount } = renderMobileWorld(`/world?level=globe&${t2}&mode=${mode}`)
      expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
      const scene = document.querySelector('[data-place-scene]')!
      expect(scene).toHaveTextContent(title)
      expect(scene.textContent!.includes('Illustrative scenario')).toBe(mode !== 'normal')
      unmount()
    }
  })

  it('lists the places of a numbered marker, and a route by its own link', async () => {
    const [a, b] = shownWorldSites
    const number = (id: string) => id.replace('WS-', '')
    const { unmount } = renderMobileWorld(
      `/world?level=globe&near=${number(a.siteId)}.${number(b.siteId)}`
    )
    const list = await screen.findByTestId('mobile-world-individual-sites')
    expect(list.children).toHaveLength(2)
    unmount()
    const route = shownWorldRoutes[0]
    renderMobileWorld(`/world?level=globe&site=${route.legacyId}`)
    const routes = await screen.findByTestId('mobile-world-individual-routes')
    expect(routes.children).toHaveLength(1)
    expect(routes).toHaveTextContent(route.name)
  })

  it('shows on a route only what fits it, and no services where none do', async () => {
    const open = async (id: string) => {
      const view = renderMobileWorld(`/world?level=globe&site=${id}`)
      return { ...view, list: await screen.findByTestId('mobile-world-individual-routes') }
    }
    const cable = await open('subsea-marea')
    expect(cable.list).toHaveTextContent('The routes internet traffic takes')
    expect(cable.list).not.toHaveTextContent(/Lesson:|masts/)
    cable.unmount()
    const line = await open('passenger-rail-tokaido-shinkansen')
    expect(line.list).toHaveTextContent('no service recorded for a route of this kind')
    expect(line.list).not.toHaveTextContent(/Lesson:|Travel cards|for comparison|services/i)
    for (const ul of line.list.querySelectorAll('ul')) expect(ul.children.length).toBeGreaterThan(0)
  })

  it('says that the sites are the same for every role, region and industry', async () => {
    renderMobileWorld('/world?level=globe')
    expect(
      await screen.findByText(/same places and cards here, whatever role, region or industry/)
    ).toBeInTheDocument()
  })

  it('finds a route from the search of the Sites list', async () => {
    renderMobileWorld('/world?level=globe&country=France')
    fireEvent.change(await screen.findByRole('searchbox'), { target: { value: 'Dunant' } })
    expect(screen.getByText('No site matches, but the routes do:')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Matching routes' })).toHaveTextContent('Dunant')
  })

  it('names the Community page as the site does, and says when a country is unknown', async () => {
    const { unmount } = renderMobileWorld('/world?level=globe&country=France')
    expect(await screen.findByRole('link', { name: 'Community' })).toHaveAttribute(
      'href',
      '/leaders?country=France'
    )
    unmount()
    renderMobileWorld('/world?level=globe&country=Atlantis')
    expect(await screen.findByTestId('mobile-world-sites-filter-banner')).toHaveTextContent(
      'This link names a country that is not on the Globe.'
    )
    expect(screen.queryByRole('link', { name: 'Timeline' })).not.toBeInTheDocument()
  })

  it('lists an organization with several kinds of site once, and opens the other records', async () => {
    renderMobileWorld('/world?level=globe&mode=quantum&country=Brazil')
    fireEvent.change(await screen.findByRole('searchbox'), { target: { value: 'IX.br' } })
    const list = screen.getByTestId('mobile-world-individual-sites')
    expect(list.children).toHaveLength(1)
    expect(list).toHaveTextContent('Also on the Globe as')
    const heading = list.querySelector('h2')!.textContent
    const other = list.querySelector<HTMLButtonElement>('[data-also-listed] button')!
    const kind = other.textContent!
    fireEvent.click(other)
    await waitFor(() =>
      expect(screen.getByTestId('mobile-world-individual-sites')).toHaveTextContent(kind)
    )
    expect(
      screen.getByTestId('mobile-world-individual-sites').querySelector('h2')
    ).not.toHaveTextContent(heading!)
    expect(screen.getByRole('radio', { name: 'Quantum' })).toHaveAttribute('aria-checked', 'true')
  })

  it('shows a port’s source in its own words, never our note on how ports were chosen', async () => {
    renderMobileWorld('/world?level=globe&site=container-port-jebel-ali')
    const list = await screen.findByTestId('mobile-world-individual-sites')
    expect(list).not.toHaveTextContent('selected from')
    expect(list).toHaveTextContent(/What the source says: “/)
  })

  it('shows a port’s own statement, with the quote that backs it in the sources', async () => {
    renderMobileWorld('/world?level=globe&site=container-port-tanger-med')
    const list = await screen.findByTestId('mobile-world-individual-sites')
    expect(list).not.toHaveTextContent('selected from')
    expect(list).toHaveTextContent('at Tanger Med handled 11,106,164 TEU')
    expect(list).toHaveTextContent('“The four container terminals at Tanger Med Port Complex')
  })

  it('says plainly where a kind of place has no AI-assisted attack scene', async () => {
    renderMobileWorld('/world?level=globe&mode=ai')
    await screen.findByRole('tablist', { name: 'World views' })
    expect(
      screen.getAllByText(/^The Hub has no AI-assisted attack scene for this kind of place\./)
        .length
    ).toBeGreaterThan(2)
  })

  it('matches physical site country rather than vendor HQ or partial substring', () => {
    const usSite = shownWorldSites.find(
      (s) => s.layer !== 'migrate-hq' && /\bUSA\b|United States/i.test(s.place)
    )
    if (usSite) {
      expect(matchesCountry(usSite, 'United States')).toBe(true)
      expect(matchesCountry(usSite, 'France')).toBe(false)
    }
    const nigeriaSite = shownWorldSites.find((s) => /Nigeria/i.test(s.place) || s.country === 'NGA')
    if (nigeriaSite) {
      expect(matchesCountry(nigeriaSite, 'Nigeria')).toBe(true)
      expect(matchesCountry(nigeriaSite, 'Niger')).toBe(false)
    }
  })

  it.each([
    ['stop=13', /Stop 11 of 11/, 'Car'],
    ['stop=street-car', /Stop 11 of 11/, 'Car'],
    ['stop=3', /Stop 1 of 11/, 'Government'],
    ['stop=14', /Tour complete/, 'critical stops visited'],
  ])('opens the tour at the place a saved link names (%s)', async (stop, where, heading) => {
    renderMobileWorld(`/world?tab=tour&${stop}`)
    await screen.findByRole('tablist', { name: 'World views' })
    expect(screen.getByText(where)).toBeInTheDocument()
    expect(
      document.querySelector('[data-mobile-world-tour] h2')?.textContent?.toLowerCase()
    ).toContain(heading.toLowerCase())
    // Every Critical attack has a story now, so the last card names none that is left out.
    expect(document.querySelector('[data-tour-untold]')).toBeNull()
  })

  it.each([
    ['12', /Cinema/],
    ['4', /Hospital/],
    ['hospital-pharmacy', /Hospital/],
  ])('opens the place itself for a link to a stop it once was (%s)', async (stop, name) => {
    renderMobileWorld(`/world?tab=tour&stop=${stop}`)
    const sheet = await screen.findByTestId('mobile-world-building-sheet')
    expect(sheet).toHaveTextContent(name)
    expect(screen.getByRole('tab', { name: 'Places', hidden: true })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  it('preserves Critical Threats Tour progress when switching tabs', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })

    fireEvent.click(screen.getByRole('tab', { name: 'Tour' }))
    fireEvent.click(screen.getByRole('button', { name: /Next stop/i }))
    expect(screen.getAllByText(/Stop 2 of/i).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('tab', { name: 'Map' }))
    fireEvent.click(screen.getByRole('tab', { name: 'Tour' }))
    expect(screen.getAllByText(/Stop 2 of/i).length).toBeGreaterThan(0)
  })
})
