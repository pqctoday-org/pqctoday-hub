// SPDX-License-Identifier: AGPL-3.0-only
// The flat map: a still picture of the 3D City with every place named and clickable, which needs no
// graphics chip. On larger screens it takes the 3D view's place under the same controls and panels.
// Phones show it in the Map tab (mobile/MobileCityMap): it opens on the whole City with a number on every
// place and the numbered names under it, and zooms in to the names on the map itself. The Tour tab
// starts it close to the stop.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent,
} from 'react'
import { ShieldX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CityBuilding } from './cityBuildings'
import type { MachineLink } from './cityLayout'
import type { CityLink } from './cityLinks'
import {
  FULL_NAMES_WIDTH,
  MAP_NUMBER,
  PHONE_NAMES_WIDTH,
  PICTURE_RATIO as ratio,
  everyPlace,
  phoneIsland,
  shortMapName,
  spreadNames,
  wholeIsland,
  type Insets,
  type MapView as View,
} from './cityMapView'
import { FOCUS_PAD_COLOR, PALETTE } from './cityPalette'
import { LAND } from './cityLayout'
import { CITY_PICTURE, mapName, onPicture } from './cityPicture'
import { MAP_MACHINES } from './mapMachines'
import {
  FOCUS_LEVEL_LABEL,
  FOCUS_NAME,
  type QuantumAttackFocus,
  type QuantumFocusLevel,
  type QuantumFocusSets,
} from './quantumFocusLevels'
import type { BreakMode } from './worldCrypto'

interface Props {
  buildings: CityBuilding[]
  /** The links to draw now. */
  links: CityLink[]
  exposure: Map<string, number>
  mode: BreakMode
  /** Decrypt later or Forge later is chosen: the places at its two levels, drawn as in 3D. */
  focusLevels?: { focus: QuantumAttackFocus; sets: QuantumFocusSets }
  selectedId: string | null
  isFaded: (b: CityBuilding) => boolean
  onSelectBuilding: (id: string) => void
  onSelectMachine: (machine: MachineLink) => void
  onHover?: (at: { id: string; x: number; y: number } | null) => void
  /** Filled in so the City's own zoom buttons, search and tour also move this map. */
  flyToRef: MutableRefObject<((x: number, z: number) => void) | null>
  cameraActionRef: MutableRefObject<{ reset: () => void; zoom: (factor: number) => void } | null>
  /** On a phone: no controls lie over the map, and it can zoom out until the names no longer fit. */
  phone?: boolean
  /** On a phone: open on the whole City, with the numbered names of the places under it. */
  legend?: boolean
  showMachines?: boolean
  /** The room the City's controls and cards take at the top, at their lowest edge. */
  insetTop?: number
  /** The room the open panel takes on the right, and a card at the bottom: a place shows beside them. */
  covered?: { right: number; bottom: number }
  /** Optional Critical Threats Tour route overlay (ordered building IDs + active stop index). */
  tourRoute?: { buildingIds: string[]; activeIndex: number }
}

const TOP = 112
/** The zoom buttons, the way back to 3D and the folded map controls stand in the sea on the left. */
const EDGES = { left: 156, right: 14, bottom: 12 }
const MAX_WIDTH = 4500
/** The width at which a phone reads the names on the map. */
const NAMES_WIDTH = 1460
/** The Tour tab starts in the middle of town. */
const PHONE_START = onPicture(10, 0, 20)
const phoneStart: View = { w: NAMES_WIDTH, cx: PHONE_START[0], cy: PHONE_START[1] }
/** How near a tap on the whole City must be to a place to open it, in pixels. */
const NEAR_TAP = 24

/** The distance between two neighbouring places in a row, as a part of the picture's width. */
const nextDoor = (z: number) => onPicture(30, 0, z)[0] - onPicture(10, 0, z)[0]

/** The ground a place stands on, as parts of the picture. */
function plotOf(b: CityBuilding) {
  const half = b.size / 2 + 0.5
  const [x0, yTop] = onPicture(b.x - half, 0, b.z - half)
  const [x1] = onPicture(b.x + half, 0, b.z - half)
  const [px, yEnd] = onPicture(b.x, 0, b.z + Math.min(half, 7))
  return { x0, x1, px, yTop, yEnd }
}

