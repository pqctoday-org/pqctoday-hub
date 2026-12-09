// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BOOT_FALLBACK_ID,
  BOOT_FALLBACK_MESSAGE,
  BOOT_FALLBACK_OFFLINE_NOTE,
  BOOT_RECOVERY_PLACEHOLDER,
  BOOT_WATCHDOG_MS,
  BOOTED_FLAG,
  bootRecoveryInlineScript,
  injectBootRecovery,
  isResetting,
  markBooted,
  RESETTING_FLAG,
} from './bootRecovery'
import { COI_GUARD_PLACEHOLDER, COI_RELOAD_KEY, coiInlineGuardScript } from './crossOriginIsolation'
import { CHUNK_RELOAD_KEY, RESET_CACHE_PARAM, UPDATE_RELOAD_KEY } from './updateReload'

let replaced: string[] = []
let reloads = 0
let unregistered = 0
let deletedCaches: string[] = []
/** Listeners the snippet added (type, listener, capture), removed after each test. */
const added: [string, EventListenerOrEventListenerObject, boolean][] = []
/** The window's ad-hoc flags. */
const flags = window as unknown as Record<string, unknown>

function setLocation(pathname: string, search: string, hash = '') {
  Object.defineProperty(window, 'location', {
    value: {
      pathname,
      search,
      hash,
      replace: (url: string) => replaced.push(url),
      reload: () => reloads++,
    },
    writable: true,
    configurable: true,
  })
}

/** Run the generated snippet the way index.html does. */
function runInlineScript() {
  new Function(bootRecoveryInlineScript())()
}

/** Let the reset's promise chain settle. */
async function settle() {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

beforeEach(() => {
  replaced = []
  reloads = 0
  unregistered = 0
  deletedCaches = []
  sessionStorage.clear()
  localStorage.clear()
  const original = window.addEventListener.bind(window)
  vi.spyOn(window, 'addEventListener').mockImplementation((type, listener, options) => {
    if (listener) {
      added.push([type, listener, typeof options === 'boolean' ? options : !!options?.capture])
    }
    original(type, listener, options)
  })
  Object.defineProperty(navigator, 'serviceWorker', {
    value: {
      getRegistrations: () =>
        Promise.resolve([
          { unregister: () => Promise.resolve(++unregistered > 0) },
          { unregister: () => Promise.resolve(++unregistered > 0) },
        ]),
    },
    configurable: true,
  })
  ;(window as unknown as { caches: unknown }).caches = {
    keys: () => Promise.resolve(['workbox-precache-v2', 'chunk-cache', 'wasm-cache']),
    delete: (k: string) => {
      deletedCaches.push(k)
      return Promise.resolve(true)
    },
  }
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  for (const [type, listener, capture] of added.splice(0))
    window.removeEventListener(type, listener, capture)
  delete flags[BOOTED_FLAG]
  delete flags[RESETTING_FLAG]
  document.querySelectorAll(`#${BOOT_FALLBACK_ID}`).forEach((el) => el.remove())
})

describe('reset (?reset-cache=1)', () => {
  it('removes the worker and every saved cache, keeps progress, and reloads the same page', async () => {
    setLocation('/learn/pqc-101', `?tab=learn&${RESET_CACHE_PARAM}=1`, '#quiz')
    localStorage.setItem('pqc-learning-progress', '{"done":3}')
    for (const k of [UPDATE_RELOAD_KEY, CHUNK_RELOAD_KEY, COI_RELOAD_KEY])
      sessionStorage.setItem(k, '1')

    runInlineScript()
    expect(isResetting()).toBe(true)
    await settle()

    expect(unregistered).toBe(2)
    expect(deletedCaches).toEqual(['workbox-precache-v2', 'chunk-cache', 'wasm-cache'])
    // The reload-once markers are cleared, so the fresh page gets its one retry again.
    for (const k of [UPDATE_RELOAD_KEY, CHUNK_RELOAD_KEY, COI_RELOAD_KEY])
      expect(sessionStorage.getItem(k)).toBeNull()
    expect(localStorage.getItem('pqc-learning-progress')).toBe('{"done":3}')
    // Same page, without the parameter: no reset loop.
    expect(replaced).toEqual(['/learn/pqc-101?tab=learn#quiz'])
  })

  it('still reloads the page when the browser never answers', async () => {
    vi.useFakeTimers()
    setLocation('/', `?${RESET_CACHE_PARAM}=1`)
    Object.defineProperty(navigator, 'serviceWorker', {
      value: { getRegistrations: () => new Promise(() => {}) },
      configurable: true,
    })
    runInlineScript()
    expect(replaced).toEqual([])
    vi.advanceTimersByTime(8_000)
    expect(replaced).toEqual(['/'])
  })

  it('works where the browser has no service worker or Cache Storage', async () => {
    setLocation('/', `?${RESET_CACHE_PARAM}=1`)
    Object.defineProperty(navigator, 'serviceWorker', { value: undefined, configurable: true })
    delete (window as unknown as { caches?: unknown }).caches
    runInlineScript()
    await settle()
    expect(replaced).toEqual(['/'])
  })

  it('removes nothing offline, where the saved files are the only working copy', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    setLocation('/learn', `?${RESET_CACHE_PARAM}=1`)
    sessionStorage.setItem(UPDATE_RELOAD_KEY, '1')
    runInlineScript()
    await settle()
    expect(unregistered).toBe(0)
    expect(deletedCaches).toEqual([])
    expect(sessionStorage.getItem(UPDATE_RELOAD_KEY)).toBe('1')
    expect(replaced).toEqual(['/learn'])
  })

  it('makes the cross-origin guard stand down, so it cannot reload during a reset', () => {
    expect(coiInlineGuardScript()).toContain(`if (window.${RESETTING_FLAG}) return;`)
  })
})

