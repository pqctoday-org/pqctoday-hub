// SPDX-License-Identifier: AGPL-3.0-only
// The places' round markers and names. A marker always faces the viewer and keeps a readable size; the
// name beside it is part of the page, laid over the 3D City, so it is as sharp as any other text.
import * as THREE from 'three'
import { cornersOf, hiddenFrom, type Solid } from './cityFraming'
import { markerBox, placeLabels, type Box, type LabelAsk, type LabelSide } from './cityLabels'

/** A marker is never drawn narrower or wider than this, in pixels from its middle to its edge. */
const LEAST_RADIUS = 13
const MOST_RADIUS = 30
/** A name longer than this always wraps, in pixels. */
const LONGEST_LINE = 104
/** How far a marker rises and sinks, and how fast. */
const BOB = 0.22
const BOB_SPEED = 0.0016
const CHECK_MS = 200
/**
 * A name is small, on one line, while its marker is drawn at its least size: seen from afar the names
 * must not hide the buildings. It is large again from this many pixels, so that it does not flicker.
 */
const LARGE_FROM = 15
const FAR_OFF = 1e5
/** From this angle above the ground upwards every place is named; below it the names stand further apart. */
const HIGH_RISE = (30 * Math.PI) / 180
const LOW_RISE = (10 * Math.PI) / 180
const LOW_CLEAR = 14
/** What may lie over the City, in the page's own terms. */
const PANELS = '.glass-panel, aside, [data-world-intro]'

interface Size {
  w: number
  h: number
}
interface Label {
  el: HTMLElement
  small: Size
  large: Size
  /** The large name on a single line. */
  line?: Size
  far: boolean
  side?: LabelSide
  /** Where it is drawn now; none while it is left out. */
  box?: Box
}

interface Marker {
  id: string
  pivot: THREE.Object3D
  mast?: THREE.Mesh
  /** Its place in its building's group, at its own size. */
  home: THREE.Vector3
  world: THREE.Vector3
  radius: number
  scale: number
  shown: boolean
  /** Another building stands in front of it. */
  behind: boolean
}

export interface CityNames {
  addMarker: (id: string, pivot: THREE.Object3D, radius: number, mast?: THREE.Mesh) => void
  markerOf: (id: string) => { at: THREE.Vector3; r: number } | undefined
  /** A faded place keeps neither marker nor name. */
  setShown: (id: string, shown: boolean) => void
  setHovered: (id: string | null) => void
  /** The place whose name is at this point of the view. A name is a part of its marker to the pointer. */
  nameAt: (x: number, y: number) => string | null
  /** The page elements that hold the names; empty while they are switched off. */
  attach: (box: HTMLElement | null) => void
  /** Call before every drawing. */
  step: (now: number, selected: string | null) => void
}

