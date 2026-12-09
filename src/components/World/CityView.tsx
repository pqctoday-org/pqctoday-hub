// SPDX-License-Identifier: AGPL-3.0-only
// The civilization view: a miniature 3D city where every industry stands at once. Hover a building to
// see the cryptography inside; click it to list its use cases and open its rooms. A switch shows what
// happens when quantum computers or AI break that cryptography.
//
// Memory: this file is its own lazily loaded chunk, and everything it creates on the GPU (geometries,
// materials, textures, the WebGL context) is released when the city is left.
import { Button } from '@/components/ui/button'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import emblemUrl from '@/assets/brand-emblem.png'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { CITY_BUILDINGS, PQC_TODAY_TOWER, type CityBuilding } from './cityBuildings'
import { CITY_ROOMS } from './cityRooms'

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
  { model: 'house', x: -54, z: -18, size: 10 },
  { model: 'house-b', x: -54, z: -36, size: 10, turn: 0.2 },
  { model: 'house', x: -54, z: 18, size: 10, turn: -0.15 },
  { model: 'house-b', x: -54, z: 34, size: 10 },
  { model: 'park', x: -36, z: 34, size: 11 },
  { model: 'house', x: -18, z: -36, size: 10, turn: 0.1 },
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

const ALL_BUILDINGS: CityBuilding[] = [...CITY_BUILDINGS, PQC_TODAY_TOWER]

const PALETTE = {
  sky: '#eef4f8',
  ground: '#e4ebe6',
  road: '#cfd6dc',
  water: '#9cc3da',
  rail: '#b9aea0',
  sleeper: '#8a6f57',
  steel: '#7d8894',
  pad: '#e9eef0',
  wall: '#f7f8fa',
  quantum: '#c0392b',
  ai: '#d9822b',
  safe: '#2e8b57',
}

interface Props {
  mode: BreakMode
  onOpenRoom: (sceneId: string) => void
}

