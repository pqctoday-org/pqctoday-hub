// SPDX-License-Identifier: AGPL-3.0-only
/**
 * /navigate — the force-cluster graph of the whole PQC knowledge hub.
 * design_handoff_force_cluster/IMPLEMENTATION-PLAN-2026-08-28.md.
 *
 * Vanilla/imperative three.js — NOT @react-three/fiber. R3F was tried first
 * per an earlier user decision, then reverted (still 2026-08-28) after it was
 * found to break `tsc -b` project-wide: importing @react-three/fiber's JSX
 * IntrinsicElements augmentation (which maps over three's entire, now-huge
 * WebGPU/TSL-inflated export surface) corrupted JSX prop-checking for ~50
 * unrelated files with no relation to this page. Confirmed across multiple
 * @react-three/fiber/@types/three version combinations, not a fluke. This
 * component owns its own THREE.Scene/renderer/animation-loop lifecycle
 * directly instead.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, ChevronDown, Filter, Home, Minus, Plus, Search, X } from 'lucide-react'
import { useSearchParams } from 'react-router'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import {
  faceCameraQuaternion,
  loadNodeShapes,
  shapeScaleForDistance,
  writeNodeLayerMatrices,
  type NodeShapeGeometries,
} from './nodeShapes'
import {
  buildForceClusterGraph,
  loadPatentsIntoGraph,
  resolveGraphNodeId,
  type ForceClusterGraph,
  type ForceClusterNode,
  type ForceClusterNodeType,
} from '@/data/forceClusterGraph'
import { NavigateDetailPanel } from './NavigateDetailPanel'
import { NavigateSearch } from './NavigateSearch'
import { DEFAULT_ENABLED_TYPES, GRAPH_TOKEN, NODE_TYPES, TYPE_LABEL } from './graphVisuals'
import { Expander, resolveChartColor, type ChartTokenSpec } from '@/components/grammar'
import {
  buildVisibleSubgraph,
  DEFAULT_MAX_NODES,
  dimensionOptions,
  filterNodes,
  MAX_NODES_STEP,
  MIN_MAX_NODES,
  rankVisibleNodes,
  subCategoriesOf,
  subKey,
  type GraphFilters,
} from './graphFilters'
import { placeLabels, truncateLabel, type LabelCandidate } from './labelPlacement'
import {
  boundingSphere,
  easeInOutCubic,
  frameCluster,
  frameDistance,
  nodeApproach,
} from './cameraPath'
import { buildItinerary, skippedCategories, type TourStop } from './tourItinerary'
import {
  MotionControls,
  MOTION_SPEED_DEFAULT,
  MOTION_SPEED_MAX,
  MOTION_SPEED_MIN,
  type MotionMode,
  type TourProgress,
} from './MotionControls'
import { TourCaption } from './TourCaption'
import { Button } from '@/components/ui/button'
import { NavigateGuide, NavigateRelatedPages } from './NavigateGuide'
import { NAVIGATE_ROLE_START } from './navigateRoleStart'
import { cn } from '@/lib/utils'
import { PERSONAS } from '@/data/learningPersonas'
import {
  BlockFrame,
  BlockSkeleton,
  CANVAS_PAGE_COLUMN,
  CANVAS_STAGE,
  NoticeLine,
  PageHeader,
} from '@/components/grammar'
import { guideStartsClosed, isGuideVisible, REOPEN_GUIDE } from './guideState'
import { usePersonaStore } from '@/store/usePersonaStore'

function resolveGraphColor(token: ChartTokenSpec): THREE.Color {
  const isDark = document.documentElement.classList.contains('dark')
  const cssColor = resolveChartColor(
    token.varName,
    isDark ? token.fallback.dark : token.fallback.light
  )
  return new THREE.Color().setStyle(cssColor)
}

/** Evenly distributes `count` points on a sphere of the given radius (golden-angle spiral). */
function fibonacciSphere(count: number, radius: number): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(count - 1, 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = goldenAngle * i
    points.push(
      new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius)
    )
  }
  return points
}

// Connection count (degree) is encoded as color darkness + opacity, not size
// — a node's radius is constant. Tried size-by-degree first; changed to this
// on direct request. InstancedMesh has no native per-instance alpha (only
// per-instance RGB via setColorAt), so each category is split into
// DEGREE_TIER_COUNT discrete InstancedMeshes (one per degree band), each
// with its own material lightness/opacity — real per-instance variation
// without a custom shader, at the cost of banding rather than a continuous
// gradient.
const NODE_RADIUS = 0.4
const DEGREE_TIER_COUNT = 5

/** 0 (lowest connectivity) .. 1 (highest), same sqrt curve as the old size mapping so the ranking still reads the same way. */
function degreeRank(degree: number, maxDegree: number): number {
  if (maxDegree <= 0) return 0
  return Math.sqrt(degree) / Math.sqrt(maxDegree)
}

function degreeTier(degree: number, maxDegree: number): number {
  const rank = degreeRank(degree, maxDegree)
  return Math.min(DEGREE_TIER_COUNT - 1, Math.floor(rank * DEGREE_TIER_COUNT))
}

/** Darker + more opaque for higher tiers, lighter + more transparent for lower ones. */
function tierAppearance(
  baseColor: THREE.Color,
  tier: number
): { color: THREE.Color; opacity: number } {
  const t = DEGREE_TIER_COUNT <= 1 ? 1 : tier / (DEGREE_TIER_COUNT - 1)
  const hsl = { h: 0, s: 0, l: 0 }
  baseColor.getHSL(hsl)
  const LIGHTNESS_SPAN = 0.3 // lowest tier: +18%, highest tier: -12%, relative to the base token's own lightness
  const lightness = Math.min(0.92, Math.max(0.08, hsl.l + LIGHTNESS_SPAN * (0.6 - t)))
  const color = new THREE.Color().setHSL(hsl.h, hsl.s, lightness)
  const MIN_OPACITY = 0.35
  const opacity = MIN_OPACITY + t * (1 - MIN_OPACITY)
  return { color, opacity }
}

// How many node (or sub-category) labels may be on screen at once — the
// placement pass (labelPlacement.ts) keeps at most this many, none
// overlapping. 40 fits comfortably at 1440×900 with 40-char titles; the
// slider lets a reader trade density for coverage.
const DEFAULT_LABEL_BUDGET = 40
const MIN_LABEL_BUDGET = 8
const MAX_LABEL_BUDGET = 120
const LABEL_BUDGET_STEP = 4
// Clearance between two placed labels, in CSS pixels.
const LABEL_MARGIN_PX = 3
// Sub-label placement priorities sit this far above node-label priorities
// (node degree, tops out in the low thousands) — see applyFilters' sub-label
// block for why.
const SUB_LABEL_PRIORITY_BASE = 1_000_000

// How long the filter panel stays expanded after the last filter-changing
// interaction before it collapses back to a pill, freeing up screen space. The
// clock does not run while the pointer is over the panel or focus is inside it.
const PANEL_IDLE_COLLAPSE_MS = 5000

// A press that moves further than this before release is an orbit drag, not a click:
// releasing a drag over empty space must not deselect the record or drop the spotlight.
const CLICK_MAX_TRAVEL_PX = 5

// Ported directly from the design handoff's real reference implementation
// (design_handoff_force_cluster/reference/ForceCluster3D.dc.html,
// buildGraph()/fibPoints() — read 2026-08-28 after an earlier from-scratch
// attempt substituted a naive single-sphere layout with no real clustering
// or edge rendering, which is not what was asked for). Same two-level
// Fibonacci-sphere placement (type centers, then each type's subcategory
// centers using its real distinct `sub` values) and the same three-part
// relaxation: pairwise repulsion, edge attraction past a target distance,
// and a dual restoring force (strong pull to the subcategory center, weak
// pull to the type center) — same constants as the reference, not guessed.
const TYPE_SPHERE_RADIUS = 19
const REPULSION_MIN_SEP = 1.05
const REPULSION_STRENGTH = 0.16
const EDGE_TARGET_DIST = 3.2
const EDGE_ATTRACTION = 0.012
const SUB_HOME_RESTORE = 0.05
const TYPE_HOME_RESTORE = 0.006
const RELAX_ITERATIONS = 24
// Time budget cap so initial warm-up settles well under 2s even on constrained CPUs.
const RELAX_MAX_MS = 800

interface GraphLayout {
  position: Map<string, THREE.Vector3>
  typeCenters: Map<ForceClusterNodeType, THREE.Vector3>
  subCenters: Map<string, THREE.Vector3>
}

/**
 * `seed` (optional) holds positions from the previous layout: a seeded node
 * starts there and is held there for the whole relaxation, so only nodes
 * without a seed move. Revealing one hidden node uses this — the rest of the
 * graph stays exactly where the reader last saw it, instead of re-clustering
 * from random jitter the way a filter change does on purpose.
 */
function computeLayout(
  graph: ForceClusterGraph,
  seed?: ReadonlyMap<string, THREE.Vector3>
): GraphLayout {
  const typeCenters = new Map<ForceClusterNodeType, THREE.Vector3>(
    fibonacciSphere(NODE_TYPES.length, TYPE_SPHERE_RADIUS).map((p, i) => [
      // eslint-disable-next-line security/detect-object-injection -- i is a numeric loop index into a same-length array, not user input
      NODE_TYPES[i],
      p,
    ])
  )

  const byType = new Map<ForceClusterNodeType, ForceClusterNode[]>()
  for (const node of graph.nodes) byType.set(node.type, [...(byType.get(node.type) ?? []), node])

  // Level 2: each type's real distinct `sub` values (not a fixed enum —
  // computed from the live data, since this graph's `sub` fields aren't a
  // small fixed taxonomy the way the reference's SUBCATS was for every type).
  const subCenters = new Map<string, THREE.Vector3>()
  for (const [type, nodes] of byType) {
    const subs = Array.from(new Set(nodes.map((n) => n.sub)))
    const subSphereRadius = Math.max(3.2, 1.6 + subs.length * 0.45)
    const typeCenter = typeCenters.get(type) ?? new THREE.Vector3()
    fibonacciSphere(subs.length, subSphereRadius).forEach((p, i) => {
      // eslint-disable-next-line security/detect-object-injection -- i is a numeric loop index into a same-length array, not user input
      subCenters.set(`${type}::${subs[i]}`, typeCenter.clone().add(p))
    })
  }

  const position = new Map<string, THREE.Vector3>()
  const subHome = new Map<string, THREE.Vector3>()
  const typeHome = new Map<string, THREE.Vector3>()
  for (const [type, nodes] of byType) {
    const typeCenter = typeCenters.get(type) ?? new THREE.Vector3()
    for (const node of nodes) {
      const center = subCenters.get(`${type}::${node.sub}`) ?? typeCenter
      subHome.set(node.id, center)
      typeHome.set(node.id, typeCenter)
      const seeded = seed?.get(node.id)
      position.set(
        node.id,
        seeded
          ? seeded.clone()
          : center
              .clone()
              .add(
                new THREE.Vector3(
                  (Math.random() - 0.5) * 1.5,
                  (Math.random() - 0.5) * 1.5,
                  (Math.random() - 0.5) * 1.5
                )
              )
      )
    }
  }

  // Pairwise repulsion is scoped per-type (not global) and spatially gridded
  // within each type — a real optimization, not a fidelity cut. The
  // reference's own O(n^2) global repulsion is fine at its ~330-node dataset
  // but doesn't scale to this graph's 2,382 nodes (measured: ~9.5s to first
  // render, unacceptable). Cross-type repulsion is safe to skip because type
  // anchors sit >=19 units apart (TYPE_SPHERE_RADIUS) while REPULSION_MIN_SEP
  // is 1.05 — cross-type pairs never get close enough to trigger it anyway,
  // so scoping to within-type changes performance, not behavior. The spatial
  // grid (cell size = 2x MIN_SEP) then skips comparing node pairs that are
  // farther apart than any neighboring cell could put them, again a pure
  // performance win over the reference's brute-force check-every-pair.
  const cellSize = REPULSION_MIN_SEP * 2
  const cellKey = (p: THREE.Vector3) =>
    `${Math.floor(p.x / cellSize)}_${Math.floor(p.y / cellSize)}_${Math.floor(p.z / cellSize)}`

  const tmp = new THREE.Vector3()
  const relaxStart = typeof performance !== 'undefined' ? performance.now() : 0

  for (let iter = 0; iter < RELAX_ITERATIONS; iter++) {
    if (
      iter > 0 &&
      typeof performance !== 'undefined' &&
      performance.now() - relaxStart >= RELAX_MAX_MS
    ) {
      break
    }
    for (const [, nodes] of byType) {
      const grid = new Map<string, ForceClusterNode[]>()
      for (const node of nodes) {
        const p = position.get(node.id)
        if (!p) continue
        const key = cellKey(p)
        const bucket = grid.get(key)
        if (bucket) bucket.push(node)
        else grid.set(key, [node])
      }
      const checked = new Set<string>()
      for (const node of nodes) {
        const a = position.get(node.id)
        if (!a) continue
        const cx = Math.floor(a.x / cellSize)
        const cy = Math.floor(a.y / cellSize)
        const cz = Math.floor(a.z / cellSize)
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
              const neighbors = grid.get(`${cx + dx}_${cy + dy}_${cz + dz}`)
              if (!neighbors) continue
              for (const other of neighbors) {
                if (other.id === node.id) continue
                const pairKey =
                  node.id < other.id ? `${node.id}|${other.id}` : `${other.id}|${node.id}`
                if (checked.has(pairKey)) continue
                checked.add(pairKey)
                const b = position.get(other.id)
                if (!b) continue
                tmp.subVectors(a, b)
                const dist = Math.max(tmp.length(), 0.001)
                if (dist < REPULSION_MIN_SEP) {
                  tmp.multiplyScalar(((REPULSION_MIN_SEP - dist) * REPULSION_STRENGTH) / dist)
                  a.add(tmp)
                  b.sub(tmp)
                }
              }
            }
          }
        }
      }
    }
    for (const edge of graph.edges) {
      const a = position.get(edge.from)
      const b = position.get(edge.to)
      if (!a || !b) continue
      tmp.subVectors(b, a)
      const dist = tmp.length()
      if (dist > EDGE_TARGET_DIST) {
        tmp.multiplyScalar(((dist - EDGE_TARGET_DIST) * EDGE_ATTRACTION) / dist)
        a.add(tmp)
        b.sub(tmp)
      }
    }
    for (const node of graph.nodes) {
      const pos = position.get(node.id)
      const sHome = subHome.get(node.id)
      const tHome = typeHome.get(node.id)
      if (!pos || !sHome || !tHome) continue
      tmp.subVectors(sHome, pos).multiplyScalar(SUB_HOME_RESTORE)
      pos.add(tmp)
      tmp.subVectors(tHome, pos).multiplyScalar(TYPE_HOME_RESTORE)
      pos.add(tmp)
    }
    // Held in place every pass (not restored once at the end) so a new node
    // relaxes against the neighbours as the reader sees them, not against
    // neighbours that have drifted and then snapped back.
    if (seed) {
      for (const [id, held] of seed) position.get(id)?.copy(held)
    }
  }

  return { position, typeCenters, subCenters }
}

