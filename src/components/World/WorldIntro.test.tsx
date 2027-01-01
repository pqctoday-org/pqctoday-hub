// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { shownWorldSites } from '@/data/worldSourcesData'
import { useWorldIntroStore } from '@/store/useWorldIntroStore'
import { isPlainWorldVisit } from './useWorldIntro'
import { GLOBE_EXAMPLE_SITE } from './globeCrypto'
import { WorldView } from './WorldView'

const screenSize = vi.hoisted(() => ({ desktop: true }))
vi.mock('./worldScreen', () => ({
  WORLD_MIN_SCREEN_SIDE: 600,
  isWorldScreen: () => screenSize.desktop,
  useWorldScreen: () => screenSize.desktop,
}))
vi.mock('@/utils/analytics', () => ({
  logWorldBuildingOpened: vi.fn(),
  logWorldStoryOpened: vi.fn(),
  logWorldGlobeSiteOpened: vi.fn(),
}))

const Address = () => <output data-testid="address">{useLocation().search}</output>
const renderWorld = (entry = '/world') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <WorldView />
      <Address />
    </MemoryRouter>
  )
const card = () => screen.queryByRole('complementary', { name: 'How the World works' })

beforeEach(() => {
  screenSize.desktop = true
  localStorage.clear()
  useWorldIntroStore.setState({ hasSeenWorldIntro: false })
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  })
})

describe('isPlainWorldVisit', () => {
  it('is true only when the address opens nothing by itself', () => {
    const plain = (q: string) => isPlainWorldVisit(new URLSearchParams(q))
    expect(plain('')).toBe(true)
    expect(plain('level=globe&utm_source=x')).toBe(true)
    // A key that opens nothing does not take the card away.
    expect(plain('view=city')).toBe(true)
    expect(plain('level=city&light=evening')).toBe(true)
    for (const q of ['building=bank', 'story=power', 'site=WS-0001', 'layer=cables', 'mode=ai'])
      expect(plain(`level=city&${q}`), q).toBe(false)
  })
})

