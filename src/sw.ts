/// <reference lib="webworker" />
// SPDX-License-Identifier: AGPL-3.0-only
// Custom Service Worker — Workbox PWA caching + Cross-Origin Isolation headers.
// Enables SharedArrayBuffer for WASM threading on GitHub Pages without server-side headers.

import { PrecacheController, cleanupOutdatedCaches } from 'workbox-precaching'
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { isContentHashedWasm, WASM_NETWORK_TIMEOUT_SECONDS } from './utils/wasmCacheRule'
import { isStandaloneDoc as isStandaloneDocPath } from './utils/standaloneDocs'
import { routeEmbedsCrossOriginVideo } from './utils/crossOriginIsolation'

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>
}

// ── Precache ───────────────────────────────────────────────────────────────
const precache = new PrecacheController()
precache.addToCacheList(self.__WB_MANIFEST)

self.addEventListener('install', (event) => {
  self.skipWaiting()
  precache.install(event)
})

self.addEventListener('activate', (event) => {
  precache.activate(event)
  event.waitUntil(Promise.all([self.clients.claim(), cleanupOutdatedCaches()]))
})

// ── Runtime caching strategies ─────────────────────────────────────────────
const dataCache = new StaleWhileRevalidate({
  cacheName: 'data-cache',
  plugins: [new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 7 * 24 * 60 * 60 })],
})

// ── Runtime tiers added 2026-08-07 (Phase 4) ───────────────────────────────
// These three caches hold what used to be precached at install: 13 WASM engines
// (86 MB), 72 infographics (51 MB), and ~700 route chunks (81 MB). None of it is
// needed to render a page, so paying for all of it before the first paint meant a
// ~300 MB / 81-second install that most visits never finished — and until that
// install completed there was NO offline capability at all.
//
// CacheFirst, not StaleWhileRevalidate, for URLs whose file name carries a
// content hash: a cached copy of such a URL is never stale. Fetch once, then it
// is offline-capable for good.
//
// Only CONTENT-HASHED names qualify (see src/utils/wasmCacheRule.ts). Most engines are
// served under a fixed name (/wasm/openssl.wasm, /wasm/strongswan.wasm, …) or
// with a hand-set `?v=`. CacheFirst kept the previous engine for 30 days after a
// release while its loader script (/wasm/*.js, never cached here) was already
// the new one, and a loader and engine from two releases do not fit together.
// Those URLs go network first instead (wasmLatestCache): the browser's own HTTP
// cache still saves the download, and the copy kept here is the offline fallback.
const wasmCache = new CacheFirst({
  cacheName: 'wasm-cache',
  plugins: [new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 30 * 24 * 60 * 60 })],
})

// A separate cache name on purpose: copies of fixed-name engines saved in
// `wasm-cache` by earlier releases are never read again, so they cannot be
// served stale; they expire on their own.
const wasmLatestCache = new NetworkFirst({
  cacheName: 'wasm-latest',
  // A stalled connection uses the saved copy instead of waiting forever.
  networkTimeoutSeconds: WASM_NETWORK_TIMEOUT_SECONDS,
  plugins: [new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 30 * 24 * 60 * 60 })],
})

// Sized for the ~700 route chunks: a visitor who explores widely should not evict
// the chunks for routes they still use. 30 days matches a deploy cadence measured
// in days, and stale entries are unreachable anyway once the hash changes.
const chunkCache = new CacheFirst({
  cacheName: 'chunk-cache',
  plugins: [new ExpirationPlugin({ maxEntries: 400, maxAgeSeconds: 30 * 24 * 60 * 60 })],
})

const imageCache = new CacheFirst({
  cacheName: 'image-cache',
  plugins: [new ExpirationPlugin({ maxEntries: 150, maxAgeSeconds: 30 * 24 * 60 * 60 })],
})

// Country flags (71 small SVGs) are saved when a page first shows one, not at install.
const flagCache = new CacheFirst({
  cacheName: 'flag-cache',
  plugins: [new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 })],
})

