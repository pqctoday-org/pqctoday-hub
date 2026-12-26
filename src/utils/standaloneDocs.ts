// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Addresses that are REAL pages, not routes of the app. The service worker (src/sw.ts) must not
 * answer them with the app's start page: a link to one, or a frame that loads one, is a navigation,
 * and the worker answers navigations with index.html before it looks anything else up.
 *
 * - /migrate-proofs/*.html: archived proof documents.
 * - /licenses/: the generated licence notices.
 * - /world/*.html: the World pages the app shows in a frame (the Globe, world/globe.html). Answered
 *   with the start page, the frame showed the app's "Page not found" to every visitor the worker
 *   controlled (4.238.0, fixed in 4.238.1).
 */
export function isStandaloneDoc(pathname: string): boolean {
  return (
    /^\/migrate-proofs\/.+\.html$/.test(pathname) ||
    /^\/licenses(\/|$)/.test(pathname) ||
    /^\/world\/.+\.html$/.test(pathname)
  )
}
