// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router'
import { getRouteMeta } from './routeMeta'
import { NOT_FOUND_DESCRIPTION, NOT_FOUND_TITLE } from './notFoundContent'
import { useNotFoundPath } from './notFoundState'

/**
 * Keeps the title from the HTML shell available during startup, then updates
 * it in place. React hoists the other route metadata into the head.
 */
export function PageMeta() {
  const { pathname } = useLocation()
  // The app is showing its "page not found" screen for this address: no canonical (there is no page
  // to point to), noindex, and nothing that describes a real page.
  const isNotFound = useNotFoundPath() === pathname
  const meta = isNotFound
    ? { title: NOT_FOUND_TITLE, description: NOT_FOUND_DESCRIPTION, canonical: '', noindex: true }
    : getRouteMeta(pathname)

  useLayoutEffect(() => {
    document.title = meta.title
  }, [meta.title])

  // Deduplicate any static prerendered SEO tags when React hoists fresh route tags.
  useEffect(() => {
    for (const element of document.head.querySelectorAll('[data-static-404]')) {
      if (element.tagName === 'TITLE') {
        element.removeAttribute('data-static-404')
      } else {
        element.remove()
      }
    }
    const dedupe = (selector: string) => {
      const nodes = Array.from(document.head.querySelectorAll(selector))
      for (let i = 0; i < nodes.length - 1; i++) {
        nodes[i].remove()
      }
    }
    dedupe('meta[name="description"]')
    dedupe('link[rel="canonical"]')
    dedupe('meta[property="og:title"]')
    dedupe('meta[property="og:description"]')
    dedupe('meta[property="og:url"]')
    dedupe('meta[name="twitter:title"]')
    dedupe('meta[name="twitter:description"]')
  }, [pathname])

  return (
    <>
      <meta name="description" content={meta.description} />
      {!isNotFound && <link rel="canonical" href={meta.canonical} />}
      {meta.noindex && <meta name="robots" content="noindex,follow" />}

      {/* Open Graph */}
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      {!isNotFound && <meta property="og:url" content={meta.canonical} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="PQC Today" />
      <meta property="og:image" content={meta.ogImage ?? 'https://www.pqctoday.com/og-image.png'} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta
        name="twitter:image"
        content={meta.ogImage ?? 'https://www.pqctoday.com/og-image.png'}
      />

      {/* Structured Data */}
      {meta.structuredData && (
        <script type="application/ld+json">{JSON.stringify(meta.structuredData)}</script>
      )}
    </>
  )
}
