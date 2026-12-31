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

/**
 * The list of places stands at the left edge, in the place of the map controls: the building it opens
 * is shown between the list and the building's own panel.
 */
export const PLACES_DOCK =
  'pointer-events-none absolute bottom-3 left-3 top-[16.5rem] z-40 flex w-60 items-start xl:w-80'

/** From this width on, the map controls start open: there is room for them beside the City. */
export const ROOMY_WIDTH = 1280

/**
 * Every largest rectangle of free cells in a grid of the screen (`free[row][column]`), in cells. None of
 * them lies inside another one.
 */
export function freeRects(
  free: readonly (readonly boolean[])[]
): { x: number; y: number; w: number; h: number }[] {
  const columns = free[0]?.length ?? 0
  const rects: { x: number; y: number; w: number; h: number }[] = []
  for (let top = 0; top < free.length; top++) {
    const open = Array.from({ length: columns }, () => true)
    for (let bottom = top; bottom < free.length; bottom++) {
      for (let c = 0; c < columns; c++) open[c] &&= free[bottom][c]
      for (let c = 0; c < columns; c++) {
        if (!open[c]) continue
        const from = c
        while (c + 1 < columns && open[c + 1]) c++
        const run = Array.from({ length: c - from + 1 }, (_, i) => from + i)
        const grows = (row: number) => !!free[row] && run.every((i) => free[row][i])
        if (!grows(top - 1) && !grows(bottom + 1))
          rects.push({ x: from, y: top, w: run.length, h: bottom - top + 1 })
      }
    }
  }
  return rects
}
