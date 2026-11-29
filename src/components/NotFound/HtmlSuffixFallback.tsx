// SPDX-License-Identifier: AGPL-3.0-only
import { Navigate, useLocation } from 'react-router'
import { NotFoundView } from './NotFoundView'

/**
 * Maps a static prerendered `.html` path back to its extensionless SPA route.
 * Returns `null` when the path has no `.html` suffix or is `/404.html`.
 */
export function stripHtmlSuffix(pathname: string): string | null {
  const lower = pathname.toLowerCase()
  if (!lower.endsWith('.html') || lower === '/404.html') return null
  if (lower === '/index.html') return '/'
  if (lower.endsWith('/index.html')) {
    return pathname.slice(0, -'/index.html'.length) || '/'
  }
  return pathname.slice(0, -'.html'.length) || '/'
}

/**
 * Catch-all route handler: redirects prerendered `*.html` URLs (such as `/changelog.html`)
 * to their extensionless SPA routes while rendering `NotFoundView` for truly unknown paths.
 */
export function HtmlSuffixFallback() {
  const { pathname, search, hash } = useLocation()
  const target = stripHtmlSuffix(pathname)
  if (target) {
    return <Navigate to={`${target}${search}${hash}`} replace />
  }
  return <NotFoundView />
}
