// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import FocusLock from 'react-focus-lock'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { useIsBelowLgViewport } from '@/hooks/useIsBelowLgViewport'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { selectEffectiveRailCompact, useShellChromeStore } from '@/store/useShellChromeStore'
import { useWorkshopStore, isWorkshopPinning } from '@/store/useWorkshopStore'
import { useEmbedState } from '@/embed/EmbedProvider'
import { AssistantConversation } from '../Assistant/AssistantConversation'
import { RecordReturnBar } from '../grammar/RecordReturnBar'
import { COPY } from '../Assistant/copy'
import {
  useAssistantDockPosition,
  useAssistantDrawerWidth,
  useAssistantLayout,
} from '../Assistant/useAssistantLayout'
import { currentRecordViewer, usePageModal, useRecordViewer } from '../Assistant/usePageModal'
import { AssistantResizeHandle } from './AssistantResizeHandle'
import { PanelHeader } from './PanelHeader'

const BookmarksPanel = React.lazy(() =>
  import('./BookmarksPanel').then((m) => ({ default: m.BookmarksPanel }))
)

const GlossaryView = React.lazy(() =>
  import('./DrawerViews').then((m) => ({ default: m.GlossaryDrawerView }))
)
const GuideView = React.lazy(() =>
  import('./DrawerViews').then((m) => ({ default: m.GuideDrawerView }))
)
const SourcesView = React.lazy(() =>
  import('./DrawerViews').then((m) => ({ default: m.SourcesDrawerView }))
)
const FaqView = React.lazy(() =>
  import('./DrawerViews').then((m) => ({ default: m.FaqDrawerView }))
)

const WorkshopPanel = React.lazy(() =>
  import('./WorkshopPanel').then((m) => ({ default: m.WorkshopPanel }))
)

const Spinner = (
  <div className="flex-1 flex items-center justify-center">
    <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
  </div>
)

const insideDrawer = (el: Element | null) => Boolean(el?.closest('[data-assistant-dock]'))

/**
 * Puts keyboard focus back when the drawer closes: on the top bar button of the view that was
 * showing, else on what opened it. Focus that has already gone to a place on the page (a record
 * viewer that came back) stays there.
 */
function returnDrawerFocus(tab: string, opener: Element | null) {
  const current = document.activeElement
  if (current && current !== document.body && current !== opener && !insideDrawer(current)) return
  // Guide, Sources, Glossary and FAQ are rows of the More menu: with the menu closed, its button
  // stands for them. Each place is tried in turn, as one that is not on screen cannot take focus.
  const places = [
    document.querySelector(`[data-drawer-toggle="${tab}"]`),
    tab === 'chat' || tab === 'bookmarks' ? null : document.querySelector('[data-drawer-menu]'),
    opener,
  ]
  for (const place of places) {
    if (
      !(place instanceof HTMLElement) ||
      !place.isConnected ||
      place === document.body ||
      insideDrawer(place)
    )
      continue
    place.focus()
    if (document.activeElement === place) return
  }
}

