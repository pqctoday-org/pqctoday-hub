// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "Ask Assistant replaces the viewer, Back to record" (handoff 3.1, WP5). There is one right panel:
 * when a record viewer hands over to the Assistant, the viewer steps out of the way (it stays
 * mounted, so its page keeps `?open=<tag>`), and the Assistant shows "Back to record". Back puts
 * the viewer in place again. In memory only; it ends when the Assistant is no longer showing.
 */
import { create } from 'zustand'
import { useRightPanelStore } from '@/store/useRightPanelStore'

export interface RecordReturnTarget {
  /** The tag of the record whose viewer the Assistant replaced. */
  tag: string
  /** The record's title, for the bar's accessible name. */
  title: string
  /** Route and query of the page that held the viewer (it carries `?open=<tag>`). */
  path: string
}

interface RecordReturnState {
  target: RecordReturnTarget | null
  begin: (target: RecordReturnTarget) => void
  clear: () => void
}

/** True while the right panel shows the Assistant. */
export function assistantShowing(): boolean {
  const s = useRightPanelStore.getState()
  return s.isOpen && s.activeTab === 'chat'
}

export const useRecordReturnStore = create<RecordReturnState>()((set) => ({
  target: null,
  // The viewer only steps aside for an Assistant that is open; otherwise there is nothing to go back from.
  begin: (target) => (assistantShowing() ? set({ target }) : undefined),
  clear: () => set({ target: null }),
}))

// The way back lasts while the Assistant shows: closing it, or moving the panel to another view, ends it.
useRightPanelStore.subscribe((s) => {
  if (!(s.isOpen && s.activeTab === 'chat') && useRecordReturnStore.getState().target) {
    useRecordReturnStore.getState().clear()
  }
})

/** True when the viewer of `tag` has stepped aside for the Assistant. */
export function useViewerReplaced(tag: string | null): boolean {
  const target = useRecordReturnStore((s) => s.target)
  const isOpen = useRightPanelStore((s) => s.isOpen)
  const tab = useRightPanelStore((s) => s.activeTab)
  return Boolean(tag && target?.tag === tag && isOpen && tab === 'chat')
}
