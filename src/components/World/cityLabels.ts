// SPDX-License-Identifier: AGPL-3.0-only
// Where the places' names go in the 3D City: beside each place's round marker, on whichever side is free.
// A name that has no free side is left out, so that no name covers a marker or another name.

export interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}

export type LabelSide = 'below' | 'right' | 'left' | 'above'

export interface LabelAsk {
  id: string
  /** The middle of the marker on the screen, and half its width. */
  x: number
  y: number
  r: number
  /** The size of the name. */
  w: number
  h: number
  /** Its size on a single line, for a gap that is wide but low. */
  line?: { w: number; h: number }
  /** The side it was on before: it stays there if it can, so names do not jump about. */
  last?: LabelSide
  /** The sides it may go to, best first. */
  sides?: readonly LabelSide[]
}

const SIDES: readonly LabelSide[] = ['below', 'right', 'left', 'above']
const GAP = 1.5
/** How far a name above or below its marker may slide sideways to pass something, in pixels. */
const SLIDE = 10

export const boxesMeet = (a: Box, b: Box) =>
  a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1

export const markerBox = ({ x, y, r }: Pick<LabelAsk, 'x' | 'y' | 'r'>): Box => ({
  x0: x - r,
  y0: y - r,
  x1: x + r,
  y1: y + r,
})

export function labelBox({ x, y, r, w, h }: LabelAsk, side: LabelSide, slide = 0): Box {
  const left =
    side === 'right' ? x + r + GAP : side === 'left' ? x - r - GAP - w : x - w / 2 + slide
  const top = side === 'below' ? y + r + GAP : side === 'above' ? y - r - GAP - h : y - h / 2
  return { x0: left, y0: top, x1: left + w, y1: top + h }
}

/** What the names keep off where they can, and how far apart they stand. */
export interface LabelRoom {
  /** Places on the screen: a name on a neighbour's building would seem to be the neighbour's. */
  places?: readonly { id: string; box: Box }[]
  /** Free space kept around each name, in pixels. */
  clear?: number
}

const wider = (b: Box, by: number): Box =>
  by === 0 ? b : { x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by }

/** How much of a box others cover, where 1 is all of it once. */
const coveredBy = (b: Box, others: readonly Box[]) =>
  others.reduce((sum, o) => {
    const w = Math.min(b.x1, o.x1) - Math.max(b.x0, o.x0)
    const h = Math.min(b.y1, o.y1) - Math.max(b.y0, o.y0)
    return w > 0 && h > 0 ? sum + (w * h) / ((b.x1 - b.x0) * (b.y1 - b.y0)) : sum
  }, 0)
/** A name leaves the side it is on only for one that is clearly better. */
const STAYS = 0.25

type Placed = Map<string, { side: LabelSide; box: Box; oneLine: boolean }>

/** How many names may step over, one after the other, to make room for one more. */
const STEPS = 3

/**
 * Place the names, the most important first. `taken` are the parts of the screen to keep clear. For a
 * name with no free side, names already placed step over to other sides of their own, if that helps.
 */
export function placeLabels(
  asks: readonly LabelAsk[],
  taken: readonly Box[],
  { places = [], clear = 0 }: LabelRoom = {}
): Placed {
  let placed: Placed = new Map()
  const byId = new Map(asks.map((ask) => [ask.id, ask]))
  const options = new Map(
    asks.map((ask) => {
      const { sides = SIDES, last } = ask
      const order =
        last && sides.includes(last) ? [last, ...sides.filter((s) => s !== last)] : sides
      const upright = order.filter((side) => side === 'below' || side === 'above')
      const ways = (size: LabelAsk, oneLine: boolean) => [
        ...order.map((side) => ({ side, box: labelBox(size, side), oneLine })),
        ...upright.flatMap((side) =>
          [SLIDE, -SLIDE].map((slide) => ({ side, box: labelBox(size, side, slide), oneLine }))
        ),
      ]
      const free = [
        ...ways(ask, false),
        ...(ask.line ? ways({ ...ask, ...ask.line }, true) : []),
      ].filter(({ box }) => !taken.some((t) => boxesMeet(t, box)))
      if (places.length === 0) return [ask.id, free]
      const neighbours = places.filter((p) => p.id !== ask.id).map((p) => p.box)
      const costed = free
        .map((option) => ({ option, on: coveredBy(option.box, neighbours) }))
        // In steps, so that a hair's breadth does not decide against the better side.
        .map(({ option, on }) => ({
          option,
          cost: Math.round(Math.max(0, on - (option.side === last ? STAYS : 0)) * 10),
        }))
        .sort((a, b) => a.cost - b.cost)
      return [ask.id, costed.map(({ option }) => option)]
    })
  )
  /** Put one name in, moving others out of its way while `steps` last. Null if it cannot be done. */
  const put = (
    ask: LabelAsk,
    on: Placed,
    steps: number,
    fixed: ReadonlySet<string>
  ): Placed | null => {
    for (const option of options.get(ask.id)!) {
      const others = [...on].filter(
        ([id, p]) => id !== ask.id && boxesMeet(wider(p.box, clear), option.box)
      )
      if (others.length > 0 && (steps === 0 || others.some(([id]) => fixed.has(id)))) continue
      let next: Placed | null = new Map(on).set(ask.id, option)
      const held = new Set(fixed).add(ask.id)
      for (const [id] of others) next.delete(id)
      for (const [id] of others) {
        next = put(byId.get(id)!, next, steps - 1, held)
        if (!next) break
      }
      if (next) return next
    }
    return null
  }
  const none = new Set<string>()
  const left: LabelAsk[] = []
  for (const ask of asks) {
    const next = put(ask, placed, 0, none)
    if (next) placed = next
    else left.push(ask)
  }
  for (const ask of left) placed = put(ask, placed, STEPS, none) ?? placed
  return placed
}
