// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import {
  ChevronsLeft,
  ChevronsRight,
  Maximize2,
  Minimize2,
  PanelBottom,
  PanelRight,
  Plus,
  X,
} from 'lucide-react'
import { Button } from '../ui/button'
import { ObjectiveHeaderSlot } from '../Assistant/ObjectiveHeaderSlot'
import { COPY } from '../Assistant/copy'
import { useAssistantWidth } from '../Assistant/useAssistantLayout'
import { useAssistantSessionStore } from '@/store/useAssistantSessionStore'
import { useShellChromeStore } from '@/store/useShellChromeStore'
import { cn } from '@/lib/utils'
import type { RightPanelTab } from '@/types/HistoryTypes'

interface PanelHeaderProps {
  /** Name of what the drawer shows: the Assistant, Bookmarks or the running workshop. */
  title: string
  /** Optional ID applied to the heading so the surrounding dialog can reference it via `aria-labelledby`. */
  titleId?: string
  activeTab: RightPanelTab
  /**
   * A visible Close control. On the phone sheet it comes first in the tab order; beside the page it is the last control of the
   * header, after the width buttons. The top bar's toggle and Escape close the drawer too.
   */
  onClose?: () => void
  /** Beside the page (not the sheet): the Assistant offers Wider and Narrower buttons. */
  docked?: boolean
  /** Adaptive Assistant dock position (A · side vs C · bottom). Omit when rendered standalone. */
  dockPosition?: 'side' | 'bottom'
  /** Toggle between side drawer and bottom workbench. */
  onToggleDock?: () => void
}

/** Wider and Narrower: the keyboard way to set the drawer's width. Not `disabled` at a limit, so focus stays. */
function WidthButtons() {
  const { width, min, max, wider, narrower } = useAssistantWidth()
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => width > min && narrower()}
        aria-disabled={width <= min || undefined}
        aria-label={COPY.narrower}
        title={COPY.narrower}
        className="min-h-[36px] min-w-[36px] p-1.5 aria-disabled:opacity-40"
      >
        <ChevronsRight size={18} aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => width < max && wider()}
        aria-disabled={width >= max || undefined}
        aria-label={COPY.wider}
        title={COPY.wider}
        className="min-h-[36px] min-w-[36px] p-1.5 aria-disabled:opacity-40"
      >
        <ChevronsLeft size={18} aria-hidden="true" />
      </Button>
    </div>
  )
}

