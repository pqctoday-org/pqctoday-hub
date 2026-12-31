// SPDX-License-Identifier: AGPL-3.0-only
// The flat map: a still picture of the 3D City with every place named and clickable, which needs no
// graphics chip. On larger screens it takes the 3D view's place under the same controls and panels.
// Phones show it in the Map tab (mobile/MobileCityMap): they start close enough to read the names,
// and zoom out to the whole City, where a tap zooms back in.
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
import { FOCUS_PAD_COLOR } from './cityPalette'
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
  showMachines?: boolean
  /** Optional Critical Threats Tour route overlay (ordered building IDs + active stop index). */
  tourRoute?: { buildingIds: string[]; activeIndex: number }
}

/** The part of the picture that must fit on the screen, and the room the controls need around it. */
const FIT = { x0: 0.18, x1: 0.89, y0: 0.13, y1: 0.87 }
const INSET = { top: 112, side: 12, bottom: 12 }
/** The quantum view has its filters over the map as well. */
const TOP_WITH_FILTERS = 262
const MAX_WIDTH = 4500
/** A phone starts in the middle of town, where all four machine buttons are in view. */
const PHONE_START = onPicture(10, 0, 20)

interface View {
  /** Pixels per picture width. */
  w: number
  /** The picture point in the middle of the screen. */
  cx: number
  cy: number
}

const ratio = CITY_PICTURE.height / CITY_PICTURE.width

/** Below this the names would cover each other, so a smaller window shows part of the City to drag. */
const MIN_WIDTH = 1460

function fitView(sw: number, sh: number, insetTop: number): View {
  const w = Math.max(
    MIN_WIDTH,
    Math.min(
      (sw - INSET.side * 2) / (FIT.x1 - FIT.x0),
      (sh - insetTop - INSET.bottom) / ((FIT.y1 - FIT.y0) * ratio)
    )
  )
  const h = w * ratio
  const shift = (insetTop - INSET.bottom) / 2 / h
  // When the City is taller than the window, its top stays clear of the controls.
  const cy = Math.min((FIT.y0 + FIT.y1) / 2 - shift, FIT.y0 + (sh / 2 - insetTop) / h)
  return { w, cx: (FIT.x0 + FIT.x1) / 2, cy }
}

/** The distance between two neighbouring places in a row, as a part of the picture's width. */
const nextDoor = (z: number) => onPicture(30, 0, z)[0] - onPicture(10, 0, z)[0]