async function createRenderer(canvas: HTMLCanvasElement): Promise<THREE.WebGLRenderer> {
  // WebGPU-with-WebGL-fallback (plan §2.5). WebGPURenderer's type is
  // structurally compatible with WebGLRenderer for the render()/setSize()/
  // dispose() calls this component makes, so callers can treat the return
  // value uniformly regardless of which backend actually got constructed.
  if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
    try {
      const { WebGPURenderer } = await import('three/webgpu')
      const renderer = new WebGPURenderer({ canvas, antialias: true, alpha: true })
      await renderer.init()
      return renderer as unknown as THREE.WebGLRenderer
    } catch {
      // Falls through to WebGL below — a browser can advertise navigator.gpu
      // and still fail WebGPU device/adapter init (driver blocklists, etc).
    }
  }
  return new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
}

// Label LOD tiers (§ labels — ported from the reference's updateLOD(), same
// distance thresholds): far out only category labels show; mid-zoom swaps to
// subcategory labels; zoomed in close shows individual node labels instead.
const LOD_FAR_DISTANCE = 46
const LOD_MID_DISTANCE = 20

// Tour timing (navigate-motion-modes-plan-08292026.md §4.6) — a category
// beat lingers longer on the pull-back (more to read/orient to) than a node
// stop, which lingers longer on the dwell (that's where the caption bar and
// the actual content live) than on the flight itself.
const TOUR_TOP_N = 10
const TOUR_CATEGORY_FLIGHT_MS = 3500
const TOUR_CATEGORY_DWELL_MS = 2000
const TOUR_NODE_FLIGHT_MS = 1800
const TOUR_NODE_DWELL_MS = 2500
const TOUR_NODE_APPROACH_DISTANCE = 7
const TOUR_FRAME_PADDING = 1.15
const TOUR_CAMERA_FOV_DEG = 50

const MOTION_STORAGE_KEY = 'pqctoday:navigate:motion'
const GUIDE_DISMISSED_KEY = 'pqctoday:navigate:guide-dismissed'

/** Shared empty set — a stable identity, so resetting to "nothing revealed" never re-renders by itself. */
const EMPTY_NODE_IDS: ReadonlySet<string> = new Set()

/** Whether the reader already closed the "Explore how the hub connects" guide. Best-effort: storage can be blocked, and then the guide simply shows each visit. */
function loadGuideDismissed(): boolean {
  if (typeof window === 'undefined') return false
  let stored = false
  try {
    stored = window.localStorage.getItem(GUIDE_DISMISSED_KEY) === '1'
  } catch {
    // Storage blocked: the screen-size rule still applies.
  }
  const isPhone =
    typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches
  return guideStartsClosed(stored, isPhone)
}

function saveGuideDismissed() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(GUIDE_DISMISSED_KEY, '1')
  } catch {
    // Best-effort persistence — private browsing / a full storage quota should not break the page.
  }
}

interface MotionPrefs {
  mode: MotionMode
  speed: number
}

function defaultMotionMode(): MotionMode {
  // Start stationary by default so readers can inspect nodes without motion sickness;
  // Spin and Tour remain one click away in MotionControls.
  return 'off'
}

/** Reads persisted mode/speed from localStorage, falling back safely on anything malformed — a corrupt or hand-edited value must not wedge the page. */
function loadMotionPrefs(): MotionPrefs {
  const fallback: MotionPrefs = { mode: defaultMotionMode(), speed: MOTION_SPEED_DEFAULT }
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(MOTION_STORAGE_KEY)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return fallback
    const { mode, speed } = parsed as { mode?: unknown; speed?: unknown }
    const validMode: MotionMode =
      mode === 'off' || mode === 'spin' || mode === 'tour' ? mode : fallback.mode
    const validSpeed =
      typeof speed === 'number' && speed >= MOTION_SPEED_MIN && speed <= MOTION_SPEED_MAX
        ? speed
        : MOTION_SPEED_DEFAULT
    return { mode: validMode, speed: validSpeed }
  } catch {
    return fallback
  }
}

function saveMotionPrefs(prefs: MotionPrefs) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Best-effort persistence — private browsing / a full storage quota should not break the page.
  }
}

/**
 * Every category/sub-category/node label is a real `<button>`, not a
 * decorative div — clicking (or Tab+Enter/Space-ing) any label selects the
 * category/sub-category/node it names. `pointer-events` is toggled per-label
 * by updateLod()/applyTourLabelFocus() alongside opacity: a label hidden by
 * LOD (opacity:0) must not still be clickable/tabbable, or a user could
 * "click" empty space and keyboard users would tab through hundreds of
 * invisible controls.
 */
function makeLabelDiv(
  text: string,
  style: {
    size: number
    weight: number
    color: string
    background?: string
    padding?: string
    uppercase?: boolean
  },
  interactive: { ariaLabel: string; onActivate: () => void }
): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = text
  button.setAttribute('aria-label', interactive.ariaLabel)
  button.style.cssText = [
    'appearance:none',
    'border:0',
    'margin:0',
    'display:block',
    `font:${style.weight} ${style.size}px Inter, system-ui, sans-serif`,
    `color:${style.color}`,
    style.background ? `background:${style.background}` : 'background:transparent',
    `padding:${style.padding ?? '0'}`,
    'border-radius:4px',
    'white-space:nowrap',
    'cursor:pointer',
    'letter-spacing:0.02em',
    style.uppercase ? 'text-transform:uppercase' : '',
    'opacity:0',
    'pointer-events:none',
    'transition:opacity .15s',
  ]
    .filter(Boolean)
    .join(';')
  button.addEventListener('click', interactive.onActivate)
  return button
}

/** World-independent (still local to rotatingGroup) snapshot of the layout a given applyFilters() call produced — the guided tour needs real node/category positions to fly to, which applyFilters previously computed and threw away. */
interface LayoutSnapshot {
  positionById: Map<string, THREE.Vector3>
  typeCenters: Map<ForceClusterNodeType, THREE.Vector3>
  /** Keyed `${type}::${sub}` — lets a sub-category spotlight frame the same real cluster center the layout already placed it at, same as typeCenters does for a whole category. */
  subCenters: Map<string, THREE.Vector3>
  visibleNodes: ForceClusterNode[]
}

/** A single-selection "spotlight" on one category, or one sub-category within it. Mutually exclusive with node selection (selectedNodeId) — set either, never both, so exactly one thing is ever framed/highlighted at a time. */
interface ClusterSelection {
  type: ForceClusterNodeType
  /** null = whole category selected; a string = that specific sub-category within it. */
  sub: string | null
}

/** Click callbacks wired onto every category/sub-category/node label button at creation time — the labels live inside buildScene/applyFilters (outside the component), so this is how their clicks reach back into React state. */
interface SceneHandlers {
  onSelectCategory: (type: ForceClusterNodeType) => void
  onSelectSub: (type: ForceClusterNodeType, sub: string) => void
  onSelectNode: (nodeId: string) => void
}

interface BuiltScene {
  scene: THREE.Scene
  /**
   * Filters to the enabled types/sub-categories and the top `maxNodes` by
   * connection count (degree, shared round-robin across categories — see
   * graphFilters.rankVisibleNodes), then fully recomputes the cluster layout
   * on that filtered subgraph — not a visibility toggle over the original
   * layout. Toggling a whole category off/on leaves gaps and stale positions
   * otherwise; a real re-cluster is what "refresh the clustering" means.
   */
  applyFilters: (filters: GraphFilters, options?: { keepPositions?: boolean }) => LayoutSnapshot
  /** Swap the backing graph (e.g. after merging the lazy-loaded `patents` shard) before re-applying filters. */
  setGraph: (nextGraph: ForceClusterGraph) => void
  /** The layout produced by buildScene's own initial applyFilters() call, so callers don't need to re-derive it. */
  initialLayout: LayoutSnapshot
}

/** Shape orientation before the first frame turns it toward the camera; the per-frame pass in ForceClusterView replaces it. */
const INITIAL_SHAPE_ORIENTATION = new THREE.Quaternion()