describe('the first-visit card on desktop', () => {
  it('takes focus, says what the World is for, and names the three modes', () => {
    renderWorld()
    expect(card()).toHaveFocus()
    expect(card()).toHaveTextContent('The City shows how cryptography protects daily life.')
    for (const mode of ['Protected:', 'Quantum breaks it:', 'AI-assisted attack:'])
      expect(card()).toHaveTextContent(mode)
  })

  it('closes on Escape, is remembered, and reopens from How it works', async () => {
    const { unmount } = renderWorld()
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    expect(card()).toBeNull()
    expect(JSON.parse(localStorage.getItem('pqc-world-intro-storage')!).state).toEqual({
      hasSeenWorldIntro: true,
    })
    fireEvent.click(await screen.findByRole('button', { name: 'How it works' }))
    expect(card()).toHaveFocus()
    fireEvent.click(screen.getByRole('button', { name: 'Select a building' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'How it works' })).toHaveFocus())
    unmount()
    renderWorld()
    expect(card()).toBeNull()
  })

  it('starts the critical-threats tour, from the Globe too', async () => {
    renderWorld('/world?level=globe')
    fireEvent.click(screen.getByRole('button', { name: 'Tour the City' }))
    expect(
      await screen.findByRole('region', { name: 'Critical threats tour' }, { timeout: 5000 })
    ).toHaveTextContent(/stop 1 of/i)
    expect(card()).toBeNull()
  })

  it('gives the Globe its own words and opens a real place from it', async () => {
    renderWorld('/world?level=globe')
    expect(card()).toHaveTextContent('Select a marker to see what cryptography protects')
    expect(screen.queryByRole('button', { name: 'Select a building' })).toBeNull()
    expect(shownWorldSites.some((s) => s.legacyId === GLOBE_EXAMPLE_SITE)).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Show me an example place' }))
    await waitFor(() => expect(card()).toBeNull())
    expect(screen.getByTestId('address')).toHaveTextContent(`site=${GLOBE_EXAMPLE_SITE}`)
  })

  it('says what the Globe shows, and what to do in each mode', () => {
    useWorldIntroStore.setState({ hasSeenWorldIntro: true })
    for (const [q, says] of [
      ['', 'what cryptography protects'],
      ['&mode=quantum', 'what a quantum computer could break'],
      ['&mode=ai', 'how an attacker could use AI'],
    ]) {
      const { unmount } = renderWorld(`/world?level=globe${q}`)
      const line = screen.getByText('The Globe shows real places that digital life depends on.')
      expect(line.parentElement).toHaveTextContent(says)
      unmount()
    }
  })

  it('stays away when the link already opens something', () => {
    for (const q of ['building=bank', 'level=globe&layer=cables', 'mode=quantum']) {
      const { unmount } = renderWorld(`/world?${q}`)
      expect(card(), q).toBeNull()
      unmount()
    }
  })

  it('is reachable from both explainers, and Map controls make room for either card', async () => {
    useWorldIntroStore.setState({ hasSeenWorldIntro: true })
    sessionStorage.clear()
    for (const mode of ['quantum', 'ai']) {
      const { unmount } = renderWorld(`/world?level=city&mode=${mode}`)
      const about = await screen.findByRole('button', { name: 'About the World' })
      expect(screen.queryByRole('button', { name: 'Map controls' })).toBeNull()
      fireEvent.click(about)
      expect(card(), mode).toHaveFocus()
      expect(screen.queryByRole('button', { name: 'About the World' })).toBeNull()
      expect(screen.queryByRole('button', { name: 'Map controls' })).toBeNull()
      fireEvent.click(screen.getByRole('button', { name: 'Select a building' }))
      expect(screen.getByRole('button', { name: 'Map controls' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'How it works' })).toHaveFocus()
      unmount()
    }
  })

  it('counts as seen once the visitor chooses another mode', async () => {
    renderWorld()
    fireEvent.click(screen.getByRole('radio', { name: 'Quantum breaks it' }))
    await waitFor(() => expect(card()).toBeNull())
    expect(useWorldIntroStore.getState().hasSeenWorldIntro).toBe(true)
  })
})

describe('the first-visit card on a phone', () => {
  it('opens as a sheet, and Take the tour opens the Tour tab', async () => {
    screenSize.desktop = false
    renderWorld()
    expect(await screen.findByTestId('mobile-world-intro-sheet')).toHaveTextContent(
      'The Globe shows real infrastructure'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Take the tour' }))
    await waitFor(() => expect(screen.queryByTestId('mobile-world-intro-sheet')).toBeNull())
    expect(screen.getByRole('tab', { name: 'Tour' })).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'How it works' }))
    expect(await screen.findByTestId('mobile-world-intro-sheet')).toBeInTheDocument()
  })

  it('at the Globe, explains the Globe and opens its example site', async () => {
    screenSize.desktop = false
    renderWorld('/world?level=globe')
    const sheet = await screen.findByTestId('mobile-world-intro-sheet')
    expect(sheet).toHaveTextContent('The Globe lists real places that digital life depends on')
    fireEvent.click(within(sheet).getByRole('button', { name: 'Show me an example place' }))
    await waitFor(() =>
      expect(screen.getByTestId('address')).toHaveTextContent(`site=${GLOBE_EXAMPLE_SITE}`)
    )
  })

  it('opens from the explainer sheet too', async () => {
    screenSize.desktop = false
    useWorldIntroStore.setState({ hasSeenWorldIntro: true })
    renderWorld('/world?mode=ai')
    fireEvent.click(await screen.findByRole('button', { name: 'How it works' }))
    fireEvent.click(await screen.findByRole('button', { name: 'About the World' }))
    expect(await screen.findByTestId('mobile-world-intro-sheet')).toBeInTheDocument()
  })
})
