// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Recovery from a split file that no longer exists.
 *
 * Right after a release, a visitor can hold the previous release's page while the
 * server already has the new release. The old page then asks for a lazily loaded
 * file the new release removed, and the server answers with an HTML 404. Reloading
 * fetches the new page, which asks for files that exist.
 *
 * This module owns the single "reload once" guard for that situation, shared by
 * the `vite:preloadError` listener, the route error boundary and `lazyWithRetry`.
 * One session-scoped marker means at most one reload per failure window, so a
 * file that is missing for a reason a reload cannot fix shows the message instead
 * of looping.
 */

import { RESET_CACHE_PARAM, UPDATE_RELOAD_KEY } from './recoveryKeys'

export const UPDATED_MESSAGE = 'The Hub was updated. Reload to get the new version.'
export const OFFLINE_MESSAGE =
  'This page is not saved on this device yet. Reconnect, then reload to open it.'

/** Shown when the reload did not help: files saved by an older release are still in use. */
export const STILL_OLD_TITLE = 'Still loading an older version'
export const STILL_OLD_MESSAGE =
  'Your browser is still using files saved from an older version of PQC Today. Reset the saved files to load the current version. Your progress and settings are kept.'
/** Neutral reload fallback when a module fails to load for a non-stale reason (e.g. HTTP 500 or runtime error). */
export const MODULE_LOAD_ERROR_TITLE = 'This page could not finish loading'
export const MODULE_LOAD_ERROR_MESSAGE =
  'A required page module failed to load. Reload the page to try again. Your progress and settings are kept.'
/** Shown when an in-browser engine (WebAssembly) could not start. */
export const ENGINE_LOAD_TITLE = 'A tool engine could not start'
export const ENGINE_LOAD_MESSAGE =
  'This often happens when your browser kept an engine file from an older version of PQC Today. Reset the saved files to load the current version. Your progress and settings are kept.'
/** Last-resort steps, for when the reset did not help either. */
export const MANUAL_REFRESH_STEPS = [
  'Force a full refresh: Ctrl+Shift+R on Windows or Linux, Cmd+Shift+R on a Mac (Safari: Cmd+Option+R).',
  'On a phone or tablet, close the tab, then open pqctoday.com again.',
  "Clearing this site's data in your browser settings also works, but it deletes your saved progress and settings.",
] as const

export { CHUNK_RELOAD_KEY, RESET_CACHE_PARAM, UPDATE_RELOAD_KEY } from './recoveryKeys'

/** A second reload within this window is refused; the message is shown instead. */
export const UPDATE_RELOAD_WINDOW_MS = 5 * 60 * 1000

interface Marker {
  url: string
  build: string
  at: number
}

/** Identifies the build this page was served from. */
export function currentBuildId(): string {
  if (typeof __BUILD_COMMIT__ === 'string' && __BUILD_COMMIT__) return __BUILD_COMMIT__
  if (typeof __BUILD_TIMESTAMP__ === 'string') return __BUILD_TIMESTAMP__
  return ''
}

const SERVER_OR_RUNTIME_ERROR_RE =
  /\b(50[0-4]|5\d\d)\b|internal server error|bad gateway|service unavailable|gateway timeout|syntaxerror|referenceerror|rangeerror|evalerror|unexpected token|unexpected end of|err_connection|err_aborted|err_blocked|err_timed_out|err_network|\bcors\b/i

const NON_CHUNK_PATH_RE = /\/(src|@vite|@fs|api)\//i

function httpStatusOf(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null
  const record = error as { status?: unknown; statusCode?: unknown }
  if (typeof record.status === 'number') return record.status
  if (typeof record.statusCode === 'number') return record.statusCode
  return null
}

/** True when the error matches browser wording for a failed dynamic module / chunk load. */
export function isModuleLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  const msg = message.toLowerCase()
  return (
    msg.includes('dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('loading chunk') ||
    msg.includes('loading css chunk') ||
    msg.includes('unable to preload css')
  )
}

/**
 * Browser wording for "a split file could not be loaded" (Chrome, Firefox, Safari,
 * Vite CSS). A bare "Failed to fetch" is NOT one: that is any failed network
 * request (a data file, a sample download), and a new release is not its cause.
 *
 * Generic HTTP 5xx server failures, network/CORS aborts, dev-source/API paths, and
 * runtime syntax/reference errors inside a module are also NOT stale-build errors —
 * misclassifying them as "Still loading an older version" misleads fresh-browser
 * visitors when the server or module itself threw.
 */
export function isStaleBuildError(error: unknown): boolean {
  if (!isModuleLoadError(error)) return false
  const status = httpStatusOf(error)
  if (status !== null && status !== 404) return false

  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  if (SERVER_OR_RUNTIME_ERROR_RE.test(message)) return false

  const url = failingUrlOf(error)
  if (url && NON_CHUNK_PATH_RE.test(url)) return false

  return true
}

export type ModuleLoadErrorKind = 'stale-build' | 'module-load' | 'other'