export function createNames(city: {
  camera: THREE.PerspectiveCamera
  solids: Map<string, Solid>
  view: HTMLElement
  reducedMotion: boolean
  /** The cards, lists and buttons over the City have changed place or size. */
  onPanels?: () => void
}): CityNames {
  const { camera, solids, view, reducedMotion } = city
  const markers = new Map<string, Marker>()
  const labels = new Map<string, Label>()
  /** What lies over the City: cards, lists and buttons. No name goes under them. */
  let panels: Box[] = []
  const lookAtPanels = () => {
    const from = view.getBoundingClientRect()
    const next: Box[] = []
    for (const el of document.querySelectorAll(PANELS)) {
      // The card at the pointer comes and goes: the names stay where they are, or the one pointed at
      // would move away from the click.
      if (el.matches('.pointer-events-none.z-30')) continue
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.right > from.left && r.bottom > from.top)
        next.push({
          x0: r.left - from.left,
          x1: r.right - from.left,
          y0: r.top - from.top,
          y1: r.bottom - from.top,
        })
    }
    if (JSON.stringify(next) === JSON.stringify(panels)) return
    panels = next
    dirty = true
    city.onPanels?.()
  }
  let hovered: string | null = null
  /** The pointer is on the name itself, which then keeps its size and does not move away from it. */
  let onName = false
  let lastSelected: string | null = null
  /** The view has come to rest: say where the markers are. */
  let tell = false
  /** The name last found under the pointer. */
  let namedAt: string | null = null
  let dirty = true
  let checkedAt = -Infinity
  let unchecked = true
  let panelsAt = -Infinity
  const lastCamera = new THREE.Matrix4()
  const lastLens = new THREE.Matrix4()
  const point = new THREE.Vector3()

  const measure = () => {
    const size = (el: HTMLElement): Size => ({ w: el.offsetWidth, h: el.offsetHeight })
    for (const l of labels.values()) {
      l.el.toggleAttribute('data-far', true)
      l.small = size(l.el)
      l.el.toggleAttribute('data-far', false)
      l.el.style.whiteSpace = 'nowrap'
      const line = size(l.el)
      l.el.style.whiteSpace = ''
      l.large = size(l.el)
      l.line = line.h < l.large.h && line.w <= LONGEST_LINE ? line : undefined
      l.el.toggleAttribute('data-far', l.far)
    }
    dirty = true
  }
  // The names are wider or narrower once the page's own typeface is there.
  void document.fonts?.ready.then(measure)

  /** Which markers other buildings hide: their names would seem to belong to the building in front. */
  const lookBehind = () => {
    const inTheWay = [...solids.values()].filter((s) => !s.id.startsWith('marker:'))
    for (const m of markers.values())
      m.behind =
        hiddenFrom(
          [m.world],
          camera.position,
          inTheWay.filter((s) => s.id !== m.id)
        ).share > 0
    dirty = true
    tell = true
  }

  /** The box a building fills on the screen; none when a part of it is behind the camera. */
  const onScreen = (id: string, width: number, height: number): Box | null => {
    const at = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
    for (const box of solids.get(id)?.boxes ?? [])
      for (const corner of cornersOf(box)) {
        if (corner.applyMatrix4(camera.matrixWorldInverse).z > -camera.near) return null
        corner.applyMatrix4(camera.projectionMatrix)
        const x = ((corner.x + 1) / 2) * width
        const y = ((1 - corner.y) / 2) * height
        at.x0 = Math.min(at.x0, x)
        at.x1 = Math.max(at.x1, x)
        at.y0 = Math.min(at.y0, y)
        at.y1 = Math.max(at.y1, y)
      }
    return at.x1 > at.x0 ? at : null
  }

  const layOut = (selected: string | null, still: boolean) => {
    const width = view.clientWidth
    const height = view.clientHeight
    const seen: { m: Marker; x: number; y: number; r: number; size: number; far: number }[] = []
    const focal = height / (2 * Math.tan((camera.fov * Math.PI) / 360))
    for (const m of markers.values()) {
      point.copy(m.world).applyMatrix4(camera.matrixWorldInverse)
      const depth = -point.z
      if (depth <= camera.near) continue
      const size = (m.radius * focal) / depth
      m.scale = Math.min(MOST_RADIUS / size, Math.max(1, LEAST_RADIUS / size))
      // It grows upwards, clear of the roof.
      const y = m.home.y + m.radius * Math.max(0, m.scale - 1)
      m.pivot.scale.setScalar(m.scale)
      m.pivot.position.y = y
      if (m.mast) m.mast.scale.y = y - m.mast.position.y
      point.copy(m.world)
      point.y += y - m.home.y
      point.project(camera)
      if (!m.shown) continue
      seen.push({
        m,
        x: ((point.x + 1) / 2) * width,
        y: ((1 - point.y) / 2) * height,
        r: size * m.scale,
        size,
        far: depth,
      })
    }
    if (tell) {
      tell = false
      view.dataset.cityPins = JSON.stringify(
        Object.fromEntries(seen.map(({ m, x, y, r }) => [m.id, [x, y, r].map(Math.round)]))
      )
    }
    if (labels.size === 0) return
    const first = (id: string) => (id === selected ? 0 : id === hovered ? 1 : 2)
    seen.sort((a, b) => first(a.m.id) - first(b.m.id) || a.far - b.far)
    const taken = [
      ...seen.map(({ x, y, r }) => markerBox({ x, y, r: r + 0.5 })),
      ...panels,
      // Past each edge of the view: a name stays whole or is left out.
      { x0: -FAR_OFF, x1: 0, y0: -FAR_OFF, y1: FAR_OFF },
      { x0: width, x1: FAR_OFF, y0: -FAR_OFF, y1: FAR_OFF },
      { x0: -FAR_OFF, x1: FAR_OFF, y0: -FAR_OFF, y1: 0 },
      { x0: -FAR_OFF, x1: FAR_OFF, y0: height, y1: FAR_OFF },
    ]
    // The name under the pointer stays where it is while the camera does, so that a click finds it.
    const held = still && onName && hovered !== null ? labels.get(hovered) : undefined
    const heldAt = held?.box
    if (heldAt) taken.push(heldAt)
    // Seen from low down the places stand one behind the other: then the nearer ones are named.
    const rise = Math.asin(Math.min(1, Math.max(-1, camera.getWorldDirection(point).y * -1)))
    const low = 1 - Math.min(1, Math.max(0, (rise - LOW_RISE) / (HIGH_RISE - LOW_RISE)))
    const room = {
      places: seen.flatMap(({ m }) => {
        const box = onScreen(m.id, width, height)
        return box ? [{ id: m.id, box }] : []
      }),
      clear: LOW_CLEAR * low,
    }
    const asks: LabelAsk[] = []
    for (const { m, x, y, r, size } of seen) {
      const l = labels.get(m.id)
      const chosen = m.id === selected
      if (
        !l ||
        (heldAt && l === held) ||
        l.large.w === 0 ||
        (m.behind && !chosen && m.id !== hovered)
      )
        continue
      if (x < 0 || x > width || y < 0 || y > height) continue
      if (!(onName && m.id === hovered))
        l.far = !chosen && m.id !== hovered && size < (l.far ? LARGE_FROM : LEAST_RADIUS)
      asks.push({
        id: m.id,
        x,
        y,
        r,
        ...(l.far ? l.small : { ...l.large, line: l.line }),
        last: l.side,
        // The open place's name stands clear of the place itself; from afar every name keeps off the
        // small buildings under the markers.
        sides: chosen
          ? ['right', 'left', 'above', 'below']
          : l.far
            ? ['above', 'right', 'left', 'below']
            : undefined,
      })
    }
    let placed = placeLabels(asks, taken, room)
    if (placed.size < asks.length) {
      // A name kept to its old side may leave no room for another: then all of them start afresh.
      const afresh = placeLabels(
        asks.map((ask) => ({ ...ask, last: undefined })),
        taken,
        room
      )
      if (afresh.size > placed.size) placed = afresh
    }
    for (const [id, l] of labels) {
      if (heldAt && l === held) continue
      const at = placed.get(id)
      l.side = at?.side
      l.box = at?.box
      l.el.style.visibility = at ? 'visible' : 'hidden'
      if (!at) continue
      l.el.toggleAttribute('data-far', l.far)
      l.el.style.whiteSpace = at.oneLine ? 'nowrap' : ''
      l.el.style.transform = `translate(${Math.round(at.box.x0)}px, ${Math.round(at.box.y0)}px)`
    }
  }

  return {
    addMarker: (id, pivot, radius, mast) => {
      pivot.updateWorldMatrix(true, false)
      const m: Marker = {
        id,
        pivot,
        mast,
        radius,
        home: pivot.position.clone(),
        world: pivot.getWorldPosition(new THREE.Vector3()),
        scale: 1,
        shown: true,
        behind: false,
      }
      markers.set(id, m)
      const half = new THREE.Vector3().setScalar(radius)
      solids.set(`marker:${id}`, {
        id: `marker:${id}`,
        boxes: [new THREE.Box3(m.world.clone().sub(half), m.world.clone().add(half))],
      })
      dirty = true
      unchecked = true
    },
    markerOf: (id) => {
      const m = markers.get(id)
      return m && { at: m.world, r: m.radius }
    },
    setShown: (id, shown) => {
      const m = markers.get(id)
      if (!m || m.shown === shown) return
      m.shown = shown
      dirty = true
      tell = true
    },
    setHovered: (id) => {
      const named = id !== null && id === namedAt
      if (id !== hovered || named !== onName) dirty = true
      hovered = id
      onName = named
      for (const [other, l] of labels) l.el.toggleAttribute('data-hover', other === id)
    },
    nameAt: (x, y) => {
      namedAt = null
      for (const [id, { box }] of labels)
        if (box && x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1) namedAt = id
      return namedAt
    },
    attach: (box) => {
      labels.clear()
      box?.querySelectorAll<HTMLElement>('[data-city-name]').forEach((el) => {
        labels.set(el.dataset.cityName!, {
          el,
          small: { w: 0, h: 0 },
          large: { w: 0, h: 0 },
          far: true,
        })
      })
      measure()
    },
    step: (now, selected) => {
      const changed =
        !camera.matrixWorld.equals(lastCamera) || !camera.projectionMatrix.equals(lastLens)
      if (changed) {
        lastCamera.copy(camera.matrixWorld)
        lastLens.copy(camera.projectionMatrix)
        for (const m of markers.values()) m.pivot.quaternion.copy(camera.quaternion)
        unchecked = true
      }
      if (now - panelsAt > CHECK_MS) {
        panelsAt = now
        lookAtPanels()
      }
      if (unchecked && now - checkedAt > CHECK_MS) {
        checkedAt = now
        unchecked = false
        lookBehind()
      }
      if (changed || dirty || selected !== lastSelected) {
        lastSelected = selected
        dirty = false
        layOut(selected, !changed)
      }
      if (reducedMotion) return
      let i = 0
      for (const m of markers.values()) {
        const y = m.home.y + m.radius * Math.max(0, m.scale - 1)
        m.pivot.position.y = y + BOB * Math.sin(now * BOB_SPEED + i++)
      }
    },
  }
}
