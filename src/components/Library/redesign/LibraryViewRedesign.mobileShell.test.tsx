// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LibraryViewRedesign } from './LibraryViewRedesign'
import { usePersonaStore } from '@/store/usePersonaStore'

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: mockUseIsMobileShell }))
beforeEach(() => usePersonaStore.getState().setPersona(null))
function renderView(initial = '/library') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <LibraryViewRedesign />
    </MemoryRouter>
  )
}
describe('Library mobile routing', { timeout: 60_000 }, () => {
  // The phone shows this same page (one composition at every width); the simulation embed
  // (simEmbed prop) stays headless at any width.
  describe('phone shell', () => {
    afterEach(() => {
      mockUseIsMobileShell.mockReturnValue(false)
    })

    it('shows the same page, with its title and the phone gutter, when the phone shell is on', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      const { container } = renderView()
      expect(screen.getByRole('heading', { level: 1, name: 'PQC Library' })).toBeInTheDocument()
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- the page's root element
      expect(container.firstElementChild).toHaveClass('px-4')
    })

    it('shows no page header and no phone gutter when simEmbed is true, even if the phone shell is on', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      const { container } = render(
        <MemoryRouter>
          <LibraryViewRedesign simEmbed />
        </MemoryRouter>
      )
      expect(screen.queryByText('PQC Library')).not.toBeInTheDocument()
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- the page's root element
      expect(container.firstElementChild).not.toHaveClass('px-4')
    })
  })
})