/** Classifies an error as a stale-build chunk mismatch, another module load failure, or other. */
export function classifyModuleLoadError(error: unknown): ModuleLoadErrorKind {
  if (isStaleBuildError(error)) return 'stale-build'
  if (isModuleLoadError(error)) return 'module-load'
  return 'other'
}

/**
 * A WebAssembly engine that could not be compiled or linked. The usual cause on
 * this site is an engine file and its loader script from two different releases,
 * which a reload alone may not fix while the old file is still saved, hence the
 * reset. Deliberately narrow: an engine's own runtime abort is not one of these.
 */
export function isEngineLoadError(error: unknown): boolean {
  if (error instanceof Error && (error.name === 'CompileError' || error.name === 'LinkError'))
    return true
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  const msg = message.toLowerCase()
  return (
    msg.includes('expected magic word') ||
    msg.includes('webassembly.instantiate') ||
    msg.includes('webassembly.compile') ||
    msg.includes('wasm validation error')
  )
}

/** A failed network or non-stale module load request: retrying needs a fresh page load. */
export function isNetworkFetchError(error: unknown): boolean {
  if (isStaleBuildError(error)) return false
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  return message.toLowerCase().includes('failed to fetch') || isModuleLoadError(error)
}

/** The URL named by a load failure, when the message carries one. */
export function failingUrlOf(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  const m = message.match(/https?:\/\/[^\s"')]+/)
  return m ? m[0] : ''
}

function readMarker(): Marker | null {
  try {
    const raw = sessionStorage.getItem(UPDATE_RELOAD_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Marker>
    if (typeof parsed.at !== 'number') return { url: '', build: '', at: 0 }
    return { url: parsed.url ?? '', build: parsed.build ?? '', at: parsed.at }
  } catch {
    return null
  }
}

/** True when a reload for an update has already been made in this window. */
export function hasReloadedForUpdate(now: number = Date.now()): boolean {
  const marker = readMarker()
  return !!marker && now - marker.at < UPDATE_RELOAD_WINDOW_MS
}

/** How long after the browser starts to leave a page its cut-off downloads are expected. */
export const LEAVING_WINDOW_MS = 5 * 1000

let leavingSince: number | null = null

if (typeof window !== 'undefined') {
  // Leaving is a moment, not a state: a download link or a cancelled navigation also fires
  // `beforeunload` and the page lives on, so the mark expires by itself.
  window.addEventListener('beforeunload', () => {
    leavingSince = Date.now()
  })
  window.addEventListener('pageshow', () => {
    leavingSince = null
  })
}

/** True when the browser has just started to leave this page. */
function isLeavingPage(now: number = Date.now()): boolean {
  return leavingSince !== null && now - leavingSince < LEAVING_WINDOW_MS
}

/**
 * Reload the page once for a failed split-file load.
 *
 * Returns true when it started a reload. Returns false when the guard refuses (a
 * reload was already made in this window, or the marker cannot be stored, which
 * would make a loop impossible to stop), when the browser is offline, where a
 * reload cannot fetch anything new, and when the visitor is already leaving: the
 * browser cuts off files still loading, and a reload would cancel their Back or link.
 */
export function reloadOnceForUpdate(error?: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false
  if (isLeavingPage()) return false
  if (hasReloadedForUpdate()) return false
  try {
    const marker: Marker = { url: failingUrlOf(error), build: currentBuildId(), at: Date.now() }
    sessionStorage.setItem(UPDATE_RELOAD_KEY, JSON.stringify(marker))
    if (sessionStorage.getItem(UPDATE_RELOAD_KEY) === null) return false
  } catch {
    return false
  }
  window.location.reload()
  return true
}

/** A real reload of the page, asking the server for the document again. */
export function reloadPage(): void {
  window.location.reload()
}

/** This page's address with the reset parameter added (path, other parameters and hash kept). */
export function resetSavedFilesUrl(href: string = window.location.href): string {
  const url = new URL(href)
  url.searchParams.set(RESET_CACHE_PARAM, '1')
  return url.pathname + url.search + url.hash
}

/**
 * Remove the saved files (service worker and Cache Storage) and load the current
 * version of this page. The work is done by index.html's inline recovery script,
 * so the same reset also works when the app itself cannot start.
 */
export function resetSavedFiles(): void {
  window.location.assign(resetSavedFilesUrl())
}

/** Short form of the build id for people to quote: 7 characters of a commit. */
export function shortBuildId(): string {
  const id = currentBuildId()
  return /^[0-9a-f]{40}$/i.test(id) ? id.slice(0, 7) : id
}

/**
 * Listen for Vite's `vite:preloadError`, fired when a lazily loaded file (or the
 * styles it needs) cannot be fetched. The first one reloads the page; the event is
 * left alone so the original error still reaches the route error boundary, which
 * shows the message if the reload did not help.
 */
export function installPreloadErrorReload(target: Window = window): () => void {
  const onError = (event: Event) => {
    reloadOnceForUpdate((event as Event & { payload?: unknown }).payload)
  }
  target.addEventListener('vite:preloadError', onError)
  return () => target.removeEventListener('vite:preloadError', onError)
}
