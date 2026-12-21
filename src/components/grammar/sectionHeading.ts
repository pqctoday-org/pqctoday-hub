// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A lesson section shows its title once. The reader draws one fold header per section; these helpers
 * find what that header replaces, wherever the lesson put its own heading:
 *
 *   - a heading line (icon and heading) at the top of the section, or one level in;
 *   - a section id written on the heading line itself, with the body beside it: the wrapper is then
 *     what folds, so the header gets its own line and a closed section hides its whole body;
 *   - a heading deeper inside a box, when it repeats the header's title word for word.
 */

/** Content that makes an element more than a heading line. */
const BODY =
  'p, ul, ol, table, pre, button, input, select, textarea, [data-section-control], [data-section-slots]'
const FOLD_HEADER = '[data-section-fold-header]'
const HEADING_TAG = /^H[1-4]$/

const titleKey = (text: string | null | undefined) =>
  (text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\d+[a-z]?\.\s+/i, '')
    .replace(/^the\s+/i, '')
    .toLowerCase()

/** A line that only introduces a section: one heading, with at most textless decoration beside it. */
export function isHeadingLine(el: HTMLElement): boolean {
  const parts = Array.from(el.children).filter((c) => !c.matches(FOLD_HEADER))
  return (
    parts.length <= 3 &&
    parts.some((c) => HEADING_TAG.test(c.tagName)) &&
    parts.every((c) => HEADING_TAG.test(c.tagName) || !c.textContent?.trim()) &&
    !el.querySelector(BODY)
  )
}

/**
 * The element a section folds: the tracked element itself, or its wrapper when the tracked element is
 * only the heading line and the wrapper holds no other section.
 */
export function foldElement(
  root: HTMLElement,
  tracked: HTMLElement,
  sectionSelector: string
): HTMLElement {
  const parent = tracked.parentElement
  if (!parent || parent === root || !isHeadingLine(tracked)) return tracked
  if (parent.querySelectorAll(sectionSelector).length > 1) return tracked
  return parent
}

/** Every heading (or heading line) in the section that the fold header replaces. */
export function findReplacedHeadings(el: HTMLElement, headerTitle: string): HTMLElement[] {
  const original = findOriginalHeading(el, headerTitle)
  const repeats = Array.from(el.querySelectorAll<HTMLElement>('h1, h2, h3'))
    .filter(
      (h) =>
        !h.closest(FOLD_HEADER) &&
        !original?.contains(h) &&
        titleKey(h.textContent) === titleKey(headerTitle)
    )
    .map((h) => {
      const line = h.parentElement
      return line && line !== el && isHeadingLine(line) ? line : h
    })
  return original ? [original, ...repeats] : repeats
}

/** The lesson's own heading (or heading line) at the start of the section, else null. */
export function findOriginalHeading(el: HTMLElement, headerTitle: string): HTMLElement | null {
  const marked = el.querySelector<HTMLElement>('[data-learn-section-heading] > h2')
  if (marked) return marked

  const atTop = (container: HTMLElement): HTMLElement | null => {
    for (const child of Array.from(container.children) as HTMLElement[]) {
      if (child.matches(FOLD_HEADER)) continue
      if (child.hasAttribute('data-steps-host')) return atTop(child)
      if (HEADING_TAG.test(child.tagName)) return child
      // A header row holding an icon and an h2 or h3, no body content.
      const heading = child.querySelector<HTMLElement>(':scope > h2, :scope > h3')
      if (heading && child.children.length <= 3 && !child.querySelector(BODY)) return child
      break
    }
    return null
  }
  const top = atTop(el)
  if (top) return top

  const first = Array.from(el.querySelectorAll<HTMLElement>('h1, h2, h3')).find(
    (h) => !h.closest(FOLD_HEADER)
  )
  if (!first || !headerTitle || titleKey(first.textContent) !== titleKey(headerTitle)) return null
  const line = first.parentElement
  return line && line !== el && isHeadingLine(line) ? line : first
}
