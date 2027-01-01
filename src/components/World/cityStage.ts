// SPDX-License-Identifier: AGPL-3.0-only
// The City's camera: it opens a place from the side where the least stands in front of it, in the part of
// the screen that no panel covers, and shows the whole City there when nothing is open.
import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ALL_BUILDINGS, type CityBuilding } from './cityBuildings'
import type { CityGhosts } from './cityGhosts'
import {
  chooseAngle,
  cornersOf,
  directionOf,
  facingPoints,
  fitBest,
  hiddenFrom,
  keepOverLand,
  type Hidden,
  type Lens,
  type ScreenRect,
  type Solid,
} from './cityFraming'
import { LAND } from './cityLayout'
import { freeRects, type FreeArea } from './worldCardLayout'

/** The side of the squares the screen is searched in for free room. */
const CELL = 20
/** Kept between the City's subject and the panels around it. */
const MARGIN = 14
/** A place needs at least this much room to be worth showing there. */
const ROOM = { w: 150, h: 140 }
/** Closer than this, a place loses its street and its neighbours tower over the camera. */
const NEAREST = 70
/** Half the length shown of a place that is very long, such as the airport's runway. */
const LONGEST = 17
/** The share of a place something hides before it turns to glass, and before it is solid again. */
const TURNS_TO_GLASS = 0.05
const SOLID_AGAIN = 0.02
const CHECK_MS = 200
/** One card may close and the next open a moment after the City was asked to fit its free room. */
const CARDS_SETTLE_MS = 1000
/** The same where drawing is slow, in drawings. */
const CARDS_SETTLE_DRAWINGS = 12

const HOME = new THREE.Vector3(4, 0, 4)
const HOME_FURTHEST = 700
const HOME_DIRECTION = new THREE.Vector3(0, 142, 158).normalize()
/** How far the launch site's own island reaches from its middle. */
const LAUNCH_ISLAND = 25
/** The land a visitor may move about: the town's island and the launch site's. */
const GROUNDS = {
  ...LAND,
  maxX: Math.max(
    LAND.maxX,
    ...ALL_BUILDINGS.filter((b) => b.id === 'launch-site').map((b) => b.x + LAUNCH_ISLAND)
  ),
}
/** Every place, from its paving to its marker. */
const CLOSE_POINTS = ALL_BUILDINGS.flatMap((b) =>
  [-1, 1].flatMap((side) =>
    [0, 26].map((y) => new THREE.Vector3(b.x + (side * b.size) / 2, y, b.z + (y ? 0 : b.size / 2)))
  )
)
const CLOSE_RISES = [42, 36, 30]
/** What the first view has to show: the town with every place in it, and the launch
 * site's island. The places count as tall enough for a marker with its name above it. */
const HOME_POINTS = [
  ...cornersOf(
    new THREE.Box3(new THREE.Vector3(LAND.minX, 0, LAND.minZ), new THREE.Vector3(LAND.maxX, 0, 98))
  ),
  ...ALL_BUILDINGS.map((b) => new THREE.Vector3(b.x + Math.sign(b.x) * (b.size / 2), 30, b.z)),
  ...ALL_BUILDINGS.filter((b) => b.id === 'launch-site').flatMap(({ x, z }) =>
    [0, 1, 2, 3, 4, 5, 6, 7].map(
      (i) =>
        new THREE.Vector3(
          x + LAUNCH_ISLAND * Math.cos((i * Math.PI) / 4),
          0,
          z + LAUNCH_ISLAND * Math.sin((i * Math.PI) / 4)
        )
    )
  ),
]

export interface CityStage {
  /** The whole City. */
  home: () => void
  show: (b: CityBuilding) => void
  /** The first view: the whole City, then the place the address names, if any. */
  start: (arrival?: CityBuilding) => void
  zoom: (factor: number) => void
  /** Another place is open, or none. */
  look: () => void
  /** Panels have opened or closed: move only if what was in sight no longer is. */
  reframe: () => void
  /** The cards over the City have moved: fit their free room again if they were still settling. */
  panelsMoved: () => void
  resized: () => void
  /** Call before every drawing. True when the camera has moved. */
  step: (now: number, loaded: boolean) => boolean
}

interface Stand {
  target: THREE.Vector3
  offset: THREE.Vector3
  /** Where on the screen the target goes. */
  at: { x: number; y: number }
}

