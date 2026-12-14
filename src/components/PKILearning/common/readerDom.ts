// SPDX-License-Identifier: AGPL-3.0-only
/** DOM helpers of the Learn reader: find its tracked sections, outermost only. */
import { LEARN_SECTIONS } from '../moduleData'
import { SECTION_SELECTOR } from './readerConfig'

export const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()
export const idOf = (el: HTMLElement) => el.dataset.sectionId ?? el.id

export interface MapSection {
  id: string
  title: string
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
    const heading = el.querySelector('h1, h2, h3, h4')
    const rawTitle = labels.get(id) || squash(heading?.textContent) || id
    // Strip manual section prefixes ("1. ", "2b. ", "9A. ") because ContentsRail auto-numbers items.
    const title = rawTitle.replace(/^\d+[a-zA-Z]?\.\s+/, '') || rawTitle
    out.push({ id, title })
  })
  return out
}

export function sectionElement(root: HTMLElement, id: string): HTMLElement | null {
  return (
    root.querySelector<HTMLElement>(`[data-section-id="${CSS.escape(id)}"]`) ??
    root.querySelector<HTMLElement>(`section[id="${CSS.escape(id)}"]`)
  )
}
