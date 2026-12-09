// SPDX-License-Identifier: AGPL-3.0-only
// The civilization view: a miniature 3D city where every industry stands at once. Hover a building to
// see the cryptography inside; click it to list its services and open its rooms. A switch shows what
// happens when quantum computers or AI break that cryptography; a tour walks through a day in the city.
//
// Memory: this file is its own lazily loaded chunk, and everything it creates on the GPU (geometries,
// materials, textures, the WebGL context) is released when the city is left.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import emblemUrl from '@/assets/brand-emblem.png'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS, CITY_BUILDINGS, GROUP_COLOR, type CityBuilding } from './cityBuildings'
import { buildingThreats, type BuildingThreats } from './cityThreats'
import { LINK_RULES, certificateBuildings, cityLinks, hasUnlistedProtocols } from './cityLinks'
import { storiesForBuilding, storyForUseCase, type CityStory } from './cityStories'
import { CITY_TOUR } from './cityTour'
import {
  BuildingPanel,
  HoverCard,
  Legend,
  QuantumExplainer,
  StoryViewer,
  TourCard,
  UseCaseCard,
  type GroupFilter,
} from './CityPanels'

export type BreakMode = 'normal' | 'quantum' | 'ai'

/** Public-key mechanisms a large quantum computer breaks (Shor). Symmetric ciphers and hashes are weakened, not broken. */
const QUANTUM_BROKEN = new Set([
  'ECDSA',
  'RSA-sig',
  'ECDH',
  'RSA-kex',
  'EdDSA',
  'X25519',
  'FFDH',
  'Schnorr',
  'BLS',
  'SM2',
  'KZG',
])

export function isQuantumBroken(u: IndustryUseCase): boolean {
  return u.classicalMechanisms.some((m) => QUANTUM_BROKEN.has(m))
}

/** Runtime models of the city's buildings and street furniture. */
const MODEL_DIR = '/models/world/city/'

/** Houses, parks and streets that fill the town between the buildings you can open. */
const DECOR: { model: string; x: number; z: number; size: number; turn?: number }[] = [
  { model: 'house', x: 18, z: -18, size: 10 },
  { model: 'house-b', x: -54, z: -36, size: 10, turn: 0.2 },
  { model: 'house', x: -54, z: 18, size: 10, turn: -0.15 },
  { model: 'house-b', x: -54, z: 34, size: 10 },
  { model: 'park', x: -36, z: 34, size: 11 },
  { model: 'house', x: 18, z: -36, size: 10, turn: 0.1 },
  { model: 'park', x: 0, z: -36, size: 11 },
  { model: 'house-b', x: 36, z: -36, size: 10 },
  { model: 'park', x: 0, z: 16, size: 9 },
  { model: 'house', x: 18, z: 34, size: 10 },
  { model: 'park', x: 36, z: 34, size: 11 },
  { model: 'house-b', x: -36, z: 52, size: 9 },
  { model: 'park', x: 6, z: 54, size: 11 },
  { model: 'house', x: 24, z: 54, size: 9, turn: -0.2 },
  { model: 'park', x: 42, z: 54, size: 11 },
]

const NAME = new Map(ALL_BUILDINGS.map((b) => [b.id, b.name]))
const nameOf = (id: string) => NAME.get(id) ?? id

/** The 3D scene's colours, from the landmark models' own palette. */
const PALETTE = {
  sky: '#dde9ee',
  ground: '#e6e8d9',
  road: '#cbd9df',
  water: '#a8c9da',
  rail: '#b9aea0',
  sleeper: '#8a6f57',
  steel: '#7d8894',
  pad: '#eef0e6',
  wall: '#f7f8fa',
  quantum: '#ad6d64',
  protected: '#4b9a8c',
  link: {
    'office-tower-every-organisation': '#8a75ae',
    'telecom-mast-exchange': '#528ab1',
    'data-centre': '#d5a35e',
  } as Record<string, string>,
}