function buildScene(
  graph: ForceClusterGraph,
  handlers: SceneHandlers,
  initialFilters: GraphFilters,
  shapes: NodeShapeGeometries
): BuiltScene {
  let currentGraph = graph
  const scene = new THREE.Scene()
  // Sky/ground fill plus a key and a rim light, so the node shapes' bevels and
  // raised details read as solid forms; flat ambient light hid them.
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c0cc, 0.75))
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.9)
  dirLight.position.set(30, 40, 20)
  scene.add(dirLight)
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.35)
  rimLight.position.set(-25, 10, -30)
  scene.add(rimLight)

  // Sizing stays keyed to each node's degree in the FULL graph (not the
  // filtered subgraph) so a node's size doesn't jump around just because
  // something else got filtered out — only its presence/position does.
  const maxDegree = graph.nodes.reduce((m, n) => Math.max(m, n.degree), 0)

  // A type the shape file doesn't provide falls back to this sphere.
  const fallbackGeometry = new THREE.SphereGeometry(1, 10, 10)
  const rotatingGroup = new THREE.Group()
  rotatingGroup.name = 'force-cluster-graph'
  scene.add(rotatingGroup)

  // The positions the last applyFilters produced — the seed for a
  // keepPositions relayout (revealing one hidden node without moving the rest).
  let lastPositions: ReadonlyMap<string, THREE.Vector3> | undefined

  function applyFilters(
    filters: GraphFilters,
    options: { keepPositions?: boolean } = {}
  ): LayoutSnapshot {
    for (const child of [...rotatingGroup.children]) {
      rotatingGroup.remove(child)
      if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
        // Node layers share one geometry per type across every re-filter;
        // only the per-layer edge geometry is owned by the child.
        if (!child.userData.sharedGeometry) child.geometry.dispose()
        const material = Array.isArray(child.material) ? child.material : [child.material]
        for (const m of material) m.dispose()
      } else if (child instanceof CSS2DObject) {
        // CSS2DRenderer only ever APPENDS elements as it traverses visible
        // objects each frame — it has no removal hook of its own, so a
        // CSS2DObject taken out of the scene graph leaves its div orphaned
        // in the DOM forever unless removed explicitly here.
        child.element.remove()
      }
    }

    const subgraph = buildVisibleSubgraph(currentGraph, filters)
    const { nodes: visibleNodes, edges: visibleEdges } = subgraph
    const nodesById = new Map(visibleNodes.map((n) => [n.id, n]))

    const {
      position: positionById,
      typeCenters,
      subCenters,
    } = computeLayout(subgraph, options.keepPositions ? lastPositions : undefined)
    lastPositions = positionById

    // Real (post-relaxation) centroids per type/sub — typeCenters/subCenters
    // above are the idealized fibonacci-sphere anchors nodes are pulled
    // TOWARD during layout, not where they actually end up; cross-category
    // edge attraction (a heavily-cited category like Standard gets pulled
    // toward whatever it's most connected to) can leave the real cluster
    // measurably off that anchor. Used for label placement (below) AND for
    // spotlight camera framing (ForceClusterView's flyToSpotlight) — putting
    // a label at the idealized anchor while the camera frames the real
    // cluster can literally leave that label outside the frame; a label at
    // the real centroid never can, since the centroid of a point set always
    // sits inside the region framed to contain that same set.
    const realTypeCenters = new Map<ForceClusterNodeType, THREE.Vector3>()
    const realSubCenters = new Map<string, THREE.Vector3>()
    {
      const typeSums = new Map<ForceClusterNodeType, { sum: THREE.Vector3; count: number }>()
      const subSums = new Map<string, { sum: THREE.Vector3; count: number }>()
      for (const node of visibleNodes) {
        const pos = positionById.get(node.id)
        if (!pos) continue
        const typeEntry = typeSums.get(node.type) ?? { sum: new THREE.Vector3(), count: 0 }
        typeEntry.sum.add(pos)
        typeEntry.count += 1
        typeSums.set(node.type, typeEntry)
        const subKey = `${node.type}::${node.sub}`
        const subEntry = subSums.get(subKey) ?? { sum: new THREE.Vector3(), count: 0 }
        subEntry.sum.add(pos)
        subEntry.count += 1
        subSums.set(subKey, subEntry)
      }
      for (const [type, { sum, count }] of typeSums)
        realTypeCenters.set(type, sum.divideScalar(count))
      for (const [key, { sum, count }] of subSums) realSubCenters.set(key, sum.divideScalar(count))
    }

    const byType = new Map<ForceClusterNodeType, ForceClusterNode[]>()
    for (const node of visibleNodes) byType.set(node.type, [...(byType.get(node.type) ?? []), node])

    for (const [type, nodes] of byType) {
      // eslint-disable-next-line security/detect-object-injection -- type is drawn from the typed ForceClusterNodeType union, not user input
      const token = GRAPH_TOKEN[type]
      const baseColor = resolveGraphColor(token)

      const nodesByTier = new Map<number, ForceClusterNode[]>()
      for (const node of nodes) {
        const tier = degreeTier(node.degree, maxDegree)
        nodesByTier.set(tier, [...(nodesByTier.get(tier) ?? []), node])
      }

      for (const [tier, tierNodes] of nodesByTier) {
        const { color, opacity } = tierAppearance(baseColor, tier)
        const material = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.4,
          metalness: 0.1,
          transparent: opacity < 1,
          opacity,
        })
        const geometry = shapes.get(type) ?? fallbackGeometry
        const mesh = new THREE.InstancedMesh(geometry, material, tierNodes.length)
        mesh.userData.sharedGeometry = true
        mesh.name = `graph-layer-${type}-tier${tier}`
        // Click-to-select (§ detail panel) resolves an InstancedMesh raycast hit's
        // instanceId back to a real node via this — three.js's userData bag is the
        // straightforward way to carry app data alongside a scene object.
        mesh.userData.nodes = tierNodes
        // Instance matrices are rebuilt from these each time the shapes turn
        // toward the camera (ForceClusterView's per-frame pass) or a
        // category/sub-category spotlight hides non-matching instances by
        // zeroing their scale (applySpotlightVisibility) — nothing moves or
        // relayouts, and a cleared spotlight restores each instance exactly.
        mesh.userData.positions = tierNodes.map((node) => positionById.get(node.id))
        mesh.userData.hidden = tierNodes.map(() => false)
        mesh.userData.radius = NODE_RADIUS
        writeNodeLayerMatrices(mesh, INITIAL_SHAPE_ORIENTATION)
        rotatingGroup.add(mesh)
      }
    }

    // Edges — actual visible lines, not just an input to degree/sizing. Low
    // opacity is deliberate: rendered at full opacity this is an unreadable
    // hairball; muted lines let the node clusters and colors stay legible
    // while the connective structure is still genuinely visible.
    const edgePositions = new Float32Array(visibleEdges.length * 6)
    // One entry per rendered edge (parallel to edgePositions' vertex pairs) —
    // a spotlight needs each edge's own endpoint type/sub to decide whether
    // to collapse it, since this is a single shared LineSegments with no
    // per-segment visibility of its own (see applySpotlightVisibility).
    const edgeMeta: {
      fromType: ForceClusterNodeType
      fromSub: string
      toType: ForceClusterNodeType
      toSub: string
    }[] = []
    let edgeVertexCount = 0
    for (const edge of visibleEdges) {
      const fromNode = nodesById.get(edge.from)
      const toNode = nodesById.get(edge.to)
      const from = positionById.get(edge.from)
      const to = positionById.get(edge.to)
      if (!from || !to || !fromNode || !toNode) continue
      const base = edgeVertexCount * 6
      // eslint-disable-next-line security/detect-object-injection -- base is a computed numeric index into a pre-sized typed array, not user input
      edgePositions[base] = from.x
      edgePositions[base + 1] = from.y
      edgePositions[base + 2] = from.z
      edgePositions[base + 3] = to.x
      edgePositions[base + 4] = to.y
      edgePositions[base + 5] = to.z
      edgeMeta.push({
        fromType: fromNode.type,
        fromSub: fromNode.sub,
        toType: toNode.type,
        toSub: toNode.sub,
      })
      edgeVertexCount += 1
    }
    const edgeGeometry = new THREE.BufferGeometry()
    const edgePositionAttr = new THREE.BufferAttribute(
      edgePositions.slice(0, edgeVertexCount * 6),
      3
    )
    edgeGeometry.setAttribute('position', edgePositionAttr)
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color().setStyle(resolveChartColor('--muted-foreground', [220, 10, 48])),
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    })
    const edgeLines = new THREE.LineSegments(edgeGeometry, edgeMaterial)
    edgeLines.name = 'graph-edges'
    edgeLines.userData.edgeMeta = edgeMeta
    // An independent copy (not a view) of the real endpoint coordinates — a
    // spotlight collapses non-matching edges to a point in-place on
    // edgePositionAttr.array, and needs the originals to restore exactly.
    edgeLines.userData.baseline = Float32Array.from(edgePositionAttr.array)
    rotatingGroup.add(edgeLines)

    // Labels — three LOD tiers, opacity toggled per-frame by updateLOD() in
    // the component (§ labels, ported from the reference's own three-tier
    // system: category name only when zoomed far out, subcategory name at
    // mid-zoom, individual node name zoomed in close).
    for (const [type] of byType) {
      const center = realTypeCenters.get(type)
      if (!center) continue
      // eslint-disable-next-line security/detect-object-injection -- type is drawn from the typed ForceClusterNodeType union, not user input
      const token = GRAPH_TOKEN[type]
      // eslint-disable-next-line security/detect-object-injection -- type is drawn from the typed ForceClusterNodeType union, not user input
      const typeLabelText = TYPE_LABEL[type]
      const div = makeLabelDiv(
        typeLabelText,
        {
          size: 13,
          weight: 700,
          color: `hsl(var(${token.varName}))`,
          background: 'hsl(var(--card) / 0.85)',
          padding: '3px 9px',
        },
        {
          ariaLabel: `Focus the ${typeLabelText} category`,
          onActivate: () => handlers.onSelectCategory(type),
        }
      )
      const label = new CSS2DObject(div)
      label.position.copy(center)
      label.userData.kind = 'type-label'
      label.userData.placementId = `type::${type}`
      // Read by the tour's applyTourLabelFocus() to show only the ONE
      // type-label matching the category currently being framed — `kind`
      // alone can't tell 9 type-labels apart. Also read by updateLod()'s
      // spotlight branch to decide whether THIS category's label stays
      // visible while a category/sub-category is spotlighted.
      label.userData.type = type
      rotatingGroup.add(label)
    }

    // Visible-node count per sub-category — the sub-label's placement
    // priority (updateLod's mid tier), so when two sub-labels collide the
    // bigger cluster keeps its name. Offset above any node degree so that
    // in a spotlight (where sub- and node-labels compete for the same
    // space) the structural sub-category names place first and node
    // labels fill in around them — the sub-label is the drill-down
    // control, the node label is one of many.
    const subVisibleCount = new Map<string, number>()
    for (const node of visibleNodes) {
      const key = subKey(node.type, node.sub)
      subVisibleCount.set(key, (subVisibleCount.get(key) ?? 0) + 1)
    }
    const seenSub = new Set<string>()
    for (const node of visibleNodes) {
      const key = subKey(node.type, node.sub)
      if (seenSub.has(key)) continue
      seenSub.add(key)
      const center = realSubCenters.get(key)
      if (!center) continue
      const div = makeLabelDiv(
        node.sub || 'Unspecified',
        {
          size: 10,
          weight: 600,
          color: `hsl(var(${GRAPH_TOKEN[node.type].varName}))`,
          background: 'hsl(var(--card) / 0.8)',
          padding: '1px 6px',
          uppercase: true,
        },
        {
          ariaLabel: `Focus the ${node.sub} sub-category within ${TYPE_LABEL[node.type]}`,
          onActivate: () => handlers.onSelectSub(node.type, node.sub),
        }
      )
      const label = new CSS2DObject(div)
      label.position.copy(center)
      label.userData.kind = 'sub-label'
      // Read by updateLod()'s spotlight branch (same reasoning as the
      // type-label above, but sub-labels also need `sub` since several share
      // the same `type`).
      label.userData.type = node.type
      label.userData.sub = node.sub
      label.userData.placementId = key
      label.userData.priority = SUB_LABEL_PRIORITY_BASE + (subVisibleCount.get(key) ?? 0)
      rotatingGroup.add(label)
    }

    for (const node of visibleNodes) {
      const pos = positionById.get(node.id)
      if (!pos) continue
      // Truncated on screen (full titles ran to ~800px and could not
      // coexist); the full text stays in the aria-label for screen readers
      // and in the title attribute for a hover tooltip, and the detail
      // panel shows it in full on click.
      const div = makeLabelDiv(
        truncateLabel(node.label),
        {
          size: 11,
          weight: 500,
          color: `hsl(var(${GRAPH_TOKEN[node.type].varName}))`,
          background: 'hsl(var(--card) / 0.92)',
          padding: '2px 6px',
        },
        {
          ariaLabel: `Select ${node.label}`,
          onActivate: () => handlers.onSelectNode(node.id),
        }
      )
      div.title = node.label
      const label = new CSS2DObject(div)
      label.position.copy(pos).add(new THREE.Vector3(0, NODE_RADIUS + 0.3, 0))
      label.userData.kind = 'node-label'
      // Read by the tour's applyTourLabelFocus() to show only the ONE
      // node-label matching the node currently being visited — `kind` alone
      // can't tell hundreds of node-labels apart. Also read by
      // updateLod()'s spotlight branch to keep only this category/sub's
      // node-labels visible while spotlighted.
      label.userData.nodeId = node.id
      label.userData.type = node.type
      label.userData.sub = node.sub
      // Read by updateLod()'s placement pass: which label this is, and who
      // wins when two collide (the better-connected node).
      label.userData.placementId = node.id
      label.userData.priority = node.degree
      rotatingGroup.add(label)
    }

    return { positionById, typeCenters, subCenters, visibleNodes }
  }

  const setGraph = (nextGraph: ForceClusterGraph) => {
    currentGraph = nextGraph
  }

  const initialLayout = applyFilters(initialFilters)
  return { scene, applyFilters, setGraph, initialLayout }
}