// ── Cross-Origin Isolation ─────────────────────────────────────────────────
// Inject COEP:credentialless + COOP:same-origin on every response EXCEPT
// document navigations to Learn lessons that embed a youtube-nocookie.com video
// (`routeEmbedsCrossOriginVideo`), so `window.crossOriginIsolated === true`
// across the app while video lessons can mount third-party YouTube iframes in
// Chrome, Firefox, and Safari without COEP blocking.
// For embed paths, COOP must be unsafe-none to allow postMessage with parent frames.
function withCOIHeaders(response: Response, url?: URL, isDocumentNavigation = false): Response {
  if (!response || response.status === 0) return response
  const headers = new Headers(response.headers)

  const isEmbed = url?.pathname.startsWith('/embed/')
  const omitCoep = isDocumentNavigation && !!url && routeEmbedsCrossOriginVideo(url.pathname)
  if (omitCoep) {
    headers.delete('Cross-Origin-Embedder-Policy')
  } else {
    headers.set('Cross-Origin-Embedder-Policy', 'credentialless')
  }
  headers.set('Cross-Origin-Opener-Policy', isEmbed ? 'unsafe-none' : 'same-origin')

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

// ── App shell, network first ───────────────────────────────────────────────
// How long to wait for the network before showing the precached shell. Offline,
// fetch() fails at once; this bound is for a connection that is up but stalled.
const SHELL_NETWORK_TIMEOUT_MS = 4000

/**
 * The live app shell, or null when it cannot be had in time (offline, stalled
 * connection, HTTP error, or a non-HTML answer). `cache: 'no-cache'` makes the
 * browser revalidate instead of reusing its own copy from the last 10 minutes.
 */
async function fetchFreshShell(): Promise<Response | null> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), SHELL_NETWORK_TIMEOUT_MS)
  try {
    const res = await fetch('/index.html', { cache: 'no-cache', signal: ctrl.signal })
    const type = res.headers.get('content-type') ?? ''
    return res.ok && type.includes('text/html') ? res : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

// ── Fetch handler ──────────────────────────────────────────────────────────
// Single handler: all caching logic + COI headers on every response.
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return

  const url = new URL(request.url)

  event.respondWith(
    (async (): Promise<Response> => {
      // WASM: no longer precached (Phase 4). Precache is still consulted first so
      // that anything a future config DOES precache keeps working, then CacheFirst
      // for content-hashed names and network first for every other name.
      // Covers /pyodide/pyodide.asm.wasm too (Developer tabs, dev-tabs-pkcs11-kmip
      // plan P1) — no separate route needed. Pyodide's non-.wasm assets
      // (pyodide.mjs/.asm.mjs/-lock.json/python_stdlib.zip) deliberately fall
      // through to the network-fallback branch below: the Developer tabs are
      // online-only by design (plan §4, WS-A), so a fetch failure there should
      // surface as "needs a connection", not be masked by a cache.
      if (url.pathname.endsWith('.wasm')) {
        const precachedWasm = await precache.matchPrecache(request)
        if (precachedWasm) return withCOIHeaders(precachedWasm, url)
        const strategy = isContentHashedWasm(url) ? wasmCache : wasmLatestCache
        return withCOIHeaders(await strategy.handle({ event, request }), url)
      }

      // JSON/CSV data: StaleWhileRevalidate
      if (/\/(data|dist)\/.+\.(json|csv)$/.test(url.pathname)) {
        return withCOIHeaders(await dataCache.handle({ event, request }), url)
      }

      // Real pages, not SPA routes (archived proofs, licence notices, the World
      // Globe shown in a frame): exempt from the shell fallback below, which
      // would otherwise answer them with index.html, since a link or a frame
      // load is a navigation and that check runs before the precache lookup.
      // The list and its reasons: src/utils/standaloneDocs.ts.
      const isStandaloneDoc = isStandaloneDocPath(url.pathname)

      // Navigation (SPA): the app shell for all routes. NETWORK FIRST, precache as
      // the offline fallback. Serving the precached shell first meant that right
      // after a release a returning visitor got the PREVIOUS release's page, which
      // then asked for split files the new release had removed ("Failed to fetch
      // dynamically imported module"). The shell is one small file; the boot chunks
      // and everything else it references still come from the precache / runtime
      // caches below, so a page that loads still works offline.
      if (request.mode === 'navigate' && !isStandaloneDoc) {
        const fresh = await fetchFreshShell()
        if (fresh) return withCOIHeaders(fresh, url, true)
        const cached = await precache.matchPrecache('/index.html')
        if (cached) return withCOIHeaders(cached, url, true)
      }

      // Precached static assets (boot JS, CSS, fonts, icons, prerendered HTML)
      const precached = await precache.matchPrecache(request)
      if (precached) return withCOIHeaders(precached, url)

      // Everything below is a deliberate precache MISS.
      //
      // Routing on the miss — rather than on a regex listing the excluded chunks —
      // is what keeps this file from drifting out of sync with vite.config.ts. The
      // config decides what is boot-critical; the worker just asks "was it
      // precached?" and routes the answer. There is no second copy of the rule to
      // maintain, and therefore no way for the two to disagree.
      if (url.origin === self.location.origin) {
        // Route chunks: everything under /assets/*.js that is not a boot chunk.
        if (/^\/assets\/.+\.js$/.test(url.pathname)) {
          return withCOIHeaders(await chunkCache.handle({ event, request }), url)
        }
        // Infographics and other images (the 8 launcher icons ARE precached and
        // were already returned above).
        if (/\.(png|jpe?g|gif|webp|avif)$/i.test(url.pathname)) {
          return withCOIHeaders(await imageCache.handle({ event, request }), url)
        }
        if (/^\/flags\/[a-z]+\.svg$/.test(url.pathname)) {
          return withCOIHeaders(await flagCache.handle({ event, request }), url)
        }
      }

      // Network fallback
      try {
        return withCOIHeaders(await fetch(request), url)
      } catch {
        if (request.mode === 'navigate' && !isStandaloneDoc) {
          const fallback = await precache.matchPrecache('/index.html')
          if (fallback) return withCOIHeaders(fallback, url, true)
        }
        // A proof document that is not cached is genuinely unavailable offline.
        // Handing back the app shell would dress that up as a working page.
        return new Response('Network error', { status: 503 })
      }
    })()
  )
})
