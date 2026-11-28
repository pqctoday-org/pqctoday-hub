// SPDX-License-Identifier: AGPL-3.0-only
// WP5: Ask Assistant replaces the record viewer (one right panel), and the Assistant shows
// "Back to record". The viewer and the real drawer are mounted together.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { RightPanel } from '../RightPanel/RightPanel'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { useWorkshopStore } from '@/store/useWorkshopStore'
import { RecordViewer, useRecordReturnStore, type ViewerRecord } from './index'

vi.mock('../Assistant/useAssistantLayout', async (orig) => ({
  ...(await orig<typeof import('../Assistant/useAssistantLayout')>()),
  useAssistantLayout: () => 'docked',
}))

const record: ViewerRecord = {
  tag: 'THR:A',
  typeLabel: 'Threat',
  title: 'Archive exposure',
  provenance: { reviewed: true },
  related: [],
}

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{`${pathname}${search}`}</p>
}

function Page({ onClose }: { onClose: () => void }) {
  return (
    <>
      {/* eslint-disable-next-line no-restricted-syntax -- a stand-in for the list row that opened the viewer */}
      <button data-record-tag="THR:A">Row</button>
      <RecordViewer
        record={record}
        onClose={onClose}
        // what the page's Ask Assistant does: opens the drawer
        onAskAssistant={() => useRightPanelStore.getState().open('chat')}
        onCopyLink={vi.fn()}
        onOpenRelated={vi.fn()}
      />
      <RightPanel />
      <Where />
    </>
  )
}

const mount = (onClose = vi.fn(), at = '/threats?open=THR%3AA') =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <Page onClose={onClose} />
    </MemoryRouter>
  )

beforeEach(() => {
  useWorkshopStore.getState().reset()
  useRightPanelStore.setState({ isOpen: false, activeTab: 'chat' })
  useRecordReturnStore.getState().clear()
  window.history.replaceState({}, '', '/threats?open=THR%3AA')
})
afterEach(() => {
  useRightPanelStore.setState({ isOpen: false })
  useRecordReturnStore.getState().clear()
})

describe('Ask Assistant replaces the viewer', () => {
  it('hides the viewer, opens the Assistant with Back to record, and Back puts the viewer in place', async () => {
    const user = userEvent.setup()
    mount()
    expect(screen.getByRole('complementary', { name: /Record:/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Back to record' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Ask Assistant' }))
    expect(screen.queryByRole('complementary', { name: /Record:/ })).toBeNull()
    expect(screen.getByRole('region', { name: 'Assistant' })).toBeInTheDocument()
    const back = await screen.findByRole('button', { name: 'Back to record' })

    await user.click(back)
    expect(useRightPanelStore.getState().isOpen).toBe(false)
    const viewer = await screen.findByRole('complementary', { name: /Record:/ })
    await waitFor(() => expect(viewer).toHaveFocus())
    expect(useRecordReturnStore.getState().target).toBeNull()
  })

  it('goes back to the page that held the record when the learner moved on', async () => {
    const user = userEvent.setup()
    mount()
    await user.click(screen.getByRole('button', { name: 'Ask Assistant' }))
    expect(useRecordReturnStore.getState().target?.path).toBe('/threats?open=THR%3AA')
    // the learner followed an answer to another page; the Assistant stays beside it
    act(() => {
      useRecordReturnStore.setState({
        target: { tag: 'THR:A', title: 'Archive exposure', path: '/library?open=THR%3AA' },
      })
    })
    await user.click(await screen.findByRole('button', { name: 'Back to record' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/library?open=THR%3AA')
  })

  it('brings the viewer back when the Assistant is closed another way, and shows no stale bar later', async () => {
    const user = userEvent.setup()
    mount()
    await user.click(screen.getByRole('button', { name: 'Ask Assistant' }))
    expect(screen.queryByRole('complementary', { name: /Record:/ })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(await screen.findByRole('complementary', { name: /Record:/ })).toBeInTheDocument()
    expect(useRecordReturnStore.getState().target).toBeNull()
    act(() => useRightPanelStore.getState().open('chat'))
    expect(screen.queryByRole('button', { name: 'Back to record' })).toBeNull()
  })

  it('leaves Esc to the Assistant while it replaces the viewer, so the record is not closed', async () => {
    const onClose = vi.fn()
    const user = userEvent.setup()
    mount(onClose)
    await user.click(screen.getByRole('button', { name: 'Ask Assistant' }))
    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('keeps the viewer when no Assistant opened (nothing to go back from)', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <RecordViewer
          record={record}
          onClose={vi.fn()}
          onAskAssistant={vi.fn()}
          onCopyLink={vi.fn()}
          onOpenRelated={vi.fn()}
        />
      </MemoryRouter>
    )
    await user.click(screen.getByRole('button', { name: 'Ask Assistant' }))
    expect(screen.getByRole('complementary', { name: /Record:/ })).toBeInTheDocument()
    expect(useRecordReturnStore.getState().target).toBeNull()
  })
})
