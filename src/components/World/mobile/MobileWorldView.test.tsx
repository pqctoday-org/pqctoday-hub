// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ALL_BUILDINGS } from '../cityBuildings'
import { WorldView } from '../WorldView'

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
    expect(
      screen.getByText(/future quantum computer breaks public-key cryptography/i)
    ).toBeInTheDocument()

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
})
