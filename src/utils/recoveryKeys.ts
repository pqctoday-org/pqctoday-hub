// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Names shared by the in-app recovery (updateReload.ts, lazyWithRetry.ts) and
 * index.html's inline recovery script (bootRecovery.ts). Dependency-free, so the
 * Vite config can import it without the app's build-time globals.
 */

/** sessionStorage key for the reload-once marker: JSON `{ url, build, at }`. */
export const UPDATE_RELOAD_KEY = 'hub-update-reload'

/** sessionStorage key of lazyWithRetry's own reload-once flag. */
export const CHUNK_RELOAD_KEY = 'chunk-reload-attempted'

/**
 * Query parameter that makes index.html's inline recovery script remove the
 * service worker and every Cache Storage entry before the app starts
 * (src/utils/bootRecovery.ts). localStorage, where progress and settings live,
 * is left alone.
 */
export const RESET_CACHE_PARAM = 'reset-cache'
