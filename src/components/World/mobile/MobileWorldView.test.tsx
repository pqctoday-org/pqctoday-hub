// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ALL_BUILDINGS } from '../cityBuildings'
import { storiesForUseCase } from '../cityStories'
import { WorldView } from '../WorldView'
import { MACHINE_TOUCH_H, MAP_MACHINES, machineWidth, projectCityPoint } from './MobileCityMap'
import { matchesCountry } from './MobileWorldSites'
import { shownWorldSites } from '@/data/worldSourcesData'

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
    expect(await screen.findByRole('tablist', { name: 'World views' })).toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByRole('tab', { name: 'Places' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Bank')).toBeInTheDocument()
  })

  it('switches cryptography mode between Protected, Quantum, and AI-assisted', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })

    fireEvent.click(screen.getByRole('radio', { name: 'Quantum' }))
    expect(screen.getByRole('radio', { name: 'Quantum' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText(/exposed · .*Decrypt Later · .*Forge Later/i)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Decrypt later' })).toBeInTheDocument()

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

  it('renders every building on the 2D schematic Map and opens the sheet on marker tap', async () => {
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

    const toggle = screen.getByRole('button', { name: 'Machines' })
    expect(document.querySelectorAll('[data-map-machine]').length).toBe(MAP_MACHINES.length)
    fireEvent.click(toggle)
    expect(document.querySelectorAll('[data-map-machine]').length).toBe(0)
    fireEvent.click(toggle)

    fireEvent.keyDown(screen.getByRole('button', { name: /^Drones/ }), { key: 'Enter' })
    const sheet = await screen.findByTestId('mobile-world-building-sheet')
    expect(sheet).toHaveTextContent('Airport')
    expect(
      await screen.findByRole('button', { name: 'See what happens: Quantum break' })
    ).toBeInTheDocument()
  })

  it('hides a machine when its building is filtered out', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })
    fireEvent.click(screen.getByRole('tab', { name: 'Map' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Shared by everyone' }))
    expect(document.querySelectorAll('[data-map-machine]').length).toBe(0)
  })

  it('gives every machine a story and a touch target that covers nothing else', () => {
    const boxes = MAP_MACHINES.map((m) => {
      const w = machineWidth(m.name)
      return { id: m.id, x: m.x - w / 2, y: m.y - MACHINE_TOUCH_H / 2, w, h: MACHINE_TOUCH_H }
    })
    for (const m of MAP_MACHINES)
      expect(storiesForUseCase(m.opens.useCaseId).length, m.id).toBeGreaterThan(0)
    for (const a of boxes) {
      for (const b of ALL_BUILDINGS) {
        const [cx, cy] = projectCityPoint(b.x, b.z)
        const dx = Math.max(a.x - cx, 0, cx - a.x - a.w)
        const dy = Math.max(a.y - cy, 0, cy - a.y - a.h)
        expect(Math.hypot(dx, dy), `${a.id} covers ${b.id}`).toBeGreaterThanOrEqual(22)
      }
      for (const o of boxes)
        if (o.id !== a.id)
          expect(
            a.x < o.x + o.w && o.x < a.x + a.w && a.y < o.y + o.h && o.y < a.y + a.h,
            `${a.id} covers ${o.id}`
          ).toBe(false)
    }
  })

  it('steps through the Critical Threats Tour with its 2D route mini-map', async () => {
    renderMobileWorld('/world')
    await screen.findByRole('tablist', { name: 'World views' })

    fireEvent.click(screen.getByRole('tab', { name: 'Tour' }))
    expect(
      screen.getByRole('img', { name: /Route progress through the city/i })
    ).toBeInTheDocument()
    expect(screen.getAllByText(/Stop 1 of/i).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /Next stop/i }))
    expect(screen.getAllByText(/Stop 2 of/i).length).toBeGreaterThan(0)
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
