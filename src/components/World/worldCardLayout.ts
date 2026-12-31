// SPDX-License-Identifier: AGPL-3.0-only
// Where the World's reading cards (the two attack explainers and the first-visit card) sit. The
// card is centred in the part of the view a building panel leaves free, so the two never overlap;
// where that part is narrow, the card takes its full width instead of sliding under the panel.
export const READING_CARD =
  'glass-panel pointer-events-auto max-h-full w-[min(480px,100%)] overflow-y-auto p-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid'

export function readingCardArea(panelOpen: boolean): string {
  return `pointer-events-none absolute bottom-3 left-3 top-16 z-40 flex items-start justify-center ${
    // The panel's own width and margin (BuildingPanel), plus a gap.
    panelOpen ? 'right-[calc(min(390px,92vw)+1.5rem)]' : 'right-3'
  }`
}
