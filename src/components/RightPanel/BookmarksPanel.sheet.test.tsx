// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'
import { BookmarksPanel } from './BookmarksPanel'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useRightPanelStore } from '@/store/useRightPanelStore'

const layout = vi.hoisted(() => ({ value: 'docked' as 'docked' | 'sheet' }))
vi.mock('../Assistant/useAssistantLayout', async (orig) => ({
  ...(await orig<typeof import('../Assistant/useAssistantLayout')>()),
  useAssistantLayout: () => layout.value,
}))

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

const mount = () =>
  render(
    <MemoryRouter initialEntries={['/learn']}>
      <BookmarksPanel />
      <Where />
    </MemoryRouter>
  )

beforeEach(() => {
  useBookmarkStore.setState({ libraryBookmarks: ['NIST FIPS 203'] })
  useRightPanelStore.setState({ isOpen: true, activeTab: 'bookmarks' })
})

describe('following a bookmark from the drawer', () => {
  it('closes the phone sheet, so the page it leads to is in view', async () => {
    layout.value = 'sheet'
    mount()
    await userEvent.setup().click(screen.getByRole('link', { name: /NIST FIPS 203/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/library')
    expect(useRightPanelStore.getState().isOpen).toBe(false)
  })

  it('leaves the drawer open beside the page on a wide screen', async () => {
    layout.value = 'docked'
    mount()
    await userEvent.setup().click(screen.getByRole('link', { name: /NIST FIPS 203/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/library')
    expect(useRightPanelStore.getState().isOpen).toBe(true)
  })

  it('does not close the sheet when a bookmark is removed', async () => {
    layout.value = 'sheet'
    mount()
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Remove NIST FIPS 203 bookmark' }))
    expect(useRightPanelStore.getState().isOpen).toBe(true)
  })
})
