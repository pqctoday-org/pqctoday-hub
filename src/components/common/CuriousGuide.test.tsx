// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CuriousGuide } from './CuriousGuide'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useRightPanelStore } from '@/store/useRightPanelStore'

vi.mock('@/utils/analytics', () => ({
  logEvent: vi.fn(),
  personaLabel: (l?: string) => l,
}))

const renderGuide = () =>
  render(
    <MemoryRouter>
      <CuriousGuide />
    </MemoryRouter>
  )

describe('CuriousGuide', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    usePersonaStore.setState({
      selectedPersona: null,
      curiousGuideDismissed: false,
    })
    useRightPanelStore.setState({ isOpen: false, activeTab: 'chat' })
  })

  it('renders nothing for non-curious personas', () => {
    usePersonaStore.setState({ selectedPersona: 'executive' })
    const { container } = renderGuide()
    expect(container.firstChild).toBeNull()
  })

  it('renders nothing when curiousGuideDismissed is true', () => {
    usePersonaStore.setState({ selectedPersona: 'curious', curiousGuideDismissed: true })
    const { container } = renderGuide()
    expect(container.firstChild).toBeNull()
  })

  // UX fix (2026-09-19): the tour no longer opens itself — a one-line offer
  // renders first and the dialog opens on click.
  it('offers the tour first, then renders step 1 when the offer is taken', () => {
    usePersonaStore.setState({ selectedPersona: 'curious' })
    renderGuide()
    expect(screen.queryByText(/Step 1 of 5/i)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Take the 5-step tour/i }))
    expect(screen.getByText(/Step 1 of 5/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /everything's encrypted/i })).toBeInTheDocument()
  })

  // B+ remediation 1.5 (2026-08-10): a fifth, closing step points the newcomer
  // at the editorial-independence policy — the "why should I believe you"
  // answer, previously reachable only from surfaces a first-time reader never
  // visits.
  it('advances through steps with Next and reaches Finish on step 5', () => {
    usePersonaStore.setState({ selectedPersona: 'curious' })
    renderGuide()
    fireEvent.click(screen.getByRole('button', { name: /Take the 5-step tour/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    expect(screen.getByText(/Step 2 of 5/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    expect(screen.getByText(/Step 5 of 5/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /why you can check us/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Finish/i })).toBeInTheDocument()
  })

  it('Finish dismisses the guide and sets curiousGuideDismissed', () => {
    usePersonaStore.setState({ selectedPersona: 'curious' })
    renderGuide()
    fireEvent.click(screen.getByRole('button', { name: /Take the 5-step tour/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }))
    fireEvent.click(screen.getByRole('button', { name: /Finish/i }))
    expect(usePersonaStore.getState().curiousGuideDismissed).toBe(true)
  })

  it('X button dismisses immediately without finishing the tour', async () => {
    const { logEvent } = await import('@/utils/analytics')
    usePersonaStore.setState({ selectedPersona: 'curious' })
    renderGuide()
    fireEvent.click(screen.getByRole('button', { name: /Take the 5-step tour/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Dismiss tour$/i }))
    expect(usePersonaStore.getState().curiousGuideDismissed).toBe(true)
    expect(logEvent).toHaveBeenCalledWith(
      'Curious Guide',
      'Dismissed',
      expect.stringContaining('reason=x')
    )
  })

  it.each(['chat', 'guide', 'glossary', 'faq', 'bookmarks'] as const)(
    'auto-hides the floating tour pill when the %s right-hand drawer is open and restores it on close',
    (tab) => {
      usePersonaStore.setState({ selectedPersona: 'curious' })
      useRightPanelStore.setState({ isOpen: false, activeTab: tab })
      const { rerender } = renderGuide()
      expect(screen.getByTestId('curious-guide-offer')).toBeInTheDocument()

      useRightPanelStore.setState({ isOpen: true, activeTab: tab })
      rerender(
        <MemoryRouter>
          <CuriousGuide />
        </MemoryRouter>
      )
      expect(screen.queryByTestId('curious-guide-offer')).not.toBeInTheDocument()

      useRightPanelStore.setState({ isOpen: false, activeTab: tab })
      rerender(
        <MemoryRouter>
          <CuriousGuide />
        </MemoryRouter>
      )
      expect(screen.getByTestId('curious-guide-offer')).toBeInTheDocument()
    }
  )
})
