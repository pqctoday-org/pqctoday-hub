// SPDX-License-Identifier: AGPL-3.0-only
// Where the World's cards sit: the two attack explainers, the first-visit card and the tour card.
// Each is centred in the part of the view that the zoom buttons and an open building panel leave
// free, so they never overlap; where that part is narrow, the card takes its full width.
export const READING_CARD =
  'glass-panel pointer-events-auto max-h-full w-[min(480px,100%)] overflow-y-auto p-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid'

/** The free width: right of the zoom buttons, left of the building panel (its width, margin and a gap). */
export function readingArea(panelOpen: boolean): string {
  return `left-[4.75rem] ${panelOpen ? 'right-[calc(min(390px,92vw)+1.5rem)]' : 'right-3'}`
}

export function readingCardArea(panelOpen: boolean): string {
  return `pointer-events-none absolute bottom-3 top-16 z-40 flex items-start justify-center ${readingArea(panelOpen)}`
}
