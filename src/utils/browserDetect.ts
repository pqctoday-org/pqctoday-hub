// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Runtime browser detection for the VPN simulator. (The SSH simulator has no such gate: its
 * single-threaded OpenSSH worker runs in Firefox and WebKit too.)
 *
 * The strongSwan WASM + cross-Worker KEM handshake + SharedArrayBuffer (sab-optional)
 * workers were all engineered and tested on Chromium (Chrome, Edge,
 * Brave, Opera, Arc). Safari and Firefox have divergent support for:
 *   - `SharedArrayBuffer` gating by COEP/COOP headers (works but with (sab-optional)
 *     different quirks)
 *   - `Atomics.waitAsync`
 *   - `importScripts` inside module workers
 *   - Emscripten's MODULARIZE / ASYNCIFY runtime behaviour
 *
 * Rather than adopt a maintenance burden we can't verify, we detect
 * non-Chromium browsers and disable the live crypto buttons. The
 * panel's educational content still renders — only the buttons that
 * actually run WASM handshakes are gated.
 */

export interface BrowserSupport {
  /** True if we consider the current browser supported for live crypto. */
  supported: boolean
  /** Short label for UI ("Chromium", "Firefox", "Safari", "Unknown"). */
  name: string
  /** Per-user-agent reason shown in tooltips / banners. */
  reason?: string
  /** True on iOS/iPadOS, where Apple requires every browser (including
   * "Chrome" and "Edge" for iOS) to run on WebKit — so "switch browsers"
   * is not an available fix on this device, unlike on desktop/Android. */
  isIOS?: boolean
}

/** Pure detection, safe to call in SSR/non-browser environments. */
export function detectBrowser(userAgent?: string): BrowserSupport {
  const ua =
    userAgent ??
    (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
      ? navigator.userAgent
      : '')

  if (!ua) {
    // No UA string available (SSR, early render) — default to supported so
    // the panel doesn't flash a banner before hydration; runtime re-render
    // on the client will correct any mismatch.
    return { supported: true, name: 'Unknown' }
  }

  // iOS Safari-in-disguise: Chrome/Edge/Firefox for iOS all report their own
  // brand token (CriOS/, EdgiOS/, FxiOS/) but are WebKit underneath, same
  // engine limits as Safari. Detect the platform first so the messaging
  // below can be honest about there being no "switch browsers" fix here.
  const isIOS = /\b(iPhone|iPad|iPod)\b/.test(ua) || /\bCriOS\/|\bEdgiOS\/|\bFxiOS\//.test(ua)

  // Headless Chromium (Playwright, Puppeteer, CI) reports "HeadlessChrome/<ver>"
  // with no word boundary before "Chrome/", so match that token explicitly.
  const hasChromeToken = /(?:\b|Headless)Chrome\//.test(ua)
  const isChromiumLike =
    hasChromeToken || /\bEdg\//.test(ua) || /\bOPR\//.test(ua) || /\bBrave\//.test(ua)
  const isFirefox = /\bFirefox\//.test(ua)
  // Safari UA contains "Safari" but also "Version/XX.Y" and *not* "Chrome"
  // (every Chromium UA, headless included, also carries "Safari/537.36").
  const isSafari = /\bSafari\//.test(ua) && !hasChromeToken

  if (isIOS) {
    return {
      supported: false,
      name: 'iOS',
      isIOS: true,
      reason:
        'This live simulation needs browser-engine features (SharedArrayBuffer + WASM threads) that WebKit does not yet support — and Apple requires every browser on iPhone/iPad, including Chrome and Edge, to run on WebKit. There is no in-browser fix on this device; the walkthrough below still covers the same handshake step by step. On a desktop browser (Chrome, Edge, or Brave), the live version works.', // sab-optional: message text
    }
  }

  if (isChromiumLike) {
    return { supported: true, name: 'Chromium' }
  }
  if (isFirefox) {
    return {
      supported: false,
      name: 'Firefox',
      reason:
        'Firefox has divergent SharedArrayBuffer + COEP/COOP behaviour that we have not verified against the strongSwan WASM build. Please use Chrome, Edge, or Brave.', // sab-optional: message text
    }
  }
  if (isSafari) {
    return {
      supported: false,
      name: 'Safari',
      reason:
        'Safari does not currently support the full COEP/COOP + Worker + WASM ASYNCIFY combination the simulator relies on. Please use Chrome, Edge, or Brave.',
    }
  }
  return {
    supported: false,
    name: 'Unknown',
    reason:
      'We could not identify a Chromium-family browser in your user agent. The simulator is verified on Chrome, Edge, and Brave.',
  }
}
