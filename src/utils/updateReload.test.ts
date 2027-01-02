// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  classifyModuleLoadError,
  failingUrlOf,
  hasReloadedForUpdate,
  installPreloadErrorReload,
  isEngineLoadError,
  isModuleLoadError,
  isNetworkFetchError,
  isStaleBuildError,
  LEAVING_WINDOW_MS,
  MODULE_LOAD_ERROR_MESSAGE,
  MODULE_LOAD_ERROR_TITLE,
  reloadOnceForUpdate,
  RESET_CACHE_PARAM,
  resetSavedFilesUrl,
  UPDATE_RELOAD_KEY,
  UPDATE_RELOAD_WINDOW_MS,
} from './updateReload'

let reloads = 0

beforeEach(() => {
  sessionStorage.clear()
  window.dispatchEvent(new Event('pageshow'))
  reloads = 0
  Object.defineProperty(window, 'location', {
    value: { ...window.location, reload: () => reloads++ },
    writable: true,
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const MISSING = new Error(
  'Failed to fetch dynamically imported module: https://www.pqctoday.com/assets/WorkshopOverlayHost-Bt8-dkI5.js'
)

function firePreloadError(error: Error = MISSING): Event {
  const event = new Event('vite:preloadError', { cancelable: true }) as Event & {
    payload?: unknown
  }
  event.payload = error
  window.dispatchEvent(event)
  return event
}

describe('isStaleBuildError', () => {
  it.each([
    'Failed to fetch dynamically imported module: https://x/assets/a.js',
    'error loading dynamically imported module: https://x/assets/a.js',
    'Importing a module script failed.',
    'Loading chunk 12 failed.',
    'Unable to preload CSS for /assets/a.css',
  ])('treats "%s" as a missing split file', (message) => {
    expect(isStaleBuildError(new Error(message))).toBe(true)
  })

  it('does not treat an ordinary error as one', () => {
    expect(isStaleBuildError(new Error('Cannot read properties of undefined'))).toBe(false)
    expect(isStaleBuildError(undefined)).toBe(false)
  })

  it('does not treat a failed data request as a missing split file', () => {
    expect(isStaleBuildError(new TypeError('Failed to fetch'))).toBe(false)
    expect(isStaleBuildError(new Error('Failed to fetch snapshots: drafts=503'))).toBe(false)
    expect(isNetworkFetchError(new TypeError('Failed to fetch'))).toBe(true)
    expect(
      isNetworkFetchError(new Error('Failed to fetch dynamically imported module: https://x/a.js'))
    ).toBe(false)
  })

  it('reads the failing URL out of the message', () => {
    expect(failingUrlOf(MISSING)).toBe(
      'https://www.pqctoday.com/assets/WorkshopOverlayHost-Bt8-dkI5.js'
    )
    expect(failingUrlOf(new Error('nothing here'))).toBe('')
  })

  it('does not misclassify HTTP 500, runtime, or dev-source module errors as stale-build', () => {
    const server500 = new Error(
      'Failed to fetch dynamically imported module: https://www.pqctoday.com/assets/Report-abc123.js (500 Internal Server Error)'
    )
    const status500 = Object.assign(
      new Error(
        'Failed to fetch dynamically imported module: https://www.pqctoday.com/assets/Report-abc123.js'
      ),
      { status: 500 }
    )
    const devSrc = new Error(
      'Failed to fetch dynamically imported module: http://localhost:5173/src/components/Report/ReportView.tsx'
    )
    const runtimeSyntax = new Error(
      'Importing a module script failed: SyntaxError: Unexpected token'
    )

    for (const err of [server500, status500, devSrc, runtimeSyntax]) {
      expect(isStaleBuildError(err)).toBe(false)
      expect(isModuleLoadError(err)).toBe(true)
      expect(classifyModuleLoadError(err)).toBe('module-load')
      // Neutral reload fallback: ErrorBoundary retries via reloadPage() instead of "Still loading an older version".
      expect(isNetworkFetchError(err)).toBe(true)
    }
    expect(classifyModuleLoadError(MISSING)).toBe('stale-build')
    expect(classifyModuleLoadError(new Error('Cannot read properties of undefined'))).toBe('other')
    expect(MODULE_LOAD_ERROR_TITLE).not.toMatch(/older version/i)
    expect(MODULE_LOAD_ERROR_MESSAGE).toMatch(/reload/i)
  })
})

describe('reloadOnceForUpdate', () => {
  it('reloads once and records the failing URL and build', () => {
    expect(reloadOnceForUpdate(MISSING)).toBe(true)
    expect(reloads).toBe(1)
    const marker = JSON.parse(sessionStorage.getItem(UPDATE_RELOAD_KEY) ?? '{}')
    expect(marker.url).toBe('https://www.pqctoday.com/assets/WorkshopOverlayHost-Bt8-dkI5.js')
    expect(typeof marker.at).toBe('number')
    expect('build' in marker).toBe(true)
  })

  it('refuses a second reload within the window (no loop)', () => {
    expect(reloadOnceForUpdate(MISSING)).toBe(true)
    expect(reloadOnceForUpdate(MISSING)).toBe(false)
    expect(reloadOnceForUpdate(new Error('Importing a module script failed.'))).toBe(false)
    expect(reloads).toBe(1)
    expect(hasReloadedForUpdate()).toBe(true)
  })

  it('allows another reload once the window has passed', () => {
    vi.useFakeTimers()
    expect(reloadOnceForUpdate(MISSING)).toBe(true)
    vi.advanceTimersByTime(UPDATE_RELOAD_WINDOW_MS + 1000)
    expect(hasReloadedForUpdate()).toBe(false)
    expect(reloadOnceForUpdate(MISSING)).toBe(true)
    expect(reloads).toBe(2)
  })

  it('does not reload when the marker cannot be stored (a loop could not be stopped)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(reloadOnceForUpdate(MISSING)).toBe(false)
    expect(reloads).toBe(0)
  })

  it('does not reload while offline', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    expect(reloadOnceForUpdate(MISSING)).toBe(false)
    expect(reloads).toBe(0)
  })
})

describe('vite:preloadError listener', () => {
  it('reloads on the first failure and leaves the error for the boundary', () => {
    const remove = installPreloadErrorReload()
    const event = firePreloadError()
    expect(reloads).toBe(1)
    // Not prevented: Vite rethrows, so the route error boundary still sees it.
    expect(event.defaultPrevented).toBe(false)
    remove()
  })

  it('does not reload a second time after the page came back with the same failure', () => {
    const remove = installPreloadErrorReload()
    firePreloadError()
    firePreloadError()
    firePreloadError(new Error('Unable to preload CSS for /assets/x.css'))
    expect(reloads).toBe(1)
    remove()
  })

  it('stops listening once removed', () => {
    const remove = installPreloadErrorReload()
    remove()
    firePreloadError()
    expect(reloads).toBe(0)
  })
})

describe('isEngineLoadError', () => {
  it.each([
    'WebAssembly.instantiate(): expected magic word 00 61 73 6d, found 3c 21 64 6f @+0',
    'WebAssembly.instantiate(): Import #3 "env" "invoke_vii": function import requires a callable',
    'wasm validation error: at offset 4: failed to match magic number',
  ])('treats "%s" as an engine that could not start', (message) => {
    expect(isEngineLoadError(new Error(message))).toBe(true)
  })

  it('recognises WebAssembly CompileError and LinkError by name', () => {
    for (const name of ['CompileError', 'LinkError']) {
      const e = new Error('x')
      e.name = name
      expect(isEngineLoadError(e)).toBe(true)
    }
  })

  it("does not treat an engine's own abort, a split file or a data request as one", () => {
    expect(isEngineLoadError(new Error('Aborted(Assertion failed)'))).toBe(false)
    expect(isEngineLoadError(MISSING)).toBe(false)
    expect(isEngineLoadError(new Error('Failed to fetch'))).toBe(false)
  })
})

describe('resetSavedFilesUrl', () => {
  it('adds the reset parameter and keeps path, query and hash', () => {
    expect(resetSavedFilesUrl('https://www.pqctoday.com/playground?alg=ml-kem#run')).toBe(
      `/playground?alg=ml-kem&${RESET_CACHE_PARAM}=1#run`
    )
    expect(resetSavedFilesUrl('https://www.pqctoday.com/')).toBe(`/?${RESET_CACHE_PARAM}=1`)
  })
})

describe('while the visitor is leaving the page', () => {
  it('does not reload for files the browser cut off, and recovers if the page stays', () => {
    vi.useFakeTimers()
    window.dispatchEvent(new Event('beforeunload'))
    expect(reloadOnceForUpdate(MISSING)).toBe(false)
    expect(reloads).toBe(0)
    // The one allowed reload is not used up.
    expect(sessionStorage.getItem(UPDATE_RELOAD_KEY)).toBeNull()

    vi.advanceTimersByTime(LEAVING_WINDOW_MS)
    expect(reloadOnceForUpdate(MISSING)).toBe(true)
    expect(reloads).toBe(1)
  })

  it('works again at once when Back or Forward brings the page back', () => {
    window.dispatchEvent(new Event('beforeunload'))
    window.dispatchEvent(new Event('pageshow'))
    expect(reloadOnceForUpdate(MISSING)).toBe(true)
  })
})
