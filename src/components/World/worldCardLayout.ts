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