/** The whole City across a phone. */
const phoneWhole = (sw: number): View => ({
  w: sw / (FIT.x1 - FIT.x0),
  cx: (FIT.x0 + FIT.x1) / 2,
  cy: (FIT.y0 + FIT.y1) / 2,
})
const phoneStart: View = { w: MIN_WIDTH, cx: PHONE_START[0], cy: PHONE_START[1] }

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
  showMachines = true,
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

  const sw = Math.max(size.w, 320)
  const insetTop = mode === 'quantum' ? TOP_WITH_FILTERS : INSET.top
  const fit = phone ? phoneStart : fitView(sw, Math.max(size.h, 320), insetTop)
  const minW = phone ? phoneWhole(sw).w : fit.w
  const view = moved ?? fit
  /** Too far out to read names or tap a single place: dots only, and a tap zooms in. */
  const overview = view.w < MIN_WIDTH * 0.9

  const zoomBy = useCallback(
    (factor: number) =>
      setMoved((m) => {
        const v = m ?? fit
        const w = clamp(v.w * factor, minW, MAX_WIDTH)
        if (w > minW) return { ...v, w }
        return phone ? phoneWhole(sw) : null
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fit` follows from these alone
    [size.w, size.h, phone, insetTop]
  )

  const latest = useRef({ fit, size })
  latest.current = { fit, size }
  useEffect(() => {
    cameraActionRef.current = {
      reset: () => setMoved(null),
      // The 3D camera's factor is a distance, so nearer is below 1.
      zoom: (factor) => zoomBy(1 / factor),
    }
    return () => {
      cameraActionRef.current = null
    }
  }, [cameraActionRef, zoomBy])
  useEffect(() => {
    flyToRef.current = (x, z) => {
      const { fit: f, size: s } = latest.current
      const [px, py] = onPicture(x, 0, z)
      const w = phone ? f.w : f.w * 1.6
      // The open panel covers the right side, so the place goes in the middle of what is left.
      setMoved({ w, cx: phone ? px : px + Math.min(200, s.w / 6) / w, cy: py })
    }
    return () => {
      flyToRef.current = null
    }
  }, [flyToRef, phone])

  // The wheel zooms, as it does in 3D. React's own wheel handler cannot stop the page scrolling.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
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
  const focusColor = focusLevels && FOCUS_PAD_COLOR[focusLevels.focus]
  const tint = (other: string, share: number, color: string | undefined = focusColor) =>
    `color-mix(in srgb, ${color} ${share}%, ${other})`
  const levelOf = (b: CityBuilding) =>
    !focusLevels || (b.id !== selectedId && isFaded(b)) ? null : levelIn(focusLevels.sets, b.id)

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
        // The click that ends a drag opens nothing. In the overview a tap zooms in where it landed.
        if (justDragged.current) {
          justDragged.current = false
          e.stopPropagation()
          return
        }
        if (!overview || e.detail === 0) return
        e.stopPropagation()
        const r = e.currentTarget.getBoundingClientRect()
        setMoved({
          w: MIN_WIDTH,
          cx: (e.clientX - r.left - left) / w,
          cy: (e.clientY - r.top - top) / h,
        })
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
                strokeWidth={2}
                className={mode === 'quantum' ? 'stroke-destructive' : 'stroke-city-shared'}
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
                        r={isCurrent ? 1.05 : 0.65}
                        vectorEffect="non-scaling-stroke"
                        strokeWidth={2}
                        className={
                          isCurrent
                            ? 'fill-primary stroke-foreground'
                            : isVisited
                              ? 'fill-status-success stroke-primary'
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
          const exposed = !focusLevels && mode === 'quantum' && (exposure.get(b.id) ?? 0) > 0
          const said = exposed
            ? ', exposed to a quantum computer'
            : level && focusLevels
              ? `, ${FOCUS_NAME[focusLevels.focus]}: ${FOCUS_LEVEL_LABEL[level]}`
              : ''
          const border = exposed
            ? 'border-destructive'
            : b.group === 'life'
              ? 'border-city-life'
              : b.group === 'support'
                ? 'border-city-support'
                : 'border-city-shared'
          return (
            <Button
              key={b.id}
              type="button"
              variant="ghost"
              data-map-building={b.id}
              data-map-level={level ?? undefined}
              aria-label={`Inspect ${b.name}${said}`}
              aria-pressed={selected}
              className={`group absolute flex h-auto min-h-0 min-w-touch gap-0 whitespace-normal p-0 hover:bg-transparent -translate-x-1/2 cursor-pointer flex-col items-center rounded-lg focus-visible:outline-none ${
                faded ? 'opacity-40' : ''
              } ${selected ? 'z-20' : 'z-10 hover:z-20 focus-visible:z-20'}`}
              style={{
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
              {overview && level ? (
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
                  className={`-mt-2 w-max rounded-md border-2 bg-card px-0.5 text-center text-xs tracking-tight leading-tight text-foreground group-focus-visible:ring-2 group-focus-visible:ring-primary ${border} ${
                    level === 'exposed' ? 'font-normal' : 'font-semibold'
                  } ${selected ? 'ring-2 ring-primary' : ''}`}
                  style={{
                    maxWidth: clamp(w * nextDoor(b.z) - 1, 72, 92),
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
                  {mapName(b.name)}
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
              className={`absolute z-10 flex h-auto min-h-touch p-0 hover:bg-transparent -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center hover:z-20 focus-visible:z-20 ${
                isFaded(owner) ? 'opacity-40' : ''
              }`}
              style={{ left: `${px * 100}%`, top: `${py * 100}%` }}
              onClick={() => onSelectMachine(m.opens)}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) reveal(px, py)
              }}
            >
              <span className="type-small flex items-center gap-1 rounded-[4px] bg-primary px-2 py-0.5 font-bold text-primary-foreground shadow">
                <m.Icon className="h-3.5 w-3.5" aria-hidden />
                {m.name}
              </span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
