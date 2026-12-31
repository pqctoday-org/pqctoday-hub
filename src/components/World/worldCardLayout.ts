// SPDX-License-Identifier: AGPL-3.0-only
// Where the World's cards sit: the side panel (a building or a story), the two attack explainers,
// the first-visit card and the tour card. The side panel starts under the Protected / Quantum / AI
// switch; the others are centred in the part of the view that the zoom buttons and the side panel
// leave free, so they never overlap. The 3D view frames a building in that same free part
// (freeCityArea), so widths are set here and nowhere else.
export const READING_CARD =
  'glass-panel pointer-events-auto max-h-full w-[min(480px,100%)] overflow-y-auto p-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid'

export type SidePanel = 'none' | 'building' | 'story'

/** The story panel, from 768px up: beside the City, below the mode switch. Smaller: a bottom sheet. */
export const STORY_PANEL =
  'flex flex-col overflow-hidden bg-card text-card-foreground border border-border shadow-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid ' +
  'md:absolute md:bottom-3 md:right-3 md:top-[4.25rem] md:z-40 md:w-[min(560px,max(380px,46%))] md:rounded-[6px] ' +
  'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-panel max-md:max-h-[88dvh] max-md:rounded-t-[6px] max-md:border-b-0'

const RIGHT_EDGE: Record<SidePanel, string> = {
  none: 'right-3',
  building: 'right-[calc(min(390px,92vw)+1.5rem)]',
  story: 'right-3 md:right-[calc(min(560px,max(380px,46%))+1.5rem)]',
}

/** What is open on the right; `true` and `false` stand for a building panel and none. */
const sidePanel = (open: SidePanel | boolean): SidePanel =>
  open === true ? 'building' : open === false ? 'none' : open

/** The free width: right of the zoom buttons, left of the side panel (its width, margin and a gap). */
export function readingArea(open: SidePanel | boolean): string {
  return `left-[4.75rem] ${RIGHT_EDGE[sidePanel(open)]}`
}

export function readingCardArea(open: SidePanel | boolean): string {
  return `pointer-events-none absolute bottom-3 top-16 z-40 flex items-start justify-center ${readingArea(open)}`
}

/** A tall card stands at the left of the free width, so that the City shows beside it. */
export function dockedCardArea(open: SidePanel | boolean): string {
  return `pointer-events-none absolute bottom-3 top-16 z-40 flex items-start justify-start ${readingArea(open)}`
}

export interface FreeArea {
  left: number
  top: number
  width: number
  height: number
}

/**
 * The part of the City no panel covers, in CSS pixels from its top left corner: the same rectangle
 * the cards above use. The 3D view centres the building it shows in it.
 */
export function freeCityArea(
  open: SidePanel | boolean,
  view: { width: number; height: number },
  viewportWidth = view.width
): FreeArea {
  const panel = sidePanel(open)
  const gaps = 24
  const taken =
    panel === 'building'
      ? Math.min(390, viewportWidth * 0.92) + gaps
      : panel === 'story' && viewportWidth >= 768
        ? Math.min(560, Math.max(380, view.width * 0.46)) + gaps
        : 12
  const left = 76
  const top = 64
  return {
    left,
    top,
    width: Math.max(0, view.width - left - taken),
    height: Math.max(0, view.height - top - 12),
  }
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