export function CityView({ mode, onOpenRoom }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<BreakMode>(mode)
  const applyModeRef = useRef<((m: BreakMode) => void) | null>(null)
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [useCaseId, setUseCaseId] = useState<string | null>(null)

  const useCases = useMemo(() => {
    const map = new Map<string, IndustryUseCase>()
    for (const u of loadIndustryLandscape().useCases) map.set(u.useCaseId, u)
    return map
  }, [])

  const buildingCases = (b: CityBuilding) =>
    b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is IndustryUseCase => !!u)

  // Share of each building's use cases a quantum computer breaks, and whether AI has a known break.
  const exposure = useMemo(() => {
    const out = new Map<string, { quantum: number; ai: number }>()
    for (const b of ALL_BUILDINGS) {
      const cases = b.useCaseIds.map((id) => useCases.get(id)).filter(Boolean) as IndustryUseCase[]
      const q = cases.length ? cases.filter(isQuantumBroken).length / cases.length : 0
      const ai = b.rooms.some((r) => CITY_ROOMS[r]?.ai) ? 1 : 0
      out.set(b.id, { quantum: q, ai })
    }
    return out
  }, [useCases])

  useEffect(() => {
    modeRef.current = mode
    applyModeRef.current?.(mode)
  }, [mode])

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

    // Buildings you can open: a soft pad under each one carries the break colour.
    const pickables: THREE.Object3D[] = []
    const accents = new Map<string, THREE.MeshStandardMaterial[]>()
    const groups = new Map<string, THREE.Group>()
    let logo: THREE.Object3D | null = null

    for (const b of ALL_BUILDINGS) {
      const g = new THREE.Group()
      g.position.set(b.x, 0, b.z)
      const accent = new THREE.MeshStandardMaterial({ color: PALETTE.pad })
      accents.set(b.id, [accent])
      const pad = new THREE.Mesh(new THREE.BoxGeometry(b.size + 2, 0.2, b.size * 0.75 + 2), accent)
      pad.position.y = 0.1
      g.add(pad)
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
            holder.traverse((o) => {
              if ((o as THREE.Mesh).isMesh) {
                o.castShadow = true
                o.receiveShadow = true
                o.userData.buildingId = b.id
                pickables.push(o)
              }
            })
            g.add(holder)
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
        const mats = accents.get(b.id) ?? []
        const exp = exposure.get(b.id) ?? { quantum: 0, ai: 0 }
        const base = new THREE.Color(PALETTE.pad)
        let c = base.clone().lerp(new THREE.Color(PALETTE.safe), 0.35)
        const roomQuantum = b.rooms.some((r) => CITY_ROOMS[r]?.quantum)
        if (m === 'quantum' && (b.useCaseIds.length || roomQuantum))
          c = base
            .clone()
            .lerp(
              new THREE.Color(PALETTE.quantum),
              b.useCaseIds.length ? 0.35 + 0.65 * exp.quantum : 0.7
            )
        if (m === 'ai' && exp.ai) c = base.clone().lerp(new THREE.Color(PALETTE.ai), 0.85)
        for (const mat of mats) mat.color.copy(c)
      }
    }
    applyModeRef.current = applyMode
    applyMode(modeRef.current)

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

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    let frame = 0
    const tick = () => {
      frame = requestAnimationFrame(tick)
      if (logo && !reducedMotion && !document.hidden) logo.rotation.y += 0.012
      controls.update()
      renderer.render(scene, camera)
    }
    tick()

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
  }, [exposure])

  const hoverBuilding = hover ? ALL_BUILDINGS.find((b) => b.id === hover.id) : undefined
  const selected = selectedId ? ALL_BUILDINGS.find((b) => b.id === selectedId) : undefined
  const openCase = useCaseId ? useCases.get(useCaseId) : undefined

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mountRef} className="absolute inset-0" />
      {hoverBuilding && hover && (
        <HoverCard
          building={hoverBuilding}
          cases={buildingCases(hoverBuilding)}
          mode={mode}
          x={hover.x}
          y={hover.y}
        />
      )}
      {selected && (
        <aside className="absolute right-3 top-3 bottom-3 z-20 flex w-[min(380px,92vw)] flex-col overflow-hidden rounded-xl border border-border bg-card/95 shadow-lg backdrop-blur">
          <header className="flex items-start justify-between gap-2 border-b border-border p-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">{selected.name}</h2>
              <p className="text-xs text-muted-foreground">
                {selected.id === 'pqc-today'
                  ? 'The PQC team: eight roles that plan and run the migration'
                  : `${selected.useCaseIds.length} use cases protected by cryptography`}
              </p>
            </div>
            <Button
              variant="ghost"
              type="button"
              className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted"
              onClick={() => {
                setSelectedId(null)
                setUseCaseId(null)
              }}
              aria-label="Close"
            >
              ✕
            </Button>
          </header>
          <div className="flex-1 overflow-y-auto p-3">
            {openCase ? (
              <UseCaseCard useCase={openCase} mode={mode} onBack={() => setUseCaseId(null)} />
            ) : (
              <>
                {selected.rooms.length > 0 && (
                  <section className="mb-3">
                    <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {selected.id === 'pqc-today' ? 'Team' : 'Rooms'}
                    </h3>
                    <ul className="grid gap-1">
                      {selected.rooms.map((r) => (
                        <li key={r}>
                          <Button
                            variant="ghost"
                            type="button"
                            className="h-auto w-full justify-start whitespace-normal rounded-md border border-border px-2 py-1.5 text-left text-sm hover:bg-muted"
                            onClick={() => onOpenRoom(r)}
                          >
                            {CITY_ROOMS[r]?.title ?? r} →
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {selected.useCaseIds.length > 0 && (
                  <section>
                    <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Use cases
                    </h3>
                    <ul className="grid gap-1">
                      {buildingCases(selected).map((u) => (
                        <li key={u.useCaseId}>
                          <Button
                            variant="ghost"
                            type="button"
                            className="flex h-auto w-full items-start justify-start gap-2 whitespace-normal rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                            onClick={() => setUseCaseId(u.useCaseId)}
                          >
                            <span
                              className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full"
                              style={{
                                background:
                                  mode === 'quantum' && isQuantumBroken(u)
                                    ? PALETTE.quantum
                                    : selected.color,
                              }}
                              aria-hidden
                            />
                            <span className="text-foreground">{u.useCaseLabel}</span>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  )
}

function topValues(lists: string[][], n: number): string[] {
  const count = new Map<string, number>()
  for (const l of lists) for (const v of l) if (v) count.set(v, (count.get(v) ?? 0) + 1)
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([v]) => v)
}

function HoverCard({
  building,
  cases,
  mode,
  x,
  y,
}: {
  building: CityBuilding
  cases: IndustryUseCase[]
  mode: BreakMode
  x: number
  y: number
}) {
  const protocols = topValues(
    cases.map((c) => c.protocolsCurrent),
    4
  )
  const mechanisms = topValues(
    cases.map((c) => c.classicalMechanisms),
    4
  )
  const broken = cases.filter(isQuantumBroken).length
  const room = building.rooms.map((r) => CITY_ROOMS[r]).find((r) => r?.[mode])
  const outcome = room?.[mode]
  return (
    <div
      className="pointer-events-none absolute z-30 w-72 rounded-lg border border-border bg-card/95 p-3 text-sm shadow-lg"
      style={{ left: Math.min(x + 16, window.innerWidth - 320), top: Math.max(8, y - 20) }}
      role="tooltip"
    >
      <p className="font-semibold text-foreground">{building.name}</p>
      {building.id === 'pqc-today' ? (
        <p className="mt-1 text-muted-foreground">
          The PQC team: executive, certificate engineer, developer, operations, researcher,
          architect, compliance lead and newcomer. Click to meet them.
        </p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">{cases.length} use cases</p>
          {protocols.length > 0 && (
            <p className="mt-1.5">
              <span className="text-muted-foreground">Protocols: </span>
              {protocols.join(', ')}
            </p>
          )}
          {mechanisms.length > 0 && (
            <p>
              <span className="text-muted-foreground">Mechanisms: </span>
              {mechanisms.join(', ')}
            </p>
          )}
          {mode === 'quantum' && (
            <p className="mt-1.5 font-medium" style={{ color: PALETTE.quantum }}>
              A quantum computer breaks the public-key cryptography in {broken} of {cases.length}{' '}
              use cases.
            </p>
          )}
        </>
      )}
      {outcome && mode !== 'normal' && (
        <p className="mt-1.5">
          <span
            className="font-medium"
            style={{ color: mode === 'ai' ? PALETTE.ai : PALETTE.quantum }}
          >
            {outcome.indicator}.{' '}
          </span>
          {outcome.impact}
        </p>
      )}
      {outcome && mode === 'normal' && (
        <p className="mt-1.5">
          <span className="font-medium" style={{ color: PALETTE.safe }}>
            {outcome.indicator}.{' '}
          </span>
          {outcome.impact}
        </p>
      )}
    </div>
  )
}

function Row({ label, values }: { label: string; values: string[] }) {
  if (!values.length) return null
  return (
    <div className="mb-1.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{values.join(', ')}</dd>
    </div>
  )
}

function UseCaseCard({
  useCase: u,
  mode,
  onBack,
}: {
  useCase: IndustryUseCase
  mode: BreakMode
  onBack: () => void
}) {
  const broken = isQuantumBroken(u)
  return (
    <div>
      <Button
        variant="ghost"
        type="button"
        className="mb-2 text-sm text-primary hover:underline"
        onClick={onBack}
      >
        ← All use cases
      </Button>
      <h3 className="text-base font-semibold text-foreground">{u.useCaseLabel}</h3>
      <p className="mb-2 text-xs text-muted-foreground">{u.industry}</p>
      {u.summary && <p className="mb-3 text-sm text-foreground">{u.summary}</p>}
      <dl>
        <Row label="Protocols today" values={u.protocolsCurrent} />
        <Row label="Cryptography today" values={u.classicalMechanisms} />
        <Row label="Keys and parameters today" values={u.classicalParameters} />
        <Row label="Post-quantum replacement" values={u.pqcMechanisms} />
        <Row label="Post-quantum parameters" values={u.pqcParameters} />
        <Row label="Protocols after migration" values={u.protocolsTarget} />
      </dl>
      <p
        className="mt-2 rounded-md p-2 text-sm"
        style={{
          background: broken ? '#fbeaea' : '#e8f4ec',
          color: broken ? PALETTE.quantum : PALETTE.safe,
        }}
      >
        {broken
          ? 'A large quantum computer could break the public-key cryptography used here.'
          : 'No public-key cryptography is listed here that a quantum computer breaks.'}
        {mode === 'ai' && ' AI attacks target the people and processes around these keys.'}
      </p>
      <a
        className="mt-3 inline-block text-sm text-primary hover:underline"
        href={`/algorithms?tab=landscape&usecase=${encodeURIComponent(u.useCaseId)}`}
      >
        Open in the Industry Landscape →
      </a>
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