const levelIn = (sets: QuantumFocusSets, id: string): QuantumFocusLevel | null =>
  sets.scenario.has(id) ? 'scenario' : sets.exposed.has(id) ? 'exposed' : null

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function CityPictureMap({
  buildings,
  links,
  exposure,
  mode,
  focusLevels,
  selectedId,
  isFaded,
  onSelectBuilding,
  onSelectMachine,
  onHover,
  flyToRef,
  cameraActionRef,
  phone = false,
  legend = false,
  showMachines = true,
  insetTop = TOP,
  covered,
  tourRoute,
}: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  /** Null shows the whole City, also after the window changes size. */
  const [moved, setMoved] = useState<View | null>(null)
  /** Fingers or the mouse on the map, and where the view was when the last one came or left. */
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef<{ x: number; y: number; apart: number; view: View; far: boolean } | null>(
    null
  )
  const [dragging, setDragging] = useState(false)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const names = useRef<HTMLDivElement>(null)
  const [namesHeight, setNamesHeight] = useState(0)
  // Until it is measured, an ordinary screen.
  const room = size.w ? size : phone ? { w: 390, h: 540 } : { w: 1280, h: 800 }
  const inset: Insets = phone
    ? { top: 4, right: 0, bottom: legend ? namesHeight : 0, left: 0 }
    : { top: insetTop, ...EDGES }
  const whole = phone
    ? phoneIsland(room, inset)
    : wholeIsland(room, { ...inset, left: EDGES.right })
  // After its last stop the tour shows the whole route.
  const tourDone = tourRoute && tourRoute.activeIndex >= tourRoute.buildingIds.length
  const fit = !phone ? everyPlace(room, inset) : legend || tourDone ? whole : phoneStart
  const minW = Math.min(whole.w, fit.w)
  const view = moved ?? fit
  /** Too far out to read names on the map: numbers on a phone, whose names stand in the list. */
  const overview = view.w < (phone ? PHONE_NAMES_WIDTH : 640)
  const numbered = overview && legend
  const shortNames = !phone && view.w < FULL_NAMES_WIDTH

  useLayoutEffect(() => {
    const el = names.current
    // The list takes no room once the names are on the map; its height is kept for the way back.
    if (el && el.offsetHeight !== namesHeight) setNamesHeight(el.offsetHeight)
  }, [numbered, size.w, namesHeight, showMachines, mode, focusLevels])

  const latest = useRef({ fit, whole, minW, size, covered, insetTop })
  const viewNow = useRef(view)
  useLayoutEffect(() => {
    latest.current = { fit, whole, minW, size, covered, insetTop }
    viewNow.current = view
  })
  const zoomBy = useCallback(
    (factor: number) =>
      setMoved((m) => {
        const { fit: f, whole: all, minW: least } = latest.current
        const v = m ?? f
        const w = clamp(v.w * factor, least, MAX_WIDTH)
        // A phone goes from the numbers straight to the names, and back.
        if (phone && factor > 1 && w < NAMES_WIDTH) {
          // From the whole City it comes down in the middle of town, not in the sea.
          return v.w <= least + 1 ? phoneStart : { ...v, w: NAMES_WIDTH }
        }
        if (phone && factor < 1 && w < PHONE_NAMES_WIDTH) return all
        return w > least ? { ...v, w } : all
      }),
    [phone]
  )

  /** Set when the map moved by itself to show the open place: closing the place undoes it. */
  const movedForPlace = useRef(false)
  useEffect(() => {
    cameraActionRef.current = {
      reset: () => setMoved(null),
      // The 3D camera's factor is a distance, so nearer is below 1.
      zoom: (factor) => {
        movedForPlace.current = false
        zoomBy(1 / factor)
      },
    }
    return () => {
      cameraActionRef.current = null
    }
  }, [cameraActionRef, zoomBy])
  /** The view with a point of the picture in the middle of what the panel and the card leave free. */
  const showing = useCallback(
    (px: number, py: number, w: number): View => {
      const { covered: c, insetTop: top } = latest.current
      if (phone) return { w, cx: px, cy: py }
      return {
        w,
        cx: px - (EDGES.left - (c?.right ?? 0)) / 2 / w,
        cy: py - (top - (c?.bottom ?? 0)) / 2 / (w * ratio),
      }
    },
    [phone]
  )
  const asked = useRef<readonly [number, number] | null>(null)
  useEffect(() => {
    flyToRef.current = (x, z) => {
      const { fit: f } = latest.current
      const [px, py] = onPicture(x, 0, z)
      movedForPlace.current = false
      asked.current = [px, py]
      setMoved(showing(px, py, phone ? NAMES_WIDTH : f.w * 1.6))
    }
    return () => {
      flyToRef.current = null
    }
  }, [flyToRef, phone, showing])

  // The panel of an opened place may cover the place itself: then the map moves it into the open.
  const coverRight = covered?.right ?? 0
  const coverBottom = covered?.bottom ?? 0
  useEffect(() => {
    if (phone) return
    // Once the panel is drawn.
    const frame = requestAnimationFrame(() => {
      const open = buildings.find((b) => b.id === selectedId)
      if (!open) {
        if (movedForPlace.current) setMoved(null)
        movedForPlace.current = false
        asked.current = null
        return
      }
      const { size: s, insetTop: top } = latest.current
      if (!s.w) return
      const v = viewNow.current
      const { px, yTop, yEnd } = plotOf(open)
      // A place flown to is set in its room again when the panel beside it opens.
      if (asked.current) {
        setMoved(showing(...asked.current, v.w))
        asked.current = null
        return
      }
      const x = s.w / 2 + (px - v.cx) * v.w
      const y0 = s.h / 2 + (yTop - v.cy) * v.w * ratio
      const y1 = s.h / 2 + (yEnd - v.cy) * v.w * ratio + 24
      const clear =
        x > EDGES.left / 2 && x < s.w - coverRight - 50 && y0 > top && y1 < s.h - coverBottom
      if (clear) return
      movedForPlace.current = true
      setMoved(showing(px, (yTop + yEnd) / 2, v.w))
    })
    return () => cancelAnimationFrame(frame)
  }, [selectedId, buildings, phone, coverRight, coverBottom, showing])

  // The wheel zooms, as it does in 3D. React's own wheel handler cannot stop the page scrolling.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      movedForPlace.current = false
      zoomBy(Math.exp(-e.deltaY * 0.0015))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomBy])

  const w = view.w
  const h = w * ratio
  const left = size.w / 2 - view.cx * w
  const top = size.h / 2 - view.cy * h

  /** Keyboard focus on a place outside the window brings it into view. */
  const reveal = (px: number, py: number) => {
    // With numbers on it the map shows every place, and the list beside it takes the keyboard.
    if (numbered) return
    const x = left + px * w
    const y = top + py * h
    if (x < 60 || x > size.w - 60 || y < (phone ? 40 : insetTop) || y > size.h - 60)
      setMoved({ w, cx: px, cy: py })
  }
  const grip = () => {
    const [a, b = a] = [...pointers.current.values()]
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.hypot(a.x - b.x, a.y - b.y) }
  }
  /** Start again from here: a finger came or left. */
  const hold = (far: boolean) => {
    drag.current = pointers.current.size ? { ...grip(), view, far } : null
  }
  const justDragged = useRef(false)
  const release = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId)
    const far = drag.current?.far ?? false
    hold(far)
    if (pointers.current.size) return
    setDragging(false)
    justDragged.current = far
    // Not every drag ends in a click; the next real one must work.
    if (far) setTimeout(() => (justDragged.current = false), 0)
  }
  const byId = new Map(buildings.map((b) => [b.id, b]))
  const isExposed = (b: CityBuilding) =>
    !focusLevels && mode === 'quantum' && (exposure.get(b.id) ?? 0) > 0
  const aside = shortNames ? spreadNames(buildings, w, isExposed) : null
  const focusColor = focusLevels && FOCUS_PAD_COLOR[focusLevels.focus]
  const tint = (other: string, share: number, color: string | undefined = focusColor) =>
    `color-mix(in srgb, ${color} ${share}%, ${other})`
  const levelOf = (b: CityBuilding) =>
    !focusLevels || (b.id !== selectedId && isFaded(b)) ? null : levelIn(focusLevels.sets, b.id)
  /** What a place's mark says, for its button's name. */
  const saidOf = (b: CityBuilding) => {
    const level = levelOf(b)
    if (isExposed(b)) return ', exposed to a quantum computer'
    return level && focusLevels
      ? `, ${FOCUS_NAME[focusLevels.focus]}: ${FOCUS_LEVEL_LABEL[level]}`
      : ''
  }

  return (
    <div
      ref={box}
      data-city-picture-map
      // Its own stacking layer: the names and pins on the map never paint over what is outside it.
      className={`absolute inset-0 isolate touch-none select-none overflow-clip ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ backgroundColor: CITY_PICTURE.sea }}
      onPointerDown={(e) => {
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        hold(false)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d || !pointers.current.has(e.pointerId)) return
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        const now = grip()
        // A few pixels of wobble is still a tap on the place under the finger.
        if (!d.far && pointers.current.size === 1 && Math.hypot(now.x - d.x, now.y - d.y) < 6)
          return
        if (!d.far) {
          d.far = true
          movedForPlace.current = false
          setDragging(true)
          for (const id of pointers.current.keys()) e.currentTarget.setPointerCapture(id)
        }
        const nw = clamp(d.apart ? (d.view.w * now.apart) / d.apart : d.view.w, minW, MAX_WIDTH)
        // The point of the City under the fingers stays under them.
        const r = e.currentTarget.getBoundingClientRect()
        const from = { x: d.x - r.left - size.w / 2, y: d.y - r.top - size.h / 2 }
        const to = { x: now.x - r.left - size.w / 2, y: now.y - r.top - size.h / 2 }
        setMoved({
          w: nw,
          cx: clamp(d.view.cx + from.x / d.view.w - to.x / nw, 0.05, 0.95),
          cy: clamp(d.view.cy + from.y / (d.view.w * ratio) - to.y / (nw * ratio), 0.05, 0.95),
        })
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onClickCapture={(e) => {
        // The click that ends a drag opens nothing. Over the whole City a tap opens the nearest place,
        // or comes closer where there is none.
        if (justDragged.current) {
          justDragged.current = false
          e.stopPropagation()
          return
        }
        if (!overview || e.detail === 0) return
        if (e.target instanceof Element && e.target.closest('[data-map-names]')) return
        e.stopPropagation()
        const r = e.currentTarget.getBoundingClientRect()
        const [x, y] = [(e.clientX - r.left - left) / w, (e.clientY - r.top - top) / h]
        const [nearest] = buildings
          .map((b) => {
            const { px, yTop, yEnd } = plotOf(b)
            return { b, away: Math.hypot((px - x) * w, ((yTop + yEnd) / 2 - y) * h) }
          })
          .sort((a, b) => a.away - b.away)
        if (legend && nearest && nearest.away <= NEAR_TAP) onSelectBuilding(nearest.b.id)
        else setMoved({ w: NAMES_WIDTH, cx: x, cy: y })
      }}
    >
      <div
        className={`absolute ${dragging ? '' : 'transition-all duration-300 motion-reduce:transition-none'}`}
        style={{ width: w, height: h, left, top }}
      >
        <img
          src={CITY_PICTURE.src}
          width={CITY_PICTURE.width}
          height={CITY_PICTURE.height}
          alt=""
          draggable={false}
          className="h-full w-full max-w-none"
        />
        <svg
          viewBox={`0 0 100 ${100 * ratio}`}
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden
        >
          {links.map((l) => {
            const a = byId.get(l.from)
            const b = byId.get(l.to)
            if (!a || !b) return null
            const [x1, y1] = onPicture(a.x, 4, a.z)
            const [x2, y2] = onPicture(b.x, 4, b.z)
            const rise = 0.02 + 0.12 * Math.hypot(x2 - x1, y2 - y1)
            return (
              <path
                key={`${l.from}-${l.to}`}
                data-map-link
                d={`M ${x1 * 100} ${y1 * 100 * ratio} Q ${(x1 + x2) * 50} ${
                  ((y1 + y2) / 2 - rise) * 100 * ratio
                } ${x2 * 100} ${y2 * 100 * ratio}`}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth={numbered ? 1.5 : 2.5}
                stroke={
                  // As in 3D: in the quantum view the links of an open shared service turn red.
                  mode === 'quantum' && l.to === selectedId
                    ? PALETTE.quantum
                    : (PALETTE.link[l.to] ?? PALETTE.linkDefault)
                }
              />
            )
          })}
          {tourRoute &&
            tourRoute.buildingIds.length > 0 &&
            (() => {
              const pts = tourRoute.buildingIds
                .map((id) => byId.get(id))
                .filter((b): b is CityBuilding => Boolean(b))
                .map((b) => {
                  const [px, py] = onPicture(b.x, 4, b.z)
                  return [px * 100, py * 100 * ratio] as const
                })
              if (pts.length === 0) return null
              const d = pts
                .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
                .join(' ')
              return (
                <g data-tour-route>
                  <path
                    d={d}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    opacity={0.85}
                    className="stroke-primary"
                  />
                  {pts.map(([cx, cy], i) => {
                    const isCurrent = i === tourRoute.activeIndex
                    const isVisited = i < tourRoute.activeIndex
                    return (
                      <circle
                        key={tourRoute.buildingIds[i]}
                        cx={cx}
                        cy={cy}
                        // Round the building of this stop, so that the building stays in sight.
                        r={overview ? 1.1 : isCurrent ? 2.6 : 0.5}
                        vectorEffect="non-scaling-stroke"
                        strokeWidth={overview ? 1 : isCurrent ? 4 : 2}
                        className={
                          isCurrent
                            ? overview
                              ? 'fill-primary stroke-foreground'
                              : 'fill-none stroke-primary'
                            : isVisited
                              ? 'fill-primary stroke-card'
                              : 'fill-card stroke-primary'
                        }
                      />
                    )
                  })}
                </g>
              )
            })()}
        </svg>

        {/* Under all the names, so that no name is covered. */}
        {!overview &&
          buildings.map((b) => {
            const level = b.id === selectedId ? null : levelOf(b)
            if (!level) return null
            const { x0, x1, yTop, yEnd } = plotOf(b)
            return (
              <span
                key={b.id}
                data-map-plot={level}
                className="pointer-events-none absolute rounded-lg"
                style={{
                  left: `${x0 * 100}%`,
                  top: `${yTop * 100}%`,
                  width: `${(x1 - x0) * 100}%`,
                  height: `${(yEnd - yTop) * 100}%`,
                  ...(level === 'scenario'
                    ? {
                        border: `4px solid ${focusColor}`,
                        backgroundColor: tint('transparent', 40),
                      }
                    : { backgroundColor: tint('transparent', 45, tint('white', 45)) }),
                }}
                aria-hidden
              />
            )
          })}

        {buildings.map((b) => {
          const { x0, x1, px, yTop, yEnd } = plotOf(b)
          const selected = b.id === selectedId
          const faded = !selected && isFaded(b)
          const level = levelOf(b)
          const strong = level === 'scenario'
          // Under a filter with levels, those take the place of the plain mark for exposure.
          const exposed = isExposed(b)
          const said = saidOf(b)
          const border = exposed ? 'border-destructive' : GROUP_LINE[b.group]
          return (
            <Button
              key={b.id}
              type="button"
              variant="ghost"
              data-map-building={b.id}
              data-map-level={level ?? undefined}
              aria-label={`Inspect ${b.name}${said}`}
              aria-pressed={selected}
              // The numbered list under the map holds the same places as full-size buttons.
              aria-hidden={numbered || undefined}
              tabIndex={numbered ? -1 : undefined}
              className={`group absolute flex h-auto min-h-0 min-w-touch gap-0 whitespace-normal p-0 hover:bg-transparent -translate-x-1/2 cursor-pointer flex-col items-center rounded-lg focus-visible:outline-none pointer-events-none *:pointer-events-auto ${
                faded ? 'opacity-40' : ''
              } ${selected ? 'z-30' : 'z-(--row) hover:z-30 focus-visible:z-30'}`}
              style={{
                // A name hangs under its building, over the roofs of the place to the south: it is on top
                // there, so that a click on a name always opens its own place.
                ['--row' as string]: 10 + rowOf(b),
                left: `${px * 100}%`,
                top: `${yTop * 100}%`,
                width: `${Math.max(0.045, x1 - x0) * 100}%`,
              }}
              onClick={() => onSelectBuilding(b.id)}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) reveal(px, yTop)
              }}
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse' || dragging) return
                const r = box.current!.getBoundingClientRect()
                onHover?.({ id: b.id, x: e.clientX - r.left, y: e.clientY - r.top })
              }}
              onPointerLeave={() => onHover?.(null)}
            >
              <span
                className={`block w-full rounded-lg border-2 ${
                  selected
                    ? 'border-primary bg-primary/15'
                    : `border-transparent group-hover:border-primary group-focus-visible:border-primary ${
                        exposed ? 'bg-destructive/20' : ''
                      }`
                }`}
                style={{ height: (yEnd - yTop) * h }}
              />
              {numbered ? (
                <MapNumber
                  id={b.id}
                  level={level}
                  exposed={exposed}
                  selected={selected}
                  border={border}
                  color={focusColor}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                />
              ) : overview && level ? (
                <span
                  className={`-mt-3 rounded-full border-2 ${strong ? 'h-3.5 w-3.5 border-foreground' : 'h-2.5 w-2.5 border-transparent'}`}
                  style={{
                    backgroundColor: strong ? focusColor : tint('white', 45),
                  }}
                  aria-hidden
                />
              ) : overview ? (
                // Exposed places are a shield, the others a dot: the colour is not the only sign.
                exposed ? (
                  <ShieldX
                    className="-mt-3 h-3.5 w-3.5 rounded-full bg-card text-status-error"
                    data-map-exposed
                    aria-hidden
                  />
                ) : (
                  <span
                    className={`-mt-3 h-2.5 w-2.5 rounded-full border-2 bg-card ${border}`}
                    aria-hidden
                  />
                )
              ) : (
                <span
                  data-map-name
                  className={`-mt-2 w-max rounded-md border-2 bg-card px-0.5 text-center text-xs tracking-tight leading-tight text-foreground group-focus-visible:ring-2 group-focus-visible:ring-primary ${border} ${
                    level === 'exposed' ? 'font-normal' : 'font-semibold'
                  } ${selected ? 'ring-2 ring-primary' : ''}`}
                  style={{
                    ...(aside
                      ? {
                          whiteSpace: 'nowrap',
                          transform: `translateX(${aside.get(b.id) ?? 0}px)`,
                        }
                      : { maxWidth: clamp(w * nextDoor(b.z) - 1, 72, 92) }),
                    ...(level && { borderColor: strong ? focusColor : 'transparent' }),
                  }}
                >
                  {exposed && (
                    <ShieldX
                      data-map-exposed
                      className="mr-0.5 inline h-3 w-3 align-[-0.125em] text-status-error"
                      aria-hidden
                    />
                  )}
                  {shortNames ? shortMapName(b) : mapName(b.name)}
                </span>
              )}
            </Button>
          )
        })}

        {MAP_MACHINES.map((m) => {
          const owner = byId.get(m.opens.buildingId)
          if (!owner || !showMachines || overview || (phone && isFaded(owner))) return null
          const [px, py] = onPicture(m.spot[0], 0, m.spot[1])
          return (
            <Button
              key={m.id}
              type="button"
              variant="ghost"
              data-map-machine={m.id}
              aria-label={`${m.name}. ${m.opens.label}`}
              className={`absolute z-20 flex h-auto min-h-touch p-0 hover:bg-transparent -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center hover:z-30 focus-visible:z-30 ${
                isFaded(owner) ? 'opacity-40' : ''
              }`}
              style={{ left: `${px * 100}%`, top: `${py * 100}%` }}
              onClick={() => onSelectMachine(m.opens)}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) reveal(px, py)
              }}
            >
              <span
                className={`type-small flex items-center gap-1 rounded-[4px] bg-primary py-0.5 font-bold text-primary-foreground shadow ${
                  shortNames ? 'px-1' : 'px-2'
                }`}
              >
                <m.Icon className="h-3.5 w-3.5" aria-hidden />
                {m.name}
              </span>
            </Button>
          )
        })}
      </div>
      {numbered && (
        <div
          ref={names}
          data-map-names
          className="absolute inset-x-0 bottom-0 touch-pan-y bg-card px-1.5 pb-1 pt-1.5"
          // A tap on the list is no tap on the map behind it.
          onPointerDown={(e) => e.stopPropagation()}
        >
          <ul
            className="grid grid-flow-col grid-cols-3 grid-rows-8 gap-x-1"
            aria-label="Places on the map"
          >
            {[...buildings]
              .sort((a, b) => MAP_NUMBER.get(a.id)! - MAP_NUMBER.get(b.id)!)
              .map((b) => {
                const level = levelOf(b)
                return (
                  <li key={b.id} className="min-w-0">
                    <Button
                      type="button"
                      variant="ghost"
                      data-map-legend={b.id}
                      aria-label={`Inspect ${b.name}${saidOf(b)}`}
                      className={`flex h-6 min-h-0 w-full items-center justify-start gap-1 rounded-md px-0.5 py-0 text-left text-xs font-semibold tracking-tight text-foreground ${
                        b.id !== selectedId && isFaded(b) ? 'opacity-50' : ''
                      }`}
                      onClick={() => onSelectBuilding(b.id)}
                    >
                      <MapNumber
                        id={b.id}
                        level={level}
                        exposed={isExposed(b)}
                        selected={b.id === selectedId}
                        border={GROUP_LINE[b.group]}
                        color={focusColor}
                      />
                      <span className="min-w-0 truncate" data-map-name>
                        {shortMapName(b)}
                      </span>
                    </Button>
                  </li>
                )
              })}
          </ul>
          {showMachines && (
            <div
              className="mt-0.5 grid grid-cols-4 gap-1"
              role="group"
              aria-label="Moving machines"
            >
              {MAP_MACHINES.map((m) => {
                const owner = byId.get(m.opens.buildingId)
                if (!owner || isFaded(owner)) return null
                return (
                  <Button
                    key={m.id}
                    type="button"
                    variant="outline"
                    data-map-machine={m.id}
                    aria-label={`${m.name}. ${m.opens.label}`}
                    className="min-h-touch gap-1 px-1 text-xs font-bold"
                    onClick={() => onSelectMachine(m.opens)}
                  >
                    <m.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {m.name}
                  </Button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/** How far north a place is, from 0 to 9. */
const rowOf = (b: CityBuilding) => Math.round((9 * (LAND.maxZ - b.z)) / (LAND.maxZ - LAND.minZ))

const GROUP_LINE = {
  life: 'border-city-life',
  support: 'border-city-support',
  shared: 'border-city-shared',
} as const

/** A place's number, the same on the map and in the list of names. */
function MapNumber({
  id,
  level,
  exposed,
  selected,
  border,
  color,
  className = '',
}: {
  id: string
  level: QuantumFocusLevel | null
  exposed: boolean
  selected: boolean
  /** The colour of the place's group. */
  border: string
  /** The colour of the chosen quantum filter. */
  color?: string
  className?: string
}) {
  const strong = level === 'scenario'
  return (
    <span
      data-map-number
      data-map-exposed={exposed || undefined}
      aria-hidden
      className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border-2 text-sim-chip font-bold leading-none ${
        selected ? '' : 'bg-card'
      } ${
        selected
          ? 'border-primary bg-primary text-primary-foreground'
          : exposed
            ? 'border-destructive text-foreground'
            : strong
              ? 'border-foreground text-foreground'
              : level
                ? 'border-transparent text-foreground'
                : `${border} text-foreground`
      } ${className}`}
      style={
        level && !selected
          ? {
              backgroundColor: `color-mix(in srgb, ${color} ${strong ? 60 : 25}%, var(--color-card))`,
            }
          : undefined
      }
    >
      {MAP_NUMBER.get(id)}
    </span>
  )
}
