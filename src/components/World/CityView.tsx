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

/** Codex's Industries model (one landmark per control room), already served for the World Descent preview. */
const LANDMARKS_PACKET = '/navigate-3d/preview/world-descent/motion-models/industries.js'

/** Reads the gzip+base64 GLB the packet script carries, without running the script. */
async function loadLandmarks(signal: AbortSignal): Promise<THREE.Object3D> {
  const text = await (await fetch(LANDMARKS_PACKET, { signal })).text()
  const b64 = /set\("industries","([^"]+)"/.exec(text)?.[1]
  if (!b64) throw new Error('landmark packet not recognised')
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  const glb = await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  ).arrayBuffer()
  const gltf = await new GLTFLoader().parseAsync(glb, '')
  return gltf.scene
}

const ALL_BUILDINGS: CityBuilding[] = [...CITY_BUILDINGS, PQC_TODAY_TOWER]

const PALETTE = {
  sky: '#eef4f8',
  ground: '#e4ebe6',
  road: '#cfd6dc',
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
    scene.fog = new THREE.Fog(PALETTE.sky, 120, 220)

    const camera = new THREE.PerspectiveCamera(40, mount.clientWidth / mount.clientHeight, 1, 400)
    camera.position.set(0, 62, 82)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 2, 0)
    controls.enableDamping = true
    controls.maxPolarAngle = Math.PI * 0.45
    controls.minDistance = 25
    controls.maxDistance = 150
    controls.update()

    scene.add(new THREE.HemisphereLight('#ffffff', '#b9c4bc', 1.6))
    const sun = new THREE.DirectionalLight('#ffffff', 1.6)
    sun.position.set(40, 80, 30)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 })
    scene.add(sun)

    // Ground and roads.
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 120),
      new THREE.MeshStandardMaterial({ color: PALETTE.ground })
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)
    const roadMat = new THREE.MeshStandardMaterial({ color: PALETTE.road })
    const addRoad = (w: number, d: number, x: number, z: number) => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), roadMat)
      r.position.set(x, 0.05, z)
      r.receiveShadow = true
      scene.add(r)
    }
    for (const z of [-19.5, 0, 19.5]) addRoad(84, z === 0 ? 10 : 3, 0, z)
    for (const x of [-35, -21, -7, 7, 21, 35]) addRoad(3, 66, x, 0)

    // Buildings.
    const pickables: THREE.Object3D[] = []
    const accents = new Map<string, THREE.MeshStandardMaterial[]>()
    const groups = new Map<string, THREE.Group>()
    let logo: THREE.Object3D | null = null

    for (const b of ALL_BUILDINGS) {
      const g = new THREE.Group()
      g.position.set(b.x, 0, b.z)
      const accent = new THREE.MeshStandardMaterial({ color: b.color })
      const wall = new THREE.MeshStandardMaterial({ color: PALETTE.wall })
      accents.set(b.id, [accent])
      buildShape(g, b, wall, accent)
      if (b.shape === 'pqc') {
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

    // Swap each building's simple shape for Codex's landmarks of its rooms once the model arrives.
    const abort = new AbortController()
    let landmarkScene: THREE.Object3D | null = null
    loadLandmarks(abort.signal)
      .then((root) => {
        if (abort.signal.aborted) return
        landmarkScene = root
        for (const b of ALL_BUILDINGS) {
          const portals = b.rooms
            .map((r) => root.getObjectByName(`Portal__${r}`))
            .filter((o): o is THREE.Object3D => !!o)
          const g = groups.get(b.id)
          if (!g || !portals.length || b.shape === 'pqc') continue
          for (const child of [...g.children]) if (child.userData.role !== 'plot') g.remove(child)
          const n = portals.length
          const cols = n === 1 ? 1 : 2
          const rows = Math.ceil(n / cols)
          const cell = 10.4 / cols
          portals.forEach((src, i) => {
            const p = src.clone()
            p.position.set(0, 0, 0)
            const size = new THREE.Box3().setFromObject(p).getSize(new THREE.Vector3())
            const s = Math.min(
              cell / Math.max(size.x, 0.01),
              10.4 / rows / Math.max(size.z, 0.01),
              7
            )
            p.scale.setScalar(s)
            const col = i % cols
            const row = Math.floor(i / cols)
            const lastAlone = n % 2 === 1 && i === n - 1 && n > 1
            p.position.set(
              lastAlone ? 0 : (col - (cols - 1) / 2) * cell,
              0.3,
              (row - (rows - 1) / 2) * (10.4 / rows)
            )
            p.traverse((o) => {
              if ((o as THREE.Mesh).isMesh) {
                o.castShadow = true
                o.receiveShadow = true
                o.userData.buildingId = b.id
                pickables.push(o)
              }
            })
            g.add(p)
          })
        }
      })
      .catch(() => {
        /* Keep the simple shapes if the landmark model cannot load. */
      })

    const applyMode = (m: BreakMode) => {
      for (const b of ALL_BUILDINGS) {
        const mats = accents.get(b.id) ?? []
        const exp = exposure.get(b.id) ?? { quantum: 0, ai: 0 }
        const base = new THREE.Color(b.color)
        let c = base
        if (m === 'quantum' && b.useCaseIds.length)
          c = base.clone().lerp(new THREE.Color(PALETTE.quantum), 0.25 + 0.75 * exp.quantum)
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
      abort.abort()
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
      landmarkScene?.traverse((o) => {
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
                {selected.shape === 'pqc'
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
                      {selected.shape === 'pqc' ? 'Team' : 'Rooms'}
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
      {building.shape === 'pqc' ? (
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

/** Simple miniature shapes, one per kind of building. The accent material carries the break colour. */
function buildShape(g: THREE.Group, b: CityBuilding, wall: THREE.Material, accent: THREE.Material) {
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, m = wall) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
    mesh.position.set(x, y + h / 2, z)
    g.add(mesh)
    return mesh
  }
  const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, m = wall) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 24), m)
    mesh.position.set(x, y + h / 2, z)
    g.add(mesh)
    return mesh
  }
  box(11, 0.3, 11, 0, 0, 0, accent).userData.role = 'plot'
  switch (b.shape) {
    case 'classic': {
      box(8, 5, 6, 0, 0.3, 0)
      for (const x of [-3, -1, 1, 3]) cyl(0.35, 0.35, 4, x, 0.3, 3.4)
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2, 4), accent)
      roof.rotation.y = Math.PI / 4
      roof.scale.z = 0.8
      roof.position.set(0, 6.3, 0)
      g.add(roof)
      break
    }
    case 'vault':
      box(7, 6, 7, 0, 0.3, 0)
      cyl(1.8, 1.8, 0.6, 0, 3, 3.6, accent).rotation.x = Math.PI / 2
      box(7.4, 0.8, 7.4, 0, 6.3, 0, accent)
      break
    case 'tower':
      box(6, 16, 6, 0, 0.3, 0)
      box(6.2, 0.6, 6.2, 0, 16.3, 0, accent)
      for (let y = 2; y < 16; y += 3) box(6.1, 0.3, 6.1, 0, y, 0, accent)
      break
    case 'datacenter':
      box(9, 4, 7, 0, 0.3, 0)
      for (const x of [-3, 0, 3]) box(1.6, 1.2, 1.6, x, 4.3, 0, accent)
      break
    case 'dome':
      box(9, 4, 7, 0, 0.3, 0)
      {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(2.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          accent
        )
        dome.position.set(0, 4.3, 0)
        g.add(dome)
      }
      break
    case 'hospital':
      box(9, 7, 6, 0, 0.3, 0)
      box(3, 0.9, 0.3, 0, 5, 3.1, accent)
      box(0.9, 3, 0.3, 0, 4, 3.1, accent)
      break
    case 'shop':
      box(8, 3.5, 6, 0, 0.3, 0)
      box(8.6, 0.4, 2, 0, 3, 3.6, accent)
      break
    case 'office':
      box(7, 9, 6, 0, 0.3, 0)
      box(7.2, 0.5, 6.2, 0, 9.3, 0, accent)
      break
    case 'street': {
      box(9, 0.1, 3, 0, 0.3, 0, new THREE.MeshStandardMaterial({ color: '#9aa4ad' }))
      for (const x of [-2.5, 2.5]) {
        box(3, 1, 1.6, x, 0.6, 0, accent)
        box(1.8, 0.8, 1.4, x, 1.6, 0)
      }
      cyl(0.15, 0.15, 4, 4.5, 0.3, -2.5)
      break
    }
    case 'factory':
      box(9, 4, 7, 0, 0.3, 0)
      for (const x of [-3, 0, 3]) box(2.8, 1.2, 7, x, 4.3, 0, accent).rotation.z = 0.3
      cyl(0.6, 0.8, 8, 3.5, 0.3, -2.5)
      break
    case 'house':
      box(5, 3, 5, -2, 0.3, 0)
      {
        const roof = new THREE.Mesh(new THREE.ConeGeometry(4, 2, 4), accent)
        roof.rotation.y = Math.PI / 4
        roof.position.set(-2, 4.3, 0)
        g.add(roof)
      }
      box(3, 2.5, 4, 3, 0.3, 0)
      break
    case 'cinema':
      box(9, 5, 6, 0, 0.3, 0)
      box(6, 1.6, 0.4, 0, 5, 3.2, accent)
      break
    case 'gate':
      box(8, 4, 5, 0, 0.3, -1)
      for (const x of [-3, 3]) box(1, 3, 1, x, 0.3, 3)
      box(7, 0.6, 1, 0, 3.3, 3, accent)
      break
    case 'mast':
      box(5, 3, 5, -2.5, 0.3, 0)
      cyl(0.3, 0.8, 14, 3, 0.3, 0)
      for (const y of [10, 12.5]) box(2.4, 0.5, 0.5, 3, y, 0, accent)
      break
    case 'plant':
      box(5, 4, 6, -2.5, 0.3, 0)
      cyl(1.6, 2.2, 7, 2.5, 0.3, -1.5, accent)
      cyl(0.4, 0.4, 9, -3.5, 0.3, -2)
      break
    case 'station':
      box(10, 3.5, 4, 0, 0.3, -2)
      box(10.4, 0.4, 5, 0, 3.8, -2, accent)
      box(10, 0.3, 1.2, 0, 0.3, 2.5, new THREE.MeshStandardMaterial({ color: '#9aa4ad' }))
      box(4, 1.4, 1, -1, 0.6, 2.5, accent)
      break
    case 'campus':
      box(4, 5, 8, -2.5, 0.3, 0)
      box(4, 5, 4, 2.5, 0.3, -2)
      cyl(0.6, 0.6, 7, 2.5, 0.3, 2.5, accent)
      break
    case 'water':
      cyl(2.6, 2.6, 1.2, -2, 0.3, 1.5, accent)
      cyl(1.8, 1.8, 1.2, 2.5, 0.3, -1.5, accent)
      box(3, 3, 3, 2.5, 0.3, 2.5)
      break
    case 'pqc':
      box(6, 15, 6, 0, 0.3, 0)
      box(6.4, 0.6, 6.4, 0, 15.3, 0, accent)
      for (let y = 2; y < 15; y += 3) box(6.1, 0.3, 6.1, 0, y, 0, accent)
      cyl(0.2, 0.2, 2.5, 0, 15.9, 0, accent)
      break
  }
}
