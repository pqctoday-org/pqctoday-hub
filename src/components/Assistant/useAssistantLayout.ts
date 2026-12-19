// SPDX-License-Identifier: AGPL-3.0-only
import { useContext, useEffect, useState, type CSSProperties } from 'react'
import { UNSAFE_LocationContext } from 'react-router'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import {
  ASSISTANT_WIDTH_MAX,
  ASSISTANT_WIDTH_MIN,
  ASSISTANT_WIDTH_STEP,
  automaticWidth,
  clampWidth,
  maxWidthFor,
  useAssistantWidthStore,
} from '@/store/useAssistantWidthStore'
import { ASSISTANT_BOTTOM_DEFAULT, useShellChromeStore } from '@/store/useShellChromeStore'
import type { RightPanelTab } from '@/types/HistoryTypes'
import { isWorkbenchRoute, prefersBottomWorkbench } from './workbenchRoutes'

/** Width below which the Hub itself gets the full-screen sheet (the `lg` breakpoint). */
const SHEET_QUERY = '(max-width: 1023px)'
/** Embedded pages keep the docked drawer down to a phone's width. */
const SHEET_QUERY_EMBEDDED = '(max-width: 639px)'

function useNarrowViewport(query: string): boolean {
  const [narrow, setNarrow] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(query).matches
  )
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia(query)
    const handler = (e: MediaQueryListEvent) => setNarrow(e.matches)
    mq.addEventListener?.('change', handler)
    return () => mq.removeEventListener?.('change', handler)
  }, [query])
  return narrow
}

/**
 * `docked`: the drawer beside the page, which stays usable (no focus lock).
 * `sheet`: the full-screen sheet of the phone and the tablet, which holds focus until closed.
 */
export function useAssistantLayout(): 'docked' | 'sheet' {
  const mobileShell = useIsMobileShell()
  const embedded = useIsEmbedded()
  const narrow = useNarrowViewport(embedded ? SHEET_QUERY_EMBEDDED : SHEET_QUERY)
  return mobileShell || narrow ? 'sheet' : 'docked'
}

function useWindowWidth(): number {
  const [width, setWidth] = useState(() =>
    typeof window === 'undefined' ? 1440 : window.innerWidth
  )
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return width
}

/** The path of the page: the router's when there is one, else the address bar's. */
function usePathname(): string {
  const router = useContext(UNSAFE_LocationContext)
  if (router) return router.location.pathname
  return typeof window === 'undefined' ? '/' : window.location.pathname
}

/** What the width control needs: the width now, its limits in this window, and the ways to change it. */
export function useAssistantWidth() {
  const viewport = useWindowWidth()
  const workbench = isWorkbenchRoute(usePathname())
  const stored = useAssistantWidthStore((s) => s.width)
  const setWidth = useAssistantWidthStore((s) => s.setWidth)
  const reset = useAssistantWidthStore((s) => s.reset)
  const width = stored === null ? automaticWidth(viewport, workbench) : clampWidth(stored, viewport)
  return {
    width,
    min: ASSISTANT_WIDTH_MIN,
    max: Math.min(ASSISTANT_WIDTH_MAX, maxWidthFor(viewport)),
    setWidth,
    // one step from the width shown now (which on a Workbench route is the narrower automatic one)
    wider: () => setWidth(width + ASSISTANT_WIDTH_STEP),
    narrower: () => setWidth(width - ASSISTANT_WIDTH_STEP),
    reset,
  }
}

/** The docked drawer's width in pixels: the learner's choice, else 520 on a wide window and 400 on a narrower one (400 below 1,440 px on a Workbench route). */
export function useAssistantDrawerWidth(): number {
  return useAssistantWidth().width
}

/**
 * Adaptive Assistant dock mode (`A · side` vs `C · bottom`):
 * On desktop (`layout === 'docked'`) for the Assistant (`activeTab === 'chat'`), defaults to `'bottom'`
 * on wide lab/workbench routes and `'side'` on reading/directory/home routes, unless the user explicitly toggled Side ↔ Bottom.
 */
export function useAssistantDockPosition(
  layout: 'docked' | 'sheet',
  activeTab: RightPanelTab
): 'side' | 'bottom' {
  const pathname = usePathname()
  const preference = useShellChromeStore((s) => s.assistantDockPreference)
  if (layout === 'sheet' || activeTab !== 'chat') return 'side'
  if (preference === 'side') return 'side'
  if (preference === 'bottom') return 'bottom'
  return prefersBottomWorkbench(pathname) ? 'bottom' : 'side'
}

/**
 * Page padding that keeps the page usable beside a docked side drawer or above a bottom workbench.
 */
export function drawerPaddingStyle(
  isOpen: boolean,
  layout: 'docked' | 'sheet',
  tab: RightPanelTab,
  width: number,
  dockPosition: 'side' | 'bottom' = 'side',
  bottomHeight: number = ASSISTANT_BOTTOM_DEFAULT
): CSSProperties | undefined {
  if (!isOpen || layout === 'sheet' || tab === 'workshop') return undefined
  if (dockPosition === 'bottom' && tab === 'chat') {
    return { paddingBottom: bottomHeight }
  }
  return { paddingRight: width }
}

/** The workshop's own padding: a class, so the style scanner sees it. */
export function drawerPaddingClass(
  isOpen: boolean,
  layout: 'docked' | 'sheet',
  tab: RightPanelTab
): string {
  return isOpen && layout === 'docked' && tab === 'workshop' ? 'sm:pr-[40vw]' : ''
}
