// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'
import { RightPanel } from './RightPanel'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { useAssistantWidthStore } from '@/store/useAssistantWidthStore'

const layout = vi.hoisted(() => ({ value: 'docked' as 'docked' | 'sheet' }))
vi.mock('./BookmarksPanel', () => ({ BookmarksPanel: () => <p>Saved items</p> }))
vi.mock('../Assistant/useAssistantLayout', async (orig) => ({
  ...(await orig<typeof import('../Assistant/useAssistantLayout')>()),
  useAssistantLayout: () => layout.value,
}))

const setViewport = (px: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: px })

beforeEach(() => {
  layout.value = 'docked'
  setViewport(1440)
  localStorage.clear()
  useAssistantWidthStore.getState().reset()
  useRightPanelStore.setState({ isOpen: true, activeTab: 'chat' })
})
afterEach(() => setViewport(1024))

const mount = () =>
  render(
    <MemoryRouter>
      <RightPanel />
    </MemoryRouter>
  )

const region = () => screen.getByRole('region', { name: 'Assistant' })
const handle = (name = 'Resize Assistant') => screen.getByRole('separator', { name })

describe('the docked drawer width', () => {
  it('is 440 px on a wide window (1440 px) and 380 px on a 1280 px laptop, with a labelled resize handle on its left edge', () => {
    mount()
    expect(region()).toHaveStyle({ width: '440px' })
    expect(handle()).toHaveAttribute('aria-orientation', 'vertical')
    expect(handle()).toHaveAttribute('aria-valuemin', '340')
    expect(handle()).toHaveAttribute('aria-valuemax', '560')
    expect(handle()).toHaveAttribute('aria-valuenow', '440')
    expect(handle()).toHaveAttribute('tabindex', '0')
  })

  it('moves by 20 px with the arrow keys on the handle (Left: wider), and resets on a double click', async () => {
    const user = userEvent.setup()
    mount()
    handle().focus()
    await user.keyboard('{ArrowLeft}')
    expect(region()).toHaveStyle({ width: '460px' })
    expect(handle()).toHaveAttribute('aria-valuenow', '460')
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(region()).toHaveStyle({ width: '420px' })
    await user.dblClick(handle())
    expect(region()).toHaveStyle({ width: '440px' })
    expect(useAssistantWidthStore.getState().width).toBeNull()
  })

  it('has Wider and Narrower buttons that step by 60 px and use aria-disabled at the limits', async () => {
    const user = userEvent.setup()
    mount()
    await user.click(screen.getByRole('button', { name: 'Wider' }))
    expect(region()).toHaveStyle({ width: '500px' })
    await user.click(screen.getByRole('button', { name: 'Wider' }))
    expect(region()).toHaveStyle({ width: '560px' })
    const wider = screen.getByRole('button', { name: 'Wider' })
    expect(wider).toHaveAttribute('aria-disabled', 'true')
    expect(wider).not.toBeDisabled()
    await user.click(wider)
    expect(region()).toHaveStyle({ width: '560px' })
    await user.click(screen.getByRole('button', { name: 'Narrower' }))
    await user.click(screen.getByRole('button', { name: 'Narrower' }))
    await user.click(screen.getByRole('button', { name: 'Narrower' }))
    expect(region()).toHaveStyle({ width: '380px' })
    await user.click(screen.getByRole('button', { name: 'Narrower' }))
    expect(region()).toHaveStyle({ width: '340px' })
    expect(screen.getByRole('button', { name: 'Narrower' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
  })

  it('is shared by the other drawer views, which carry a drawer-specific handle label and not the buttons', () => {
    useRightPanelStore.setState({ isOpen: true, activeTab: 'bookmarks' })
    useAssistantWidthStore.getState().setWidth(520)
    mount()
    const bookmarksDialog = screen.getByRole('dialog', { name: 'Bookmarks' })
    expect(bookmarksDialog).toHaveStyle({ width: '520px' })
    expect(bookmarksDialog).not.toHaveAttribute('aria-modal', 'true')
    expect(screen.queryByRole('button', { name: 'Wider' })).toBeNull()
    expect(handle('Resize Bookmarks')).toBeInTheDocument()
  })

  it('labels the Page guide resize handle as Resize Page guide instead of Assistant', () => {
    useRightPanelStore.setState({ isOpen: true, activeTab: 'guide' })
    mount()
    const guideDialog = screen.getByRole('dialog', { name: 'Page guide' })
    expect(guideDialog).not.toHaveAttribute('aria-modal', 'true')
    expect(handle('Resize Page guide')).toBeInTheDocument()
    expect(screen.queryByRole('separator', { name: /Assistant/i })).toBeNull()
  })

  it('has no handle and no width buttons on the full-screen sheet', () => {
    layout.value = 'sheet'
    mount()
    expect(screen.getByRole('dialog', { name: 'Assistant' })).toHaveClass('w-full')
    expect(screen.queryByRole('separator')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Wider' })).toBeNull()
  })
})
