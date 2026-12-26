// SPDX-License-Identifier: AGPL-3.0-only
import { JSDOM } from 'jsdom'
import { REMOVED_FROM_HEAD } from './notFoundPage'

/**
 * Pages the app draws on its own (no saved page from the prerender step) whose address is ALSO a
 * folder under public/. GitHub Pages answers such an address (`/world`) with a redirect to the
 * folder (`/world/`), and the folder has no index.html, so the visitor got a 404 status (4.238.0:
 * public/world/ holds the globe, world/globe.html). The 404 page still started the app, so the page
 * appeared, but links, bookmarks and search results saw "not found".
 *
 * For each one the build writes the app's own start page as dist/<route>/index.html and
 * dist/<route>.html (see scripts/ci/make-404.ts). A page that gets its own route details
 * (src/seo/routeMeta.ts) is saved by the prerender step instead and leaves this list.
 */
export const APP_SHELL_ROUTES: readonly { route: string; title: string }[] = [
  // 4.239: /world has its own route details now; the prerender step saves its page.
]

/** The built start page, without the home page's own title, description, canonical and content. */
export function buildAppShellPage(indexHtml: string, title: string): string {
  const dom = new JSDOM(indexHtml)
  const { document } = dom.window
  for (const selector of REMOVED_FROM_HEAD) {
    for (const element of Array.from(document.head.querySelectorAll(selector))) element.remove()
  }
  const titleElement = document.createElement('title')
  titleElement.textContent = title
  document.head.appendChild(titleElement)
  const root = document.querySelector('#root')
  if (root) {
    for (const attribute of Array.from(root.attributes)) {
      if (attribute.name.startsWith('data-prerender-')) root.removeAttribute(attribute.name)
    }
    root.innerHTML = ''
  }
  return dom.serialize()
}

/** What must hold for such a page; empty when it does. */
export function validateAppShellPage(html: string, title: string): string[] {
  const { document } = new JSDOM(html).window
  const errors: string[] = []
  if (document.title !== title) errors.push(`the title is not "${title}"`)
  if (document.querySelector('link[rel="canonical"]')) errors.push('it has the home page canonical')
  if (document.querySelector('meta[name="robots"]')) errors.push('it has a robots tag')
  if (document.querySelector('script[type="application/ld+json"]'))
    errors.push('it has structured data')
  const root = document.querySelector('#root')
  if (!root) errors.push('it has no #root, so the app could not start')
  else if (root.innerHTML.trim() !== '') errors.push('#root still holds the home page')
  if (!document.querySelector('script[type="module"][src]')) errors.push('it does not load the app')
  return errors
}