export function createStage(city: {
  camera: THREE.PerspectiveCamera
  controls: OrbitControls
  view: HTMLElement
  canvas: HTMLElement
  solids: ReadonlyMap<string, Solid>
  ghosts: CityGhosts
  selected: () => string | null
  /** A place's marker: where it stands and half its width. */
  markerOf: (id: string) => { at: THREE.Vector3; r: number } | undefined
  /** The part of the view that the panels leave free. */
  freeArea: () => FreeArea
  /** Told how far beyond the usual furthest distance the camera stands. */
  haze: (beyond: number) => void
  /** True where the camera jumps instead of gliding. */
  jumps: () => boolean
}): CityStage {
  const { camera, controls, view, canvas, solids, ghosts } = city
  const lens = (): Lens => ({ fov: camera.fov, width: view.clientWidth, height: view.clientHeight })
  const at = { x: view.clientWidth / 2, y: view.clientHeight / 2 }
  const furthest = controls.maxDistance

  /** Move the picture so that what the camera turns about is at this point of the screen. */
  const aim = (x: number, y: number) => {
    const { width, height } = lens()
    at.x = x
    at.y = y
    if (width > 0 && height > 0)
      camera.setViewOffset(width, height, width / 2 - x, height / 2 - y, width, height)
  }

  /** The parts of the free area where the City itself is on top: no card, list or button. */
  const roomOn = (least: { w: number; h: number }): ScreenRect[] => {
    const box = view.getBoundingClientRect()
    const area = city.freeArea()
    const cells = (length: number) => Array.from({ length: Math.floor(length / CELL) }, (_, i) => i)
    const free = cells(box.height).map((row) =>
      cells(box.width).map((column) => {
        const x = (column + 0.5) * CELL
        const y = (row + 0.5) * CELL
        if (x < area.left || x > area.left + area.width) return false
        if (y < area.top || y > area.top + area.height) return false
        const top = document.elementFromPoint(box.left + x, box.top + y)
        return top === canvas || top === view
      })
    )
    const rooms = freeRects(free).map((r) => ({
      x: r.x * CELL + MARGIN,
      y: r.y * CELL + MARGIN,
      w: r.w * CELL - 2 * MARGIN,
      h: r.h * CELL - 2 * MARGIN,
    }))
    const enough = rooms.filter((r) => r.w >= least.w && r.h >= least.h)
    if (enough.length > 0) return enough
    // Nothing is large enough: the part that comes closest is still better than behind a card.
    const share = (r: ScreenRect) => Math.min(r.w / least.w, r.h / least.h)
    const best = rooms.sort((a, b) => share(b) - share(a))[0]
    if (best && best.w > 0 && best.h > 0) return [best]
    return [{ x: area.left, y: area.top, w: Math.max(1, area.width), h: Math.max(1, area.height) }]
  }

  const boxesOf = (b: CityBuilding): readonly THREE.Box3[] => {
    const known = solids.get(b.id)?.boxes
    if (known?.length) return known
    // Its model is still on its way.
    const half = b.size / 2
    return [
      new THREE.Box3(
        new THREE.Vector3(b.x - half, 0, b.z - half),
        new THREE.Vector3(b.x + half, 12, b.z + half)
      ),
    ]
  }

  /** The points that have to be in sight: the building and its marker. */
  const outlineOf = (b: CityBuilding): THREE.Vector3[] => {
    const points = boxesOf(b).flatMap(cornersOf)
    for (const p of points) p.x = Math.min(b.x + LONGEST, Math.max(b.x - LONGEST, p.x))
    const marker = city.markerOf(b.id)
    if (marker) {
      const { at: m, r } = marker
      points.push(new THREE.Vector3(m.x, m.y + r, m.z))
    }
    return points
  }

  const othersThan = (id: string) =>
    [...solids.values()].filter((s) => s.id !== id && s.id !== `marker:${id}`)
  const lookedAt = (b: CityBuilding, eye: THREE.Vector3): Hidden =>
    hiddenFrom(facingPoints(boxesOf(b), eye), eye, othersThan(b.id))

  const standFor = (b: CityBuilding): Stand => {
    const outline = outlineOf(b)
    const whole = new THREE.Box3().setFromPoints(outline)
    const target = whole.getCenter(new THREE.Vector3())
    const rooms = roomOn(ROOM)
    const fits = new Map<string, ReturnType<typeof fitBest>>()
    const corners = cornersOf(whole)
    const offsetAt = (angle: { turn: number; rise: number }) => {
      const key = `${angle.turn}|${angle.rise}`
      const direction = directionOf(angle)
      let fit = fits.get(key)
      if (!fit) {
        fit = fitBest(corners, target, direction, lens(), rooms, {
          fill: 0.94,
          nearest: NEAREST,
          furthest,
        })
        fits.set(key, fit)
      }
      return { fit, offset: direction.multiplyScalar(fit.distance) }
    }
    const angle = chooseAngle((a) => lookedAt(b, target.clone().add(offsetAt(a).offset)).share)
    const { fit, offset } = offsetAt(angle)
    return { target, offset, at: fit.at }
  }

  const homeStand = (): Stand => {
    const { width, height } = lens()
    const rooms = roomOn({ w: width * 0.3, h: height * 0.25 })
    const fitFrom = (points: readonly THREE.Vector3[], direction: THREE.Vector3) => ({
      direction,
      ...fitBest(points, HOME, direction, lens(), rooms, { fill: 0.95, furthest: HOME_FURTHEST }),
    })
    let fit = fitFrom(HOME_POINTS, HOME_DIRECTION)
    // A card leaves the City little room: then show the places, without the fields and beaches round
    // them, and from as low as makes them largest.
    if (fit.distance > furthest)
      for (const rise of CLOSE_RISES) {
        const close = fitFrom(CLOSE_POINTS, directionOf({ turn: 0, rise }))
        if (close.distance < fit.distance) fit = close
      }
    // With a card over the City, the whole island may need more distance than a visitor may zoom to.
    controls.maxDistance = Math.max(furthest, fit.distance)
    return {
      target: HOME.clone(),
      offset: fit.direction.clone().multiplyScalar(fit.distance),
      at: fit.at,
    }
  }

  const byId = (id: string | null) => ALL_BUILDINGS.find((b) => b.id === id)

  let flight: {
    from: Stand
    to: Stand
    /** Set by the first frame drawn after take-off. */
    start: number | null
    ms: number
    lift: number
  } | null = null
  /** What to show next. Decided in the next frame, when the panels that belong to it are on the page. */
  let next: { place: CityBuilding | null; glide: boolean } | null = null
  /** The visitor has moved the camera since it last went somewhere by itself. */
  let moved = false
  let reframedAt = -Infinity
  let drawnSince = Infinity
  let steppedAt = 0
  const eyeBefore = new THREE.Vector3()
  let complete = false

  /** The City keeps turning for a moment after a drag. Going somewhere ends that, or it would arrive askew. */
  const stopTurning = () => {
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = true
  }
  const put = (stand: Stand) => {
    flight = null
    stopTurning()
    controls.target.copy(stand.target)
    camera.position.copy(stand.target).add(stand.offset)
    aim(stand.at.x, stand.at.y)
  }
  const go = (stand: Stand) => {
    stopTurning()
    const from: Stand = {
      target: controls.target.clone(),
      offset: camera.position.clone().sub(controls.target),
      at: { ...at },
    }
    const hop = from.target.distanceTo(stand.target)
    const turn = from.offset.distanceTo(stand.offset)
    if (hop < 0.5 && turn < 0.5 && Math.hypot(at.x - stand.at.x, at.y - stand.at.y) < 4) return
    // It takes longer the further it goes, and rises a little on long hops.
    flight = {
      from,
      to: stand,
      start: null,
      ms: Math.min(2000, 900 + hop * 9),
      lift: Math.min(0.3, hop / 250),
    }
  }

  /** Turn to glass what hides the open place from `eye`, and tell how much is still hidden. */
  const clearView = (b: CityBuilding, eye: THREE.Vector3): number => {
    const { by } = lookedAt(b, eye)
    const glass = new Set(
      [...by]
        .filter(([id, share]) => share > (ghosts.has(id) ? SOLID_AGAIN : TURNS_TO_GLASS))
        .map(([id]) => id)
    )
    ghosts.set(glass)
    const rest = othersThan(b.id).filter((s) => !glass.has(s.id))
    return hiddenFrom(facingPoints(boxesOf(b), eye), eye, rest).share
  }

  /** The place's box on the screen, in pixels. */
  const boxOnScreen = (b: CityBuilding) => {
    const { width, height } = lens()
    camera.updateMatrixWorld()
    const box = new THREE.Box2()
    for (const p of outlineOf(b)) {
      p.project(camera)
      box.expandByPoint(new THREE.Vector2(((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height))
    }
    return box
  }
  const inSight = (b: CityBuilding) => {
    const { min, max } = boxOnScreen(b)
    return roomOn(ROOM).some(
      (r) =>
        min.x >= r.x - MARGIN &&
        max.x <= r.x + r.w + MARGIN &&
        min.y >= r.y - MARGIN &&
        max.y <= r.y + r.h + MARGIN
    )
  }

  let dragging = false
  controls.addEventListener('start', () => (dragging = true))
  controls.addEventListener('end', () => (dragging = false))
  controls.addEventListener('change', () => {
    if (!dragging) return
    moved = true
    flight = null
    // The visitor's own turn counts, also where the camera was about to go back by itself.
    next = null
  })

  /** What the camera turned about in the last drawing. */
  const before = new THREE.Vector3()
  const lastSeen = new THREE.Matrix4()
  const lastLens = new THREE.Matrix4()
  let checkedAt = -Infinity
  let stale = true

  const stage: CityStage = {
    home: () => {
      next = { place: null, glide: true }
    },
    show: (place) => {
      next = { place, glide: true }
    },
    start: (arrival) => {
      put(homeStand())
      if (arrival) next = { place: arrival, glide: true }
    },
    zoom: (factor) => {
      moved = true
      flight = null
      const offset = camera.position.clone().sub(controls.target)
      offset.setLength(
        Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() * factor))
      )
      camera.position.copy(controls.target).add(offset)
    },
    look: () => {
      stale = true
    },
    panelsMoved: () => {
      if (performance.now() - reframedAt < CARDS_SETTLE_MS || drawnSince < CARDS_SETTLE_DRAWINGS)
        stage.reframe()
    },
    reframe: () => {
      reframedAt = performance.now()
      drawnSince = 0
      // About to go where it should. A place closed before the camera set off is not flown to.
      if (next && (next.place?.id ?? null) === city.selected()) return
      next = null
      const b = byId(city.selected())
      if (b) {
        if (!inSight(b)) stage.show(b)
      } else if (!moved) stage.home()
    },
    resized: () => {
      const b = byId(city.selected())
      stale = true
      if (!moved) next = { place: b ?? null, glide: false }
      else {
        const { width, height } = lens()
        aim(Math.min(at.x, width - 60), Math.min(at.y, height - 60))
      }
    },
    step: (now, loaded) => {
      drawnSince++
      if (loaded && !complete) {
        // The buildings around the open place are known now, and may stand in front of it.
        complete = true
        if (!moved && !next) next = { place: byId(city.selected()) ?? null, glide: true }
      }
      if (next) {
        const { place, glide } = next
        next = null
        moved = false
        const stand = place ? standFor(place) : homeStand()
        if (place) clearView(place, stand.target.clone().add(stand.offset))
        if (glide && !city.jumps()) go(stand)
        else put(stand)
      }
      if (flight) {
        flight.start ??= now
        const { from, to } = flight
        const k = Math.min(1, (now - flight.start) / flight.ms)
        const e = k * k * (3 - 2 * k)
        controls.target.lerpVectors(from.target, to.target, e)
        // Turn about the place rather than cut through it.
        const length =
          THREE.MathUtils.lerp(from.offset.length(), to.offset.length(), e) *
          (1 + flight.lift * Math.sin(Math.PI * e))
        const offset = from.offset
          .clone()
          .normalize()
          .lerp(to.offset.clone().normalize(), e)
          .setLength(length)
        camera.position.copy(controls.target).add(offset)
        aim(
          THREE.MathUtils.lerp(from.at.x, to.at.x, e),
          THREE.MathUtils.lerp(from.at.y, to.at.y, e)
        )
        if (k >= 1) flight = null
      }
      // The turn after a drag dies away in the same time on a slow screen as on a fast one.
      const passed = Math.min(1000, Math.max(1, now - steppedAt))
      steppedAt = now
      controls.dampingFactor = 1 - Math.pow(0.95, (passed * 60) / 1000)
      eyeBefore.copy(camera.position)
      controls.update()
      // What is left of it is too little to see: end it here.
      if (!dragging && !flight && moved) {
        const left = eyeBefore.distanceTo(camera.position) / controls.dampingFactor
        if (left > 0 && left < controls.getDistance() * 3e-4) stopTurning()
      }
      if (moved && !flight) {
        const by = Math.hypot(controls.target.x - before.x, controls.target.z - before.z)
        keepOverLand(controls.target, camera.position, GROUNDS, by)
      }
      before.copy(controls.target)
      camera.updateMatrixWorld()
      city.haze(Math.max(0, controls.getDistance() - furthest))
      const changed =
        !camera.matrixWorld.equals(lastSeen) || !camera.projectionMatrix.equals(lastLens)
      if (changed) {
        lastSeen.copy(camera.matrixWorld)
        lastLens.copy(camera.projectionMatrix)
        stale = true
      }
      if (stale && !flight && now - checkedAt > CHECK_MS) {
        checkedAt = now
        stale = false
        const seen = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse)
        // Where the camera stands, what it turns about, and how it puts a point on the screen.
        view.dataset.cityCamera = JSON.stringify({
          eye: camera.position.toArray(),
          target: controls.target.toArray(),
          seen: seen.elements,
        })
        const b = byId(city.selected())
        if (b) {
          const hidden = clearView(b, camera.position)
          const { min, max } = boxOnScreen(b)
          // Where the open place is on the screen, and how much of it is hidden.
          view.dataset.cityPlace = JSON.stringify({
            id: b.id,
            box: [min.x, min.y, max.x, max.y].map(Math.round),
            hidden: Math.round(hidden * 100) / 100,
          })
        } else {
          ghosts.set(new Set())
          delete view.dataset.cityPlace
        }
      }
      return changed
    },
  }
  return stage
}