export function ForceClusterView() {
  const selectedPersona = usePersonaStore((state) => state.selectedPersona)
  const [searchParams, setSearchParams] = useSearchParams()
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [graph, setGraph] = useState<ForceClusterGraph | null>(null)
  const graphRef = useRef<ForceClusterGraph | null>(null)
  useEffect(() => {
    graphRef.current = graph
  }, [graph])
  const sceneSetGraphRef = useRef<((nextGraph: ForceClusterGraph) => void) | null>(null)
  const patentsLoadingRef = useRef<Promise<ForceClusterGraph> | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const selectedNodeIdRef = useRef<string | null>(null)
  useEffect(() => {
    selectedNodeIdRef.current = selectedNodeId
  }, [selectedNodeId])

  // The category/sub-category "spotlight" — mutually exclusive with node
  // selection (every setter that sets one clears the other), so exactly one
  // thing is ever framed/highlighted. Kept as a separate ref (same mirror
  // pattern as selectedNodeIdRef) because the imperative scene-setup effect
  // below needs its current value inside a render loop and event handlers
  // that only close over refs, not fresh React state.
  const [clusterSelection, setClusterSelection] = useState<ClusterSelection | null>(null)
  const clusterSelectionRef = useRef<ClusterSelection | null>(null)
  useEffect(() => {
    clusterSelectionRef.current = clusterSelection
  }, [clusterSelection])

  const [maxNodes, setMaxNodes] = useState(DEFAULT_MAX_NODES)
  const [enabledTypes, setEnabledTypes] = useState<ReadonlySet<ForceClusterNodeType>>(
    () => new Set(DEFAULT_ENABLED_TYPES)
  )
  // Sub-categories switched off, keyed by graphFilters.subKey — see
  // GraphFilters.disabledSubs for why these are exclusions.
  const [disabledSubs, setDisabledSubs] = useState<ReadonlySet<string>>(() => new Set())
  const [roleFilter, setRoleFilter] = useState<string | null>(null)
  const [geoFilter, setGeoFilter] = useState<string | null>(null)
  const [profFilter, setProfFilter] = useState<string | null>(null)
  const [dimensionsOpen, setDimensionsOpen] = useState(false)
  // Which category's sub-category chip row is expanded in the filter panel
  // (one at a time — 18 rows of chips would swamp the panel).
  const [expandedType, setExpandedType] = useState<ForceClusterNodeType | null>(null)
  // Nodes the reader followed a drawer connection to that the filters or the
  // count cap would otherwise hide — see GraphFilters.pinnedNodeIds. Cleared by
  // any filter change (applyLayout), which re-clusters from scratch anyway.
  const [revealedNodeIds, setRevealedNodeIds] = useState<ReadonlySet<string>>(EMPTY_NODE_IDS)
  const filters = useMemo<GraphFilters>(
    () => ({
      enabledTypes,
      disabledSubs,
      maxNodes,
      pinnedNodeIds: revealedNodeIds,
      roleFilter,
      geoFilter,
      profFilter,
    }),
    [enabledTypes, disabledSubs, maxNodes, revealedNodeIds, roleFilter, geoFilter, profFilter]
  )
  // The scene-setup effect runs once and needs the filters current at that
  // moment for buildScene's initial layout — same mirror pattern as
  // selectedNodeIdRef.
  const filtersRef = useRef<GraphFilters>(filters)
  useEffect(() => {
    filtersRef.current = filters
  }, [filters])
  // Label budget is a render-loop concern (updateLod reads it every frame),
  // not a layout one — changing it never relayouts, so it lives in a ref
  // mirror rather than going through applyLayout.
  const [labelBudget, setLabelBudget] = useState(DEFAULT_LABEL_BUDGET)
  const labelBudgetRef = useRef(labelBudget)
  useEffect(() => {
    labelBudgetRef.current = labelBudget
  }, [labelBudget])
  const [listOpen, setListOpen] = useState(false)
  // The "Explore how the hub connects" guide: closed once the reader closes it,
  // starts a tour, opens the list or selects a node, and remembered across visits
  // (an "About this graph" button brings it back).
  const [guideDismissed, setGuideDismissed] = useState(loadGuideDismissed)
  const dismissGuide = () => {
    setGuideDismissed(true)
    saveGuideDismissed()
  }
  const reopenGuide = () => {
    // The guide only shows with no record selected and the Filters panel closed,
    // so "About this graph" inside the panel closes the panel too.
    setSelectedNodeId(REOPEN_GUIDE.selectedNodeId)
    setGuideDismissed(REOPEN_GUIDE.guideDismissed)
    // The panel unmounts under the pointer and focus, so no leave/blur event resets these.
    setPanelOpen(REOPEN_GUIDE.panelOpen)
    setPanelHovered(false)
    setPanelFocused(false)
    setSearchRequested(false)
  }
  // Starts collapsed to a small pill so the graph gets the full screen by
  // default; expanding is a deliberate click, and PANEL_IDLE_COLLAPSE_MS
  // below re-collapses it once the user stops touching the filter controls.
  const [panelOpen, setPanelOpen] = useState(false)
  // Pointer over the panel, or keyboard focus inside it: the reader is using it.
  const [panelHovered, setPanelHovered] = useState(false)
  const [panelFocused, setPanelFocused] = useState(false)
  // "Search" opened the panel: the search box takes focus.
  const [searchRequested, setSearchRequested] = useState(false)
  const [motionPrefs, setMotionPrefsState] = useState<MotionPrefs>(() => loadMotionPrefs())
  const motionMode = motionPrefs.mode
  const motionSpeed = motionPrefs.speed
  useEffect(() => {
    // listOpen guards against collapsing out from under a keyboard user
    // actively reading the visible-node list; hover and focus guard a reader
    // who is looking at or typing in the panel. Every other dependency here
    // is a real panel interaction, so touching any of them resets the idle
    // clock the same way the mouse/keyboard activity that produced them did.
    if (!panelOpen || listOpen || panelHovered || panelFocused) return
    const timer = setTimeout(() => {
      setPanelOpen(false)
      setSearchRequested(false) // a later "Filters" click must not jump into the search box
    }, PANEL_IDLE_COLLAPSE_MS)
    return () => clearTimeout(timer)
    // expandedType is here too: opening a sub-category row is the start of
    // an interaction, not the end of one.
  }, [
    panelOpen,
    listOpen,
    panelHovered,
    panelFocused,
    filters,
    labelBudget,
    expandedType,
    motionMode,
    motionSpeed,
  ])
  const closePanel = () => {
    setPanelOpen(false)
    setPanelHovered(false)
    setPanelFocused(false)
    setSearchRequested(false)
  }
  const applyFiltersRef = useRef<
    ((filters: GraphFilters, options?: { keepPositions?: boolean }) => LayoutSnapshot) | null
  >(null)
  // The layout applyFilters() most recently produced — the tour reads real
  // node/category positions from here to build its itinerary and flight
  // targets; applyFilters itself only returns a snapshot to its caller, it
  // doesn't retain one.
  const layoutSnapshotRef = useRef<LayoutSnapshot | null>(null)

  // Bridges clusterSelection -> the imperative camera-flight + instance/edge
  // visibility inside the scene-setup effect, same ref-bridge pattern as
  // applyFiltersRef/tourControlRef.
  const spotlightControlRef = useRef<((target: ClusterSelection | null) => void) | null>(null)

  // Lets NavigateDetailPanel's clickable eyebrow (category/sub-category
  // breadcrumb) trigger the same spotlight selection a 3D label click does,
  // without needing its own copy of the flight/toggle logic — same
  // ref-bridge pattern, assigned inside the scene-setup effect.
  const breadcrumbSelectRef = useRef<
    ((type: ForceClusterNodeType, sub: string | null) => void) | null
  >(null)

  // Same bridge for the detail panel's connection buttons: hands the camera
  // a node to fly to (and stops a running tour from flying away again).
  const focusNodeRef = useRef<((nodeId: string) => void) | null>(null)

  // And for the Home button: flies the camera back to the overview.
  const resetViewRef = useRef<(() => void) | null>(null)
  const zoomByRef = useRef<((factor: number) => void) | null>(null)

  const motionModeRef = useRef<MotionMode>(motionMode)
  const motionSpeedRef = useRef<number>(motionSpeed)
  useEffect(() => {
    motionModeRef.current = motionMode
  }, [motionMode])
  useEffect(() => {
    motionSpeedRef.current = motionSpeed
  }, [motionSpeed])

  const setMotionMode = (mode: MotionMode) => {
    setMotionPrefsState((prev) => {
      const next = { ...prev, mode }
      saveMotionPrefs(next)
      return next
    })
  }
  const setMotionSpeed = (speed: number) => {
    setMotionPrefsState((prev) => {
      const next = { ...prev, speed }
      saveMotionPrefs(next)
      return next
    })
  }

  // Bridges React state -> the imperative tour runtime living inside the
  // scene-setup effect below, the same pattern applyFiltersRef already uses
  // for applyFilters.
  const tourControlRef = useRef<{
    rebuild: (
      enabledTypes: ReadonlySet<ForceClusterNodeType>,
      resumeCategoryType: ForceClusterNodeType | null
    ) => void
    resume: () => void
    pause: () => void
    step: (delta: -1 | 1) => void
  } | null>(null)
  const [tourProgress, setTourProgress] = useState<TourProgress | null>(null)
  const [tourPaused, setTourPaused] = useState(false)
  const [tourCaptionNode, setTourCaptionNode] = useState<ForceClusterNode | null>(null)
  const [skippedCategoryLabels, setSkippedCategoryLabels] = useState<string[]>([])
  // Mirrors the current tour stop's category, so toggleType/changeVisiblePercent
  // (outside the scene-setup effect) know which category to resume into after
  // a filter-driven rebuild, without needing the tour's internal state shape.
  const currentTourStopTypeRef = useRef<ForceClusterNodeType | null>(null)

  // Starts/stops the tour itself in response to a mode change (the scene
  // itself never triggers this — only the MotionControls buttons do).
  // Deliberately keyed on [motionMode] alone: enabledTypes is read fresh via
  // closure at the moment `motionMode` becomes 'tour', which is exactly the
  // filter state a fresh tour should start against; toggleType/
  // changeVisiblePercent handle rebuilding an already-running tour
  // themselves when filters change mid-tour.
  useEffect(() => {
    if (motionMode === 'tour') {
      setSelectedNodeId(null)
      setClusterSelection(null)
      tourControlRef.current?.rebuild(enabledTypes, null)
    } else {
      setTourProgress(null)
      setTourCaptionNode(null)
      setTourPaused(false)
      setSkippedCategoryLabels([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- see comment above: enabledTypes is deliberately not a trigger here
  }, [motionMode])

  // Filter changes trigger a real re-cluster (buildScene's applyFilters
  // fully recomputes layout), so they're applied directly from the event
  // handlers below rather than a useEffect watching [filters] — calling
  // setState synchronously inside an effect body is a real anti-pattern
  // (cascading renders), not just a lint nit. The one place every trigger
  // that can change what's on screen (a type or sub-category toggle,
  // dragging the node-count slider) resolves and applies a layout, so they
  // can never disagree on what "the current view" is.
  const applyLayout = (next: GraphFilters) => {
    setEnabledTypes(next.enabledTypes)
    setDisabledSubs(next.disabledSubs)
    setMaxNodes(next.maxNodes)
    setRoleFilter(next.roleFilter ?? null)
    setGeoFilter(next.geoFilter ?? null)
    setProfFilter(next.profFilter ?? null)
    setSelectedNodeId(null) // a relayout invalidates the previously selected node's on-screen position
    setClusterSelection(null) // ...and the meshes/edges a spotlight was tracking
    setRevealedNodeIds(EMPTY_NODE_IDS) // a filter change is a fresh view: revealed nodes go back to the cap
    layoutSnapshotRef.current =
      applyFiltersRef.current?.({ ...next, pinnedNodeIds: EMPTY_NODE_IDS }) ?? null
    // A filter change invalidates every position the tour's itinerary holds
    // (navigate-motion-modes-plan-08292026.md §4.7) — rebuild it against the
    // fresh layout, resuming at the start of whichever category was active.
    if (motionModeRef.current === 'tour') {
      tourControlRef.current?.rebuild(next.enabledTypes, currentTourStopTypeRef.current)
    }
  }

  const ensurePatentsLoaded = (): Promise<ForceClusterGraph | null> => {
    const current = graphRef.current
    if (!current) return Promise.resolve(null)
    if (current.patentsLoaded) return Promise.resolve(current)
    patentsLoadingRef.current ??= loadPatentsIntoGraph(current)
      .then((merged) => {
        graphRef.current = merged
        sceneSetGraphRef.current?.(merged)
        setGraph(merged)
        return merged
      })
      .finally(() => {
        patentsLoadingRef.current = null
      })
    return patentsLoadingRef.current
  }

  const toggleType = (type: ForceClusterNodeType) => {
    const next = new Set(enabledTypes)
    const turningOn = !next.has(type)
    if (turningOn) next.add(type)
    else next.delete(type)
    const nextFilters: GraphFilters = { ...filters, enabledTypes: next }
    if (type === 'patent' && turningOn && graphRef.current && !graphRef.current.patentsLoaded) {
      setEnabledTypes(next)
      void ensurePatentsLoaded().then((merged) => {
        if (merged) applyLayout(nextFilters)
      })
      return
    }
    applyLayout(nextFilters)
  }

  const toggleSub = (type: ForceClusterNodeType, sub: string) => {
    const key = subKey(type, sub)
    const next = new Set(disabledSubs)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    applyLayout({ ...filters, disabledSubs: next })
  }

  /** "All"/"None" for one category's sub-category row. */
  const setAllSubs = (type: ForceClusterNodeType, on: boolean) => {
    if (!graph) return
    const next = new Set(disabledSubs)
    for (const { sub } of subCategoriesOf(graph, type)) {
      const key = subKey(type, sub)
      if (on) next.delete(key)
      else next.add(key)
    }
    applyLayout({ ...filters, disabledSubs: next })
  }

  const changeMaxNodes = (count: number) => {
    applyLayout({ ...filters, maxNodes: count })
  }

  /**
   * A connection followed in the detail panel: select it and fly the camera
   * there. The panel lists every connection a record has, but the scene only
   * draws the top slice of the graph — a connection the filters or the count
   * cap left out is drawn first (pinned), in place, so nothing else moves.
   */
  /** Home: close the drawer, drop any category spotlight and fly back out to the whole graph. */
  const resetView = () => {
    selectedNodeIdRef.current = null // Spin reads this ref every frame; see focusNode
    setSelectedNodeId(null)
    setClusterSelection(null)
    resetViewRef.current?.()
  }

  const focusNode = (nodeId: string) => {
    const drawn = layoutSnapshotRef.current?.visibleNodes.some((n) => n.id === nodeId) ?? false
    if (!drawn) {
      const nextRevealed = new Set(revealedNodeIds).add(nodeId)
      setRevealedNodeIds(nextRevealed)
      setClusterSelection(null) // the relayout rebuilds the meshes a spotlight was dimming
      layoutSnapshotRef.current =
        applyFiltersRef.current?.(
          { ...filters, pinnedNodeIds: nextRevealed },
          { keepPositions: true }
        ) ?? null
    }
    // Spin reads this ref every frame; the effect that mirrors state into it
    // lags a render behind, long enough to rotate the node out from under the flight.
    selectedNodeIdRef.current = nodeId
    setSelectedNodeId(nodeId)
    focusNodeRef.current?.(nodeId)
  }

  // Drives the camera fly-to and the instance/edge dim-out whenever the
  // spotlight changes (selecting, deselecting, or switching cluster) —
  // mirrors applyFiltersRef's pattern of a plain ref call rather than
  // reaching into the scene-setup effect's internals from here.
  useEffect(() => {
    spotlightControlRef.current?.(clusterSelection)
  }, [clusterSelection])

  const nodesById = useMemo(() => {
    const map = new Map<string, ForceClusterNode>()
    if (graph) for (const node of graph.nodes) map.set(node.id, node)
    return map
  }, [graph])

  const selectedNode = selectedNodeId ? (nodesById.get(selectedNodeId) ?? null) : null
  const emptyGraph = graph?.nodes.length === 0
  const graphReady = Boolean(graph && !emptyGraph && !loading && !error)
  const listOnly = Boolean(error && graph)
  const listRegion = useRef<HTMLElement>(null)
  const closeNode = useCallback(() => {
    setSelectedNodeId(null)
    if (listOnly) listRegion.current?.querySelector<HTMLInputElement>('[role="combobox"]')?.focus()
  }, [listOnly])

  // Hidden while the filter panel is open: both sit in the left margin, and the guide
  // (about 400 px tall) would cover the top of a tall panel. It returns when the panel closes.
  const guideVisible =
    graphReady &&
    isGuideVisible({
      loading,
      error: Boolean(error),
      hasSelectedNode: Boolean(selectedNode),
      guideDismissed,
      touring: motionMode === 'tour',
      panelOpen,
    })

  // Picking a record means the reader has found their way around — the guide
  // should not come back when its drawer closes.
  // A record or spotlight opened by a shared link closes the guide for this visit only: the
  // visitor has not chosen anything yet, so the dismissal is not remembered.
  const openedFromLinkRef = useRef(false)
  useEffect(() => {
    if (selectedNodeId) {
      setGuideDismissed(true)
      if (openedFromLinkRef.current) openedFromLinkRef.current = false
      else saveGuideDismissed()
    }
  }, [selectedNodeId])

  // Escape is the keyboard counterpart of the close buttons: the detail
  // drawer first, then the guide. Left alone while a dialog is open, which
  // owns the key.
  useEffect(() => {
    if (!selectedNodeId && !guideVisible && !clusterSelection) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return
      if (selectedNodeId) {
        closeNode()
      } else if (clusterSelection) {
        resetView()
      } else {
        setGuideDismissed(true)
        saveGuideDismissed()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedNodeId, guideVisible, clusterSelection, closeNode])

  // A spotlight is a choice the reader made, like picking a record: the guide stays closed.
  // A tour stop's caption also goes: it would sit on the spotlight chip at the top.
  useEffect(() => {
    if (clusterSelection) {
      setGuideDismissed(true)
      setTourCaptionNode(null)
      if (openedFromLinkRef.current) openedFromLinkRef.current = false
      else saveGuideDismissed()
    }
  }, [clusterSelection])

  // A node selected FROM WITHIN an active spotlight (clicking its sphere or
  // label always hits an already-visible, matching node — the spotlight has
  // zero-scaled/collapsed everything else, so nothing else is clickable)
  // should leave that spotlight's zoom + hide-the-rest exactly as is: only
  // its detail panel needs to appear on top. But a node reached a different
  // way — following a connection link inside NavigateDetailPanel itself,
  // which sets selectedNodeId directly and can land on a node outside the
  // current spotlight — would otherwise leave the panel showing a node the
  // spotlight has hidden. This is the single place that invariant is
  // enforced, regardless of entry point, instead of guessing at every call
  // site whether the node it's about to select matches.
  useEffect(() => {
    if (!selectedNodeId || !clusterSelection) return
    const node = nodesById.get(selectedNodeId)
    if (!node) return
    const matchesSpotlight =
      node.type === clusterSelection.type &&
      (clusterSelection.sub === null || node.sub === clusterSelection.sub)
    if (!matchesSpotlight) setClusterSelection(null)
  }, [selectedNodeId, clusterSelection, nodesById])

  // Keyboard/screen-reader path to node selection — raycast-on-canvas-click
  // (the only other way in) is reachable by pointer alone. Uses the same
  // rankVisibleNodes the scene's applyFilters uses, so the list matches
  // what's actually rendered by construction.
  const visibleNodeList = useMemo(
    () => (graph ? rankVisibleNodes(graph, filters) : []),
    [graph, filters]
  )
  // How many nodes pass the type/sub filters before the count cap — the
  // node-count slider's ceiling and the "N of M" readout.
  const filteredCount = useMemo(
    () => (graph ? filterNodes(graph, filters).length : 0),
    [graph, filters]
  )
  // Links between the records drawn, against the whole graph — shown under the sliders.
  const visibleEdgeCount = useMemo(() => {
    if (!graph) return 0
    const ids = new Set(visibleNodeList.map((n) => n.id))
    return graph.edges.reduce(
      (count, e) => (ids.has(e.from) && ids.has(e.to) ? count + 1 : count),
      0
    )
  }, [graph, visibleNodeList])
  const nodeSliderMax = Math.max(
    MIN_MAX_NODES,
    Math.ceil(filteredCount / MAX_NODES_STEP) * MAX_NODES_STEP
  )
  const dims = useMemo(() => (graph ? dimensionOptions(graph, 8) : null), [graph])
  const activeDimCount = (roleFilter ? 1 : 0) + (geoFilter ? 1 : 0) + (profFilter ? 1 : 0)

  const subsByType = useMemo(() => {
    const map = new Map<ForceClusterNodeType, { sub: string; count: number }[]>()
    if (graph) for (const type of NODE_TYPES) map.set(type, subCategoriesOf(graph, type))
    return map
  }, [graph])

  const connections = useMemo(() => {
    if (!graph || !selectedNodeId) return []
    const result: {
      edge: ForceClusterGraph['edges'][number]
      node: ForceClusterNode
      direction: 'outgoing' | 'incoming'
    }[] = []
    for (const edge of graph.edges) {
      if (edge.from === selectedNodeId) {
        const node = nodesById.get(edge.to)
        if (node) result.push({ edge, node, direction: 'outgoing' })
      } else if (edge.to === selectedNodeId) {
        const node = nodesById.get(edge.from)
        if (node) result.push({ edge, node, direction: 'incoming' })
      }
    }
    return result
  }, [graph, selectedNodeId, nodesById])

  // Shareable view: ?node=<record id> opens that record and flies to it (drawing it if the
  // filters hide it); ?type=<category>[&sub=<sub-category>] opens that spotlight. Read once,
  // when the scene is ready; after that the URL follows the view (replace, so Back still
  // leaves the page) and the top bar's Share button copies the current view. A running tour
  // moves the selection every few seconds, so it does not write the URL.
  const urlHydratedRef = useRef(false)
  useEffect(() => {
    if (loading || !graph || urlHydratedRef.current) return
    urlHydratedRef.current = true
    const nodeParam = searchParams.get('node')
    const typeParam = searchParams.get('type')
    const subParam = searchParams.get('sub')
    if (nodeParam) {
      const resolvedId = resolveGraphNodeId(graph, nodeParam)
      if (resolvedId) {
        openedFromLinkRef.current = true
        focusNode(resolvedId)
      } else if (!graph.patentsLoaded && /^(PAT:|pat-)/i.test(nodeParam)) {
        openedFromLinkRef.current = true
        void ensurePatentsLoaded().then((merged) => {
          if (!merged) return
          const patentId = resolveGraphNodeId(merged, nodeParam)
          if (patentId) focusNode(patentId)
        })
      }
    } else if (!error && typeParam && (NODE_TYPES as readonly string[]).includes(typeParam)) {
      openedFromLinkRef.current = Boolean(breadcrumbSelectRef.current)
      const type = typeParam as ForceClusterNodeType
      const sub =
        subParam && subsByType.get(type)?.some((s) => s.sub === subParam) ? subParam : null
      breadcrumbSelectRef.current?.(type, sub)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, when the scene is first ready
  }, [loading, error, graph])
  useEffect(() => {
    if (
      !urlHydratedRef.current ||
      (motionMode === 'tour' && !listOnly) ||
      (openedFromLinkRef.current && !selectedNodeId && !clusterSelection)
    )
      return
    const next = new URLSearchParams(searchParams)
    next.delete('node')
    next.delete('type')
    next.delete('sub')
    if (selectedNodeId) {
      next.set('node', selectedNodeId)
    } else if (clusterSelection) {
      next.set('type', clusterSelection.type)
      if (clusterSelection.sub !== null) next.set('sub', clusterSelection.sub)
    }
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- written from the view; reading searchParams must not re-trigger it
  }, [selectedNodeId, clusterSelection, motionMode, listOnly])

  useEffect(() => {
    let cancelled = false
    let renderer: THREE.WebGLRenderer | null = null
    let controls: OrbitControls | null = null
    let resizeObserver: ResizeObserver | null = null
    let canvasClickHandler: ((event: MouseEvent) => void) | null = null
    let pointerDownHandler: ((event: PointerEvent) => void) | null = null
    let pointerDownAt: { x: number; y: number } | null = null
    let canvasEl: HTMLCanvasElement | null = null
    let controlsStartHandler: (() => void) | null = null
    let shapeGeometries: NodeShapeGeometries | null = null
    const container = containerRef.current

    async function setup() {
      if (!container) return

      const [builtGraph, nodeShapes] = await Promise.all([
        buildForceClusterGraph(),
        loadNodeShapes(),
      ])
      shapeGeometries = nodeShapes
      if (cancelled || !container) return
      setGraph(builtGraph)
      if (builtGraph.nodes.length === 0) {
        setLoading(false)
        return
      }

      const canvas = document.createElement('canvas')
      container.appendChild(canvas)
      canvasEl = canvas

      const width = container.clientWidth || 1
      const height = container.clientHeight || 1
      const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 500)
      camera.position.set(0, 0, 55)

      renderer = await createRenderer(canvas)
      if (cancelled) {
        renderer.dispose()
        return
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(width, height)

      // Label DOM overlay (§ labels) — a second renderer compositing real
      // <div>s positioned in 3D over the WebGL/WebGPU canvas, per the
      // reference's CSS2DRenderer/CSS2DObject approach.
      const labelRenderer = new CSS2DRenderer()
      labelRenderer.setSize(width, height)
      // z-index:1 is load-bearing, not decorative — CSS2DRenderer actively
      // assigns its own numeric z-index to each label div (for camera-
      // distance sorting, see its sortObjects/zOrder behavior) with no cap.
      // Without an explicit z-index here, this element has no stacking
      // context of its own, so those per-label values escape upward and
      // paint over anything else on the page with a lower/no z-index —
      // including the detail panel (found via direct user testing: panel
      // background was correctly opaque, but individual node/subcategory
      // labels still rendered through it).
      labelRenderer.domElement.style.cssText =
        'position:absolute;top:0;left:0;pointer-events:none;z-index:1;'
      container.appendChild(labelRenderer.domElement)

      // pauseTourIfRunning/flyToSpotlight are declared further down (with the
      // rest of the guided-tour runtime / spotlight runtime respectively) but
      // callable here already — hoisted function declarations, and these
      // handlers only ever run later in response to an actual label click,
      // well after setup() has finished running top to bottom.
      //
      // flyToSpotlight is called directly here (not left to the
      // [clusterSelection] effect below) so that ONLY an actual
      // category/sub-category selection ever animates the camera. Selecting
      // a NODE never calls it at all (see onSelectNode below and the
      // canvas raycast click handler further down) — Q4: a node label click
      // behaves exactly like clicking its sphere always has, select only,
      // no camera movement, whether or not a spotlight is currently active.
      //
      // Shared by the 3D labels (handlers below, always clearNode=true — a
      // label click starts a fresh spotlight that may not include whatever
      // node's panel happened to be open) and by the detail panel's own
      // eyebrow breadcrumb (breadcrumbSelectRef, clearNode=false — the
      // breadcrumb's category/sub-category is read directly off the node
      // currently shown, so it's always inside the spotlight it starts;
      // closing that node's panel would be pointless churn the user
      // explicitly didn't want).
      function selectCluster(type: ForceClusterNodeType, sub: string | null, clearNode: boolean) {
        pauseTourIfRunning()
        if (clearNode) setSelectedNodeId(null)
        const prev = clusterSelectionRef.current
        const next: ClusterSelection | null =
          prev && prev.type === type && prev.sub === sub ? null : { type, sub }
        flyToSpotlight(next)
        setClusterSelection(next)
      }

      const handlers: SceneHandlers = {
        onSelectCategory: (type) => selectCluster(type, null, true),
        onSelectSub: (type, sub) => selectCluster(type, sub, true),
        onSelectNode: (nodeId) => {
          // Does NOT touch clusterSelection — a node reachable by a label
          // click is always already inside whatever spotlight is active (see
          // the invariant effect above for why that's safe), so an active
          // spotlight's zoom + hide-the-rest is left exactly as is.
          pauseTourIfRunning()
          setSelectedNodeId(nodeId)
        },
      }

      breadcrumbSelectRef.current = (type, sub) => selectCluster(type, sub, false)

      // A connection followed in the detail panel is a manual selection like
      // a label click: stop a running tour from flying past it, then show it.
      focusNodeRef.current = (nodeId) => {
        pauseTourIfRunning()
        flyToNode(nodeId)
      }

      resetViewRef.current = () => {
        pauseTourIfRunning()
        flyToSpotlight(null) // null target = the default overview
      }

      zoomByRef.current = (factor: number) => {
        if (!controls) return
        pauseTourIfRunning()
        const offset = camera.position.clone().sub(controls.target)
        const nextLen = Math.max(
          controls.minDistance,
          Math.min(controls.maxDistance, offset.length() * factor)
        )
        offset.setLength(nextLen)
        camera.position.copy(controls.target).add(offset)
        controls.update()
      }

      const {
        scene,
        applyFilters,
        setGraph: setSceneGraph,
        initialLayout,
      } = buildScene(builtGraph, handlers, filtersRef.current, nodeShapes)
      applyFiltersRef.current = applyFilters
      sceneSetGraphRef.current = setSceneGraph
      layoutSnapshotRef.current = initialLayout
      const rotatingGroup = scene.getObjectByName('force-cluster-graph')

      controls = new OrbitControls(camera, canvas)
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      controls.minDistance = 5
      controls.maxDistance = 90

      /** Sets a label's opacity AND click/keyboard reachability together — a label hidden by LOD or spotlight must not still be clickable, or a user could "click" empty space and keyboard users would tab through hundreds of invisible label buttons. */
      function setLabelShown(element: HTMLElement, show: boolean) {
        element.style.opacity = show ? '1' : '0'
        element.style.pointerEvents = show ? 'auto' : 'none'
        element.tabIndex = show ? 0 : -1
      }

      // --- Label placement (labelPlacement.ts) -----------------------------
      // Sub-labels and node-labels are no longer shown wholesale by tier;
      // the tier (or spotlight) only decides which labels are CANDIDATES,
      // and placeLabels() decides which of those actually appear — at most
      // labelBudget of them, none overlapping on screen. Type-labels (12)
      // are few enough to skip the pass.
      const projected = new THREE.Vector3()
      // Ids shown on the previous frame — placeLabels' hysteresis input.
      let stickyLabelIds: ReadonlySet<string> = new Set()

      /** Projects a label to its CSS-pixel box, or null if it is behind the camera. Width is measured from the DOM once (offsetWidth is 0 while CSS2DRenderer has display:none'd the element, so fall back to an estimate until the first real measurement). */
      function labelCandidate(
        label: CSS2DObject,
        width: number,
        height: number
      ): LabelCandidate | null {
        projected.setFromMatrixPosition(label.matrixWorld).project(camera)
        if (projected.z > 1) return null
        const element = label.element
        let boxWidth = label.userData.measuredWidth as number | undefined
        if (!boxWidth) {
          const measured = element.offsetWidth
          if (measured > 0) {
            boxWidth = measured
            label.userData.measuredWidth = measured
          } else {
            boxWidth = (element.textContent?.length ?? 0) * 6.2 + 12
          }
        }
        const boxHeight = element.offsetHeight || 18
        // CSS2DRenderer centers the element on the projected point.
        const cx = ((projected.x + 1) / 2) * width
        const cy = ((1 - projected.y) / 2) * height
        return {
          id: label.userData.placementId as string,
          x: cx - boxWidth / 2,
          y: cy - boxHeight / 2,
          width: boxWidth,
          height: boxHeight,
          priority: (label.userData.priority as number | undefined) ?? 0,
          distance: camera.position.distanceToSquared(
            projected.setFromMatrixPosition(label.matrixWorld)
          ),
          pinned: label.userData.nodeId === selectedNodeIdRef.current,
        }
      }

      function updateLod() {
        if (!rotatingGroup || !controls || !container) return
        const distance = camera.position.distanceTo(controls.target)
        const lod =
          distance > LOD_FAR_DISTANCE ? 'far' : distance > LOD_MID_DISTANCE ? 'mid' : 'near'
        const spotlight = clusterSelectionRef.current
        const width = container.clientWidth || 1
        const height = container.clientHeight || 1

        // Pass 1 — decide candidates. Applied every frame, not cached
        // against the last tier — a filter change rebuilds labels fresh
        // (opacity:0 by default) without necessarily changing the zoom
        // tier, so caching would leave the new labels invisible until the
        // user happened to zoom past a threshold.
        const placeable: { label: CSS2DObject; candidate: LabelCandidate }[] = []
        // Category labels are never hidden by placement (they are the map's
        // landmarks) but everything else has to steer clear of them.
        const obstacles: LabelCandidate[] = []
        for (const child of rotatingGroup.children) {
          if (!(child instanceof CSS2DObject)) continue
          const kind = child.userData.kind as string | undefined
          const type = child.userData.type as ForceClusterNodeType | undefined
          const sub = child.userData.sub as string | undefined
          let show: boolean
          if (spotlight) {
            // While spotlighted, distance no longer decides label visibility
            // — only the spotlighted category's own label (kept on as
            // context even for a sub-category spotlight), the matching
            // sub-label(s), and that cluster's node-labels are candidates;
            // every other label is off regardless of zoom
            // (applySpotlightVisibility has already hidden the geometry
            // those other labels would sit on top of anyway).
            const inSpotlightedSub = spotlight.sub === null || sub === spotlight.sub
            show =
              (kind === 'type-label' && type === spotlight.type) ||
              (kind === 'sub-label' && type === spotlight.type && inSpotlightedSub) ||
              (kind === 'node-label' && type === spotlight.type && inSpotlightedSub)
          } else {
            show =
              (kind === 'type-label' && lod === 'far') ||
              (kind === 'sub-label' && lod === 'mid') ||
              (kind === 'node-label' && lod === 'near')
          }
          if (show && kind !== 'type-label') {
            const candidate = labelCandidate(child, width, height)
            if (candidate) placeable.push({ label: child, candidate })
            else setLabelShown(child.element, false)
            continue
          }
          if (show) {
            const obstacle = labelCandidate(child, width, height)
            if (obstacle) obstacles.push(obstacle)
          }
          setLabelShown(child.element, show)
        }

        // Pass 2 — place the candidates within the budget, no overlaps.
        const placed = placeLabels(
          placeable.map((p) => p.candidate),
          {
            budget: labelBudgetRef.current,
            viewportWidth: width,
            viewportHeight: height,
            margin: LABEL_MARGIN_PX,
            sticky: stickyLabelIds,
            obstacles,
          }
        )
        for (const { label, candidate } of placeable) {
          setLabelShown(label.element, placed.has(candidate.id))
        }
        stickyLabelIds = placed
      }

      // --- Category/sub-category spotlight (click a label to select) ------
      // A manual, single-cluster counterpart to the guided tour's camera
      // framing: reuses the exact same boundingSphere/frameDistance math as
      // stopTarget() below, but drives it from clusterSelection instead of a
      // scripted itinerary, and — unlike the tour, which only moves the
      // camera — also dims the rest of the graph out of view.
      const SPOTLIGHT_FLIGHT_MS = 900
      const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 0, 55) // matches camera.position.set(0, 0, 55) above
      const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0, 0)
      interface SpotlightFlight {
        fromPos: THREE.Vector3
        fromTarget: THREE.Vector3
        toPos: THREE.Vector3
        toTarget: THREE.Vector3
        elapsedMs: number
        durationMs: number
      }
      const spotlightFlightRef: { current: SpotlightFlight | null } = { current: null }

      /** Flies the camera to frame `target`'s real, already-clustered nodes (or back to the default overview if null) — never relayouts, so nothing jumps. */
      function flyToSpotlight(target: ClusterSelection | null) {
        if (!controls) return
        const fromPos = camera.position.clone()
        const fromTarget = controls.target.clone()
        if (!target) {
          spotlightFlightRef.current = {
            fromPos,
            fromTarget,
            toPos: DEFAULT_CAMERA_POS.clone(),
            toTarget: DEFAULT_CAMERA_TARGET.clone(),
            elapsedMs: 0,
            durationMs: SPOTLIGHT_FLIGHT_MS,
          }
          return
        }
        const layout = layoutSnapshotRef.current
        if (!layout || !rotatingGroup) return
        const worldPoints = layout.visibleNodes
          .filter((n) => n.type === target.type && (target.sub === null || n.sub === target.sub))
          .map((n) => layout.positionById.get(n.id))
          .filter((p): p is THREE.Vector3 => !!p)
          .map((p) => rotatingGroup.localToWorld(p.clone()))
        if (worldPoints.length === 0) return
        // Framed around the REAL centroid of the current (post-relaxation)
        // node positions, not layout.typeCenters/subCenters — those are the
        // idealized fibonacci-sphere anchor a category's nodes are pulled
        // *toward* during layout, but cross-category edge attraction (a
        // heavily-cited category like Standard gets pulled toward whatever
        // it's most connected to) can leave the real cluster measurably off
        // that anchor. Category/sub-category text labels are placed at this
        // same real centroid now too (see applyFilters/realTypeCenters —
        // realSubCenters above), not the idealized anchor, so they're
        // guaranteed to land inside whatever region frames these same
        // points — no need to separately widen the frame to chase them.
        const { center: worldCenter } = boundingSphere(worldPoints)
        const approachDir =
          worldCenter.lengthSq() > 1e-6
            ? worldCenter.clone().normalize()
            : new THREE.Vector3(0, 0, 1)
        // frameCluster (not frameDistance/a bounding-sphere radius) —
        // several sub-clusters spread out sideways more than vertically is
        // the norm for this graph's layout, and an isotropic sphere fit
        // sizes the distance off the single farthest point in ANY
        // direction, leaving the narrower actual dimension mostly empty.
        // Needs the real viewing direction (forward, into the screen) to
        // project points onto the actual view plane, not just a radius.
        const distance = frameCluster(
          worldPoints,
          worldCenter,
          approachDir.clone().negate(),
          camera.up,
          TOUR_CAMERA_FOV_DEG,
          camera.aspect,
          TOUR_FRAME_PADDING,
          controls.minDistance,
          controls.maxDistance
        )
        const pos = worldCenter.clone().add(approachDir.multiplyScalar(distance))
        spotlightFlightRef.current = {
          fromPos,
          fromTarget,
          toPos: pos,
          toTarget: worldCenter,
          elapsedMs: 0,
          durationMs: SPOTLIGHT_FLIGHT_MS,
        }
      }

      /** Flies the camera to one node and frames it against open space, the same approach the guided tour uses for a node stop — never relayouts, so nothing jumps. */
      function flyToNode(nodeId: string) {
        if (!controls) return
        const layout = layoutSnapshotRef.current
        if (!layout || !rotatingGroup) return
        const localPos = layout.positionById.get(nodeId)
        const node = layout.visibleNodes.find((n) => n.id === nodeId)
        if (!localPos || !node) return
        const localCenter = layout.typeCenters.get(node.type)
        const worldPos = rotatingGroup.localToWorld(localPos.clone())
        const worldCenter = localCenter
          ? rotatingGroup.localToWorld(localCenter.clone())
          : new THREE.Vector3()
        const fallbackDir = camera.position.clone().sub(controls.target)
        spotlightFlightRef.current = {
          fromPos: camera.position.clone(),
          fromTarget: controls.target.clone(),
          toPos: nodeApproach(worldPos, worldCenter, TOUR_NODE_APPROACH_DISTANCE, fallbackDir),
          toTarget: worldPos,
          elapsedMs: 0,
          durationMs: SPOTLIGHT_FLIGHT_MS,
        }
        // A tour that is running (or paused) skips the per-frame label pass
        // (`touring`), so the node's name would never be drawn — show it
        // the way a tour node stop does.
        if (motionModeRef.current === 'tour' && tourStateRef.current)
          applyTourLabelFocus({ kind: 'node', type: node.type, node })
      }

      // Every node shape faces the camera (a gear or a page seen edge-on is
      // a line). In the overview (no spotlight, no selected node) shapes
      // draw bigger the further out the camera is, so they stay readable
      // (shapeScaleForDistance); a spotlight or a selection frames a tight
      // cluster, where that would make shapes overlap, so they ease back to
      // their own size there. Layers are rewritten only when the orientation
      // or scale changes, or when a re-filter adds new ones (their
      // orientedVersion doesn't match yet).
      const shapeOrientation = new THREE.Quaternion()
      const nextShapeOrientation = new THREE.Quaternion()
      let shapeScale = 1
      let shapeOrientationVersion = 0
      function orientNodeShapes() {
        if (!rotatingGroup) return
        faceCameraQuaternion(camera, rotatingGroup, nextShapeOrientation)
        const overview = !clusterSelectionRef.current && !selectedNodeIdRef.current
        const targetScale = overview
          ? shapeScaleForDistance(
              controls ? camera.position.distanceTo(controls.target) : camera.position.length()
            )
          : 1
        // Ease toward the target so entering or leaving a spotlight never jumps.
        const nextScale =
          Math.abs(targetScale - shapeScale) < 2e-3
            ? targetScale
            : shapeScale + (targetScale - shapeScale) * 0.15
        if (
          shapeOrientation.angleTo(nextShapeOrientation) > 1e-4 ||
          Math.abs(nextScale - shapeScale) > 1e-3
        ) {
          shapeOrientation.copy(nextShapeOrientation)
          shapeScale = nextScale
          shapeOrientationVersion += 1
        }
        for (const child of rotatingGroup.children) {
          if (
            child instanceof THREE.InstancedMesh &&
            child.userData.orientedVersion !== shapeOrientationVersion
          ) {
            writeNodeLayerMatrices(child, shapeOrientation, shapeScale)
            child.userData.orientedVersion = shapeOrientationVersion
          }
        }
      }

      /** Hides every node/edge outside `target` in place — zeroes non-matching instance scales and collapses non-matching edge segments to a point, using the base matrices/positions captured at layout time, so nothing relayouts or jumps. */
      function applySpotlightVisibility(target: ClusterSelection | null) {
        if (!rotatingGroup) return
        const matches = (type: ForceClusterNodeType, sub: string) =>
          !target || (type === target.type && (target.sub === null || sub === target.sub))
        for (const child of rotatingGroup.children) {
          if (child instanceof THREE.InstancedMesh) {
            const nodes = child.userData.nodes as ForceClusterNode[]
            child.userData.hidden = nodes.map((node) => !matches(node.type, node.sub))
            writeNodeLayerMatrices(child, shapeOrientation, shapeScale)
          } else if (child.name === 'graph-edges' && child instanceof THREE.LineSegments) {
            const edgeMeta = child.userData.edgeMeta as {
              fromType: ForceClusterNodeType
              fromSub: string
              toType: ForceClusterNodeType
              toSub: string
            }[]
            const baseline = child.userData.baseline as Float32Array
            const positionAttr = child.geometry.attributes.position as THREE.BufferAttribute
            const array = positionAttr.array as Float32Array
            for (let i = 0; i < edgeMeta.length; i++) {
              // eslint-disable-next-line security/detect-object-injection -- i is this loop's own numeric index bounded by edgeMeta.length, not user input
              const meta = edgeMeta[i]
              const visible =
                matches(meta.fromType, meta.fromSub) && matches(meta.toType, meta.toSub)
              const base = i * 6
              for (let k = 0; k < 6; k++) {
                array[base + k] = visible ? baseline[base + k] : 0
              }
            }
            positionAttr.needsUpdate = true
          }
        }
      }

      // Visibility only, deliberately — NOT flyToSpotlight. This runs on
      // every clusterSelection change including the ones that clear it as a
      // side effect of selecting a node, which must not move the camera; the
      // two handlers above that SHOULD animate the camera call
      // flyToSpotlight themselves, directly, at the moment of the click.
      spotlightControlRef.current = (target) => {
        applySpotlightVisibility(target)
      }
      // ----------------------------------------------------------------------

      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      // --- Guided tour (navigate-motion-modes-plan-08292026.md §4) ---------
      // Camera flies to fixed world-space targets computed from the current
      // LayoutSnapshot. rotatingGroup keeps rotating under Spin but is never
      // touched by Tour, so entering Tour mode "freezes" it for free — the
      // spin branch below simply stops advancing rotation.y while
      // motionModeRef.current === 'tour', at whatever angle it already held.

      interface TourRuntime {
        stops: TourStop[]
        index: number
        phase: 'flying' | 'dwelling'
        elapsedMs: number
        fromPos: THREE.Vector3
        fromTarget: THREE.Vector3
        toPos: THREE.Vector3
        toTarget: THREE.Vector3
        flightMs: number
        dwellMs: number
        paused: boolean
      }
      const tourStateRef: { current: TourRuntime | null } = { current: null }

      /** Interrupts a running tour the same way a real drag/click on the canvas already does (see controlsStartHandler below) — a category/sub-category/node label click isn't a canvas drag, so it wouldn't otherwise trip that same interrupt, and the tour would fly right past the user's manual selection within its next dwell/advance beat. Referenced by `handlers` above, defined here (both work — function declarations hoist — kept together with tourStateRef/setTourPaused for readability). */
      function pauseTourIfRunning() {
        if (tourStateRef.current) {
          tourStateRef.current.paused = true
          setTourPaused(true)
        }
      }

      /** World-space { camera position, look-at target } for one tour stop, using the current layout + rotatingGroup's (frozen) world transform. */
      function stopTarget(stop: TourStop): { pos: THREE.Vector3; target: THREE.Vector3 } | null {
        const layout = layoutSnapshotRef.current
        if (!layout || !rotatingGroup || !controls) return null

        if (stop.kind === 'category') {
          const localCenter = layout.typeCenters.get(stop.type)
          if (!localCenter) return null
          const worldPoints = layout.visibleNodes
            .filter((n) => n.type === stop.type)
            .map((n) => layout.positionById.get(n.id))
            .filter((p): p is THREE.Vector3 => !!p)
            .map((p) => rotatingGroup.localToWorld(p.clone()))
          // Framed on where the category's nodes actually sit after layout, the same centre
          // flyToSpotlight uses: links to other categories pull a cluster off its anchor
          // (layout.typeCenters), so framing the anchor left the cluster off-centre.
          const worldCenter =
            worldPoints.length > 0
              ? boundingSphere(worldPoints).center
              : rotatingGroup.localToWorld(localCenter.clone())
          const { radius } = boundingSphere(worldPoints.length > 0 ? worldPoints : [worldCenter])
          const distance = frameDistance(
            radius,
            TOUR_CAMERA_FOV_DEG,
            camera.aspect,
            TOUR_FRAME_PADDING,
            controls.minDistance,
            controls.maxDistance
          )
          const outward = worldCenter.clone().sub(new THREE.Vector3(0, 0, 0))
          const approachDir =
            outward.lengthSq() > 1e-6 ? outward.normalize() : new THREE.Vector3(0, 0, 1)
          const pos = worldCenter.clone().add(approachDir.multiplyScalar(distance))
          return { pos, target: worldCenter }
        }

        const localPos = layout.positionById.get(stop.node.id)
        const localCenter = layout.typeCenters.get(stop.type)
        if (!localPos || !localCenter) return null
        const worldPos = rotatingGroup.localToWorld(localPos.clone())
        const worldCenter = rotatingGroup.localToWorld(localCenter.clone())
        const fallbackDir = camera.position.clone().sub(controls.target)
        const pos = nodeApproach(worldPos, worldCenter, TOUR_NODE_APPROACH_DISTANCE, fallbackDir)
        return { pos, target: worldPos }
      }

      /** Shows exactly the ONE label relevant to `stop` — bypasses updateLod()'s distance-based tiering, which would otherwise show every node-label at once this close in (navigate-motion-modes-plan-08292026.md §4.4). */
      function applyTourLabelFocus(stop: TourStop) {
        if (!rotatingGroup) return
        for (const child of rotatingGroup.children) {
          if (!(child instanceof CSS2DObject)) continue
          const kind = child.userData.kind as string | undefined
          const show =
            (stop.kind === 'category' &&
              kind === 'type-label' &&
              child.userData.type === stop.type) ||
            (stop.kind === 'node' &&
              kind === 'node-label' &&
              child.userData.nodeId === stop.node.id)
          setLabelShown(child.element, show)
        }
      }

      function beginStop(state: TourRuntime, index: number): boolean {
        // eslint-disable-next-line security/detect-object-injection -- index is a numeric stop position clamped by callers to [0, state.stops.length), not user input
        const stop = state.stops[index]
        if (!stop || !controls) return false
        const targets = stopTarget(stop)
        if (!targets) return false
        state.index = index
        state.phase = 'flying'
        state.elapsedMs = 0
        state.fromPos.copy(camera.position)
        state.fromTarget.copy(controls.target)
        state.toPos.copy(targets.pos)
        state.toTarget.copy(targets.target)
        state.flightMs = stop.kind === 'category' ? TOUR_CATEGORY_FLIGHT_MS : TOUR_NODE_FLIGHT_MS
        state.dwellMs = stop.kind === 'category' ? TOUR_CATEGORY_DWELL_MS : TOUR_NODE_DWELL_MS
        applyTourLabelFocus(stop)
        currentTourStopTypeRef.current = stop.type
        setTourProgress({
          stopIndex: index,
          stopCount: state.stops.length,
          categoryLabel: TYPE_LABEL[stop.type],
        })
        setTourCaptionNode(null) // hidden while flying; re-shown once dwelling at a node stop, below
        setSelectedNodeId(null) // closes the detail panel while flying to the next stop, whether category or node
        return true
      }

      /** Builds a fresh itinerary from the current layout and starts (or resumes into) it. `resumeCategoryType` re-enters at that category's beat after a filter-driven rebuild; null starts from the very first stop. */
      function rebuildTour(
        enabledTypesNow: ReadonlySet<ForceClusterNodeType>,
        resumeCategoryType: ForceClusterNodeType | null
      ) {
        const layout = layoutSnapshotRef.current
        if (!layout) return
        const topN = enabledTypesNow.size > 12 ? 1 : TOUR_TOP_N
        const stops = buildItinerary(layout.visibleNodes, topN)
        setSkippedCategoryLabels(
          // eslint-disable-next-line security/detect-object-injection -- t is drawn from the typed ForceClusterNodeType union (NODE_TYPES), not user input
          skippedCategories(layout.visibleNodes, enabledTypesNow).map((t) => TYPE_LABEL[t])
        )
        if (stops.length === 0) {
          tourStateRef.current = null
          currentTourStopTypeRef.current = null
          setTourProgress(null)
          setTourCaptionNode(null)
          return
        }
        const resumeIndex = resumeCategoryType
          ? stops.findIndex((s) => s.type === resumeCategoryType)
          : -1
        const state: TourRuntime = {
          stops,
          index: 0,
          phase: 'dwelling',
          elapsedMs: 0,
          fromPos: new THREE.Vector3(),
          fromTarget: new THREE.Vector3(),
          toPos: new THREE.Vector3(),
          toTarget: new THREE.Vector3(),
          flightMs: 0,
          dwellMs: 0,
          paused: false,
        }
        tourStateRef.current = state
        setTourPaused(false)
        beginStop(state, Math.max(0, resumeIndex))
      }

      function advanceTourFrame(state: TourRuntime, deltaMs: number) {
        if (state.phase === 'flying') {
          state.elapsedMs += deltaMs
          const t = easeInOutCubic(state.elapsedMs / state.flightMs)
          camera.position.lerpVectors(state.fromPos, state.toPos, t)
          controls?.target.lerpVectors(state.fromTarget, state.toTarget, t)
          if (state.elapsedMs >= state.flightMs) {
            state.phase = 'dwelling'
            state.elapsedMs = 0
            const stop = state.stops[state.index]
            if (stop?.kind === 'node') {
              setTourCaptionNode(stop.node)
              // Opens the same right-hand NavigateDetailPanel a manual click
              // would — the tour reaching a node is functionally "select
              // this node", it just didn't arrive via a canvas click. Safe
              // to set unconditionally here: this function only ever runs
              // while state.paused is false (gated by its one caller in the
              // render loop), so it can never fight a real user's manual
              // selection made during a genuine pause.
              if (tourOpensDetailPanel()) setSelectedNodeId(stop.node.id)
            }
          }
        } else {
          state.elapsedMs += deltaMs
          if (state.elapsedMs >= state.dwellMs) {
            setTourCaptionNode(null)
            beginStop(state, (state.index + 1) % state.stops.length)
          }
        }
      }

      /**
       * Below the sm breakpoint the detail panel fills the screen and would cover the Filters
       * panel that holds the tour's controls, so on a phone the tour shows only its caption.
       */
      function tourOpensDetailPanel(): boolean {
        return (
          typeof window.matchMedia !== 'function' || window.matchMedia('(min-width: 640px)').matches
        )
      }

      /** Prev/Next: moves to a stop and holds there (paused), flying the camera itself since a paused tour does not advance its own flight. */
      function jumpToStop(state: TourRuntime, index: number) {
        const count = state.stops.length
        if (count === 0) return
        const nextIndex = ((index % count) + count) % count
        // eslint-disable-next-line security/detect-object-injection -- nextIndex is a numeric position wrapped into [0, count), not user input
        const stop = state.stops[nextIndex]
        const targets = stop ? stopTarget(stop) : null
        if (!stop || !targets || !controls) return
        state.index = nextIndex
        state.phase = 'dwelling'
        state.elapsedMs = 0
        state.paused = true
        setTourPaused(true)
        spotlightFlightRef.current = {
          fromPos: camera.position.clone(),
          fromTarget: controls.target.clone(),
          toPos: targets.pos,
          toTarget: targets.target,
          elapsedMs: 0,
          durationMs: SPOTLIGHT_FLIGHT_MS,
        }
        applyTourLabelFocus(stop)
        currentTourStopTypeRef.current = stop.type
        setTourProgress({
          stopIndex: nextIndex,
          stopCount: count,
          categoryLabel: TYPE_LABEL[stop.type],
        })
        if (stop.kind === 'node') {
          setTourCaptionNode(stop.node)
          if (tourOpensDetailPanel()) {
            selectedNodeIdRef.current = stop.node.id
            setSelectedNodeId(stop.node.id)
          }
        } else {
          setTourCaptionNode(null)
          selectedNodeIdRef.current = null
          setSelectedNodeId(null)
        }
      }

      tourControlRef.current = {
        rebuild: rebuildTour,
        resume: () => {
          if (tourStateRef.current) tourStateRef.current.paused = false
          setTourPaused(false)
          setSelectedNodeId(null)
        },
        pause: pauseTourIfRunning,
        step: (delta) => {
          const state = tourStateRef.current
          if (state) jumpToStop(state, state.index + delta)
        },
      }

      controlsStartHandler = () => {
        const state = tourStateRef.current
        if (state && !state.paused) {
          state.paused = true
          setTourPaused(true)
        }
      }
      controls.addEventListener('start', controlsStartHandler)
      // A drag that starts on a floating label never reaches the canvas controls: pressing a label pauses the tour as well.
      // The layer goes away with the scene, and this listener with it.
      labelRenderer.domElement.addEventListener('pointerdown', controlsStartHandler)
      // ----------------------------------------------------------------------

      const timer = new THREE.Timer()
      renderer.setAnimationLoop(() => {
        timer.update()
        const delta = timer.getDelta()
        const tourState = tourStateRef.current
        const touring = motionModeRef.current === 'tour' && !!tourState
        // Unlike Spin, touring does NOT gate on !selectedNodeIdRef.current —
        // the tour itself sets selectedNodeId while dwelling on a node (to
        // open its detail panel, see advanceTourFrame), and that must not
        // freeze the tour's own dwell/advance timer. tourState.paused (only
        // ever set by a real drag/click on the canvas) is the actual
        // interrupt signal here.
        if (touring && tourState && !tourState.paused) {
          advanceTourFrame(tourState, delta * 1000 * motionSpeedRef.current)
        } else if (
          rotatingGroup &&
          motionModeRef.current === 'spin' &&
          !selectedNodeIdRef.current &&
          !clusterSelectionRef.current &&
          !prefersReducedMotion
        ) {
          // Paused while a node OR a category/sub-category spotlight is
          // selected — orbiting the scene away from under a reader
          // mid-inspection is a real usability problem, not a cosmetic one.
          // Also paused outright under prefers-reduced-motion: this is a
          // direct three.js animation-loop call, so it sits outside the
          // CSS-keyframe reduced-motion block the rest of the product uses.
          rotatingGroup.rotation.y += delta * 0.02 * motionSpeedRef.current
        }
        const spotlightFlight = spotlightFlightRef.current
        if (spotlightFlight && controls) {
          spotlightFlight.elapsedMs += delta * 1000
          const t = easeInOutCubic(
            Math.min(1, spotlightFlight.elapsedMs / spotlightFlight.durationMs)
          )
          camera.position.lerpVectors(spotlightFlight.fromPos, spotlightFlight.toPos, t)
          controls.target.lerpVectors(spotlightFlight.fromTarget, spotlightFlight.toTarget, t)
          if (spotlightFlight.elapsedMs >= spotlightFlight.durationMs)
            spotlightFlightRef.current = null
        }
        controls?.update()
        orientNodeShapes()
        if (!touring) updateLod()
        renderer?.render(scene, camera)
        labelRenderer.render(scene, camera)
      })

      const raycaster = new THREE.Raycaster()
      const pointer = new THREE.Vector2()
      pointerDownHandler = (event: PointerEvent) => {
        pointerDownAt = { x: event.clientX, y: event.clientY }
      }
      canvas.addEventListener('pointerdown', pointerDownHandler)
      canvasClickHandler = (event: MouseEvent) => {
        const start = pointerDownAt
        pointerDownAt = null
        if (
          start &&
          Math.hypot(event.clientX - start.x, event.clientY - start.y) > CLICK_MAX_TRAVEL_PX
        )
          return
        const rect = canvas.getBoundingClientRect()
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
        raycaster.setFromCamera(pointer, camera)
        // Recomputed fresh on every click, not cached at setup time — a
        // filter change (applyFilters) disposes and replaces these meshes,
        // so a stale cached list would raycast against removed objects.
        const instancedMeshes =
          rotatingGroup?.children.filter(
            (obj): obj is THREE.InstancedMesh => obj instanceof THREE.InstancedMesh
          ) ?? []
        const hits = raycaster.intersectObjects(instancedMeshes)
        const hit = hits[0]
        if (hit && hit.instanceId != null) {
          const nodes = hit.object.userData.nodes as ForceClusterNode[]
          const node = nodes[hit.instanceId]
          // Does NOT touch clusterSelection — see the invariant effect in
          // the component body: a raycast can only ever hit an
          // already-visible (spotlight-matching) node, since a spotlight
          // zero-scales everything else out of the raycaster's reach.
          setSelectedNodeId(node ? node.id : null)
        } else {
          // A miss (empty canvas space) fully deselects — node and spotlight
          // alike — and, unlike selecting a node, DOES fly back to the
          // overview if a spotlight was active: leaving the camera framed on
          // a now-fully-unhidden graph would look like a stray, meaningless
          // closeup rather than a deliberate deselect.
          if (clusterSelectionRef.current) flyToSpotlight(null)
          setSelectedNodeId(null)
          setClusterSelection(null)
        }
      }
      canvas.addEventListener('click', canvasClickHandler)

      resizeObserver = new ResizeObserver(() => {
        if (!container || !renderer) return
        const w = container.clientWidth || 1
        const h = container.clientHeight || 1
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
        labelRenderer.setSize(w, h)
      })
      resizeObserver.observe(container)

      setLoading(false)
    }

    setup().catch((err: unknown) => {
      if (!cancelled) {
        setError(err instanceof Error ? err.message : 'Failed to build the graph')
        setLoading(false)
      }
    })

    return () => {
      cancelled = true
      resizeObserver?.disconnect()
      if (canvasEl && canvasClickHandler) canvasEl.removeEventListener('click', canvasClickHandler)
      if (canvasEl && pointerDownHandler)
        canvasEl.removeEventListener('pointerdown', pointerDownHandler)
      if (controls && controlsStartHandler)
        controls.removeEventListener('start', controlsStartHandler)
      controls?.dispose()
      renderer?.setAnimationLoop(null)
      for (const geometry of shapeGeometries?.values() ?? []) geometry.dispose()
      renderer?.dispose()
      container?.replaceChildren()
      applyFiltersRef.current = null
      layoutSnapshotRef.current = null
      tourControlRef.current = null
      focusNodeRef.current = null
      resetViewRef.current = null
      zoomByRef.current = null
    }
  }, [loadAttempt])

  const detailPanel = selectedNode && (
    <NavigateDetailPanel
      node={selectedNode}
      connections={connections}
      onSelectNode={focusNode}
      onSelectCategory={listOnly ? undefined : (type) => breadcrumbSelectRef.current?.(type, null)}
      onSelectSub={listOnly ? undefined : (type, sub) => breadcrumbSelectRef.current?.(type, sub)}
      onClose={closeNode}
      listView={listOnly}
    />
  )

  return (
    // A canvas page in the grammar: compact header on a phone, then the
    // stage (CANVAS_STAGE), which keeps at least 70% of the screen height.
    // On a phone the header used to leave the graph a strip about 55px tall.
    // The column scrolls itself (CANVAS_PAGE_COLUMN): its box ends above the
    // phone's bottom bar, so the stage's bottom controls stay reachable.
    <div className={cn(CANVAS_PAGE_COLUMN, 'bg-background')}>
      {/* A compact header above the canvas (decision 98): the page name and the record count
          are visible, and the graph keeps the rest of the screen. */}
      <div className="shrink-0 px-3 pb-2 pt-3 sm:px-4">
        <PageHeader
          // The summary's words are in "About this graph" (NavigateGuide).
          phone="compact"
          eyebrow="Navigate"
          title="Navigate: the PQC Today knowledge graph"
          summary="Each node is a hub record; each line is a declared relationship."
          count={graph ? { value: graph.nodes.length, unit: 'records' } : undefined}
          forYou={
            selectedPersona
              ? {
                  role: PERSONAS[selectedPersona].label,
                  content: NAVIGATE_ROLE_START[selectedPersona],
                }
              : undefined
          }
          titleClassName="page-title"
        />
        <NoticeLine
          className="mt-2"
          text="Darker nodes have more recorded connections in this graph—they are not more important, trustworthy, or mature."
          more="The density control shows the most-connected records per category, so hidden nodes are not missing evidence."
        />
        <BlockFrame
          className="mt-2"
          title="Knowledge graph"
          status={loading ? 'loading' : error && !graph ? 'error' : emptyGraph ? 'empty' : 'ready'}
          skeleton={<BlockSkeleton rows={1} height={128} />}
          errorThing="the knowledge graph"
          emptyThing="graph records"
          emptyReason="not-recorded"
          onRetry={() => {
            setError(null)
            setLoading(true)
            setLoadAttempt((attempt) => attempt + 1)
          }}
        />
        {!loading && (!graph || emptyGraph) && <NavigateRelatedPages persona={selectedPersona} />}
      </div>
      <div className={CANVAS_STAGE}>
        {/* Pinned to the edges, not h-full: this box's height can come from
            its min-height, which a percentage height can't resolve against. */}
        <div ref={containerRef} className="absolute inset-0" data-scene-viewport="" />
        {listOnly && graph ? (
          <section
            ref={listRegion}
            aria-label="Graph list view"
            className="absolute inset-0 space-y-3 overflow-y-auto bg-background p-4"
          >
            <p role="status" className="text-sm text-muted-foreground">
              3D graphics are unavailable. Search the catalog and follow the same relationships
              here.
            </p>
            <NavigateSearch
              graph={graph}
              onPick={focusNode}
              onEnsurePatents={() => void ensurePatentsLoaded()}
            />
            {detailPanel}
            <ul aria-label="Most connected visible records" className="space-y-1">
              {visibleNodeList.slice(0, 12).map((node) => (
                <li key={node.id}>
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => focusNode(node.id)}
                    aria-current={node.id === selectedNodeId ? 'true' : undefined}
                    className="h-auto min-h-touch justify-start whitespace-normal text-left"
                  >
                    {node.label}
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          detailPanel
        )}
        {graphReady && (
          <div
            className={`absolute right-3 top-3 z-10 flex flex-col gap-1.5 ${
              selectedNode ? 'sm:right-[372px]' : ''
            }`}
          >
            <Button
              variant="secondary"
              size="icon"
              className="glass-panel h-9 w-9 rounded-full"
              onClick={resetView}
              aria-label="Reset view"
              title="Reset view"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="glass-panel h-9 w-9 rounded-full"
              onClick={() => zoomByRef.current?.(0.78)}
              aria-label="Zoom in"
              title="Zoom in"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="glass-panel h-9 w-9 rounded-full"
              onClick={() => zoomByRef.current?.(1.28)}
              aria-label="Zoom out"
              title="Zoom out"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
        {guideVisible && (
          <NavigateGuide
            persona={selectedPersona}
            onTour={() => {
              dismissGuide()
              setPanelOpen(true)
              setMotionMode('tour')
            }}
            onList={() => {
              dismissGuide()
              setPanelOpen(true)
              setListOpen(true)
            }}
            onDismiss={dismissGuide}
          />
        )}
        {graphReady && !panelOpen && (
          <div className="absolute bottom-4 left-4 z-10 flex gap-2 max-md:bottom-[calc(var(--mobile-nav-height,64px)+0.75rem)]">
            <Button
              variant="secondary"
              size="sm"
              className="glass-panel h-auto gap-1.5 rounded-full px-3 py-1.5 text-xs"
              aria-expanded={false}
              onClick={() => {
                setSearchRequested(false)
                setPanelOpen(true)
              }}
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Filters
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="glass-panel h-auto gap-1.5 rounded-full px-3 py-1.5 text-xs"
              onClick={() => {
                setSearchRequested(true)
                setPanelOpen(true)
              }}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Search
            </Button>
            {guideDismissed && motionMode !== 'tour' && (
              <Button
                variant="secondary"
                size="sm"
                className="glass-panel h-auto gap-1.5 rounded-full px-3 py-1.5 text-xs"
                onClick={reopenGuide}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                About this graph
              </Button>
            )}
          </div>
        )}
        {graphReady && panelOpen && (
          <div
            id="navigate-filter-panel"
            className="glass-panel absolute bottom-4 left-3 right-3 z-10 max-h-[55vh] max-w-[440px] space-y-3 overflow-y-auto p-3 sm:left-4 sm:right-auto"
            onPointerEnter={() => setPanelHovered(true)}
            onPointerLeave={() => setPanelHovered(false)}
            onFocus={() => setPanelFocused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPanelFocused(false)
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">Filter</span>
              <div className="flex items-center gap-1">
                {guideDismissed && motionMode !== 'tour' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto gap-1.5 px-2 py-1 text-xs"
                    onClick={reopenGuide}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    About this graph
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto gap-1.5 px-2 py-1 text-xs"
                  aria-expanded={listOpen}
                  aria-controls="navigate-node-list"
                  onClick={() => setListOpen((v) => !v)}
                >
                  {listOpen ? 'Hide list view' : 'List view (keyboard)'}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={closePanel}
                  aria-label="Close filters"
                  title="Close"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
            {graph && (
              <NavigateSearch
                graph={graph}
                onPick={focusNode}
                focusOnMount={searchRequested}
                onEnsurePatents={() => void ensurePatentsLoaded()}
              />
            )}
            <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5">
              {NODE_TYPES.map((type) => {
                const on = enabledTypes.has(type)
                // eslint-disable-next-line security/detect-object-injection -- type is drawn from the typed ForceClusterNodeType union (NODE_TYPES), not user input
                const token = GRAPH_TOKEN[type]
                // eslint-disable-next-line security/detect-object-injection -- type is drawn from the typed ForceClusterNodeType union (NODE_TYPES), not user input
                const label = TYPE_LABEL[type]
                const subs = subsByType.get(type) ?? []
                const subsOff = subs.filter((s) => disabledSubs.has(subKey(type, s.sub))).length
                const expanded = expandedType === type
                return (
                  <div key={type} className="inline-flex items-stretch">
                    <Button
                      variant={on ? 'secondary' : 'outline'}
                      size="sm"
                      onClick={() => toggleType(type)}
                      className={`h-auto gap-1.5 rounded-full px-2.5 py-1 text-xs ${
                        subs.length > 1 ? 'rounded-r-none border-r-0 pr-2' : ''
                      }`}
                      aria-pressed={on}
                    >
                      <span
                        className="inline-block h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: `hsl(var(${token.varName}))`,
                          opacity: on ? 1 : 0.35,
                        }}
                        aria-hidden="true"
                      />
                      {label}
                      {subsOff > 0 && (
                        <span
                          className="opacity-70"
                          aria-label={`${subs.length - subsOff} of ${subs.length} sub-categories on`}
                        >
                          {subs.length - subsOff}/{subs.length}
                        </span>
                      )}
                    </Button>
                    {subs.length > 1 && (
                      <Button
                        variant={on ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => setExpandedType(expanded ? null : type)}
                        className="h-auto rounded-full rounded-l-none px-1.5 py-1"
                        aria-expanded={expanded}
                        aria-controls="navigate-sub-panel"
                        aria-label={`${expanded ? 'Hide' : 'Show'} ${label} sub-categories`}
                      >
                        <ChevronDown
                          className={`h-3 w-3 transition-transform ${expanded ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
            {expandedType && (
              <div id="navigate-sub-panel" className="space-y-1.5 border-t border-border pt-2">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    {/* eslint-disable-next-line security/detect-object-injection -- expandedType is drawn from the typed ForceClusterNodeType union, not user input */}
                    {TYPE_LABEL[expandedType]} sub-categories
                  </span>
                  <span className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto px-1.5 py-0.5 text-xs"
                      onClick={() => setAllSubs(expandedType, true)}
                    >
                      All
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto px-1.5 py-0.5 text-xs"
                      onClick={() => setAllSubs(expandedType, false)}
                    >
                      None
                    </Button>
                  </span>
                </div>
                <div
                  role="group"
                  aria-label={`${TYPE_LABEL[expandedType]} sub-category filters`}
                  className="flex max-h-32 flex-wrap gap-1 overflow-y-auto"
                >
                  {(subsByType.get(expandedType) ?? []).map(({ sub, count }) => {
                    const key = subKey(expandedType, sub)
                    const on = !disabledSubs.has(key)
                    return (
                      <Button
                        key={key}
                        variant={on ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => toggleSub(expandedType, sub)}
                        className="h-auto gap-1 rounded-full px-2 py-0.5 type-small"
                        aria-pressed={on}
                      >
                        {sub || 'Unspecified'}
                        <span className="opacity-70">{count}</span>
                      </Button>
                    )
                  })}
                </div>
              </div>
            )}
            {dims && (dims.roles.length > 0 || dims.geos.length > 0 || dims.profs.length > 0) && (
              <Expander
                compact
                open={dimensionsOpen}
                onOpenChange={setDimensionsOpen}
                title={activeDimCount > 0 ? `Dimensions (${activeDimCount} active)` : 'Dimensions'}
              >
                <div className="space-y-2 pt-1.5">
                  {dims.profs.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Proficiency</span>
                      <div className="flex flex-wrap gap-1">
                        {dims.profs.map(({ value }) => {
                          const on = profFilter === value
                          return (
                            <Button
                              key={value}
                              variant={on ? 'secondary' : 'outline'}
                              size="sm"
                              onClick={() =>
                                applyLayout({ ...filters, profFilter: on ? null : value })
                              }
                              className="h-auto rounded-full px-2 py-0.5 text-xs"
                              aria-pressed={on}
                            >
                              {value}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {dims.roles.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Role</span>
                      <div className="flex flex-wrap gap-1">
                        {dims.roles.map(({ value }) => {
                          const on = roleFilter === value
                          const label = value.replace(/-/g, ' ')
                          return (
                            <Button
                              key={value}
                              variant={on ? 'secondary' : 'outline'}
                              size="sm"
                              onClick={() =>
                                applyLayout({ ...filters, roleFilter: on ? null : value })
                              }
                              className="h-auto rounded-full px-2 py-0.5 text-xs capitalize"
                              aria-pressed={on}
                            >
                              {label}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {dims.geos.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Region</span>
                      <div className="flex flex-wrap gap-1">
                        {dims.geos.map(({ value }) => {
                          const on = geoFilter === value
                          return (
                            <Button
                              key={value}
                              variant={on ? 'secondary' : 'outline'}
                              size="sm"
                              onClick={() =>
                                applyLayout({ ...filters, geoFilter: on ? null : value })
                              }
                              className="h-auto rounded-full px-2 py-0.5 text-xs"
                              aria-pressed={on}
                            >
                              {value}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </Expander>
            )}
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-24 shrink-0 whitespace-nowrap">
                Nodes {visibleNodeList.length}
                <span className="opacity-70"> / {filteredCount}</span>
              </span>
              <input
                type="range"
                min={MIN_MAX_NODES}
                max={nodeSliderMax}
                step={MAX_NODES_STEP}
                value={Math.min(maxNodes, nodeSliderMax)}
                onChange={(e) => changeMaxNodes(Number(e.target.value))}
                className="w-full accent-primary"
                aria-label="Maximum number of nodes shown; each category contributes its most-connected nodes"
              />
            </label>
            {dims && (dims.roles.length > 0 || dims.geos.length > 0 || dims.profs.length > 0) && (
              <Expander
                compact
                open={dimensionsOpen}
                onOpenChange={setDimensionsOpen}
                title={activeDimCount > 0 ? `Dimensions (${activeDimCount} active)` : 'Dimensions'}
              >
                <div className="space-y-2 pt-1.5">
                  {dims.profs.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Proficiency</span>
                      <div className="flex flex-wrap gap-1">
                        {dims.profs.map(({ value }) => {
                          const on = profFilter === value
                          return (
                            <Button
                              key={value}
                              variant={on ? 'secondary' : 'outline'}
                              size="sm"
                              onClick={() =>
                                applyLayout({ ...filters, profFilter: on ? null : value })
                              }
                              className="h-auto rounded-full px-2 py-0.5 text-xs"
                              aria-pressed={on}
                            >
                              {value}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {dims.roles.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Role</span>
                      <div className="flex flex-wrap gap-1">
                        {dims.roles.map(({ value }) => {
                          const on = roleFilter === value
                          const label = value.replace(/-/g, ' ')
                          return (
                            <Button
                              key={value}
                              variant={on ? 'secondary' : 'outline'}
                              size="sm"
                              onClick={() =>
                                applyLayout({ ...filters, roleFilter: on ? null : value })
                              }
                              className="h-auto rounded-full px-2 py-0.5 text-xs capitalize"
                              aria-pressed={on}
                            >
                              {label}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {dims.geos.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Region</span>
                      <div className="flex flex-wrap gap-1">
                        {dims.geos.map(({ value }) => {
                          const on = geoFilter === value
                          return (
                            <Button
                              key={value}
                              variant={on ? 'secondary' : 'outline'}
                              size="sm"
                              onClick={() =>
                                applyLayout({ ...filters, geoFilter: on ? null : value })
                              }
                              className="h-auto rounded-full px-2 py-0.5 text-xs"
                              aria-pressed={on}
                            >
                              {value}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </Expander>
            )}
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-24 shrink-0 whitespace-nowrap">Labels {labelBudget}</span>
              <input
                type="range"
                min={MIN_LABEL_BUDGET}
                max={MAX_LABEL_BUDGET}
                step={LABEL_BUDGET_STEP}
                value={labelBudget}
                onChange={(e) => setLabelBudget(Number(e.target.value))}
                className="w-full accent-primary"
                aria-label="Maximum number of labels shown at once; labels never overlap"
              />
            </label>
            {graph && (
              <p className="text-xs text-muted-foreground">
                Showing {visibleNodeList.length.toLocaleString()} of{' '}
                {graph.nodes.length.toLocaleString()} records · {visibleEdgeCount.toLocaleString()}{' '}
                of {graph.edges.length.toLocaleString()} links
              </p>
            )}
            <MotionControls
              mode={motionMode}
              onModeChange={setMotionMode}
              speed={motionSpeed}
              onSpeedChange={setMotionSpeed}
              tourProgress={tourProgress}
              tourPaused={tourPaused}
              onResumeTour={() => tourControlRef.current?.resume()}
              onPauseTour={() => tourControlRef.current?.pause()}
              onStepTour={(delta) => tourControlRef.current?.step(delta)}
              skippedCategoryLabels={skippedCategoryLabels}
            />
            {listOpen && (
              <ul
                id="navigate-node-list"
                aria-label={`${visibleNodeList.length} visible nodes, ranked by connection count`}
                className="max-h-64 space-y-0.5 overflow-y-auto border-t border-border pt-2"
              >
                {visibleNodeList.map((node) => (
                  <li key={node.id}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => focusNode(node.id)}
                      aria-current={node.id === selectedNodeId ? 'true' : undefined}
                      className="h-auto w-full justify-start truncate rounded px-1.5 py-1 text-left text-xs font-normal"
                    >
                      <span className="text-muted-foreground">{TYPE_LABEL[node.type]}:</span>{' '}
                      {node.label}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {graphReady && clusterSelection && (
          <div
            className="glass-panel absolute left-1/2 top-3 z-10 flex max-w-[calc(100%-6rem)] -translate-x-1/2 items-center gap-2 rounded-full px-3 py-1 text-xs"
            role="status"
          >
            <span className="truncate text-foreground">
              Spotlight: {TYPE_LABEL[clusterSelection.type]}
              {clusterSelection.sub ? ` · ${clusterSelection.sub}` : ''}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-auto shrink-0 px-1.5 py-0.5 text-xs"
              onClick={resetView}
            >
              Show all (Esc)
            </Button>
          </div>
        )}
        {graphReady && motionMode === 'tour' && tourCaptionNode && (
          <TourCaption node={tourCaptionNode} panelOpen={!!selectedNode} />
        )}
      </div>
    </div>
  )
}
