// SPDX-License-Identifier: AGPL-3.0-only
// The flat map on larger screens: a still picture of the 3D City with every place named and
// clickable. It takes the 3D view's place under the same controls and panels, and needs no graphics
// chip. Phones use mobile/MobileCityMap instead.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react'
import { Button } from '@/components/ui/button'
import type { CityBuilding } from './cityBuildings'
import type { MachineLink } from './cityLayout'
import type { CityLink } from './cityLinks'
import { CITY_PICTURE, mapName, onPicture } from './cityPicture'
import { MAP_MACHINES } from './mobile/MobileCityMap'
import type { BreakMode } from './worldCrypto'

interface Props {
  buildings: CityBuilding[]
  /** The links to draw now. */
  links: CityLink[]
  exposure: Map<string, number>
  mode: BreakMode
  selectedId: string | null
  isFaded: (b: CityBuilding) => boolean
  onSelectBuilding: (id: string) => void
  onSelectMachine: (machine: MachineLink) => void
  onHover: (at: { id: string; x: number; y: number } | null) => void
  /** Filled in so the City's own zoom buttons, search and tour also move this map. */
  flyToRef: MutableRefObject<((x: number, z: number) => void) | null>
  cameraActionRef: MutableRefObject<{ reset: () => void; zoom: (factor: number) => void } | null>
}

/** Where each machine's button sits: clear ground near one of them in the picture. */
const MACHINE_SPOT: Record<string, readonly [number, number]> = {
  cab: [20, 23],
  rover: [-30, 45],
  robot: [50, 51],
  drone: [30, 57],
}

/** The part of the picture that must fit on the screen, and the room the controls need around it. */
const FIT = { x0: 0.18, x1: 0.89, y0: 0.13, y1: 0.87 }
const INSET = { top: 112, side: 12, bottom: 12 }
const MAX_ZOOM = 3

interface View {
  /** Pixels per picture width. */
  w: number
  /** The picture point in the middle of the screen. */
  cx: number
  cy: number
}

const ratio = CITY_PICTURE.height / CITY_PICTURE.width

/** Below this the names would cover each other, so a smaller window shows part of the City to drag. */
const MIN_WIDTH = 1300

function fitView(sw: number, sh: number): View {
  const w = Math.max(
    MIN_WIDTH,
    Math.min(
      (sw - INSET.side * 2) / (FIT.x1 - FIT.x0),
      (sh - INSET.top - INSET.bottom) / ((FIT.y1 - FIT.y0) * ratio)
    )
  )
  const h = w * ratio
  const shift = (INSET.top - INSET.bottom) / 2 / h
  // When the City is taller than the window, its top stays clear of the controls.
  const cy = Math.min((FIT.y0 + FIT.y1) / 2 - shift, FIT.y0 + (sh / 2 - INSET.top) / h)
  return { w, cx: (FIT.x0 + FIT.x1) / 2, cy }
}

/** The distance between two neighbouring places, as a part of the picture's width. */
const NEXT_DOOR = onPicture(30, 0, -34)[0] - onPicture(10, 0, -34)[0]

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function CityPictureMap({
  buildings,
  links,
  exposure,
  mode,
  selectedId,
  isFaded,
  onSelectBuilding,
  onSelectMachine,
  onHover,
  flyToRef,
  cameraActionRef,
}: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  /** Null shows the whole City, also after the window changes size. */
  const [moved, setMoved] = useState<View | null>(null)
  const drag = useRef<{ x: number; y: number; view: View } | null>(null)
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

  const fit = fitView(Math.max(size.w, 320), Math.max(size.h, 320))
  const view = moved ?? fit

  const zoomBy = useCallback(
    (factor: number) =>
      setMoved((m) => {
        const v = m ?? fit
        const w = clamp(v.w * factor, fit.w, fit.w * MAX_ZOOM)
        return w === fit.w ? null : { ...v, w }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fit` follows from the size alone
    [size.w, size.h]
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
      const w = f.w * 1.6
      // The open panel covers the right side, so the place goes in the middle of what is left.
      setMoved({ w, cx: px + Math.min(200, s.w / 6) / w, cy: py })
    }
    return () => {
      flyToRef.current = null
    }
  }, [flyToRef])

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
    if (x < 60 || x > size.w - 60 || y < INSET.top || y > size.h - 60)
      setMoved({ w, cx: px, cy: py })
  }
  const byId = new Map(buildings.map((b) => [b.id, b]))

  return (
    <div
      ref={box}
      data-city-picture-map
      className={`absolute inset-0 touch-none select-none overflow-clip ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ backgroundColor: CITY_PICTURE.sea }}
      onPointerDown={(e) => {
        if ((e.target as Element).closest('button')) return
        drag.current = { x: e.clientX, y: e.clientY, view }
        e.currentTarget.setPointerCapture(e.pointerId)
        setDragging(true)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        setMoved({
          w: d.view.w,
          cx: clamp(d.view.cx - (e.clientX - d.x) / d.view.w, 0.05, 0.95),
          cy: clamp(d.view.cy - (e.clientY - d.y) / (d.view.w * ratio), 0.05, 0.95),
        })
      }}
      onPointerUp={() => {
        drag.current = null
        setDragging(false)
      }}
      onPointerCancel={() => {
        drag.current = null
        setDragging(false)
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
        </svg>

        {buildings.map((b) => {
          const half = b.size / 2 + 0.5
          const [x0, yTop] = onPicture(b.x - half, 0, b.z - half)
          const [x1] = onPicture(b.x + half, 0, b.z - half)
          const [px, yEnd] = onPicture(b.x, 0, b.z + Math.min(half, 7))
          const selected = b.id === selectedId
          const faded = !selected && isFaded(b)
          const exposed = mode === 'quantum' && (exposure.get(b.id) ?? 0) > 0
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
              aria-label={`Inspect ${b.name}`}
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
                if (e.pointerType !== 'mouse') return
                const r = box.current!.getBoundingClientRect()
                onHover({ id: b.id, x: e.clientX - r.left, y: e.clientY - r.top })
              }}
              onPointerLeave={() => onHover(null)}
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
              <span
                className={`-mt-2 w-max rounded-md border-2 bg-card px-1 text-center text-xs font-semibold leading-tight text-foreground group-focus-visible:ring-2 group-focus-visible:ring-primary ${border} ${
                  selected ? 'ring-2 ring-primary' : ''
                }`}
                style={{ maxWidth: clamp(w * NEXT_DOOR, 72, 92) }}
              >
                {mapName(b.name)}
              </span>
            </Button>
          )
        })}

        {MAP_MACHINES.map((m) => {
          const owner = byId.get(m.opens.buildingId)
          if (!owner) return null
          const [px, py] = onPicture(MACHINE_SPOT[m.id][0], 0, MACHINE_SPOT[m.id][1])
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
              <span className="flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground shadow">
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