const EXPLAINER_KEY = 'world-city-quantum-explainer-seen'

interface Props {
  mode: BreakMode
  /** Opens a room scene; the building is passed so the room view can list its other rooms. */
  onOpenRoom: (sceneId: string, buildingId: string) => void
  /** A building to open on arrival, e.g. when coming back from one of its rooms. */
  initialBuildingId?: string | null
  /** Told when the open building changes, so the address can name it. */
  onSelectBuilding?: (id: string | null) => void
}

export function CityView({ mode, onOpenRoom, initialBuildingId = null, onSelectBuilding }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<BreakMode>(mode)
  const applyModeRef = useRef<((m: BreakMode) => void) | null>(null)
  const applyViewRef = useRef<(() => void) | null>(null)
  const flyToRef = useRef<((x: number, z: number) => void) | null>(null)
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(initialBuildingId)
  const arrivalRef = useRef(initialBuildingId)
  const [useCaseId, setUseCaseId] = useState<string | null>(null)
  const [story, setStory] = useState<CityStory | null>(null)
  const [filter, setFilter] = useState<GroupFilter>('all')
  const [showLinks, setShowLinks] = useState(false)
  const [tour, setTour] = useState<number | null>(null)
  const [explainer, setExplainer] = useState(false)

  // The address can change while the city stays open (browser Back or Forward, the City button):
  // open the building it names. A change the city reported itself is already shown.
  const [named, setNamed] = useState(initialBuildingId)
  const reportedRef = useRef(initialBuildingId)
  if (named !== initialBuildingId) {
    setNamed(initialBuildingId)
    if (initialBuildingId !== selectedId) {
      setSelectedId(initialBuildingId)
      setUseCaseId(null)
    }
  }
  useEffect(() => {
    if (initialBuildingId === reportedRef.current) return
    reportedRef.current = initialBuildingId
    const b = ALL_BUILDINGS.find((x) => x.id === initialBuildingId)
    if (b) flyToRef.current?.(b.x, b.z)
  }, [initialBuildingId])
  useEffect(() => {
    if (selectedId === reportedRef.current) return
    reportedRef.current = selectedId
    onSelectBuilding?.(selectedId)
  }, [selectedId, onSelectBuilding])

  const useCases = useMemo(() => {
    const map = new Map<string, IndustryUseCase>()
    for (const u of loadIndustryLandscape().useCases) map.set(u.useCaseId, u)
    return map
  }, [])

  const casesOf = useCallback(
    (b: CityBuilding) =>
      b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is IndustryUseCase => !!u),
    [useCases]
  )

  // Everything the cards and colours show, computed once from the records.
  const facts = useMemo(() => {
    const threats = new Map<string, BuildingThreats>()
    const exposure = new Map<string, number>()
    for (const b of ALL_BUILDINGS) {
      const cases = casesOf(b)
      threats.set(b.id, buildingThreats(b, cases))
      exposure.set(b.id, cases.length ? cases.filter(isQuantumBroken).length / cases.length : 0)
    }
    const links = cityLinks(CITY_BUILDINGS, casesOf)
    const certificates = certificateBuildings(CITY_BUILDINGS, casesOf).length
    return { threats, exposure, links, certificates }
  }, [casesOf])

  // Buildings whose links are drawn: all (switch on), the selected one, or the tour's day.
  const tourDone = tour !== null && tour >= CITY_TOUR.length
  const linkedIds = useMemo(() => {
    if (tourDone) return new Set(CITY_TOUR.map((s) => s.buildingId))
    if (showLinks) return new Set(CITY_BUILDINGS.map((b) => b.id))
    return new Set(selectedId ? [selectedId] : [])
  }, [tourDone, showLinks, selectedId])

  const viewRef = useRef({ filter, linkedIds, selectedId })
  viewRef.current = { filter, linkedIds, selectedId }

  useEffect(() => {
    modeRef.current = mode
    applyModeRef.current?.(mode)
    if (mode === 'quantum' && !sessionStorage.getItem(EXPLAINER_KEY)) setExplainer(true)
  }, [mode])

  useEffect(() => {
    applyViewRef.current?.()
  }, [filter, linkedIds, selectedId])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(PALETTE.sky)
    scene.fog = new THREE.Fog(PALETTE.sky, 200, 360)

    const camera = new THREE.PerspectiveCamera(40, mount.clientWidth / mount.clientHeight, 1, 600)
    camera.position.set(10, 105, 150)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(10, 0, 10)
    controls.enableDamping = true
    controls.maxPolarAngle = Math.PI * 0.45
    controls.minDistance = 25
    controls.maxDistance = 230
    controls.update()

    scene.add(new THREE.HemisphereLight('#ffffff', '#b9c4bc', 1.6))
    const sun = new THREE.DirectionalLight('#ffffff', 1.6)
    sun.position.set(40, 80, 30)
    sun.castShadow = true
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.06
    sun.shadow.mapSize.set(4096, 4096)
    Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 90, bottom: -90, far: 300 })
    scene.add(sun)

    // Ground, harbour water, roads and the railway.
    const flat = (w: number, d: number, x: number, z: number, y: number, color: string) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.1, d),
        new THREE.MeshStandardMaterial({ color })
      )
      m.position.set(x, y, z)
      m.receiveShadow = true
      scene.add(m)
      return m
    }
    flat(180, 150, -2, 8, -0.05, PALETTE.ground)
    flat(24, 150, 88, 8, 0.0, PALETTE.water)
    flat(4, 40, 74, 22, 0.08, PALETTE.road) // quay road
    for (const x of [-63, -45, -27, -9, 9, 27, 45, 66]) flat(3.2, 92, x, -4, 0.06, PALETTE.road)
    for (const z of [-45, -27, -9, 9, 25]) flat(136, 3.2, 1.5, z, 0.07, PALETTE.road)
    flat(150, 1.6, -6, 43, 0.08, PALETTE.rail)
    for (let x = -80; x <= 68; x += 1.6) flat(0.4, 3, x, 43, 0.12, PALETTE.sleeper)
    for (const dz of [-0.5, 0.5]) flat(150, 0.18, -6, 43 + dz, 0.2, PALETTE.steel)
    flat(30, 4, -48, 47, 0.07, PALETTE.road) // airport access road

    // Buildings you can open: a soft pad under each one carries the break colour, and a ring in
    // its group's colour says whether it is everyday life, behind the scenes or shared.
    const pickables: THREE.Object3D[] = []
    const accents = new Map<string, THREE.MeshStandardMaterial>()
    const fadeable = new Map<string, THREE.Material[]>()
    const groups = new Map<string, THREE.Group>()
    let logo: THREE.Object3D | null = null

    for (const b of ALL_BUILDINGS) {
      const g = new THREE.Group()
      g.position.set(b.x, 0, b.z)
      const ring = new THREE.MeshStandardMaterial({ color: GROUP_COLOR[b.group] })
      const ringMesh = new THREE.Mesh(
        new THREE.BoxGeometry(b.size + 3.2, 0.16, b.size * 0.75 + 3.2),
        ring
      )
      ringMesh.position.y = 0.08
      g.add(ringMesh)
      const accent = new THREE.MeshStandardMaterial({ color: PALETTE.pad })
      accents.set(b.id, accent)
      const pad = new THREE.Mesh(new THREE.BoxGeometry(b.size + 2, 0.2, b.size * 0.75 + 2), accent)
      pad.position.y = 0.12
      g.add(pad)
      fadeable.set(b.id, [ring, accent])
      if (b.id === 'pqc-today') {
        buildTower(g, b)
        // A plain image element: the page's security policy blocks fetch() of the inlined logo.
        const img = new Image()
        const tex = new THREE.Texture(img)
        img.onload = () => {
          tex.needsUpdate = true
        }
        img.src = emblemUrl
        tex.colorSpace = THREE.SRGBColorSpace
        const face = new THREE.MeshStandardMaterial({ map: tex, transparent: true })
        const rim = new THREE.MeshStandardMaterial({ color: b.color })
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.4, 48), [
          rim,
          face,
          face,
        ])
        disc.rotation.x = Math.PI / 2
        const pivot = new THREE.Group()
        pivot.position.set(0, 20.5, 0)
        pivot.add(disc)
        g.add(pivot)
        logo = pivot
      }
      g.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = true
          o.receiveShadow = true
          o.userData.buildingId = b.id
          pickables.push(o)
        }
      })
      groups.set(b.id, g)
      scene.add(g)
    }

    // Dependency links: soft arcs from each building to the shared infrastructure it relies on.
    const linkLines: {
      from: string
      to: string
      mesh: THREE.Mesh
      mat: THREE.MeshBasicMaterial
    }[] = []
    for (const l of facts.links) {
      const a = ALL_BUILDINGS.find((b) => b.id === l.from)
      const z = ALL_BUILDINGS.find((b) => b.id === l.to)
      if (!a || !z) continue
      const start = new THREE.Vector3(a.x, 2, a.z)
      const end = new THREE.Vector3(z.x, 2, z.z)
      const mid = start.clone().add(end).multiplyScalar(0.5)
      mid.y = 8 + start.distanceTo(end) * 0.12
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
      const mat = new THREE.MeshBasicMaterial({
        color: PALETTE.link[l.to] ?? '#8a75ae',
        transparent: true,
        opacity: 0.85,
      })
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.28, 6, false), mat)
      mesh.visible = false
      scene.add(mesh)
      linkLines.push({ from: l.from, to: l.to, mesh, mat })
    }

    // Group filter fades the other groups; links show for the chosen buildings.
    const applyView = () => {
      const { filter: f, linkedIds: ids, selectedId: sel } = viewRef.current
      for (const b of ALL_BUILDINGS) {
        const faded = f !== 'all' && b.group !== f && b.group !== 'shared'
        for (const mat of fadeable.get(b.id) ?? []) {
          if (mat.userData.baseTransparent === undefined)
            mat.userData.baseTransparent = mat.transparent
          mat.transparent = faded || mat.userData.baseTransparent === true
          mat.opacity = faded ? 0.18 : 1
          mat.depthWrite = !faded
          mat.needsUpdate = true
        }
      }
      for (const l of linkLines) l.mesh.visible = ids.has(l.from) || (sel !== null && l.to === sel)
    }

    // Models arrive after the city is shown; each file is fetched once and reused.
    let alive = true
    const loader = new GLTFLoader()
    const cache = new Map<string, Promise<THREE.Object3D>>()
    const loaded: THREE.Object3D[] = []
    const model = (name: string) => {
      let p = cache.get(name)
      if (!p) {
        p = loader.loadAsync(`${MODEL_DIR}${name}.glb`).then((gltf) => {
          loaded.push(gltf.scene)
          return gltf.scene
        })
        cache.set(name, p)
      }
      return p
    }
    /** Scale a copy of a model so its footprint is `width` wide and stand it on the ground. */
    const place = (src: THREE.Object3D, width: number) => {
      const copy = src.clone()
      const box = new THREE.Box3().setFromObject(copy)
      const size = box.getSize(new THREE.Vector3())
      const s = width / Math.max(size.x, size.z, 0.01)
      copy.scale.setScalar(s)
      const c = box.getCenter(new THREE.Vector3())
      copy.position.set(-c.x * s, -box.min.y * s + 0.2, -c.z * s)
      const holder = new THREE.Group()
      holder.add(copy)
      return holder
    }
    for (const b of ALL_BUILDINGS) {
      const n = b.models.length
      b.models.forEach((name, i) => {
        model(name)
          .then((src) => {
            const g = groups.get(b.id)
            if (!alive || !g) return
            const holder = place(src, b.size / n)
            holder.position.x = (i - (n - 1) / 2) * (b.size / n)
            const own = fadeable.get(b.id) ?? []
            holder.traverse((o) => {
              const mesh = o as THREE.Mesh
              if (!mesh.isMesh) return
              // Each building gets its own materials so it can fade without fading the houses.
              mesh.material = Array.isArray(mesh.material)
                ? mesh.material.map((m) => m.clone())
                : mesh.material.clone()
              own.push(...(Array.isArray(mesh.material) ? mesh.material : [mesh.material]))
              mesh.castShadow = true
              mesh.receiveShadow = true
              mesh.userData.buildingId = b.id
              pickables.push(mesh)
            })
            g.add(holder)
            applyView()
          })
          .catch(() => {
            /* The pad stays clickable if a model cannot load. */
          })
      })
    }
    for (const d of DECOR) {
      model(d.model)
        .then((src) => {
          if (!alive) return
          const holder = place(src, d.size)
          holder.position.set(d.x, 0, d.z)
          holder.rotation.y = d.turn ?? 0
          holder.traverse((o) => {
            o.castShadow = true
            o.receiveShadow = true
          })
          scene.add(holder)
        })
        .catch(() => {})
    }

    const applyMode = (m: BreakMode) => {
      for (const b of ALL_BUILDINGS) {
        const mat = accents.get(b.id)
        if (!mat) continue
        const base = new THREE.Color(PALETTE.pad)
        let c = base.clone()
        // Only use-case records turn a building red: a building without any stays protected.
        if (m === 'quantum' && b.useCaseIds.length) {
          const share = facts.exposure.get(b.id) ?? 0
          const critical = facts.threats.get(b.id)?.hasCritical ? 0.1 : 0
          c = base
            .clone()
            .lerp(new THREE.Color(PALETTE.quantum), Math.min(1, 0.3 + 0.6 * share + critical))
        } else if (m !== 'ai') {
          c = base.clone().lerp(new THREE.Color(PALETTE.protected), 0.35)
        }
        // AI mode tints nothing: the Hub has no AI-attack records to colour a building by.
        mat.color.copy(c)
      }
    }
    applyModeRef.current = applyMode
    applyMode(modeRef.current)
    applyViewRef.current = applyView
    applyView()

    // Hover and click.
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let hovered: string | null = null
    const pick = (ev: PointerEvent): string | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(pickables, false)[0]
      return (hit?.object.userData.buildingId as string | undefined) ?? null
    }
    const setLift = (id: string | null, on: boolean) => {
      const g = id ? groups.get(id) : undefined
      if (g) g.position.y = on ? 0.6 : 0
    }
    const onMove = (ev: PointerEvent) => {
      const id = pick(ev)
      if (id !== hovered) {
        setLift(hovered, false)
        setLift(id, true)
        hovered = id
      }
      renderer.domElement.style.cursor = id ? 'pointer' : 'grab'
      const rect = mount.getBoundingClientRect()
      setHover(id ? { id, x: ev.clientX - rect.left, y: ev.clientY - rect.top } : null)
    }
    let downAt: { x: number; y: number } | null = null
    const onDown = (ev: PointerEvent) => (downAt = { x: ev.clientX, y: ev.clientY })
    const onUp = (ev: PointerEvent) => {
      if (!downAt || Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > 5) return
      const id = pick(ev)
      if (id) {
        setSelectedId(id)
        setUseCaseId(null)
      }
    }
    const onLeave = () => {
      setLift(hovered, false)
      hovered = null
      setHover(null)
    }
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)
    renderer.domElement.addEventListener('pointerleave', onLeave)

    // The tour flies the camera to each stop.
    const VIEW_OFFSET = new THREE.Vector3(0, 55, 70)
    let flight: {
      from: THREE.Vector3
      to: THREE.Vector3
      camFrom: THREE.Vector3
      start: number
    } | null = null
    flyToRef.current = (x: number, z: number) => {
      const to = new THREE.Vector3(x, 0, z)
      if (reducedMotion) {
        controls.target.copy(to)
        camera.position.copy(to.clone().add(VIEW_OFFSET))
        return
      }
      flight = {
        from: controls.target.clone(),
        to,
        camFrom: camera.position.clone(),
        start: performance.now(),
      }
    }
    // Coming back from a room: look at the building it belongs to.
    const arrival = ALL_BUILDINGS.find((b) => b.id === arrivalRef.current)
    if (arrival) flyToRef.current(arrival.x, arrival.z)

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    let frame = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (logo && !reducedMotion && !document.hidden) logo.rotation.y += 0.012
      if (flight) {
        const k = Math.min(1, (now - flight.start) / 900)
        const e = k * k * (3 - 2 * k)
        controls.target.lerpVectors(flight.from, flight.to, e)
        camera.position.lerpVectors(flight.camFrom, flight.to.clone().add(VIEW_OFFSET), e)
        if (k >= 1) flight = null
      }
      // In quantum mode, links into a selected shared building pulse red: a break there spreads.
      const sel = viewRef.current.selectedId
      for (const l of linkLines) {
        if (!l.mesh.visible) continue
        if (modeRef.current === 'quantum' && sel !== null && l.to === sel) {
          l.mat.color.set(PALETTE.quantum)
          l.mat.opacity = reducedMotion ? 0.9 : 0.55 + 0.4 * Math.sin(now / 220)
        } else {
          l.mat.color.set(PALETTE.link[l.to] ?? '#8a75ae')
          l.mat.opacity = 0.85
        }
      }
      controls.update()
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointermove', onMove)
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointerup', onUp)
      renderer.domElement.removeEventListener('pointerleave', onLeave)
      controls.dispose()
      applyModeRef.current = null
      applyViewRef.current = null
      flyToRef.current = null
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.geometry.dispose()
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const mat of mats) {
          ;(mat as THREE.MeshStandardMaterial).map?.dispose()
          mat.dispose()
        }
      })
      for (const root of loaded)
        root.traverse((o) => {
          const mesh = o as THREE.Mesh
          if (!mesh.isMesh) return
          mesh.geometry.dispose()
          for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
            mat.dispose()
        })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [facts])

  // Tour: each stop flies to its building and opens its use case.
  const goTour = (i: number | null) => {
    setTour(i)
    setStory(null)
    if (i === null) return
    const stop = CITY_TOUR[i]
    if (!stop) {
      setSelectedId(null)
      setUseCaseId(null)
      flyToRef.current?.(0, 10)
      return
    }
    const b = ALL_BUILDINGS.find((x) => x.id === stop.buildingId)
    if (b) flyToRef.current?.(b.x, b.z)
    setSelectedId(stop.buildingId)
    setUseCaseId(stop.useCaseId)
  }

  const relied = useMemo(() => {
    const day = new Set(CITY_TOUR.map((s) => s.buildingId))
    const hubs = new Set(facts.links.filter((l) => day.has(l.from)).map((l) => l.to))
    return LINK_RULES.filter((r) => hubs.has(r.hubId)).map((r) => ({
      name: nameOf(r.hubId),
      label: r.label,
    }))
  }, [facts.links])

  const hoverBuilding = hover ? ALL_BUILDINGS.find((b) => b.id === hover.id) : undefined
  const selected = selectedId ? ALL_BUILDINGS.find((b) => b.id === selectedId) : undefined
  const openCase = useCaseId ? useCases.get(useCaseId) : undefined
  const stop = tour !== null ? CITY_TOUR[tour] : undefined
  const closeExplainer = () => {
    sessionStorage.setItem(EXPLAINER_KEY, '1')
    setExplainer(false)
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mountRef} className="absolute inset-0" />
      {hoverBuilding && hover && !story && (
        <HoverCard
          building={hoverBuilding}
          cases={casesOf(hoverBuilding)}
          broken={casesOf(hoverBuilding).filter(isQuantumBroken).length}
          threats={facts.threats.get(hoverBuilding.id)!}
          mode={mode}
          x={hover.x}
          y={hover.y}
        />
      )}
      {mode === 'ai' && (
        <p className="glass-panel absolute left-1/2 top-16 z-30 -translate-x-1/2 px-3 py-1.5 text-xs text-fg2">
          AI mode shows illustrative stories. The Threats page has no AI-attack records yet.
        </p>
      )}
      <Legend
        filter={filter}
        setFilter={setFilter}
        showLinks={showLinks}
        setShowLinks={setShowLinks}
        onTour={() => goTour(0)}
        touring={tour !== null}
        buildings={ALL_BUILDINGS}
        selectedId={selectedId}
        onGo={(id) => {
          const b = ALL_BUILDINGS.find((x) => x.id === id)
          // Going to a building ends a tour or story, and shows its group if another is filtered.
          setTour(null)
          setStory(null)
          if (b && filter !== 'all' && b.group !== filter && b.group !== 'shared') setFilter('all')
          if (b) flyToRef.current?.(b.x, b.z)
          setSelectedId(id)
          setUseCaseId(null)
        }}
      />
      {selected && (
        <BuildingPanel
          building={selected}
          cases={casesOf(selected)}
          broken={isQuantumBroken}
          threats={facts.threats.get(selected.id)!}
          links={facts.links}
          nameOf={nameOf}
          certificateCount={facts.certificates}
          totalBuildings={CITY_BUILDINGS.length}
          unlisted={hasUnlistedProtocols(casesOf(selected))}
          mode={mode}
          storyFor={storyForUseCase}
          buildingStories={storiesForBuilding(selected.id)}
          openUseCase={setUseCaseId}
          openStory={setStory}
          onOpenRoom={(r) => onOpenRoom(r, selected.id)}
          onClose={() => {
            setSelectedId(null)
            setUseCaseId(null)
          }}
        >
          {openCase ? (
            <UseCaseCard
              useCase={openCase}
              broken={isQuantumBroken(openCase)}
              mode={mode}
              story={storyForUseCase(openCase.useCaseId)}
              threats={facts.threats.get(selected.id)!}
              onBack={() => setUseCaseId(null)}
              openStory={setStory}
            />
          ) : undefined}
        </BuildingPanel>
      )}
      {tour !== null && (
        <TourCard
          stop={stop}
          index={tour}
          total={CITY_TOUR.length}
          buildingName={stop ? nameOf(stop.buildingId) : undefined}
          useCaseLabel={stop ? useCases.get(stop.useCaseId)?.useCaseLabel : undefined}
          story={stop ? storyForUseCase(stop.useCaseId) : undefined}
          relied={relied}
          onBack={() => goTour(Math.max(0, tour - 1))}
          onNext={() => goTour(tour + 1)}
          onLeave={() => goTour(null)}
          openStory={setStory}
        />
      )}
      {explainer && mode === 'quantum' && <QuantumExplainer onClose={closeExplainer} />}
      {story && <StoryViewer story={story} mode={mode} onClose={() => setStory(null)} />}
    </div>
  )
}

/** The PQC Today tower: the one building drawn here rather than loaded, so its logo can spin on top. */
function buildTower(g: THREE.Group, b: CityBuilding) {
  const wall = new THREE.MeshStandardMaterial({ color: PALETTE.wall })
  const trim = new THREE.MeshStandardMaterial({ color: b.color })
  const box = (w: number, h: number, d: number, y: number, m: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
    mesh.position.set(0, y + h / 2, 0)
    g.add(mesh)
  }
  box(6, 15, 6, 0.2, wall)
  box(6.4, 0.6, 6.4, 15.2, trim)
  for (let y = 2; y < 15; y += 3) box(6.1, 0.3, 6.1, y, trim)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.5, 12), trim)
  mast.position.set(0, 17, 0)
  g.add(mast)
}