/** `fullViewport`: the page has no top bar or left rail (the Simulation), so the panel uses the whole window. */
export const RightPanel: React.FC<{ fullViewport?: boolean }> = ({ fullViewport = false }) => {
  const { isOpen, activeTab, close } = useRightPanelStore()
  const workshopMode = useWorkshopStore((s) => s.mode)
  const workshopActive = isWorkshopPinning(workshopMode)
  const belowLg = useIsBelowLgViewport()
  const layout = useAssistantLayout()
  const sheet = layout === 'sheet'
  const drawerWidth = useAssistantDrawerWidth()
  const dockPosition = useAssistantDockPosition(layout, activeTab)
  const isBottomWorkbench = !sheet && activeTab === 'chat' && dockPosition === 'bottom'
  const railCompact = useShellChromeStore(selectEffectiveRailCompact)
  const focusMode = useShellChromeStore((s) => s.focusMode)
  const bottomHeight = useShellChromeStore((s) => s.assistantBottomHeight)
  const setBottomHeight = useShellChromeStore((s) => s.setAssistantBottomHeight)
  const setDockPreference = useShellChromeStore((s) => s.setAssistantDockPreference)
  // A dialog the page opens (a record's detail drawer, say) is the learner's focus: while one is
  // open the docked drawer steps behind it, so the record is fully visible and usable. The drawer
  // comes back, with its answer, when the dialog closes or "Back to your answer" is used.
  const pageDialogOpen = usePageModal(isOpen && !sheet) !== null
  // The record viewer is not modal but sits at the same right edge. The newer of the two is in front: a viewer that opens
  // while the drawer shows (a record opened from an answer, or a row the learner opens beside the drawer) puts the drawer
  // behind it until it closes; a viewer already open when the drawer opens stays behind the drawer.
  const viewer = useRecordViewer(isOpen && !sheet)
  const [openedWith, setOpenedWith] = useState<{ open: boolean; viewer: HTMLElement | null }>(
    () => ({ open: isOpen, viewer: isOpen ? currentRecordViewer() : null })
  )
  if (openedWith.open !== isOpen) {
    setOpenedWith({ open: isOpen, viewer: isOpen ? currentRecordViewer() : null })
  }
  const newerViewer = viewer !== null && viewer !== openedWith.viewer
  const stepBehind = !sheet && (pageDialogOpen || newerViewer)
  const embedState = useEmbedState()
  const assistantTitle = embedState.isEmbedded
    ? (embedState.policy?.features?.assistantTitle ?? COPY.title)
    : COPY.title

  // Top-bar overlay drawers (FAQ, Bookmarks, Glossary, Sources, Page guide) present as non-modal
  // dialogs on desktop (no backdrop/inert page lock) and modal sheets on mobile.
  // The docked Assistant stays a non-modal region beside the page so the learner can read and ask
  // side by side (and RightPanel.embed.test.tsx keeps role="region").
  // The guided workshop keeps its own rule: modeless only while it runs on a wide screen.
  // The phone sheet always holds focus until it is closed.
  const isModalOverlayTab =
    activeTab === 'faq' ||
    activeTab === 'bookmarks' ||
    activeTab === 'glossary' ||
    activeTab === 'sources' ||
    activeTab === 'guide'
  const modeless = sheet ? false : activeTab === 'workshop' ? workshopActive && !belowLg : true

  // Escape closes the drawer — disabled while a guided workshop is pinned (running or video).
  useOverlayEscape(isOpen, close, { isBlocked: () => workshopActive })

  // Force the drawer open while a workshop is running so it cannot be closed by accident.
  useEffect(() => {
    if (workshopActive && !isOpen) {
      useRightPanelStore.setState({ isOpen: true, isMinimized: false, activeTab: 'workshop' })
    }
  }, [workshopActive, isOpen])

  // On a phone the sheet takes over the screen: lock the page's own scroll while it is open.
  useEffect(() => {
    if (!isOpen || !sheet) return
    const scrollContainer = document.getElementById('main-content')?.parentElement
    if (!scrollContainer) return
    const prevOverflow = scrollContainer.style.overflow
    scrollContainer.style.overflow = 'hidden'
    return () => {
      scrollContainer.style.overflow = prevOverflow
    }
  }, [isOpen, sheet])

  // A drawer without a focus lock still returns focus: to the top bar button of the view that was
  // showing (so Escape on Glossary lands on Glossary), else to what opened it.
  // Captured while rendering, before the drawer's own content moves focus into its input.
  // Restore prior Focus Mode and keyboard focus whenever the drawer closes (`isOpen: true -> false`),
  // as well as on unmount.
  const openerRef = useRef<Element | null>(
    typeof document === 'undefined' ? null : document.activeElement
  )
  const preOpenFocusModeRef = useRef<boolean>(focusMode)
  const wasOpenRef = useRef<boolean>(isOpen)
  const tabRef = useRef(activeTab)
  useEffect(() => {
    tabRef.current = activeTab
  }, [activeTab])
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      // Focus already inside the drawer is the drawer's own input, not what opened it.
      if (!insideDrawer(document.activeElement)) openerRef.current = document.activeElement
      preOpenFocusModeRef.current = useShellChromeStore.getState().focusMode
    } else if (!isOpen && wasOpenRef.current) {
      if (useShellChromeStore.getState().focusMode !== preOpenFocusModeRef.current) {
        useShellChromeStore.getState().setFocusMode(preOpenFocusModeRef.current)
      }
      returnDrawerFocus(tabRef.current, openerRef.current)
    }
    wasOpenRef.current = isOpen
  }, [isOpen])
  useEffect(
    () => () => {
      returnDrawerFocus(tabRef.current, openerRef.current)
    },
    []
  )

  // A region beside the page for docked Assistant; a non-modal dialog for top-bar overlay tabs
  // on desktop, and a true modal dialog (with FocusLock + scroll lock) on the phone sheet.
  const isDialog = sheet || activeTab === 'workshop' || isModalOverlayTab
  const isModal = sheet
  const titleId = React.useId()

  const title =
    activeTab === 'chat'
      ? assistantTitle
      : activeTab === 'faq'
        ? COPY.faqTitle
        : activeTab === 'glossary'
          ? COPY.glossaryTitle
          : activeTab === 'guide'
            ? COPY.guideTitle
            : activeTab === 'sources'
              ? COPY.sourcesTitle
              : activeTab === 'workshop'
                ? COPY.workshopTitle
                : COPY.bookmarksTitle

  // The chat and the other drawer views share the learner's width; the workshop keeps its own.
  const widthClass = sheet
    ? 'w-full'
    : isBottomWorkbench
      ? focusMode || embedState.isEmbedded || fullViewport
        ? 'left-0 right-0'
        : railCompact
          ? 'left-0 lg:left-[68px] right-0'
          : 'left-0 lg:left-[220px] right-0'
      : activeTab === 'workshop'
        ? 'sm:w-[40vw] sm:min-w-[360px]'
        : ''
  const panelStyle = isBottomWorkbench
    ? { height: bottomHeight }
    : !sheet && activeTab !== 'workshop'
      ? { width: drawerWidth }
      : undefined

  const startBottomResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const startY = e.clientY
    const startH = bottomHeight
    const onMove = (ev: PointerEvent) => {
      setBottomHeight(startH + (startY - ev.clientY))
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <FocusLock disabled={modeless} returnFocus={!modeless}>
          <motion.div
            initial={isBottomWorkbench ? { opacity: 0, y: '100%' } : { opacity: 0, x: '100%' }}
            animate={isBottomWorkbench ? { opacity: 1, y: 0 } : { opacity: 1, x: 0 }}
            exit={isBottomWorkbench ? { opacity: 0, y: '100%' } : { opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className={`fixed ${
              isBottomWorkbench
                ? 'bottom-0 border-t border-border'
                : `${!sheet && !embedState.isEmbedded && !fullViewport ? 'top-14' : 'top-0'} right-0 bottom-0 border-l border-border`
            } ${sheet ? 'z-dialog' : stepBehind ? 'z-panel-behind' : 'z-panel'} bg-card flex flex-col overflow-hidden print:hidden ${widthClass}`}
            role={isDialog ? 'dialog' : 'region'}
            aria-modal={isModal ? true : isDialog ? (modeless ? false : undefined) : undefined}
            aria-labelledby={titleId}
            data-assistant-layout={layout}
            data-assistant-dock={isBottomWorkbench ? 'bottom' : 'side'}
            style={panelStyle}
            onClick={(e) => e.stopPropagation()}
          >
            {isBottomWorkbench && (
              <div
                onPointerDown={startBottomResize}
                role="separator"
                aria-orientation="horizontal"
                aria-label="Resize bottom Assistant height"
                className="flex h-3 w-full cursor-ns-resize items-center justify-center hover:bg-muted/60"
              >
                <span className="h-1 w-10 rounded-full bg-muted-foreground/40" />
              </div>
            )}
            {!sheet && !isBottomWorkbench && activeTab !== 'workshop' && (
              <AssistantResizeHandle label={COPY.resizeDrawer(title)} />
            )}
            <PanelHeader
              title={title}
              titleId={titleId}
              activeTab={activeTab}
              onClose={workshopActive ? undefined : close}
              docked={!sheet}
              dockPosition={dockPosition}
              onToggleDock={
                !sheet && activeTab === 'chat'
                  ? () => setDockPreference(dockPosition === 'bottom' ? 'side' : 'bottom')
                  : undefined
              }
            />
            <div className="flex min-h-0 flex-1 flex-col">
              {activeTab === 'chat' && <RecordReturnBar />}
              {activeTab === 'chat' && <AssistantConversation />}
              {activeTab === 'workshop' && (
                <React.Suspense fallback={Spinner}>
                  <WorkshopPanel />
                </React.Suspense>
              )}
              {activeTab === 'bookmarks' && (
                <React.Suspense fallback={Spinner}>
                  <BookmarksPanel />
                </React.Suspense>
              )}
              {activeTab === 'faq' && (
                <React.Suspense fallback={Spinner}>
                  <FaqView />
                </React.Suspense>
              )}
              {activeTab === 'glossary' && (
                <React.Suspense fallback={Spinner}>
                  <GlossaryView />
                </React.Suspense>
              )}
              {activeTab === 'guide' && (
                <React.Suspense fallback={Spinner}>
                  <GuideView />
                </React.Suspense>
              )}
              {activeTab === 'sources' && (
                <React.Suspense fallback={Spinner}>
                  <SourcesView />
                </React.Suspense>
              )}
            </div>
          </motion.div>
        </FocusLock>
      )}
    </AnimatePresence>
  )
}