describe('boot check', () => {
  it('shows Reload and Reset when the app has not started in time', () => {
    vi.useFakeTimers()
    setLocation('/timeline', '?region=eu', '#2030')
    runInlineScript()
    expect(document.getElementById(BOOT_FALLBACK_ID)).toBeNull()
    vi.advanceTimersByTime(BOOT_WATCHDOG_MS)
    const box = document.getElementById(BOOT_FALLBACK_ID)
    expect(box?.getAttribute('role')).toBe('alert')
    expect(box?.textContent).toContain(BOOT_FALLBACK_MESSAGE)
    const reset = box?.querySelector('a')
    expect(reset?.getAttribute('href')).toBe(`/timeline?region=eu&${RESET_CACHE_PARAM}=1#2030`)
    box?.querySelector('button')?.click()
    expect(reloads).toBe(1)
  })

  it('offline, offers Reload only and says to reconnect', () => {
    vi.useFakeTimers()
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    setLocation('/', '')
    runInlineScript()
    vi.advanceTimersByTime(BOOT_WATCHDOG_MS)
    const box = document.getElementById(BOOT_FALLBACK_ID)
    expect(box?.textContent).toContain(BOOT_FALLBACK_OFFLINE_NOTE)
    expect(box?.querySelector('a')).toBeNull()
    expect(box?.querySelector('button')?.textContent).toBe('Reload')
  })

  it('stays quiet when the app starts, and markBooted removes a banner a slow start left', () => {
    vi.useFakeTimers()
    setLocation('/', '')
    runInlineScript()
    markBooted()
    vi.advanceTimersByTime(BOOT_WATCHDOG_MS)
    expect(document.getElementById(BOOT_FALLBACK_ID)).toBeNull()

    delete flags[BOOTED_FLAG]
    runInlineScript()
    vi.advanceTimersByTime(BOOT_WATCHDOG_MS)
    expect(document.getElementById(BOOT_FALLBACK_ID)).not.toBeNull()
    markBooted()
    expect(document.getElementById(BOOT_FALLBACK_ID)).toBeNull()
  })

  it('shows the banner at once when the entry script fails to load', () => {
    setLocation('/', '')
    runInlineScript()
    const script = document.createElement('script')
    script.setAttribute('type', 'module')
    document.head.appendChild(script)
    script.dispatchEvent(new Event('error'))
    expect(document.getElementById(BOOT_FALLBACK_ID)).not.toBeNull()
    script.remove()
  })

  it('ignores errors from other elements', () => {
    setLocation('/', '')
    runInlineScript()
    const img = document.createElement('img')
    document.body.appendChild(img)
    img.dispatchEvent(new Event('error'))
    expect(document.getElementById(BOOT_FALLBACK_ID)).toBeNull()
    img.remove()
  })
})

describe('index.html', () => {
  const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8')

  it('carries the placeholder, before the cross-origin guard', () => {
    const at = html.indexOf(BOOT_RECOVERY_PLACEHOLDER)
    expect(at).toBeGreaterThan(-1)
    expect(at).toBeLessThan(html.indexOf(COI_GUARD_PLACEHOLDER))
    expect(injectBootRecovery(html)).not.toContain(BOOT_RECOVERY_PLACEHOLDER)
  })

  it('refuses to build without the placeholder', () => {
    expect(() => injectBootRecovery('<html></html>')).toThrow(BOOT_RECOVERY_PLACEHOLDER)
  })
})
