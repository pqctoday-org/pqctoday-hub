// SPDX-License-Identifier: AGPL-3.0-only
// The places' round markers and names. A marker always faces the viewer and keeps a readable size; the
// name beside it is part of the page, laid over the 3D City, so it is as sharp as any other text.
import * as THREE from 'three'
import { hiddenFrom, type Solid } from './cityFraming'
import { markerBox, placeLabels, type LabelAsk, type LabelSide } from './cityLabels'

/** A marker is never drawn narrower or wider than this, in pixels from its middle to its edge. */
const LEAST_RADIUS = 13
const MOST_RADIUS = 30
/** A name longer than this always wraps, in pixels. */
const LONGEST_LINE = 104
/** How far a marker rises and sinks, and how fast. */
const BOB = 0.22
const BOB_SPEED = 0.0016
const CHECK_MS = 200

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
}): CityNames {
  const { camera, solids, view, reducedMotion } = city
  const markers = new Map<string, Marker>()
  const labels = new Map<
    string,
    { el: HTMLElement; w: number; h: number; line?: LabelAsk['line']; side?: LabelSide }
  >()
  let hovered: string | null = null
  let lastSelected: string | null = null
  let dirty = true
  let checkedAt = -Infinity
  let unchecked = true
  const lastCamera = new THREE.Matrix4()
  const lastLens = new THREE.Matrix4()
  const point = new THREE.Vector3()

  const measure = () => {
    for (const l of labels.values()) {
      l.el.style.whiteSpace = 'nowrap'
      const line = { w: l.el.offsetWidth, h: l.el.offsetHeight }
      l.el.style.whiteSpace = ''
      l.w = l.el.offsetWidth
      l.h = l.el.offsetHeight
      l.line = line.h < l.h && line.w <= LONGEST_LINE ? line : undefined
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
  }

  const layOut = (selected: string | null) => {
    const width = view.clientWidth
    const height = view.clientHeight
    const seen: { m: Marker; x: number; y: number; r: number; far: number }[] = []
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
        far: depth,
      })
    }
    if (labels.size === 0) return
    const first = (id: string) => (id === selected ? 0 : id === hovered ? 1 : 2)
    seen.sort((a, b) => first(a.m.id) - first(b.m.id) || a.far - b.far)
    const taken = seen.map(({ x, y, r }) => markerBox({ x, y, r: r + 0.5 }))
    const asks: LabelAsk[] = []
    for (const { m, x, y, r } of seen) {
      const l = labels.get(m.id)
      const chosen = m.id === selected
      if (!l || l.w === 0 || (m.behind && !chosen && m.id !== hovered)) continue
      if (x < 0 || x > width || y < 0 || y > height) continue
      asks.push({
        id: m.id,
        x,
        y,
        r,
        w: l.w,
        h: l.h,
        line: l.line,
        last: l.side,
        // The open place's name stands clear of the place itself.
        sides: chosen ? ['right', 'left', 'above', 'below'] : undefined,
      })
    }
    const placed = placeLabels(asks, taken)
    for (const [id, l] of labels) {
      const at = placed.get(id)
      l.side = at?.side
      l.el.style.visibility = at ? 'visible' : 'hidden'
      if (!at) continue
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
    },
    setHovered: (id) => {
      if (id !== hovered) dirty = true
      hovered = id
    },
    attach: (box) => {
      labels.clear()
      box?.querySelectorAll<HTMLElement>('[data-city-name]').forEach((el) => {
        labels.set(el.dataset.cityName!, { el, w: 0, h: 0 })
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
      if (unchecked && now - checkedAt > CHECK_MS) {
        checkedAt = now
        unchecked = false
        lookBehind()
      }
      if (changed || dirty || selected !== lastSelected) {
        lastSelected = selected
        dirty = false
        layOut(selected)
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
