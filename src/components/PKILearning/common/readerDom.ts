// SPDX-License-Identifier: AGPL-3.0-only
/** DOM helpers of the Learn reader: find its tracked sections, outermost only. */
import { foldElement } from '@/components/grammar/sectionHeading'
import { LEARN_SECTIONS } from '../moduleData'
import { SECTION_SELECTOR } from './readerConfig'

export const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()
export const idOf = (el: HTMLElement) => el.dataset.sectionId ?? el.id

export interface MapSection {
  id: string
  title: string
  summary: string
}

/**
 * Extracts a one-line summary verbatim from the section's own first paragraph (skipping fold
 * headers, read controls, slots, and chip/eyebrow labels). Returns empty string if none exists.
 */
function extractSectionSummary(el: HTMLElement): string {
  const paragraphs = el.querySelectorAll<HTMLElement>('p')
  for (const p of paragraphs) {
    if (
      p.closest(
        '[data-section-fold-header], [data-section-control], [data-section-slots], [data-section-read]'
      )
    ) {
      continue
    }
    if (p.classList.contains('type-eyebrow') || p.classList.contains('type-chip')) continue
    const text = squash(p.textContent)
    if (text.length < 20) continue
    const sentenceEnd = text.search(/[.!?](?:\s|$)/)
    const first = sentenceEnd >= 20 && sentenceEnd <= 160 ? text.slice(0, sentenceEnd + 1) : text
    if (first.length <= 160) return first
    return `${first.slice(0, 157).replace(/\s+\S*$/, '')}…`
  }
  return ''
}

/** The outermost tracked sections of a reader, in page order, named by the manifest label else the first heading. */
export function readSections(root: HTMLElement, moduleId: string): MapSection[] {
  const labels = new Map((LEARN_SECTIONS[moduleId] ?? []).map((s) => [s.id, s.label]))
  const seen = new Set<string>()
  const out: MapSection[] = []
  root.querySelectorAll<HTMLElement>(SECTION_SELECTOR).forEach((el) => {
    const id = idOf(el)
    if (!id || seen.has(id)) return
    const parent = el.parentElement?.closest(SECTION_SELECTOR)
    if (parent && root.contains(parent)) return
    // The module's prerequisites and its end-of-module card keep their ids (progress, links) but are not
    // reading sections: "Section n of N" counts the others.
    if (el.dataset.readerKind === 'prerequisites' || el.dataset.readerKind === 'end') return
    seen.add(id)
    const heading =
      el.querySelector('[data-fold-orig-heading]') ??
      Array.from(el.querySelectorAll('h1, h2, h3, h4')).find(
        (h) => !h.closest('[data-section-fold-header]')
      ) ??
      null
    const rawTitle = labels.get(id) || squash(heading?.textContent) || id
    // Strip manual section prefixes ("1. ", "2b. ", "9A. ") because ContentsRail auto-numbers items.
    const title = rawTitle.replace(/^\d+[a-zA-Z]?\.\s+/, '') || rawTitle
    const summary = extractSectionSummary(foldElement(root, el, SECTION_SELECTOR))
    out.push({ id, title, summary })
  })
  return out
}

/** The element a section folds and scrolls to (see `foldElement`). */
export function sectionElement(root: HTMLElement, id: string): HTMLElement | null {
  const tracked =
    root.querySelector<HTMLElement>(`[data-section-id="${CSS.escape(id)}"]`) ??
    root.querySelector<HTMLElement>(`section[id="${CSS.escape(id)}"]`)
  return tracked && foldElement(root, tracked, SECTION_SELECTOR)
}
