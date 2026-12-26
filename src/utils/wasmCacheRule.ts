// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Which WebAssembly URLs the service worker (src/sw.ts) may serve cache-first.
 *
 * Only a URL whose FILE NAME identifies the bytes: Vite's hashed output under
 * /assets/, or a name carrying a long hex digest (lms.<sha256>.wasm). A cached
 * copy of such a URL can never be stale. A fixed name (/wasm/openssl.wasm) or a
 * `?v=` query set by hand does not qualify: those go network first, so an engine
 * and its loader script cannot come from two different releases.
 */
export function isContentHashedWasm(url: URL): boolean {
  return /^\/assets\//.test(url.pathname) || /\.[0-9a-f]{16,}\.wasm$/i.test(url.pathname)
}

/**
 * How long the network-first engine route waits for the server to start
 * answering before it uses the saved copy. The download itself is not timed:
 * the bound only covers a stalled connection, where the saved engine is better
 * than a page that waits forever.
 */
export const WASM_NETWORK_TIMEOUT_SECONDS = 10
