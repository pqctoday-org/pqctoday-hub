// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { isNativeApp } from '@/embed/platform'
import {
  clearVideoDropKeys,
  COI_RELOAD_KEY,
  isolationNavigationAction,
  routeEmbedsCrossOriginVideo,
} from '@/utils/crossOriginIsolation'

function readTried(): boolean {
  try {
    return !!sessionStorage.getItem(COI_RELOAD_KEY)
  } catch {
    return true // storage blocked: never risk a navigation loop
  }
}

/**
 * The in-app half of the cross-origin-isolation rule (see
 * src/utils/crossOriginIsolation.ts). index.html only reloads a page that was
 * LOADED on a route needing SharedArrayBuffer; a reader who starts on, say,
 * /threats and then clicks through to /playground arrives by client-side
 * navigation in a document that is not isolated. This turns that one
 * navigation into a full page load of the same URL — which the service worker
 * serves with COOP/COEP — at most once per session.
 */
const fullPageNavigate = (url: string) => window.location.assign(url)

export function CrossOriginIsolationGuard({
  navigateTo = fullPageNavigate,
}: {
  /** Full-page navigation (injectable for tests; jsdom has no real one). */
  navigateTo?: (url: string) => void
}) {
  const location = useLocation()
  useEffect(() => {
    // The native (Capacitor) shell registers no service worker to isolate it.
    if (isNativeApp()) return
    const onVideoLesson = routeEmbedsCrossOriginVideo(location.pathname)
    // Chrome also hands the tool page the lesson's own flag back, which would
    // keep the lesson's next visit isolated and its player blocked.
    if (!onVideoLesson) clearVideoDropKeys()
    // Once a document successfully reaches cross-origin isolation, reset the
    // loop-guard flag so a later visit to an unisolated Learn video route can
    // still re-isolate when navigating back into /playground or /simulation.
    // A video lesson is loaded without isolation on purpose, and Chrome hands
    // that new document the flag's old value back, so reset it there too: being
    // unisolated on that route does not mean an attempt failed. This cannot loop,
    // because a video route never asks for isolation itself.
    if (window.crossOriginIsolated === true || onVideoLesson) {
      try {
        sessionStorage.removeItem(COI_RELOAD_KEY)
      } catch {
        // storage blocked: ignore
      }
      return
    }
    const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined
    const action = isolationNavigationAction({
      pathname: location.pathname,
      crossOriginIsolated:
        typeof window.crossOriginIsolated === 'boolean' ? window.crossOriginIsolated : undefined,
      hasServiceWorker: !!sw,
      hasController: !!sw?.controller,
      alreadyTried: readTried(),
    })
    if (action === 'none') return
    if (action === 'navigate-and-mark') {
      try {
        sessionStorage.setItem(COI_RELOAD_KEY, '1')
      } catch {
        return // can't record the attempt → don't risk looping
      }
    }
    navigateTo(`${location.pathname}${location.search}${location.hash}`)
  }, [location.pathname, location.search, location.hash, navigateTo])
  return null
}
