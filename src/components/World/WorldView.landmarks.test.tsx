// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useWorldIntroStore } from '@/store/useWorldIntroStore'
import { WorldView } from './WorldView'

vi.mock('./worldScreen', () => ({
  WORLD_MIN_SCREEN_SIDE: 600,
  isWorldScreen: () => true,
  useWorldScreen: () => true,
}))

vi.mock('@/utils/analytics', () => ({
  logWorldBuildingOpened: vi.fn(),
  logWorldStoryOpened: vi.fn(),
  logWorldGlobeSiteOpened: vi.fn(),
}))

function renderDesktopWorld(initialEntry = '/world') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <WorldView />
    </MemoryRouter>
  )
}

describe('WorldView desktop landmarks and non-overlapping layout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })
  })

  it('exposes an accessible <h1> on /world without nesting a duplicate <main> inside MainLayout', async () => {
    renderDesktopWorld('/world')
    expect(screen.queryByRole('main')).toBeNull()
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent(/World: the City and the Globe/i)
  })

  it('positions the Globe / City switcher at top-left so it never overlaps Map controls', async () => {
    renderDesktopWorld('/world?level=city')
    const nav = screen.getByRole('navigation', { name: 'World levels' })
    expect(nav.className).toContain('top-3')
    expect(nav.className).toContain('left-3')
    expect(nav.className).not.toContain('top-1/2')
  })

  it('constrains the City context banner when a building panel is open so it cannot overlap', async () => {
    renderDesktopWorld('/world?level=city&building=bank')
    const banner = await screen.findByTestId('city-context-banner')
    expect(banner).toHaveAttribute('data-building-open', 'true')
    expect(banner.className).toContain('right-[calc(min(390px,92vw)+1.5rem)]')
  })

  it('puts the two view switches before everything in the City for the Tab key', async () => {
    // On a first visit the introduction card stands in place of the banner.
    useWorldIntroStore.setState({ hasSeenWorldIntro: true })
    renderDesktopWorld('/world?level=city')
    await screen.findByTestId('city-context-banner')
    const [first, second] = [
      screen.getByRole('button', { name: 'Globe' }),
      screen.getByRole('radio', { name: 'Protected' }),
    ]
    const stops = [...document.querySelectorAll<HTMLElement>('a[href], button, input')].filter(
      (el) => el.tabIndex >= 0
    )
    expect(stops[0]).toBe(first)
    // Globe, City, then the one tab stop of the mode switch.
    expect(stops[2]).toBe(second)
  })
})