function ThreadAndDockBar({
  dockPosition,
  onToggleDock,
}: {
  dockPosition?: 'side' | 'bottom'
  onToggleDock?: () => void
}) {
  const threads = useAssistantSessionStore((s) => s.threads)
  const activeThreadId = useAssistantSessionStore((s) => s.activeThreadId)
  const switchThread = useAssistantSessionStore((s) => s.switchThread)
  const startThread = useAssistantSessionStore((s) => s.startThread)
  const focusMode = useShellChromeStore((s) => s.focusMode)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0]

  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
      <div className="relative flex min-w-0 items-center gap-1.5">
        {/* eslint-disable-next-line no-restricted-syntax -- compact 28px header topic selector */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-haspopup="menu"
          aria-label={`Conversation topic: ${activeThread?.title ?? 'Key essentials'}`}
          className="inline-flex h-7 max-w-[180px] items-center gap-1 truncate rounded-[4px] bg-muted px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <span className="truncate">{activeThread?.title ?? 'Key essentials'}</span>
          <span aria-hidden="true" className="opacity-60">
            ▾
          </span>
        </button>
        {menuOpen && (
          <div
            role="menu"
            aria-label="Conversation topics"
            className="absolute left-0 top-full z-50 mt-1 flex min-w-[180px] flex-col rounded-[6px] border border-border bg-card p-1 shadow-md"
          >
            {threads.map((t) => (
              // eslint-disable-next-line no-restricted-syntax -- menuitem row inside topic dropdown
              <button
                key={t.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  switchThread(t.id)
                  setMenuOpen(false)
                }}
                className={cn(
                  'flex min-h-[30px] w-full items-center rounded-[4px] px-2 text-left text-xs transition-colors hover:bg-muted',
                  t.id === activeThreadId ? 'font-bold text-primary-legible' : 'text-foreground'
                )}
              >
                <span className="truncate">{t.title}</span>
              </button>
            ))}
          </div>
        )}
        {/* eslint-disable-next-line no-restricted-syntax -- compact 28px new-topic trigger */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false)
            startThread()
          }}
          aria-label="Start new topic"
          title="Start new topic"
          className="inline-flex h-7 items-center gap-1 rounded-[4px] px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <Plus size={13} aria-hidden="true" />
          <span>New</span>
        </button>
      </div>

      <div className="flex items-center gap-1">
        {dockPosition && (
          // eslint-disable-next-line no-restricted-syntax -- compact 28px focus mode toggle
          <button
            type="button"
            onClick={() => useShellChromeStore.getState().toggleFocusMode()}
            aria-pressed={focusMode}
            aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            title={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            className={cn(
              'inline-flex h-7 items-center gap-1 rounded-[4px] px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
              focusMode
                ? 'bg-primary/15 text-primary-legible'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {focusMode ? (
              <Minimize2 size={13} aria-hidden="true" />
            ) : (
              <Maximize2 size={13} aria-hidden="true" />
            )}
            <span>Focus</span>
          </button>
        )}
        {onToggleDock && dockPosition && (
          // eslint-disable-next-line no-restricted-syntax -- compact 28px side/bottom dock toggle
          <button
            type="button"
            onClick={onToggleDock}
            aria-label={
              dockPosition === 'bottom' ? 'Dock Assistant to side' : 'Dock Assistant to bottom'
            }
            title={
              dockPosition === 'bottom' ? 'Dock Assistant to side' : 'Dock Assistant to bottom'
            }
            className="inline-flex h-7 items-center gap-1 rounded-[4px] px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            {dockPosition === 'bottom' ? (
              <>
                <PanelRight size={13} aria-hidden="true" />
                <span>Side</span>
              </>
            ) : (
              <>
                <PanelBottom size={13} aria-hidden="true" />
                <span>Bottom</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * The drawer header. There are no tabs, and no expand or minimise buttons: what the drawer shows
 * is chosen by the top bar's Assistant and Bookmarks buttons (or a running guided workshop).
 */
export const PanelHeader: React.FC<PanelHeaderProps> = ({
  title,
  titleId,
  activeTab,
  onClose,
  docked,
  dockPosition,
  onToggleDock,
}) => {
  const showWidthButtons =
    docked && dockPosition !== 'bottom' && (activeTab === 'chat' || activeTab === 'guide')
  const close = onClose && (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClose}
      className={
        docked
          ? 'min-h-[36px] min-w-[36px] shrink-0 p-1.5'
          : 'order-last ml-auto min-h-touch min-w-touch p-2'
      }
      aria-label={COPY.close}
      title={COPY.close}
    >
      <X size={docked ? 18 : 20} aria-hidden="true" />
    </Button>
  )
  return (
    <div className="shrink-0 border-b border-border px-3 py-2.5 md:px-4">
      <div className="flex items-center gap-2">
        {!docked && close}
        <h2
          id={titleId}
          className={cn(
            'type-section-title min-w-0 flex-1 truncate',
            activeTab === 'chat' && 'text-primary-legible'
          )}
        >
          {title}
        </h2>
        {showWidthButtons && <WidthButtons />}
        {docked && close}
      </div>
      {activeTab === 'chat' && dockPosition !== 'bottom' && (
        <div className="mt-1.5">
          <ObjectiveHeaderSlot />
        </div>
      )}
      {activeTab === 'chat' && onToggleDock && (
        <ThreadAndDockBar dockPosition={dockPosition} onToggleDock={onToggleDock} />
      )}
    </div>
  )
}
