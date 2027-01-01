// SPDX-License-Identifier: AGPL-3.0-only
// The civilization view: a miniature 3D city where every industry stands at once. Hover a building to
// see the cryptography inside; click it to see the place, what its cryptography protects and its
// services, without leaving the city. A switch shows what happens when quantum computers or AI
// break that cryptography; a tour visits every threat the Threats page rates Critical.
//
// Memory: this file is its own lazily loaded chunk, and everything it creates on the GPU (geometries,
// materials, textures, the WebGL context) is released when the city is left.
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { Line2 } from 'three/examples/jsm/lines/Line2.js'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import emblemUrl from '@/assets/brand-emblem.png'
import { ChoiceChips } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { PERSONAS } from '@/data/learningPersonas'
import { usePersonaStore } from '@/store/usePersonaStore'
import { ALL_BUILDINGS, CITY_BUILDINGS } from './cityBuildings'
import { makeBuildingBadgeCanvas } from './cityIcons'
import {
  EVENING,
  FIELD,
  FOCUS_PAD_COLOR,
  GROUP_RING_COLOR,
  LIGHT_COLOR,
  PALETTE,
  TRAIN_PALETTE,
} from './cityPalette'
import { logWorldBuildingOpened, logWorldStoryOpened } from '@/utils/analytics'
import { hasUnlistedProtocols } from './cityLinks'
import { aiStoryBuildingIds } from './cityAiStories'
import {
  FOCUS_KEY,
  FOCUS_MEANING,
  focusCountsInWords,
  focusCountsShort,
  isAttackFocus,
} from './quantumFocusLevels'
import { storiesForBuilding, storiesForUseCase, storyById, type CityStory } from './cityStories'
import { globeLayersOf } from './globeCrypto'
import { useCityFacts } from './useCityFacts'
import {
  QUANTUM_FOCUS_OPTIONS,
  isQuantumExposed,
  matchesQuantumFocus,
  type BreakMode,
  type QuantumFocus,
} from './worldCrypto'
import { useFollowAddress } from './useFollowAddress'
import { personaBuildingIds, roleDecisionForBuilding } from './worldPersona'
import { CityPictureMap } from './CityPictureMap'
import { CityPlacesList } from './CityPlacesList'
import {
  CITY_QUALITY,
  createFrameSpacer,
  createQualityCheck,
  readCityChoice,
  saveCityChoice,
  type CityChoice,
} from './citySpeed'
import { buildWorldSearchIndex, type WorldSearchEntry } from './worldSearch'
import { mapName } from './cityPicture'
import { pileOf, type Solid } from './cityFraming'
import { createNames } from './cityNames'
import { createStage, type CityStage } from './cityStage'
import { createGhosts } from './cityGhosts'
import { buildFlame } from './cityFlame'
import type { AddressStep } from './useWorldAddress'
import {
  PLACES_DOCK,
  ROOMY_WIDTH,
  dockedCardArea,
  freeCityArea,
  readingArea,
  type SidePanel,
} from './worldCardLayout'

import {
  AIRPORT_ROAD_X,
  BRIDGE_MODELS,
  BRIDGE_XS,
  GRID_X,
  GULF_MAX_X,
  KERB,
  NORTH_GRID_Z,
  PITCH,
  KIT_SCALE,
  LAND,
  PADDLE_Y,
  STREET_Y,
  LOT,
  RAIL_Z,
  RING_GAP,
  RING_REACH,
  bufferStops,
  ROAD_MODELS,
  RIVER_MAX_Z,
  RIVER_MIN_Z,
  RIVER_W,
  RIVER_Z,
  ROAD,
  SHORE_X,
  SOUTH_GRID_Z,
  cityLots,
  cityPieces,
  cityStreets,
  deckHeight,
  deckSlope,
  type MachineLink,
  type Piece,
} from './cityLayout'
import { LOW_DETAIL_HIDES, cityFurniture } from './cityFurniture'
import { createPeople } from './cityPeople'
import { RUNWAY, cityGround, cityScenery } from './cityScenery'
import { flightAt } from './cityFlight'
import { createEvening, markLamps, OWN_LIGHT, type CityEvening } from './cityEvening'
import type { CityLight } from './cityLight'
import { createRipples, createSky, createSoftShadows, groundFootprint } from './cityLook'
import { mergeStillParts } from './cityMerge'
import { createSkyDome } from './citySky'
import { createSurfaces, type Surface } from './citySurfaces'
import { createWakes, createWater } from './cityWater'
import { LIMB_SWING, walkPose } from './robotWalk'
import {
  buildRoadGraph,
  createRoadVehicle,
  separateInitialOverlaps,
  stepRoadTraffic,
  type RoadVehicle,
} from './cityTraffic'
import {
  BuildingPanel,
  HoverCard,
  Legend,
  AiExplainer,
  QuantumExplainer,
  StoryViewer,
  TourCard,
  UseCaseCard,
  type GroupFilter,
} from './CityPanels'

export type { BreakMode } from './worldCrypto'

/** Runtime models of the city's buildings and street furniture. */
const MODEL_DIR = '/models/world/city/'
/** What the ground is made of, by its colour. Anything else is plain. */
const GROUND_SURFACE: Partial<Record<string, Surface>> = {
  [FIELD.pitch]: 'grass',
  [FIELD.pitchStripe]: 'grass',
  [FIELD.wheat]: 'grass',
  [FIELD.wheatRow]: 'grass',
  [FIELD.crop]: 'grass',
  [FIELD.cropRow]: 'sand',
  [PALETTE.road]: 'asphalt',
  [PALETTE.kerb]: 'paving',
  [PALETTE.lawn]: 'grass',
  [PALETTE.yard]: 'sand',
  [PALETTE.rail]: 'gravel',
  [PALETTE.sleeper]: 'wood',
}
/** Radius of the unseen sphere that selects a cab, robot or drone. */
const MACHINE_TARGET = 1.9
/** Angular speed (rad/s) of each drone rotor mesh around its hub; diagonal pairs counter-rotate. */
const DRONE_ROTOR_SPIN: Record<string, number> = {
  'rotor-1': 24,
  'rotor-2': -24,
  'rotor-3': -24,
  'rotor-4': 24,
}

/** Pieces that move about the City: they carry a soft shadow instead of casting one. */
const MOVING_MODELS = new Set([
  ...ROAD_MODELS,
  'boat',
  'sailboat',
  'motor-launch',
  'airliner',
  'kayak',
  'paddleboard',
  'robot',
  'delivery-rover',
  'drone',
])

/** Boats that sail in wide loops at sea. */
const SAILING = new Set(['sailboat', 'motor-launch'])
/** How fast the wind turbines turn, radians a second. */
const MILL_SPIN = 0.8
/** The end of a kind's name for those of it that stand still; the model is the same. */
const PARKED = ':parked'
const kindOf = (p: Piece) => (p.parked ? `${p.model}${PARKED}` : p.model)

/** How much wider a moving thing's soft shadow is than the thing itself; 1.3 for road vehicles. */
const SHADOW_SPREAD: Partial<Record<string, number>> = {
  fly: 0.8,
  walk: 1.5,
  paddle: 0.95,
  jet: 0.75,
}
/** Half the width of a place's round marker, and of the emblem on the PQC Today tower. */
const MARKER_RADIUS = 1.9
const EMBLEM_RADIUS = 3.2
/** Town buildings at least this high can stand in front of a place. */
const LEAST_SOLID = 4
/** How strongly glass reflects the sky. Higher turns pale panels white. */
const GLASS_SKY = 0.65

/** How much wider a building's contact shadow is than the building: the rest fades out around it. */
const CONTACT_SPREAD = 1.25
/** Places that lie flat on their own plot, where a contact shadow would only outline the plot. */
const NO_CONTACT = new Set(['airport', 'container-port'])

/** Places whose round marker stands a little higher, clear of what is on their roof. */
const TALL_MARKERS = new Set([
  'bank',
  'data-centre',
  'hospital-pharmacy',
  'power-plant-substation',
  'telecom-mast-exchange',
  'water-treatment-plant-dam',
])

const GROUP_BORDER = {
  life: 'border-city-life',
  support: 'border-city-support',
  shared: 'border-city-shared',
} as const

const EXPLAINER_KEY = {
  quantum: 'world-city-quantum-explainer-seen',
  ai: 'world-city-ai-explainer-seen',
} as const

interface Props {
  mode: BreakMode
  onChangeMode?: (mode: BreakMode) => void
  quantumFocus?: QuantumFocus
  onChangeQuantumFocus?: (focus: QuantumFocus) => void
  /** The City by day or in the evening. */
  light?: CityLight
  onChangeLight?: (light: CityLight) => void
  /** A building to open on arrival, e.g. from a shared link or browser Back. */
  initialBuildingId?: string | null
  /** A use case to open inside that building on arrival (e.g. from Industry Landscape). */
  initialUseCaseId?: string | null
  /** A story to open on arrival, over its building. */
  initialStoryId?: string | null
  /** A room scene to auto-expand inside that building on arrival (e.g. from legacy ?room=). */
  initialRoomId?: string | null
  /** A threat record to highlight inside that building on arrival (e.g. from Threats). */
  highlightThreatId?: string | null
  /** Told when the open building changes, so the address can name it. */
  onSelectBuilding?: (id: string | null, step?: AddressStep) => void
  /** Told when the open service card changes, so the address can name ?usecase=. */
  onSelectUseCase?: (id: string | null) => void
  /** Told when a story opens or closes, so the address can name ?story=. */
  onSelectStory?: (id: string | null) => void
  /** Opens the Globe on the real-world sites of a building. */
  onOpenGlobe?: (buildingId: string) => void
  /** The World's first-visit card is on screen: the banner behind it steps aside. */
  introOpen?: boolean
  onCloseIntro?: () => void
  /** Opens that card again, from the Protected view's banner. */
  onHowItWorks?: () => void
  /** Start the critical-threats tour, asked for from outside the City; `onTourStarted` clears it. */
  tourRequested?: boolean
  onTourStarted?: () => void
}

export function CityView({
  mode,
  onChangeMode,
  quantumFocus = 'all',
  onChangeQuantumFocus,
  light = 'day',
  onChangeLight,
  initialBuildingId = null,
  initialUseCaseId = null,
  initialStoryId = null,
  initialRoomId = null,
  highlightThreatId = null,
  onSelectBuilding,
  onSelectUseCase,
  onSelectStory,
  onOpenGlobe,
  introOpen = false,
  onCloseIntro,
  onHowItWorks,
  tourRequested = false,
  onTourStarted,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<BreakMode>(mode)
  const applyModeRef = useRef<((m: BreakMode) => void) | null>(null)
  const applyViewRef = useRef<(() => void) | null>(null)
  const flyToRef = useRef<((x: number, z: number) => void) | null>(null)
  const cameraActionRef = useRef<{
    reset: () => void
    zoom: (factor: number) => void
  } | null>(null)
  const stageRef = useRef<CityStage | null>(null)
  const namesRef = useRef<HTMLDivElement>(null)
  const [showNames, setShowNames] = useState(true)
  /** Tells the scene to lay the names out anew. */
  const renameRef = useRef<(() => void) | null>(null)
  useEffect(() => {
    renameRef.current?.()
  }, [showNames])
  // Asked once: turning the screen or sizing the window later leaves the map controls as they are.
  const [roomy] = useState(() => window.innerWidth >= ROOMY_WIDTH)
  const [webglFallback, setWebglFallback] = useState(false)
  // The flat map can also be chosen, when the 3D City turns out to be slow on this computer.
  const [choice, setChoice] = useState<CityChoice | null>(readCityChoice)
  const [slow, setSlow] = useState(false)
  const flatMap = webglFallback || choice === 'flat'
  const offerFlatMap = slow && choice === null && !flatMap
  /** Places whose models have arrived or failed, while some are still on their way. */
  const [arriving, setArriving] = useState<{ ready: number; total: number } | null>(null)
  const [partsMissing, setPartsMissing] = useState(false)
  const focusBackTo3d = useRef(false)
  const chooseView = (next: CityChoice) => {
    saveCityChoice(next)
    setChoice(next)
    setHover(null)
    focusBackTo3d.current = next === 'flat'
  }
  const [hover, setHover] = useState<{
    id: string
    /** Set over a driverless cab, robot or drone: its own name, shown in place of the building. */
    machine?: string
    x: number
    y: number
  } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(initialBuildingId)
  const [useCaseId, setUseCaseId] = useState<string | null>(initialUseCaseId)
  const [story, setStory] = useState<CityStory | null>(
    () => storyById(initialStoryId ?? '') ?? null
  )
  const sidePanel: SidePanel = story ? 'story' : selectedId ? 'building' : 'none'
  const sidePanelRef = useRef(sidePanel)
  sidePanelRef.current = sidePanel
  const [filter, setFilter] = useState<GroupFilter>('all')
  const [searchHighlight, setSearchHighlight] = useState<{
    label: string
    ids: Set<string>
  } | null>(null)
  const [roleFilter, setRoleFilter] = useState(false)
  const [showLinks, setShowLinks] = useState(false)
  const [tour, setTour] = useState<number | null>(null)
  const [explainer, setExplainer] = useState(false)
  const [placesOpen, setPlacesOpen] = useState(false)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  // Focus goes back to "How it works" when an explainer opened from it closes.
  const howItWorks = useRef<HTMLButtonElement>(null)
  const reopenedByButton = useRef(false)
  useEffect(() => {
    if (!explainer && reopenedByButton.current) {
      reopenedByButton.current = false
      howItWorks.current?.focus()
    }
  }, [explainer])

  // The address can change while the city stays open (browser Back or Forward, the City button):
  // open the building it names. A change the city reported itself is already shown.
  const reportedRef = useRef(initialBuildingId)
  const tourEndRef = useRef(false)
  const reportedUseCaseRef = useRef(initialUseCaseId)
  const reportedStoryRef = useRef(initialStoryId)
  useFollowAddress(initialBuildingId, selectedId, setSelectedId)
  useFollowAddress(initialUseCaseId, useCaseId, setUseCaseId)
  useFollowAddress(initialStoryId, story?.id ?? null, (id) => setStory(storyById(id ?? '') ?? null))
  useEffect(() => {
    if (initialBuildingId === reportedRef.current) return
    reportedRef.current = initialBuildingId
    const b = ALL_BUILDINGS.find((x) => x.id === initialBuildingId)
    if (b) flyToRef.current?.(b.x, b.z)
    // Back or Forward during the tour: the card follows to that stop, or the tour ends.
    const at = facts.tourStops.findIndex((s) => s.buildingId === initialBuildingId)
    setTour((t) => (t === null || at < 0 ? null : at))
    // Only the address moves the tour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBuildingId])
  useEffect(() => {
    if (selectedId === reportedRef.current) return
    reportedRef.current = selectedId
    // The tour's end closes the last building but is a step of its own: Back returns to that stop.
    const step = tourEndRef.current ? 'open' : undefined
    tourEndRef.current = false
    onSelectBuilding?.(selectedId, step)
  }, [selectedId, onSelectBuilding])
  useEffect(() => {
    if (useCaseId === reportedUseCaseRef.current) return
    reportedUseCaseRef.current = useCaseId
    onSelectUseCase?.(useCaseId)
  }, [useCaseId, onSelectUseCase])

  useEffect(() => {
    const id = story?.id ?? null
    if (id === reportedStoryRef.current) return
    reportedStoryRef.current = id
    onSelectStory?.(id)
  }, [story, onSelectStory])

  // Measurement: each building and story the visitor opens, however they got to it.
  useEffect(() => {
    if (selectedId) logWorldBuildingOpened(selectedId)
  }, [selectedId])
  const storyId = story?.id
  useEffect(() => {
    if (storyId) logWorldStoryOpened(storyId)
  }, [storyId])

  const { useCases, casesOf, facts, nameOf } = useCityFacts()

  const searchEntries = useMemo(() => buildWorldSearchIndex(ALL_BUILDINGS, casesOf), [casesOf])
  const roleBuildingSet = useMemo(
    () => (selectedPersona ? personaBuildingIds(selectedPersona, ALL_BUILDINGS, casesOf) : null),
    [selectedPersona, casesOf]
  )
  const roleLabel = selectedPersona ? PERSONAS[selectedPersona].label : null

  // The quantum filter, the AI stories, the search and the role together give one set of highlighted places.
  const highlightIds = useMemo<ReadonlySet<string> | null>(() => {
    const sets: ReadonlySet<string>[] = []
    if (mode === 'quantum' && quantumFocus !== 'all') {
      sets.push(
        new Set(
          ALL_BUILDINGS.filter((b) =>
            matchesQuantumFocus(casesOf(b), facts.threats.get(b.id), quantumFocus)
          ).map((b) => b.id)
        )
      )
    }
    if (mode === 'ai') sets.push(new Set(aiStoryBuildingIds().keys()))
    if (searchHighlight) sets.push(searchHighlight.ids)
    if (roleFilter && roleBuildingSet) sets.push(roleBuildingSet)
    if (sets.length === 0) return null
    const [first, ...rest] = sets
    if (rest.length === 0) return first
    return new Set([...first].filter((id) => rest.every((s) => s.has(id))))
  }, [mode, quantumFocus, casesOf, facts.threats, searchHighlight, roleFilter, roleBuildingSet])

  // Buildings whose links are drawn: all (switch on), or the tour's stops at its end.
  const tourStops = facts.tourStops
  const tourDone = tour !== null && tour >= tourStops.length
  // The tour runs in the quantum view, then gives back the view the visitor had.
  const touring = tour !== null && !tourDone
  const onTourRef = useRef(tour !== null)
  onTourRef.current = tour !== null
  const modeBeforeTour = useRef<BreakMode | null>(null)
  const tourView = useRef({ on: false, wasDone: false })
  // Together with the place that opens or closes, so that both are one step of the browser's history.
  useEffect(() => {
    const view = tourView.current
    if (touring && !view.on) {
      if (mode !== 'quantum') {
        modeBeforeTour.current = mode
        onChangeMode?.('quantum')
      } else if (!view.wasDone) modeBeforeTour.current = null
    } else if (!touring && view.on && modeBeforeTour.current && mode === 'quantum')
      onChangeMode?.(modeBeforeTour.current)
    tourView.current = { on: touring, wasDone: tourDone }
    // Only the start and the end of the tour change the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touring, tourDone])
  const linkedIds = useMemo(() => {
    if (tourDone) return new Set(tourStops.map((s) => s.buildingId))
    if (showLinks) return new Set(CITY_BUILDINGS.map((b) => b.id))
    return new Set<string>()
  }, [tourDone, tourStops, showLinks])

  const pictureLinks = useMemo(
    () => facts.links.filter((l) => linkedIds.has(l.from)),
    [facts.links, linkedIds]
  )

  const viewRef = useRef<{
    filter: GroupFilter
    linkedIds: Set<string>
    selectedId: string | null
    highlightIds: ReadonlySet<string> | null
    mode: BreakMode
    quantumFocus: QuantumFocus
  }>({ filter, linkedIds, selectedId, highlightIds, mode, quantumFocus })
  viewRef.current = { filter, linkedIds, selectedId, highlightIds, mode, quantumFocus }

  useEffect(() => {
    modeRef.current = mode
    applyModeRef.current?.(mode)
    applyViewRef.current?.()
    // The tour shows its attacks in the quantum view, and its own card explains them.
    setExplainer(
      !onTourRef.current && mode !== 'normal' && !sessionStorage.getItem(EXPLAINER_KEY[mode])
    )
  }, [mode])

  useEffect(() => {
    applyModeRef.current?.(mode)
    applyViewRef.current?.()
  }, [filter, linkedIds, selectedId, highlightIds, quantumFocus, mode])
  useEffect(() => {
    stageRef.current?.look()
  }, [selectedId])

  const lightRef = useRef(light)
  const eveningRef = useRef<CityEvening | null>(null)
  useEffect(() => {
    lightRef.current = light
    eveningRef.current?.set(light)
  }, [light])

  useEffect(() => {
    if (flatMap) return
    const mount = mountRef.current
    if (!mount) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true })
    } catch {
      setWebglFallback(true)
      return
    }
    const onContextLost = (e: Event) => {
      e.preventDefault()
      setWebglFallback(true)
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, CITY_QUALITY.full.pixelRatio))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    // The sun and the buildings stand still, so their shadows are drawn once and kept until something
    // that casts one arrives, rises or settles. Moving things carry a soft shadow of their own.
    renderer.shadowMap.autoUpdate = false
    const redrawShadows = () => {
      renderer.shadowMap.needsUpdate = true
    }
    redrawShadows()
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    // The sky is palest at the horizon, where the sea fades into the same colour. The fade starts
    // beyond the furthest building, so no place is dulled by it.
    const sky = createSky(PALETTE.sky, PALETTE.zenith, PALETTE.sky)
    scene.background = sky
    const fog = new THREE.Fog(PALETTE.sky, 330, 950)
    scene.fog = fog

    const camera = new THREE.PerspectiveCamera(40, mount.clientWidth / mount.clientHeight, 1, 1600)
    camera.position.set(4, 142, 162)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(4, 0, 4)
    controls.enableDamping = true
    // Moving the City slides it along the ground; the camera never sinks with it.
    controls.screenSpacePanning = false
    controls.maxPolarAngle = Math.PI * 0.45
    controls.minDistance = 25
    controls.maxDistance = 380
    controls.update()
    /** What can stand in front of a place: the places themselves, their markers and the town's buildings. */
    const solids = new Map<string, Solid>()

    const pmrem = new THREE.PMREMGenerator(renderer)
    // The same size as the sky's reflections below, so that glass and walls share their programs.
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: 128 })
    scene.environment = envTarget.texture
    // Sun, sky and reflections together stay below full brightness, or pale colours turn plain white.
    scene.environmentIntensity = 0.15
    // Water and glass reflect a plain sky of their own, or the low setting above would leave them dull.
    // Below the horizon glass reflects the streets, which keeps its own colour deep.
    const skyFor = (below: string) => {
      const map = createSky(PALETTE.sky, PALETTE.zenith, below)
      const target = pmrem.fromEquirectangular(map)
      map.dispose()
      return target
    }
    const skyEnvTarget = skyFor(PALETTE.kerb)
    const glassEnvTarget = skyFor(PALETTE.streetReflection)

    const skyLight = new THREE.HemisphereLight(LIGHT_COLOR.sky, LIGHT_COLOR.ground, 0.95)
    scene.add(skyLight)
    // A fixed late-morning sun: it lights the fronts and leaves one side of each building in shade.
    const sun = new THREE.DirectionalLight(LIGHT_COLOR.sun, 2.3)
    sun.position.set(60, 80, 42)
    sun.castShadow = true
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.06
    sun.shadow.radius = 3
    sun.shadow.mapSize.set(CITY_QUALITY.full.shadowMap, CITY_QUALITY.full.shadowMap)
    Object.assign(sun.shadow.camera, { left: -165, right: 165, top: 145, bottom: -145, far: 430 })
    scene.add(sun)
    const dome = createSkyDome()
    dome.set('day', sun.position)
    scene.add(dome.mesh)

    // Land, river, streets with lane markings, and the railway out to the port. Every flat slab shares
    // one box shape, and all slabs of one colour are one draw call.
    /** With reduced motion nothing else moves the drones' shadows when the sun changes place. */
    let shadeStillPieces = () => {}
    const evening = createEvening({
      reflections: pmrem,
      scene,
      sun,
      skyLight,
      waterSky: skyEnvTarget,
      glassSky: glassEnvTarget,
      redrawShadows: () => {
        redrawShadows()
        shadeStillPieces()
        dome.set(lightRef.current, sun.position)
      },
    })
    eveningRef.current = evening
    const surfaces = createSurfaces(`${MODEL_DIR}surfaces.webp`, evening.extend)
    const unitBox = new THREE.BoxGeometry(1, 1, 1)
    const colours = new Map<string, THREE.MeshStandardMaterial>()
    const paint = (color: string) => {
      let m = colours.get(color)
      if (!m) {
        m = new THREE.MeshStandardMaterial({ color })
        const surface = GROUND_SURFACE[color]
        if (surface) surfaces.dress(m, { surface, ground: true })
        colours.set(color, m)
      }
      return m
    }
    const slabs = new Map<string, THREE.Matrix4[]>()
    const flat = (
      w: number,
      d: number,
      x: number,
      z: number,
      y: number,
      color: string,
      h = 0.1
    ) => {
      const at = new THREE.Matrix4().makeTranslation(x, y + h / 2, z)
      const slab = at.multiply(new THREE.Matrix4().makeScale(w, h, d))
      slabs.set(color, [...(slabs.get(color) ?? []), slab])
    }
    /** Draw the slabs laid since the last call. */
    const drawSlabs = () => {
      for (const [color, laid] of slabs) {
        const mesh = new THREE.InstancedMesh(unitBox, paint(color), laid.length)
        laid.forEach((m, i) => mesh.setMatrixAt(i, m))
        mesh.receiveShadow = true
        scene.add(mesh)
        land.push(mesh)
      }
      slabs.clear()
    }
    // Continuous ocean water plane surrounding the sculpted island coastline.
    const WATER_Y = -0.2
    const SEA_SIZE = 2400
    const ripples = createRipples()
    const water = createWater({
      renderer,
      scene,
      sky: skyEnvTarget.texture,
      ripples,
      height: WATER_Y,
      size: SEA_SIZE,
    })
    scene.add(water.mesh)
    /** Wakes of the boats laid so far. */
    let wakeCount = 0
    /** What rises out of the water, for measuring the shores. */
    const land: THREE.Object3D[] = []

    // Riverbank & bay quay walls, plus Tom Miller Dam weir on the west headwaters.
    const northLandW = GULF_MAX_X - LAND.minX
    const southLandW = LAND.maxX - LAND.minX
    const southLandD = LAND.maxZ - RIVER_MAX_Z
    flat(northLandW, 1.1, (LAND.minX + GULF_MAX_X) / 2, RIVER_MIN_Z, -0.2, PALETTE.kerb, 0.35)
    flat(southLandW, 1.1, (LAND.minX + LAND.maxX) / 2, RIVER_MAX_Z, -0.2, PALETTE.kerb, 0.35)
    flat(1.2, southLandD, SHORE_X, (RIVER_MAX_Z + LAND.maxZ) / 2, -0.2, PALETTE.kerb, 0.35)
    flat(1.6, RIVER_W, -78, RIVER_Z, -0.25, PALETTE.kerb, 0.48) // Tom Miller Dam weir
    const launch = ALL_BUILDINGS.find((b) => b.id === 'launch-site')
    if (launch) {
      const island = new THREE.Mesh(
        new THREE.CylinderGeometry(15, 16.5, 0.6, 40),
        new THREE.MeshStandardMaterial({ color: PALETTE.island })
      )
      island.position.set(launch.x, -0.25, launch.z)
      island.receiveShadow = true
      scene.add(island)
      land.push(island)
    }
    const dashGeo = new THREE.BoxGeometry(1.6, 0.02, 0.22)
    const dashMat = new THREE.MeshStandardMaterial({ color: PALETTE.dash })
    const dashes: THREE.Matrix4[] = []
    // Asphalt sheets on each bank of Lady Bird Lake, joined by the 3 Austin bridges (Pennybacker, Congress Ave, I-35).
    const half = PITCH / 2 + ROAD / 2
    const gx0 = GRID_X[0] - half
    const gx1 = GRID_X[GRID_X.length - 1] + half
    const ngz0 = NORTH_GRID_Z[0] - half
    const ngz1 = NORTH_GRID_Z[NORTH_GRID_Z.length - 1] + half
    const sgz0 = SOUTH_GRID_Z[0] - half
    const sgz1 = SOUTH_GRID_Z[SOUTH_GRID_Z.length - 1] + half
    flat(gx1 - gx0, ngz1 - ngz0, (gx0 + gx1) / 2, (ngz0 + ngz1) / 2, 0, PALETTE.road, 0.04)
    flat(gx1 - gx0, sgz1 - sgz0, (gx0 + gx1) / 2, (sgz0 + sgz1) / 2, 0, PALETTE.road, 0.04)
    const bridgeSpan = sgz0 - ngz1
    const levelBridge = (bx: number) => {
      flat(ROAD + 1.2, bridgeSpan + 0.6, bx, RIVER_Z, -0.08, PALETTE.road, 0.14)
      flat(0.5, bridgeSpan + 0.6, bx - ROAD / 2 - 0.35, RIVER_Z, -0.08, PALETTE.kerb, 0.34)
      flat(0.5, bridgeSpan + 0.6, bx + ROAD / 2 + 0.35, RIVER_Z, -0.08, PALETTE.kerb, 0.34)
      for (const pz of [RIVER_MIN_Z + 5, RIVER_MAX_Z - 5]) {
        flat(ROAD + 0.8, 1.1, bx, pz, -0.55, PALETTE.kerb, 0.5)
      }
      drawSlabs()
    }
    const gz1 = sgz1
    const streets = cityStreets()
    for (const st of streets) {
      const alongX = st.z1 === st.z2
      const len = Math.hypot(st.x2 - st.x1, st.z2 - st.z1)
      for (let s = ROAD; s < len - ROAD / 2; s += 3.4) {
        const x = alongX ? st.x1 + s : st.x1
        const z = alongX ? st.z1 : st.z1 + s
        const m = new THREE.Matrix4().makeTranslation(x, deckHeight(x, z) + 0.03, z)
        if (!alongX)
          m.multiply(new THREE.Matrix4().makeRotationX(-Math.atan(deckSlope(x, z)))).multiply(
            new THREE.Matrix4().makeRotationY(Math.PI / 2)
          )
        dashes.push(m)
      }
    }
    // Zebra crossings along Congress Avenue and Downtown / SoCo intersections.
    for (const x of [-20, 0, 20])
      for (const z of [-44, -24, -4, 22])
        for (const [dx, dz, turn] of [
          [0, ROAD / 2 + 1.4, 0],
          [ROAD / 2 + 1.4, 0, Math.PI / 2],
        ] as const) {
          // Only a bridge carries a crossing past the river's edge.
          if (z + dz > RIVER_MIN_Z && z + dz < RIVER_MAX_Z) continue
          for (let k = -2; k <= 2; k++) {
            const m = new THREE.Matrix4().makeTranslation(
              x + dx + (turn ? 0 : k * 1.1),
              0.06,
              z + dz + (turn ? k * 1.1 : 0)
            )
            m.multiply(new THREE.Matrix4().makeRotationY(turn ? 0 : Math.PI / 2))
            m.multiply(new THREE.Matrix4().makeScale(1.1, 1, 2.6))
            dashes.push(m)
          }
        }
    const dashMesh = new THREE.InstancedMesh(dashGeo, dashMat, dashes.length)
    dashes.forEach((m, i) => dashMesh.setMatrixAt(i, m))
    dashMesh.receiveShadow = true
    scene.add(dashMesh)
    // Ordinary lots stand on a kerb: pavement downtown, lawns in the neighbourhoods, yards by the river.
    const lots = cityLots()
    for (const lot of lots) {
      if (lot.buildingId) continue
      flat(lot.w, lot.d, lot.x, lot.z, 0, PALETTE.kerb, KERB)
      if (lot.ground !== 'pavement')
        flat(
          lot.w - 2.4,
          lot.d - 2.4,
          lot.x,
          lot.z,
          KERB,
          lot.ground === 'lawn' ? PALETTE.lawn : PALETTE.yard,
          0.02
        )
    }
    const railFrom = LAND.minX
    const railTo = SHORE_X - 6
    const railLen = railTo - railFrom
    flat(railLen, 3, (railFrom + railTo) / 2, RAIL_Z, 0, PALETTE.rail, 0.12)
    const sleeperCount = Math.floor(railLen / 1.6) + 1
    const sleepers = new THREE.InstancedMesh(unitBox, paint(PALETTE.sleeper), sleeperCount)
    for (let i = 0; i < sleeperCount; i++)
      sleepers.setMatrixAt(
        i,
        new THREE.Matrix4()
          .makeTranslation(railFrom + i * 1.6, 0.16, RAIL_Z)
          .multiply(new THREE.Matrix4().makeScale(0.4, 0.08, 2.6))
      )
    sleepers.receiveShadow = true
    scene.add(sleepers)
    for (const dz of [-0.5, 0.5])
      flat(railLen, 0.18, (railFrom + railTo) / 2, RAIL_Z + dz, 0.2, PALETTE.steel, 0.12)
    for (const { w, d, h, x, y, z, part } of bufferStops(railFrom, railTo))
      flat(w, d, x, z, y, PALETTE[BUFFER_COLOUR[part]], h)
    // The airport road leaves the town's south street and crosses the railway.
    const airport = ALL_BUILDINGS.find((b) => b.id === 'airport')
    const airportLot = lots.find((l) => l.buildingId === 'airport')
    if (airport && airportLot) {
      const from = gz1
      const to = airport.z - airportLot.d / 2
      flat(ROAD, to - from, AIRPORT_ROAD_X, (from + to) / 2, 0, PALETTE.road, 0.04)
    }
    // Train station access road from the town's south street across the railway to the station lot.
    const station = ALL_BUILDINGS.find((b) => b.id === 'train-station-railway')
    const stationLot = lots.find((l) => l.buildingId === 'train-station-railway')
    if (station && stationLot) {
      const from = gz1
      const to = station.z - stationLot.d / 2
      flat(ROAD, to - from, station.x, (from + to) / 2, 0, PALETTE.road, 0.04)
    }
    for (const { w, d, x, z, y, color, h } of cityGround()) flat(w, d, x, z, y, color, h)
    drawSlabs()

    // Buildings you can open: a soft pad under each one carries the break colour, and a ring in
    // its group's colour says whether it is everyday life, behind the scenes or shared.
    const pickables: THREE.Object3D[] = []
    const accents = new Map<string, THREE.MeshStandardMaterial>()
    const fadeable = new Map<string, THREE.Material[]>()
    const groups = new Map<string, THREE.Group>()
    const rings = new Map<string, THREE.Mesh>()
    const ringMats = new Map<string, THREE.MeshStandardMaterial>()
    /** The parts of a ring, and how much larger it is drawn round a place that a filter picks out. */
    const ringFrames = new Map<
      string,
      { band: THREE.Mesh; gap: THREE.Mesh; w: number; d: number }
    >()
    const gapMat = paint(PALETTE.wall)
    const badges = new Map<string, THREE.Object3D[]>()
    const names = createNames({ camera, solids, view: mount, reducedMotion })
    let rocketRig: {
      rocket: THREE.Object3D
      plume: THREE.Object3D | null
      armLeft: THREE.Object3D | null
      armRight: THREE.Object3D | null
      baseX: number
      baseY: number
    } | null = null

    /** The rocket, its flame and the catch arms, which move on their own. */
    const rocketParts = (): THREE.Object3D[] =>
      rocketRig
        ? [rocketRig.rocket, rocketRig.plume, rocketRig.armLeft, rocketRig.armRight].filter(
            (o) => o !== null
          )
        : []

    // Commuter train gliding along the railway and pausing at the station.
    const train = buildTrain()
    mergeStillParts(train)
    evening.lightUp(train)
    const stationX = station?.x ?? 40
    train.position.set(stationX, 0.32, RAIL_Z)
    train.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.receiveShadow = true
        o.userData.buildingId = 'train-station-railway'
        pickables.push(o)
      }
    })
    scene.add(train)

    // One soft shadow for the train and one for each moving thing, all in a single draw call.
    const allPieces = [...cityPieces(), ...cityFurniture(), ...cityScenery()]
    const movingShadows = createSoftShadows(
      1 + allPieces.filter((p) => MOVING_MODELS.has(kindOf(p))).length,
      { core: 0.35, corner: 3, strength: 0.58 }
    )
    let movingShadowCount = 1
    scene.add(movingShadows.mesh)
    const shadeTrain = () => movingShadows.set(0, train.position.x, 0.34, RAIL_Z, 23, 3.4)
    shadeTrain()
    // The darkening where buildings and trees meet the ground, in one draw call for each shape.
    const isTree = (name: string) => name.startsWith('tree')
    const isPlant = (name: string) => isTree(name) || name === 'shrub' || name === 'hedge'
    const buildingContacts = createSoftShadows(
      allPieces.length + ALL_BUILDINGS.reduce((n, b) => n + Math.max(1, b.models.length), 0),
      { core: 0.7, corner: 6, strength: 0.5 }
    )
    const treeContacts = createSoftShadows(allPieces.filter((p) => isTree(p.model)).length, {
      core: 0,
      corner: 2,
      strength: 0.55,
    })
    scene.add(buildingContacts.mesh, treeContacts.mesh)
    let buildingContactCount = 0
    let treeContactCount = 0
    /** Each openable building's contact shadows, so they go when the building is dimmed. */
    const contactsOf = new Map<string, ((shown: boolean) => void)[]>()
    const addContact = (id: string, x: number, z: number, w: number, d: number) => {
      const i = buildingContactCount++
      const lay = (shown: boolean) =>
        buildingContacts.set(
          i,
          x,
          KERB + 0.04,
          z,
          shown ? w * CONTACT_SPREAD : 0,
          shown ? d * CONTACT_SPREAD : 0
        )
      lay(true)
      contactsOf.set(id, [...(contactsOf.get(id) ?? []), lay])
    }

    /** How far a shadow falls from what casts it, for each unit of height, by day or in the evening. */
    const sunLean = (axis: 'x' | 'z') =>
      -sun.position.getComponent(axis === 'x' ? 0 : 2) / sun.position.y

    for (const b of ALL_BUILDINGS) {
      const g = new THREE.Group()
      g.position.set(b.x, 0, b.z)
      // The lot stands on a kerb like every other block; its paving carries the break colour, and a
      // thin edge in the group's colour shows only while the legend picks that group.
      const lot = lots.find((l) => l.buildingId === b.id)
      const lw = lot?.w ?? LOT
      const ld = lot?.d ?? LOT
      const ring = new THREE.MeshStandardMaterial({ color: GROUP_RING_COLOR[b.group] })
      const ringMesh = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.8, KERB - 0.04, ld + 0.8), ring)
      // Flat on the street around it, wide enough to be seen from as far as the City opens.
      const band = new THREE.Mesh(new THREE.BoxGeometry(lw + 3.2, 0.04, ld + 3.2), ring)
      band.position.y = STREET_Y + 0.02 - (KERB - 0.04) / 2
      // The street beside a place does not open it.
      band.raycast = () => {}
      ringMesh.add(band)
      // Between the coloured paving of a place picked out and its ring: without it the two are one patch.
      const gap = new THREE.Mesh(
        new THREE.BoxGeometry(lw + 2 * RING_GAP, 0.04, ld + 2 * RING_GAP),
        gapMat
      )
      gap.position.y = band.position.y + 0.04
      gap.raycast = () => {}
      gap.visible = false
      ringMesh.add(gap)
      ringFrames.set(b.id, {
        band,
        gap,
        w: (lw + 2 * RING_REACH) / (lw + 3.2),
        d: (ld + 2 * RING_REACH) / (ld + 3.2),
      })
      ringMesh.position.y = (KERB - 0.04) / 2
      ringMesh.visible = false
      rings.set(b.id, ringMesh)
      ringMats.set(b.id, ring)
      g.add(ringMesh)
      const accent = new THREE.MeshStandardMaterial({ color: PALETTE.pad })
      surfaces.dress(accent, { surface: 'paving', ground: true })
      accents.set(b.id, accent)
      const pad = new THREE.Mesh(new THREE.BoxGeometry(lw, KERB, ld), accent)
      pad.position.y = KERB / 2
      g.add(pad)
      fadeable.set(b.id, [ring, accent])
      evening.ownLight(ring, OWN_LIGHT.ring)
      evening.ownLight(accent, OWN_LIGHT.pad)
      if (b.id === 'pqc-today') {
        // A plain image element: the page's security policy blocks fetch() of the inlined logo.
        const img = new Image()
        const tex = new THREE.Texture(img)
        img.onload = () => {
          tex.needsUpdate = true
        }
        img.src = emblemUrl
        tex.colorSpace = THREE.SRGBColorSpace
        const face = new THREE.MeshStandardMaterial({ map: tex, transparent: true })
        evening.sign(face)
        const rim = new THREE.MeshStandardMaterial({ color: b.color })
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(EMBLEM_RADIUS, EMBLEM_RADIUS, 0.4, 48),
          [rim, face, face]
        )
        disc.rotation.x = Math.PI / 2
        disc.userData.casts = false
        const pivot = new THREE.Group()
        pivot.position.set(0, 30, 0)
        pivot.add(disc)
        g.add(pivot)
        badges.set(b.id, [pivot])
        names.addMarker(b.id, pivot, EMBLEM_RADIUS)
      }
      g.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = o.userData.casts !== false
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
      mesh: THREE.Group
      mat: LineMaterial
    }[] = []
    // As wide on the screen from afar as from close by, on a pale edge that parts them from the roofs.
    const linkEdge = new LineMaterial({ color: PALETTE.wall, linewidth: 6, transparent: true })
    linkEdge.opacity = 0.9
    linkEdge.depthWrite = false
    for (const l of facts.links) {
      const a = ALL_BUILDINGS.find((b) => b.id === l.from)
      const z = ALL_BUILDINGS.find((b) => b.id === l.to)
      if (!a || !z) continue
      const start = new THREE.Vector3(a.x, 2, a.z)
      const end = new THREE.Vector3(z.x, 2, z.z)
      const mid = start.clone().add(end).multiplyScalar(0.5)
      mid.y = 14 + start.distanceTo(end) * 0.3
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
      const mat = new LineMaterial({
        color: PALETTE.link[l.to] ?? PALETTE.linkDefault,
        linewidth: 3.5,
        transparent: true,
      })
      mat.depthWrite = false
      const shape = new LineGeometry().setPositions(curve.getPoints(40).flatMap((p) => p.toArray()))
      const mesh = new THREE.Group()
      for (const [m, order] of [
        [linkEdge, 1],
        [mat, 2],
      ] as const) {
        const line = new Line2(shape, m)
        line.renderOrder = order
        line.raycast = () => {}
        mesh.add(line)
      }
      mesh.visible = false
      scene.add(mesh)
      linkLines.push({ from: l.from, to: l.to, mesh, mat })
    }

    let hovered: string | null = null
    /** Places the filter, the search or the role has faded. */
    const dimmed = new Set<string>()
    // What stands in front of the open place turns to glass, so that the place can be seen.
    const ghosts = createGhosts({
      scene,
      instant: reducedMotion,
      dress: (mesh) => surfaces.dressAll(mesh),
      onPlace: (id) => paintPlace(id),
    })
    /** How solid a place is drawn: faded by a filter, or see-through before the open place. */
    const paintPlace = (id: string) => {
      const faded = dimmed.has(id)
      // The marker goes with a faded place, and when it covers the open one.
      const marked = !faded && !ghosts.has(`marker:${id}`) && !ghosts.has(id)
      for (const o of badges.get(id) ?? []) o.visible = marked
      names.setShown(id, marked)
      ;(fadeable.get(id) ?? []).forEach((mat, i) => {
        // The paving, first in the list, stays when the building turns to glass.
        const glass = i < 2 ? 1 : ghosts.opacityOf(id)
        mat.userData.baseTransparent ??= mat.transparent
        mat.userData.baseDepthWrite ??= mat.depthWrite
        const transparent = faded || glass < 1 || mat.userData.baseTransparent === true
        // Only this one needs another program; the rest is set as it is drawn.
        if (mat.transparent !== transparent) mat.needsUpdate = true
        mat.transparent = transparent
        mat.opacity = faded ? 0.1 : glass
        mat.depthWrite = !faded && glass > 0 && mat.userData.baseDepthWrite === true
      })
    }
    // The group, quantum filter, AI stories, search and role each fade the places that do not match.
    /** Under Decrypt later or Forge later: only exposed, with no named attack scenario. */
    const exposedOnly = (id: string) => {
      const { mode: m, quantumFocus: q } = viewRef.current
      return m === 'quantum' && isAttackFocus(q) && facts.focusLevels[q].exposed.has(id)
    }
    const applyView = () => {
      const {
        filter: f,
        linkedIds: ids,
        selectedId: sel,
        highlightIds: hi,
        mode: curMode,
        quantumFocus: qf,
      } = viewRef.current
      const activeFocusColor = curMode === 'quantum' && qf !== 'all' ? FOCUS_PAD_COLOR[qf] : null
      for (const b of ALL_BUILDINGS) {
        const groupFaded = f !== 'all' && b.group !== f && b.group !== 'shared'
        const focusFaded = hi !== null && !hi.has(b.id)
        // The open place stays solid, whatever the filter.
        const faded = b.id !== sel && (groupFaded || focusFaded)
        const highlighted = !faded && hi !== null
        // A place with a named scenario is raised and ringed; one that is only exposed has a light pad.
        const soft = highlighted && exposedOnly(b.id)

        // Neutralize pad colour on faded buildings; boost pad & ring colour on highlighted matches.
        const accentMat = accents.get(b.id)
        if (accentMat) {
          if (faded) {
            accentMat.color.set(PALETTE.pad)
          } else if (highlighted && activeFocusColor !== null) {
            accentMat.color.set(activeFocusColor)
            if (soft) accentMat.color.lerp(new THREE.Color(PALETTE.pad), 0.6)
          }
        }
        const ringMesh = rings.get(b.id)
        const ringMat = ringMats.get(b.id)
        if (ringMesh && ringMat) {
          // Quantum mode with nothing else picked: the ring shows how exposed the building is.
          const showExposure =
            curMode === 'quantum' && f === 'all' && hi === null && b.useCaseIds.length > 0
          ringMesh.visible =
            showExposure ||
            (!faded &&
              ((f !== 'all' && (b.group === f || b.group === 'shared')) || (hi !== null && !soft)))
          const picked = highlighted && activeFocusColor !== null
          const frame = ringFrames.get(b.id)!
          frame.gap.visible = picked
          frame.band.scale.set(picked ? frame.w : 1, 1, picked ? frame.d : 1)
          if (picked) {
            ringMat.color.set(activeFocusColor)
          } else if (showExposure) {
            const share = facts.exposure.get(b.id) ?? 0
            ringMat.color.set(
              share >= 0.5 || facts.threats.get(b.id)?.hasCritical
                ? PALETTE.quantum
                : share > 0
                  ? GROUP_RING_COLOR.support
                  : PALETTE.protected
            )
          } else {
            ringMat.color.set(GROUP_RING_COLOR[b.group])
          }
        }
        if (faded) dimmed.add(b.id)
        else dimmed.delete(b.id)
        for (const lay of contactsOf.get(b.id) ?? []) lay(!faded)
        // Gently elevate highlighted buildings so they pop above the dimmed city.
        const grp = groups.get(b.id)
        if (grp && hovered !== b.id) {
          const y = highlighted && !soft ? 0.5 : 0
          if (grp.position.y !== y) redrawShadows()
          grp.position.y = y
        }
        paintPlace(b.id)
      }
      for (const l of linkLines) l.mesh.visible = ids.has(l.from)
    }

    // Models arrive after the city is shown; each file is fetched once and reused.
    let alive = true
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const cache = new Map<string, Promise<THREE.Object3D>>()
    const loaded: THREE.Object3D[] = []
    /** Glass and polished panels show the sky; everything rougher keeps the soft light it had. */
    const reflectSky = (m: THREE.MeshStandardMaterial) => {
      if (m.roughness >= 0.2 || m.emissive.getHex() !== 0) return
      m.envMap = glassEnvTarget.texture
      m.envMapIntensity = GLASS_SKY
    }
    /** Models still on their way. */
    let loading = 0
    const placesToLoad = ALL_BUILDINGS.filter((b) => b.models.length > 0)
    let placesReady = 0
    setPartsMissing(false)
    setArriving({ ready: 0, total: placesToLoad.length })
    const placeSettled = () => {
      if (!alive) return
      placesReady++
      setArriving(
        placesReady < placesToLoad.length
          ? { ready: placesReady, total: placesToLoad.length }
          : null
      )
    }
    const reportMissing = () => {
      if (alive) setPartsMissing(true)
    }
    const model = (name: string) => {
      let p = cache.get(name)
      if (!p) {
        loading++
        p = loader.loadAsync(`${MODEL_DIR}${name}.glb`).then((gltf) => {
          loaded.push(gltf.scene)
          gltf.scene.traverse((o) => {
            const { material } = o as THREE.Mesh
            for (const m of material ? [material].flat() : [])
              if (m instanceof THREE.MeshStandardMaterial) reflectSky(m)
          })
          return gltf.scene
        })
        const arrived = () => {
          loading--
        }
        p.then(arrived, arrived)
        cache.set(name, p)
      }
      return p
    }
    /** Scale a copy of a model so its footprint is `width` wide and stand it on the ground. */
    const place = (src: THREE.Object3D, width: number) => {
      const copy = src.clone()
      // Measured point by point: a part turned inside its model would otherwise lift it off the ground.
      const box = new THREE.Box3().setFromObject(copy, true)
      const size = box.getSize(new THREE.Vector3())
      const s = width / Math.max(size.x, size.z, 0.01)
      copy.scale.setScalar(s)
      const c = box.getCenter(new THREE.Vector3())
      copy.position.set(-c.x * s, -box.min.y * s + KERB, -c.z * s)
      const holder = new THREE.Group()
      holder.add(copy)
      return holder
    }
    const badgeRimGeo = new THREE.CylinderGeometry(MARKER_RADIUS, MARKER_RADIUS, 0.24, 32)
    badgeRimGeo.rotateX(Math.PI / 2)
    const badgeFaceGeo = new THREE.CircleGeometry(MARKER_RADIUS - 0.02, 32)
    const badgeMastGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 8).translate(0, 0.5, 0)
    for (const b of ALL_BUILDINGS) {
      const n = b.models.length
      let remaining = n
      const holders: THREE.Object3D[] = []
      b.models.forEach((name, i) => {
        model(name)
          .then((src) => {
            const g = groups.get(b.id)
            if (!alive || !g) return
            const holder = place(src, b.size / n)
            holder.position.x = (i - (n - 1) / 2) * (b.size / n)
            if (b.id === 'launch-site') {
              const rocket = holder.getObjectByName('falcon-rocket')
              const plume = holder.getObjectByName('falcon-plume') ?? null
              const armLeft = holder.getObjectByName('catch-arm-left') ?? null
              const armRight = holder.getObjectByName('catch-arm-right') ?? null
              if (plume) {
                buildFlame(plume)
                plume.visible = false
              }
              if (rocket) {
                rocketRig = {
                  rocket,
                  plume,
                  armLeft,
                  armRight,
                  baseX: rocket.position.x,
                  baseY: rocket.position.y,
                }
              }
            }
            if (b.id === 'container-port') {
              // Turn the port so its quayside sits on the west (land) side and its ship lies in the
              // east river, drop its diorama plinth/basin, and seat its waterline on WATER_Y and its
              // quay edge flush with SHORE_X.
              holder.rotation.y = Math.PI / 2
              holder.position.set(0, 0, 0)
              holder.updateMatrixWorld(true)
              let waterTop: number | null = null
              let quayEdgeX: number | null = null
              holder.traverse((o) => {
                const key = o.name.replace(/_/g, ' ')
                if (key === 'Harbour water') {
                  waterTop = new THREE.Box3().setFromObject(o).max.y
                  o.visible = false
                } else if (key === 'Port plinth' || key.startsWith('Harbour water ripple')) {
                  o.visible = false
                } else if (key === 'Quay retaining edge') {
                  quayEdgeX = new THREE.Box3().setFromObject(o).max.x
                }
              })
              if (quayEdgeX !== null) holder.position.x = SHORE_X - b.x - quayEdgeX
              if (waterTop !== null) holder.position.y = WATER_Y - waterTop
            } else if (b.id === 'train-station-railway') {
              // Keep the station building and canopy only: strip the thin diorama plinth slab and
              // all built-in rails, sleepers and static train car triangles (x < -0.54 in model
              // space), face the boarding canopy north, and seat its front edge flush at RAIL_Z.
              holder.traverse((o) => {
                const mesh = o as THREE.Mesh
                if (!mesh.isMesh) return
                mesh.geometry.computeBoundingBox()
                const gb = mesh.geometry.boundingBox
                if (gb && gb.min.x < -0.8 && gb.max.z - gb.min.z < 0.12) {
                  mesh.visible = false
                  return
                }
                const geo = mesh.geometry.clone()
                const pos = geo.getAttribute('position')
                if (pos) {
                  const idx = geo.getIndex()
                  const keep: number[] = []
                  const triCount = idx ? idx.count / 3 : pos.count / 3
                  for (let t = 0; t < triCount; t++) {
                    const a = idx ? idx.getX(t * 3) : t * 3
                    const b0 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1
                    const c0 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2
                    const cx = (pos.getX(a) + pos.getX(b0) + pos.getX(c0)) / 3
                    if (cx >= -0.54) keep.push(a, b0, c0)
                  }
                  if (keep.length === 0) {
                    geo.dispose()
                    mesh.visible = false
                    return
                  }
                  geo.setIndex(keep)
                  geo.computeBoundingBox()
                  geo.computeBoundingSphere()
                }
                mesh.geometry = geo
              })
              holder.rotation.y = Math.PI
              holder.position.set(0, 0, 0)
              holder.updateMatrixWorld(true)
              const stationBox = new THREE.Box3()
              holder.traverse((o) => {
                const mesh = o as THREE.Mesh
                if (mesh.isMesh && mesh.visible) stationBox.expandByObject(mesh)
              })
              if (!stationBox.isEmpty()) {
                holder.position.z = RAIL_Z + 1.5 - b.z - stationBox.min.z
                holder.position.y = KERB - stationBox.min.y
              }
            } else if (b.id === 'airport') {
              // Extend the airport model's own plot, apron and runway tarmac seamlessly along X,
              // move its threshold bars to the new runway ends, and continue the centreline dashes.
              const stretch = 3.9
              const modelRoot = holder.children[0]
              let dashProto: THREE.Mesh | null = null
              const dashPositions: number[] = []
              modelRoot?.traverse((o) => {
                // GLTFLoader sanitizes spaces to underscores in node names.
                const key = o.name.replace(/_/g, ' ')
                if (
                  key === 'Airport plot' ||
                  key === 'Airfield apron' ||
                  key === 'Runway asphalt'
                ) {
                  o.scale.x *= stretch
                } else if (key.startsWith('Threshold markings')) {
                  o.position.x = Math.sign(o.position.x) * 6.25
                } else if (key.startsWith('Runway centre line')) {
                  if (!dashProto && (o as THREE.Mesh).isMesh) dashProto = o as THREE.Mesh
                  dashPositions.push(o.position.x)
                }
              })
              if (dashProto && dashPositions.length >= 2) {
                const proto = dashProto as THREE.Mesh
                const parent = proto.parent
                const sorted = [...dashPositions].sort((a, b) => a - b)
                const step = sorted[1] - sorted[0] || 0.37
                const maxOld = sorted[sorted.length - 1]
                const minOld = sorted[0]
                if (parent) {
                  for (let x = maxOld + step; x <= 5.75; x += step) {
                    const clone = proto.clone()
                    clone.position.x = x
                    parent.add(clone)
                  }
                  for (let x = minOld - step; x >= -5.75; x -= step) {
                    const clone = proto.clone()
                    clone.position.x = x
                    parent.add(clone)
                  }
                }
              }
            }
            // Within one building only: each still fades, lifts and is picked on its own.
            const movingParts = b.id === 'launch-site' ? rocketParts() : []
            mergeStillParts(holder, (mesh) => {
              for (let o: THREE.Object3D | null = mesh; o; o = o.parent)
                if (movingParts.includes(o)) return true
              return false
            })
            const own = fadeable.get(b.id) ?? []
            holder.traverse((o) => {
              const mesh = o as THREE.Mesh
              if (!mesh.isMesh || !mesh.visible) return
              // Each building gets its own materials so it can fade without fading the houses.
              mesh.material = Array.isArray(mesh.material)
                ? mesh.material.map((m) => m.clone())
                : mesh.material.clone()
              surfaces.dressAll(mesh)
              own.push(...(Array.isArray(mesh.material) ? mesh.material : [mesh.material]))
              mesh.castShadow = true
              mesh.receiveShadow = true
              mesh.userData.buildingId = b.id
              pickables.push(mesh)
            })
            for (const part of movingParts) part.traverse((o) => (o.castShadow = false))
            g.add(holder)
            holders.push(holder)
            solids.set(b.id, {
              id: b.id,
              boxes: [...(solids.get(b.id)?.boxes ?? []), ...pileOf(holder)],
            })
            const foot = NO_CONTACT.has(b.id) ? null : groundFootprint(holder, 0.6)
            if (foot) addContact(b.id, foot.x, foot.z, foot.w, foot.d)
            remaining -= 1
            if (remaining === 0 && b.id !== 'pqc-today') {
              // Mount a rooftop icon medallion above the building, always turned to the viewer, so each
              // sector is recognizable at a glance from any camera angle.
              g.updateWorldMatrix(true, true)
              const bounds = new THREE.Box3()
              for (const h of holders) {
                bounds.expandByObject(h)
              }
              // The port's marker stands on the quay, not in the middle of its long yard.
              const cx =
                b.id === 'container-port'
                  ? SHORE_X - b.x
                  : (bounds.min.x + bounds.max.x) / 2 - g.position.x
              const cz = (bounds.min.z + bounds.max.z) / 2 - g.position.z
              const roofY = Math.max(bounds.max.y - g.position.y, 4)
              const tex = new THREE.CanvasTexture(makeBuildingBadgeCanvas(b.id, b.color))
              tex.colorSpace = THREE.SRGBColorSpace
              tex.anisotropy = 4
              const rimMat = new THREE.MeshStandardMaterial({ color: b.color })
              const faceMat = new THREE.MeshStandardMaterial({
                map: tex,
                roughness: 0.4,
                // From afar the face and its rim are too close to tell apart: the face wins.
                polygonOffset: true,
                polygonOffsetFactor: -1,
                polygonOffsetUnits: -16,
              })
              const badgeY = roofY + (TALL_MARKERS.has(b.id) ? 3.8 : 3.0)
              // The mast stands on whatever is under it: a dome, a flat roof or a yard.
              const down = new THREE.Raycaster(
                new THREE.Vector3(g.position.x + cx, bounds.max.y + 1, g.position.z + cz),
                new THREE.Vector3(0, -1, 0)
              )
              const under = down.intersectObjects(holders, true)[0]
              const mastFrom = (under ? under.point.y - g.position.y : roofY) - 0.1
              const mast = new THREE.Mesh(badgeMastGeo, rimMat)
              mast.position.set(cx, mastFrom, cz)
              const pivot = new THREE.Group()
              pivot.position.set(cx, badgeY, cz)
              const rimMesh = new THREE.Mesh(badgeRimGeo, rimMat)
              const frontFace = new THREE.Mesh(badgeFaceGeo, faceMat)
              frontFace.position.z = 0.13
              pivot.add(rimMesh, frontFace)
              for (const m of [mast, rimMesh, frontFace]) {
                m.userData.buildingId = b.id
                pickables.push(m)
              }
              own.push(rimMat, faceMat)
              evening.sign(faceMat, { id: b.id, color: b.color })
              g.add(mast, pivot)
              badges.set(b.id, [mast, pivot])
              names.addMarker(b.id, pivot, MARKER_RADIUS, mast)
            }
            evening.landmark(g, own.slice(2))
            applyView()
            redrawShadows()
          })
          // The pad stays clickable if a model cannot load.
          .catch(reportMissing)
      })
      if (n > 0) void Promise.allSettled(b.models.map(model)).then(placeSettled)
    }
    // The modelled bridges stand at true size over the lake; a level road stands in if one cannot load.
    for (const bx of BRIDGE_XS) {
      model(BRIDGE_MODELS[bx])
        .then((src) => {
          if (!alive) return
          mergeStillParts(src)
          surfaces.dressAll(src)
          evening.addLamps(markLamps(src).map(({ x, y, z }) => ({ x: x + bx, y, z: z + RIVER_Z })))
          src.position.set(bx, 0, RIVER_Z)
          src.traverse((o) => {
            o.castShadow = true
            o.receiveShadow = true
          })
          scene.add(src)
          redrawShadows()
        })
        .catch(() => {
          if (alive) levelBridge(bx)
          reportMissing()
        })
    }
    // Sculpted organic North/South islands, Starbase launch islet, and sandy coastal headlands.
    model('island-terrain')
      .then((src) => {
        if (!alive) return
        src.traverse((o) => {
          o.receiveShadow = true
          const land = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
          if (land?.name === 'IslandTurf') land.color.set(PALETTE.ground)
        })
        mergeStillParts(src)
        surfaces.dressAll(src)
        scene.add(src)
        land.push(src)
        water.mapShores(land)
      })
      .catch(reportMissing)
    // Planted banks, trail and rocks, modelled in the City's own coordinates.
    model('lakeside')
      .then((src) => {
        if (!alive) return
        src.traverse((o) => {
          o.castShadow = true
          o.receiveShadow = true
        })
        mergeStillParts(src)
        surfaces.dressAll(src)
        scene.add(src)
        land.push(src)
        water.mapShores(land)
        redrawShadows()
      })
      .catch(reportMissing)
    const bats = buildBats()
    scene.add(bats.mesh)
    // Dynamic vehicle instances (street cars, buses, river boats) updated in place with zero extra draw calls.
    type MovingInstanced = {
      kind: 'road' | 'boat' | 'paddle' | 'walk' | 'rover' | 'fly' | 'sail' | 'jet' | 'mill'
      pieces: {
        x: number
        z: number
        turn: number
        y: number
        s: number
        tall: number
        speed: number
        phase: number
        reach: { x: number; z: number }
        traffic?: RoadVehicle
      }[]
      /** Moves piece `i`'s soft shadow under it. */
      shade?: (i: number, x: number, y: number, z: number, turn: number, slope: number) => void
      /** Machines only: unseen spheres that make a small moving model easy to point at. */
      targets?: THREE.InstancedMesh
      /** Boats only: the number of the first one's wake, and how long a boat is for each unit of scale. */
      wake?: { first: number; long: number }
      centre: THREE.Matrix4
      /** `swing`: a limb that turns about its own hinge, as a share of the leg's angle.
       *  `spin`: a rotor that turns continuously about its own Y axis, in rad/s; `mill`: about its Z axis. */
      meshes: {
        inst: THREE.InstancedMesh
        world: THREE.Matrix4
        swing?: number
        spin?: number
        mill?: boolean
      }[]
    }
    const movingVehicles: MovingInstanced[] = []
    const BOATS = new Set(['boat', 'kayak', 'paddleboard', ...SAILING])
    const wakes = createWakes(allPieces.filter((p) => BOATS.has(p.model)).length, WATER_Y)
    scene.add(wakes.mesh)
    shadeStillPieces = () => {
      if (!reducedMotion) return
      for (const { kind, shade, pieces } of movingVehicles)
        if (kind === 'fly') pieces.forEach((p, i) => shade?.(i, p.x, p.y, p.z, p.turn, 0))
    }
    const roadGraph = buildRoadGraph()
    const roadVehicles: RoadVehicle[] = []
    const riverMinZ = RIVER_MIN_Z + 10
    const riverMaxZ = 56

    let low = false
    /** Left out when the City is drawn at its simplest. */
    const extras: THREE.InstancedMesh[] = []
    // The ordinary city: each kind of piece is one instanced draw, however many stand in the town.
    const byModel = new Map<string, ReturnType<typeof cityPieces>>()
    for (const p of allPieces) byModel.set(kindOf(p), [...(byModel.get(kindOf(p)) ?? []), p])
    for (const [name, pieces] of byModel) {
      model(name.replace(PARKED, ''))
        .then((whole) => {
          if (!alive) return
          const swingOf = (o: THREE.Object3D) =>
            LIMB_SWING[o.name] ?? LIMB_SWING[o.parent?.name ?? '']
          const spinOf = (o: THREE.Object3D) =>
            DRONE_ROTOR_SPIN[o.name] ?? DRONE_ROTOR_SPIN[o.parent?.name ?? '']
          const src = whole.clone()
          const isMill = name === 'wind-turbine'
          const millOf = (o: THREE.Object3D) =>
            isMill && (o.name === 'rotor' || o.parent?.name === 'rotor')
          mergeStillParts(
            src,
            (o) => swingOf(o) !== undefined || spinOf(o) !== undefined || millOf(o)
          )
          surfaces.dressAll(src, 'paint', isPlant(name))
          const box = new THREE.Box3().setFromObject(src)
          const size = box.getSize(new THREE.Vector3())
          const c = box.getCenter(new THREE.Vector3())
          const centre = new THREE.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z)
          const isMovingRoad = ROAD_MODELS.has(name)
          const onRoad = isMovingRoad
          const isMovingBoat = name === 'boat'
          const isPaddler = name === 'kayak' || name === 'paddleboard'
          const isWalker = name === 'robot'
          const isRover = name === 'delivery-rover'
          const isFlyer = name === 'drone'
          const isSailing = SAILING.has(name)
          const isJet = name === 'airliner'
          const scaleOf = (p: Piece) =>
            (p.width ? p.width / Math.max(size.x, size.z, 0.01) : KIT_SCALE) * (p.size ?? 1)
          const instances = pieces.map((p) => {
            const s = scaleOf(p)
            const y = name === 'boat' ? -0.3 : onRoad ? deckHeight(p.x, p.z) : (p.y ?? KERB)
            const pitch = onRoad ? Math.atan(-Math.sin(p.turn) * deckSlope(p.x, p.z)) : 0
            return new THREE.Matrix4()
              .makeTranslation(p.x, y, p.z)
              .multiply(new THREE.Matrix4().makeRotationY(p.turn))
              .multiply(new THREE.Matrix4().makeRotationZ(pitch))
              .multiply(new THREE.Matrix4().makeScale(s, s * (p.tall ?? 1), s))
              .multiply(centre)
          })
          if (name === 'lamp') {
            const heads = markLamps(src)
            evening.addLamps(
              instances.flatMap((at, i) =>
                heads.map((head) => {
                  const { x, y, z } = head.clone().applyMatrix4(at)
                  return { x, y, z, ground: pieces[i].y ?? KERB }
                })
              )
            )
          } else evening.lightUp(src)
          const created: MovingInstanced['meshes'] = []
          src.traverse((o) => {
            const mesh = o as THREE.Mesh
            if (!mesh.isMesh) return
            const inst = new THREE.InstancedMesh(mesh.geometry, mesh.material, instances.length)
            instances.forEach((m, i) => inst.setMatrixAt(i, m.clone().multiply(mesh.matrixWorld)))
            pieces.forEach(({ tint, paint: coat }, i) => {
              if (tint) inst.setColorAt(i, new THREE.Color(...tint))
              else if (coat) inst.setColorAt(i, new THREE.Color(coat))
            })
            if (LOW_DETAIL_HIDES.has(name)) {
              inst.visible = !low
              extras.push(inst)
            }
            inst.castShadow = !MOVING_MODELS.has(name)
            inst.receiveShadow = true
            scene.add(inst)
            created.push({
              inst,
              world: mesh.matrixWorld.clone(),
              swing: swingOf(mesh),
              spin: spinOf(mesh),
              mill: millOf(mesh),
            })
          })
          redrawShadows()
          if (!MOVING_MODELS.has(name) && !isTree(name)) {
            const pile = pileOf(src)
            instances.forEach((at, i) => {
              if (size.y * scaleOf(pieces[i]) * (pieces[i].tall ?? 1) < LEAST_SOLID) return
              const id = `town:${name}:${i}`
              solids.set(id, { id, boxes: pile.map((box) => box.clone().applyMatrix4(at)) })
              ghosts.addTown(
                id,
                created.map((c) => c.inst),
                i
              )
            })
          }
          if (!MOVING_MODELS.has(name) && name !== 'lamp' && !LOW_DETAIL_HIDES.has(name)) {
            const foot = groundFootprint(src, size.y * 0.06)
            pieces.forEach((p) => {
              const s = scaleOf(p)
              const y = (p.y ?? KERB) + 0.05
              if (isTree(name)) {
                const wide = Math.max(size.x, size.z) * s * 0.9
                treeContacts.set(treeContactCount++, p.x, y, p.z, wide, wide)
              } else if (foot) {
                const at = new THREE.Vector3(foot.x - c.x, 0, foot.z - c.z)
                  .multiplyScalar(s)
                  .applyAxisAngle(new THREE.Vector3(0, 1, 0), p.turn)
                buildingContacts.set(
                  buildingContactCount++,
                  p.x + at.x,
                  y,
                  p.z + at.z,
                  foot.w * s * CONTACT_SPREAD,
                  foot.d * s * CONTACT_SPREAD,
                  p.turn
                )
              }
            })
          }
          // A small moving machine is easier to select through a sphere around it than by its own shape.
          let targets: THREE.InstancedMesh | undefined
          if (pieces.some((p) => p.opens)) {
            targets = new THREE.InstancedMesh(
              new THREE.SphereGeometry(MACHINE_TARGET, 8, 6),
              new THREE.MeshBasicMaterial({ visible: false }),
              pieces.length
            )
            targets.frustumCulled = false
            targets.userData.opens = pieces.map((p) => p.opens)
            pieces.forEach((p, i) =>
              targets!.setMatrixAt(
                i,
                new THREE.Matrix4().makeTranslation(p.x, (p.y ?? STREET_Y) + 0.8, p.z)
              )
            )
            scene.add(targets)
            pickables.push(targets)
            for (const c of created) c.inst.frustumCulled = false
          }
          if ((MOVING_MODELS.has(name) || isWalker || isRover || isMill) && created.length > 0) {
            const kind = isMovingBoat
              ? 'boat'
              : isPaddler
                ? 'paddle'
                : isWalker
                  ? 'walk'
                  : isRover
                    ? 'rover'
                    : isFlyer
                      ? 'fly'
                      : isSailing
                        ? 'sail'
                        : isJet
                          ? 'jet'
                          : isMill
                            ? 'mill'
                            : 'road'
            const groupPieces = pieces.map((p, i) => {
              const s = scaleOf(p)
              const speed = isMovingBoat
                ? 2.6 + (i % 3) * 0.5
                : name === 'bus' || name === 'lorry'
                  ? 4.2
                  : 5.5 + (i % 4) * 0.9
              let traffic: RoadVehicle | undefined
              if (kind === 'road') {
                const v = createRoadVehicle(
                  roadGraph,
                  p.x,
                  p.z,
                  p.turn,
                  (Math.max(size.x, size.z) * s) / 2,
                  (Math.min(size.x, size.z) * s) / 2,
                  speed,
                  roadVehicles.length + i
                )
                if (v) {
                  traffic = v
                  roadVehicles.push(v)
                }
              }
              return {
                x: p.x,
                z: p.z,
                turn: p.turn,
                y: isMovingBoat ? -0.3 : isPaddler ? PADDLE_Y : (p.y ?? STREET_Y),
                s,
                tall: p.tall ?? 1,
                speed,
                phase: i * 1.7,
                reach: p.reach ?? { x: 0, z: 0 },
                traffic,
              }
            })
            if (kind === 'road') separateInitialOverlaps(roadVehicles)
            const beams =
              kind === 'road'
                ? evening.addBeams(groupPieces.length, (size.x * scaleOf(pieces[0])) / 2)
                : null
            // A flyer's shadow is small and falls to one side; the others lie right under the piece.
            let shade: MovingInstanced['shade']
            if (MOVING_MODELS.has(name)) {
              const first = movingShadowCount
              movingShadowCount += groupPieces.length
              const spread = SHADOW_SPREAD[kind] ?? 1.3
              shade = (i, x, y, z, turn, slope) => {
                const { s } = groupPieces[i]
                const drop = kind === 'fly' ? y - KERB : kind === 'jet' ? y - RUNWAY.y : 0
                movingShadows.set(
                  first + i,
                  x + sunLean('x') * drop,
                  kind === 'boat' || kind === 'paddle' || kind === 'sail'
                    ? WATER_Y + 0.05
                    : y - drop + 0.05,
                  z + sunLean('z') * drop,
                  size.x * s * spread,
                  size.z * s * (spread + 0.15),
                  turn,
                  slope
                )
                beams?.(i, x, y, z, turn)
              }
              groupPieces.forEach((p, i) =>
                shade?.(i, p.x, kind === 'road' ? deckHeight(p.x, p.z) : p.y, p.z, p.turn, 0)
              )
            }
            const wake = BOATS.has(name) ? { first: wakeCount, long: size.x } : undefined
            if (wake) wakeCount += groupPieces.length
            movingVehicles.push({
              wake,
              shade,
              targets,
              kind,
              centre,
              meshes: created,
              pieces: groupPieces,
            })
          }
        })
        .catch(reportMissing)
    }

    const people = createPeople({ scene, model, onError: reportMissing })

    const applyMode = (m: BreakMode) => {
      for (const b of ALL_BUILDINGS) {
        const mat = accents.get(b.id)
        if (!mat) continue
        const base = new THREE.Color(PALETTE.pad)
        let c = base.clone()
        // Only use-case records turn a building red: a building without any stays protected.
        if (m === 'quantum' && b.useCaseIds.length) {
          const share = facts.exposure.get(b.id) ?? 0
          const critical = facts.threats.get(b.id)?.hasCritical ? 0.15 : 0
          c = base.clone().lerp(
            new THREE.Color(PALETTE.quantum),
            // No floor: a building with nothing exposed is not reddened.
            share > 0 ? Math.min(1, 0.45 + 0.55 * share + critical) : 0
          )
        } else if (m !== 'ai') {
          c = base.clone().lerp(new THREE.Color(PALETTE.protected), 0.2)
        }
        // AI mode tints nothing: the places with an AI story stay solid and the others fade.
        mat.color.copy(c)
        evening.ownLight(mat, m === 'quantum' ? OWN_LIGHT.padExposed : OWN_LIGHT.pad)
      }
    }
    applyModeRef.current = applyMode
    applyMode(modeRef.current)
    applyViewRef.current = applyView
    applyView()
    evening.set(lightRef.current)

    // Hover and click.
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const pick = (ev: PointerEvent): { id: string; machine?: MachineLink } | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      // A name opens its own place, whatever is drawn behind it.
      const named = names.nameAt(ev.clientX - rect.left, ev.clientY - rect.top)
      if (named) return { id: named }
      pointer.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(pickables, false)[0]
      if (!hit) return null
      const opens = hit.object.userData.opens as (MachineLink | undefined)[] | undefined
      const machine = opens?.[hit.instanceId ?? -1]
      if (machine) return { id: machine.buildingId, machine }
      const id = hit.object.userData.buildingId as string | undefined
      return id ? { id } : null
    }
    const setLift = (id: string | null, on: boolean) => {
      const g = id ? groups.get(id) : undefined
      if (!g) return
      const hi = viewRef.current.highlightIds
      const baseLift = id && hi !== null && hi.has(id) && !exposedOnly(id) ? 0.5 : 0
      g.position.y = on ? baseLift + 0.6 : baseLift
      redrawShadows()
    }
    /** The hover card is up, for the camera as it stood then. */
    let cardUp = false
    const clearHover = () => {
      if (hovered) setLift(hovered, false)
      hovered = null
      names.setHovered(null)
      if (cardUp) setHover(null)
      cardUp = false
    }
    const onMove = (ev: PointerEvent) => {
      // While the City is turned or moved, nothing is being pointed at.
      if (ev.buttons !== 0) return clearHover()
      const over = pick(ev)
      const id = over && !over.machine ? over.id : null
      names.setHovered(id)
      if (id !== hovered) {
        setLift(hovered, false)
        setLift(id, true)
        hovered = id
      }
      cardUp = over !== null
      renderer.domElement.style.cursor = over ? 'pointer' : 'grab'
      const rect = mount.getBoundingClientRect()
      setHover(
        over
          ? {
              id: over.id,
              machine: over.machine?.label,
              x: ev.clientX - rect.left,
              y: ev.clientY - rect.top,
            }
          : null
      )
    }
    let downAt: { x: number; y: number } | null = null
    const onDown = (ev: PointerEvent) => (downAt = { x: ev.clientX, y: ev.clientY })
    const onUp = (ev: PointerEvent) => {
      if (!downAt || Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > 5) return
      const over = pick(ev)
      if (over) {
        const b = ALL_BUILDINGS.find((x) => x.id === over.id)
        if (b) flyToRef.current?.(b.x, b.z)
        setSelectedId(over.id)
        setUseCaseId(over.machine?.useCaseId ?? null)
      }
    }
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)
    renderer.domElement.addEventListener('pointerleave', clearHover)

    const stage = createStage({
      camera,
      controls,
      view: mount,
      canvas: renderer.domElement,
      solids,
      ghosts,
      selected: () => viewRef.current.selectedId,
      markerOf: names.markerOf,
      // The haze keeps its distance, so that the City is as clear from further away.
      haze: (beyond) => {
        fog.near = 330 + beyond
        fog.far = 950 + beyond
      },
      freeArea: () =>
        freeCityArea(
          sidePanelRef.current,
          { width: mount.clientWidth, height: mount.clientHeight },
          window.innerWidth
        ),
      // A City drawn at its simplest shows a few frames a second: a glide would only be a few jumps.
      jumps: () => reducedMotion || low,
    })
    stageRef.current = stage
    cameraActionRef.current = { reset: stage.home, zoom: stage.zoom }
    flyToRef.current = (x: number, z: number) => {
      const b = ALL_BUILDINGS.find((p) => p.x === x && p.z === z)
      if (b) stage.show(b)
      else stage.home()
    }
    // Arriving with a building open, from its address or from the flat map: look at it.
    stage.start(ALL_BUILDINGS.find((b) => b.id === viewRef.current.selectedId))
    renameRef.current = () => names.attach(namesRef.current)
    names.attach(namesRef.current)

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight
      renderer.setSize(mount.clientWidth, mount.clientHeight)
      stage.resized()
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    let frame = 0
    const trainMinX = railFrom + 14
    const trainMaxX = railTo - 14
    const trainStart = performance.now()
    const scratchT = new THREE.Matrix4()
    const scratchR = new THREE.Matrix4()
    const scratchZ = new THREE.Matrix4()
    const scratchS = new THREE.Matrix4()
    const scratchM = new THREE.Matrix4()
    const scratchOut = new THREE.Matrix4()
    let lastTickNow = trainStart
    /** Seconds the water and the clouds have moved; with reduced motion they stand still. */
    let waterClock = 0
    /** The round markers are signs, not things: the water does not mirror them. */
    const unmirrored = () => [...badges.values()].flat()
    const checkQuality = createQualityCheck()
    const reduceDetail = (to: 'reduced' | 'low') => {
      const { pixelRatio, shadowMap, surfaces: detail } = CITY_QUALITY[to]
      surfaces.setDetail(detail)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatio))
      for (const mesh of extras) mesh.visible = to !== 'low'
      people.setShown(to !== 'low')
      redrawShadows()
      water.plain()
      if (sun.shadow.mapSize.x === shadowMap) return
      sun.shadow.mapSize.set(shadowMap, shadowMap)
      // The next frame makes a new shadow map at the new size.
      sun.shadow.map?.depthTexture?.dispose()
      sun.shadow.map?.dispose()
      sun.shadow.map = null
    }
    // Time spent not drawing, taken off the clock so everything carries on from where it stopped.
    let pausedMs = 0
    let resumed = false
    const leaveOut = createFrameSpacer()
    const tick = (frameTime: number) => {
      frame = requestAnimationFrame(tick)
      if (low && !resumed && leaveOut(frameTime)) return
      if (resumed) {
        resumed = false
        pausedMs = frameTime - lastTickNow
        checkQuality(frameTime, true)
      }
      const now = frameTime - pausedMs
      const speed = checkQuality(frameTime, loading > 0)
      if (speed === 'reduce') reduceDetail('reduced')
      else if (speed === 'slow' && !low) {
        low = true
        reduceDetail('low')
        evening.tintOnly()
        setSlow(true)
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastTickNow) / 1000))
      lastTickNow = now
      if (!reducedMotion) {
        const elapsedSec = (now - trainStart) / 1000
        waterClock = elapsedSec
        stepRoadTraffic(roadVehicles, dt)
        // Smooth shuttle along the railway with a gentle stop beside the train station.
        const cycle = ((now - trainStart) / 26000) % 1
        let tx = stationX
        if (cycle < 0.1) {
          tx = stationX
        } else if (cycle < 0.5) {
          const u = (cycle - 0.1) / 0.4
          const ease = u * u * (3 - 2 * u)
          tx = stationX + (trainMinX - stationX) * ease
        } else if (cycle < 0.85) {
          const u = (cycle - 0.5) / 0.35
          const ease = u * u * (3 - 2 * u)
          tx = trainMinX + (trainMaxX - trainMinX) * ease
        } else {
          const u = (cycle - 0.85) / 0.15
          const ease = u * u * (3 - 2 * u)
          tx = trainMaxX + (stationX - trainMaxX) * ease
        }
        train.position.x = tx
        shadeTrain()

        bats.update(elapsedSec)
        people.step(elapsedSec)
        // Street cars, buses, and river cargo boats (in-place InstancedMesh transform updates).
        for (const group of movingVehicles) {
          for (let i = 0; i < group.pieces.length; i++) {
            const p = group.pieces[i]
            let x = p.x
            let y = p.y
            let z = p.z
            let turn = p.turn
            let roll = 0
            let swing = 0
            let wakeShare = 1
            if (group.kind === 'boat') {
              // Smooth shuttle along the open river channel (z in [-42, 74]), well south of the launch-site island (z = -70).
              const midZ = (riverMinZ + riverMaxZ) / 2
              const ampZ = (riverMaxZ - riverMinZ) / 2
              const omega = p.speed / ampZ
              const dir = Math.sin(p.turn) >= 0 ? -1 : 1
              const angle = elapsedSec * omega * dir + p.phase
              z = midZ + Math.sin(angle) * ampZ
              const vz = Math.cos(angle) * dir
              wakeShare = Math.abs(vz)
              turn = vz >= 0 ? -Math.PI / 2 : Math.PI / 2
              y = p.y + 0.08 * Math.sin(elapsedSec * 1.8 + p.phase)
              roll = 0.03 * Math.cos(elapsedSec * 1.3 + p.phase)
            } else if (group.kind === 'paddle') {
              // Slow loops on the open water, bow along the path.
              wakeShare = 0.6
              const a = elapsedSec * 0.12 + p.phase
              x = p.x + 5 * Math.cos(a)
              z = p.z + 0.9 * Math.sin(a)
              turn = Math.atan2(-0.9 * Math.cos(a), -5 * Math.sin(a))
              y = p.y + 0.03 * Math.sin(elapsedSec * 1.6 + p.phase)
            } else if (group.kind === 'sail') {
              // Wide loops at sea, leaning a little and lifting over the swell.
              const a =
                (elapsedSec * (p.reach.x > p.reach.z ? 1.5 : 1.2)) / (p.reach.x + p.reach.z) +
                p.phase
              x = p.x + p.reach.x * Math.cos(a)
              z = p.z + p.reach.z * Math.sin(a)
              turn = Math.atan2(-p.reach.z * Math.cos(a), -p.reach.x * Math.sin(a))
              y = p.y + 0.05 * Math.sin(elapsedSec * 1.4 + p.phase)
              roll = 0.03 * Math.sin(elapsedSec * 1.1 + p.phase)
            } else if (group.kind === 'jet') {
              const flight = flightAt(elapsedSec)
              x = flight.x
              y = flight.y
              turn = flight.turn
              roll = flight.pitch
            } else if (group.kind === 'walk') {
              // Pace the pavement on its own feet and turn round at each end.
              const pose = walkPose(elapsedSec + p.phase * 3, p.reach.x, p.s)
              x = p.x + pose.x
              y = p.y + pose.lift
              turn = pose.turn
              swing = pose.swing
            } else if (group.kind === 'rover') {
              // Six-wheel delivery rover rolling smoothly along the sidewalk with flat wheels.
              const pose = walkPose(elapsedSec * 1.35 + p.phase * 4, p.reach.x, p.s)
              x = p.x + pose.x
              turn = pose.turn
            } else if (group.kind === 'fly') {
              // A level loop above the roofs, nose along the path.
              const a = elapsedSec * 0.16 + p.phase
              x = p.x + p.reach.x * Math.cos(a)
              z = p.z + p.reach.z * Math.sin(a)
              turn = Math.atan2(-p.reach.z * Math.cos(a), -p.reach.x * Math.sin(a))
              y = p.y + 0.5 * Math.sin(elapsedSec * 0.7 + p.phase)
            } else if (p.traffic) {
              x = p.traffic.x
              z = p.traffic.z
              turn = p.traffic.turn
              y = deckHeight(x, z)
              roll = Math.atan(-Math.sin(turn) * deckSlope(x, z))
            }
            if (group.wake)
              wakes.set(group.wake.first + i, x, z, turn, group.wake.long * p.s, wakeShare)
            scratchT.makeTranslation(x, y, z)
            scratchR.makeRotationY(turn)
            scratchS.makeScale(p.s, p.s * p.tall, p.s)
            scratchM.copy(scratchT).multiply(scratchR)
            if (roll !== 0) {
              scratchZ.makeRotationZ(roll)
              scratchM.multiply(scratchZ)
            }
            group.shade?.(i, x, y, z, turn, group.kind === 'road' ? roll : 0)
            scratchM.multiply(scratchS).multiply(group.centre)
            for (const m of group.meshes) {
              scratchOut.copy(scratchM).multiply(m.world)
              if (m.swing) scratchOut.multiply(scratchZ.makeRotationZ(swing * m.swing))
              if (m.mill)
                scratchOut.multiply(scratchZ.makeRotationZ(elapsedSec * MILL_SPIN + p.phase))
              if (m.spin) scratchOut.multiply(scratchR.makeRotationY(elapsedSec * m.spin + p.phase))
              m.inst.setMatrixAt(i, scratchOut)
            }
            if (group.targets) group.targets.setMatrixAt(i, scratchT.makeTranslation(x, y + 0.8, z))
          }
          for (const m of group.meshes) m.inst.instanceMatrix.needsUpdate = true
          // The ray test keeps the sphere it measured first; drop it so it follows the machines.
          if (group.targets) group.targets.boundingSphere = null
        }
      }
      // In quantum mode, links into a selected shared building pulse red: a break there spreads.
      const sel = viewRef.current.selectedId
      for (const l of linkLines) {
        if (!l.mesh.visible) continue
        if (modeRef.current === 'quantum' && sel !== null && l.to === sel) {
          l.mat.color.set(PALETTE.quantum)
          l.mat.opacity = reducedMotion ? 0.9 : 0.55 + 0.4 * Math.sin(now / 220)
        } else {
          l.mat.color.set(PALETTE.link[l.to] ?? PALETTE.linkDefault)
          l.mat.opacity = 1
        }
      }
      // SpaceX Falcon launch, retro-burn descent, and Mechazilla catch-arm landing cycle (26 s).
      if (rocketRig && !reducedMotion) {
        const rocketSec = now / 1000
        const cycle = 26
        const t = rocketSec % cycle
        const smooth = (u: number) => {
          const c = Math.max(0, Math.min(1, u))
          return c * c * (3 - 2 * c)
        }
        let lift = 0
        let driftX = 0
        let tiltZ = 0
        let armOpen = 0
        let flame = 0
        let showRocket = true
        if (t < 2.5) {
          // Resting caught in closed chopstick arms.
          armOpen = 0
        } else if (t < 4.2) {
          // Arms swing open; Merlin engines ignite before liftoff.
          armOpen = smooth((t - 2.5) / 1.1)
          if (t > 3.2) flame = smooth((t - 3.2) / 0.9) * 1.15
        } else if (t < 11.2) {
          // Smooth accelerating liftoff with subtle downrange gravity turn.
          armOpen = 1
          const u = (t - 4.2) / 7.0
          lift = 14.0 * u * u * (0.4 + 0.6 * u)
          driftX = 1.4 * Math.pow(u, 2.2)
          tiltZ = -0.14 * Math.pow(u, 1.5)
          flame = 1.55
        } else if (t < 13.5) {
          // High-altitude apogee: hidden briefly while aligning vertical tail-first.
          armOpen = 1
          lift = 14.0
          showRocket = false
        } else if (t < 21.8) {
          // Tail-first descent with retro-burn landing deceleration into the open arms.
          armOpen = 1
          const u = (t - 13.5) / 8.3
          const inv = 1 - u
          lift = 14.0 * inv * inv * (0.35 + 0.65 * inv)
          // Gentle horizontal alignment into the tower catch slot.
          driftX = 0.35 * inv * inv
          tiltZ = 0.04 * inv * Math.sin(u * Math.PI)
          if (t > 16.0) {
            const burnIn = smooth((t - 16.0) / 0.8)
            const burnOut = t > 21.1 ? 1 - smooth((t - 21.1) / 0.7) : 1
            flame = 1.25 * burnIn * burnOut
          }
        } else if (t < 23.6) {
          // Mechazilla catch: chopstick arms close smoothly around the booster.
          armOpen = 1 - smooth((t - 21.8) / 1.4)
        } else {
          // Caught and resting in arms before the next launch cycle.
          armOpen = 0
        }
        rocketRig.rocket.visible = showRocket
        rocketRig.rocket.position.set(
          rocketRig.baseX + driftX,
          rocketRig.baseY + lift,
          rocketRig.rocket.position.z
        )
        rocketRig.rocket.rotation.z = tiltZ
        const armAngle = armOpen * 0.62
        if (rocketRig.armLeft) rocketRig.armLeft.rotation.y = armAngle
        if (rocketRig.armRight) rocketRig.armRight.rotation.y = -armAngle
        if (rocketRig.plume) {
          const on = showRocket && flame > 0.02
          rocketRig.plume.visible = on
          if (on) {
            const flicker = 0.86 + 0.28 * Math.sin(rocketSec * 47) * Math.cos(rocketSec * 29)
            rocketRig.plume.scale.set(0.92 + 0.14 * flicker, flame * flicker, 0.92 + 0.14 * flicker)
          }
        }
      }
      // A place's marker, name and hover card belong to the camera as it stands now.
      if (stage.step(now, loading === 0)) clearHover()
      ghosts.step(dt)
      names.step(now, viewRef.current.selectedId)
      dome.step(waterClock)
      water.step(waterClock, camera, unmirrored())
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(tick)

    // Nothing is drawn while nobody can see it: the tab is hidden, the City is scrolled out of view,
    // or an enlarged picture fills the screen. A side panel leaves the City in view, so it keeps moving.
    let onScreen = true
    let drawing = true
    const updateDrawing = () => {
      const seen =
        onScreen && !document.hidden && !document.querySelector('body > [data-image-lightbox]')
      if (seen === drawing) return
      drawing = seen
      cancelAnimationFrame(frame)
      if (!seen) return
      resumed = true
      frame = requestAnimationFrame(tick)
    }
    const viewObserver = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting
      updateDrawing()
    })
    viewObserver.observe(mount)
    // An enlarged picture is added straight to the page body.
    const pictureObserver = new MutationObserver(updateDrawing)
    pictureObserver.observe(document.body, { childList: true })
    document.addEventListener('visibilitychange', updateDrawing)
    updateDrawing()

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      viewObserver.disconnect()
      pictureObserver.disconnect()
      document.removeEventListener('visibilitychange', updateDrawing)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointermove', onMove)
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointerup', onUp)
      renderer.domElement.removeEventListener('pointerleave', clearHover)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      controls.dispose()
      applyModeRef.current = null
      applyViewRef.current = null
      flyToRef.current = null
      cameraActionRef.current = null
      stageRef.current = null
      renameRef.current = null
      ghosts.dispose()
      people.dispose()
      scene.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose()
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
      surfaces.dispose()
      ripples.dispose()
      water.dispose()
      evening.dispose()
      eveningRef.current = null
      envTarget.dispose()
      skyEnvTarget.dispose()
      glassEnvTarget.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [facts, flatMap])

  // Tour: each stop glides to its building and opens its panel.
  const goTour = (i: number | null) => {
    setTour(i)
    setPlacesOpen(false)
    setStory(null)
    setUseCaseId(null)
    if (i === null) return
    const stop = tourStops[i]
    if (!stop) {
      tourEndRef.current = selectedId !== null
      setSelectedId(null)
      if (flatMap) cameraActionRef.current?.reset()
      else flyToRef.current?.(4, 4)
      return
    }
    const b = ALL_BUILDINGS.find((x) => x.id === stop.buildingId)
    if (b) flyToRef.current?.(b.x, b.z)
    setSelectedId(stop.buildingId)
  }

  useEffect(() => {
    if (!tourRequested) return
    goTour(0)
    onTourStarted?.()
    // Only the request starts the tour; goTour is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourRequested])

  const hoverBuilding = hover ? ALL_BUILDINGS.find((b) => b.id === hover.id) : undefined
  const selected = selectedId ? ALL_BUILDINGS.find((b) => b.id === selectedId) : undefined
  const openCase = useCaseId ? useCases.get(useCaseId) : undefined
  const stop = tour !== null ? tourStops[tour] : undefined
  // One card at a time: an explainer or the first-visit card takes the place of the tour card.
  const explainerOpen = explainer && mode !== 'normal'
  const placesShown = placesOpen && !introOpen && !explainerOpen
  const cardOpen = introOpen || explainerOpen || placesShown
  // A card or panel that opens or closes changes how much of the City is in sight.
  const tourCard = tour !== null
  useEffect(() => {
    stageRef.current?.reframe()
  }, [introOpen, explainerOpen, placesShown, sidePanel, tourCard, tourDone, mode, quantumFocus])
  const filterShown = mode === 'quantum' && !!onChangeQuantumFocus
  // The flat map keeps every place below the cards over it, however many lines they take.
  const banner = useRef<HTMLDivElement>(null)
  const [mapTop, setMapTop] = useState<number>()
  const bannerShown = !explainer && !introOpen && !placesShown && (tour === null || offerFlatMap)
  useEffect(() => {
    const el = banner.current
    // Beside an open panel the cards are narrow and tall: the map keeps the room it had.
    if (!flatMap || !el || sidePanel !== 'none') return
    const measure = () => el.offsetHeight && setMapTop(el.offsetTop + el.offsetHeight + 6)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [flatMap, bannerShown, sidePanel])
  const covered = useMemo(
    () => ({
      right:
        sidePanel === 'building'
          ? 414
          : sidePanel === 'story'
            ? Math.min(560, Math.max(380, window.innerWidth * 0.46)) + 24
            : 0,
      bottom: tour !== null ? 390 : 0,
    }),
    [sidePanel, tour]
  )
  const closeExplainer = () => {
    if (mode !== 'normal') sessionStorage.setItem(EXPLAINER_KEY[mode], '1')
    setExplainer(false)
  }
  const aboutWorld = onHowItWorks
    ? () => {
        closeExplainer()
        onHowItWorks()
      }
    : undefined
  const openExplainer = () => {
    reopenedByButton.current = true
    setExplainer(true)
  }

  const openPlaces = () => {
    if (introOpen) onCloseIntro?.()
    if (explainerOpen) closeExplainer()
    setPlacesOpen(true)
  }

  /** Opens a place by name: ends a tour or story, and shows its group if another is filtered. */
  const goToBuilding = (id: string, useCase: string | null = null) => {
    const b = ALL_BUILDINGS.find((x) => x.id === id)
    setTour(null)
    setStory(null)
    setSearchHighlight(null)
    if (b && filter !== 'all' && b.group !== filter && b.group !== 'shared') setFilter('all')
    if (b) flyToRef.current?.(b.x, b.z)
    setSelectedId(id)
    setUseCaseId(useCase)
  }

  const handleSelectSearch = (entry: WorldSearchEntry) => {
    setTour(null)
    setStory(null)
    if (entry.targetBuildingId) {
      goToBuilding(entry.targetBuildingId, entry.targetUseCaseId ?? null)
      const found = entry.targetStoryId ? storyById(entry.targetStoryId) : undefined
      if (found) {
        if (found.kind !== 'other') {
          modeBeforeTour.current = null
          onChangeMode?.(found.kind)
        }
        setStory(found)
      }
      return
    }
    // Protocol or Algorithm: highlight every building that uses or migrates to it.
    setFilter('all')
    setSearchHighlight({
      label: `${entry.label} (${entry.buildingIds.length} ${entry.buildingIds.length === 1 ? 'place' : 'places'})`,
      ids: new Set(entry.buildingIds),
    })
    const first = ALL_BUILDINGS.find((x) => x.id === entry.buildingIds[0])
    if (first) flyToRef.current?.(first.x, first.z)
  }

  const selectedRolePrompt = selected
    ? roleDecisionForBuilding(
        selectedPersona,
        casesOf(selected),
        facts.threats.get(selected.id),
        facts.links.filter((l) => l.to === selected.id).length
      )
    : null

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Button
        type="button"
        variant="outline"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-card focus:px-4 focus:py-2"
        onClick={openPlaces}
      >
        Skip to the list of places
      </Button>
      {flatMap ? (
        <CityPictureMap
          buildings={ALL_BUILDINGS}
          links={pictureLinks}
          exposure={facts.exposure}
          mode={mode}
          focusLevels={
            mode === 'quantum' && isAttackFocus(quantumFocus)
              ? { focus: quantumFocus, sets: facts.focusLevels[quantumFocus] }
              : undefined
          }
          selectedId={selectedId}
          isFaded={(b) =>
            (filter !== 'all' && b.group !== filter && b.group !== 'shared') ||
            (highlightIds !== null && !highlightIds.has(b.id))
          }
          onSelectBuilding={(id) => {
            setHover(null)
            setSelectedId(id)
            setUseCaseId(null)
          }}
          onSelectMachine={(machine) => {
            setHover(null)
            setSelectedId(machine.buildingId)
            setUseCaseId(machine.useCaseId)
          }}
          onHover={setHover}
          insetTop={mapTop}
          covered={covered}
          flyToRef={flyToRef}
          cameraActionRef={cameraActionRef}
        />
      ) : (
        <>
          <div
            ref={mountRef}
            className="absolute inset-0 outline-none"
            role="img"
            aria-label="The City in 3D"
            aria-describedby="world-scene-description"
            tabIndex={-1}
            data-world-scene
          />
          {/* The list of places says all of this to a screen reader. */}
          <div
            ref={namesRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
            data-city-names
          >
            {showNames &&
              ALL_BUILDINGS.map((b) => (
                <span
                  key={b.id}
                  data-city-name={b.id}
                  // Without transitions, so that a name's size can be measured as soon as it changes.
                  className={`invisible absolute left-0 top-0 w-min transition-none rounded-md border bg-card px-1 text-center text-xs font-semibold leading-tight text-foreground data-[hover]:border-primary data-[hover]:bg-card data-[hover]:underline data-[far]:w-max data-[far]:whitespace-nowrap data-[far]:rounded-sm data-[far]:border-transparent data-[far]:bg-card/80 data-[far]:px-0.5 data-[far]:text-sim-chip data-[far]:leading-none ${GROUP_BORDER[b.group]}`}
                >
                  {mapName(b.name)}
                </span>
              ))}
          </div>
          <p id="world-scene-description" className="sr-only">
            A miniature city of {ALL_BUILDINGS.length} places. The list of places opens the same
            buildings with a keyboard or a screen reader.
          </p>
        </>
      )}
      {hover?.machine && !story && (
        <p
          className="glass-panel pointer-events-none absolute z-30 px-3 py-1.5 text-sm font-semibold text-foreground"
          style={{ left: hover.x + 14, top: hover.y + 14 }}
        >
          {hover.machine}
        </p>
      )}
      {hoverBuilding && hover && !hover.machine && !story && (
        <HoverCard
          building={hoverBuilding}
          cases={casesOf(hoverBuilding)}
          broken={casesOf(hoverBuilding).filter(isQuantumExposed).length}
          threats={facts.threats.get(hoverBuilding.id)!}
          mode={mode}
          x={hover.x}
          y={hover.y}
        />
      )}
      {/* On the tour its card says what is shown here, and the City needs the room. */}
      {bannerShown && (
        <div
          ref={banner}
          data-testid="city-context-banner"
          data-building-open={selected ? 'true' : 'false'}
          className={
            sidePanel !== 'none'
              ? `pointer-events-none absolute top-16 z-30 flex flex-col items-center gap-1.5 ${readingArea(sidePanel)}`
              : 'pointer-events-none absolute inset-x-[4.75rem] top-16 z-30 flex flex-col items-center gap-1.5'
          }
        >
          {/* Under a quantum filter its own card says all this. */}
          {!(filterShown && !offerFlatMap) && (
            <p className="glass-panel pointer-events-auto flex max-w-[740px] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3 py-1 text-center text-xs text-fg2">
              {offerFlatMap ? (
                <>
                  <span role="status">
                    The 3D City is running slowly on this computer. The flat map has the same places
                    and stories.
                  </span>
                  <Button
                    variant="link"
                    type="button"
                    className="h-auto p-0 text-xs font-bold"
                    onClick={() => chooseView('flat')}
                  >
                    Use the flat map
                  </Button>
                  <Button
                    variant="link"
                    type="button"
                    className="h-auto p-0 text-xs font-bold"
                    onClick={() => chooseView('3d')}
                  >
                    Keep 3D
                  </Button>
                </>
              ) : mode === 'normal' ? (
                <>
                  <span>
                    <span className="font-semibold text-heading">
                      See what cryptography protects daily life:
                    </span>{' '}
                    up to {facts.summary.exposedServices} of {facts.summary.totalServices} services
                    rely on public keys a quantum computer could break;{' '}
                    {facts.summary.productionPqcServices} already use post-quantum cryptography.
                  </span>
                  {onHowItWorks && (
                    <Button
                      variant="link"
                      type="button"
                      className="h-auto p-0 text-xs font-bold"
                      data-world-how-it-works
                      onClick={onHowItWorks}
                    >
                      How it works
                    </Button>
                  )}
                  {onChangeMode && (
                    <Button
                      variant="link"
                      type="button"
                      className="h-auto p-0 text-xs font-bold"
                      onClick={() => onChangeMode('quantum')}
                    >
                      Try Quantum breaks it →
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <span>
                    AI-assisted attacks get around cryptography; they do not break its mathematics.
                    These stories are illustrative.
                    <span className="font-semibold text-foreground">
                      {' '}
                      {aiStoryBuildingIds().size} of {ALL_BUILDINGS.length} places have an AI story
                    </span>
                    ; the others are dimmed.
                  </span>
                  <Button
                    variant="link"
                    type="button"
                    className="h-auto p-0 text-xs font-bold"
                    ref={howItWorks}
                    data-world-how-it-works
                    onClick={openExplainer}
                  >
                    How it works
                  </Button>
                </>
              )}
            </p>
          )}
          {!flatMap && arriving && (
            <div
              role="progressbar"
              aria-label="Loading places"
              aria-valuemin={0}
              aria-valuemax={arriving.total}
              aria-valuenow={arriving.ready}
              className="glass-panel px-3 py-1 text-xs text-fg2"
            >
              Loading places {arriving.ready} of {arriving.total}
            </div>
          )}
          {!flatMap && partsMissing && !offerFlatMap && (
            <p className="glass-panel pointer-events-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3 py-1 text-center text-xs text-fg2">
              <span role="status">
                Parts of the 3D City did not load. The flat map shows every place.
              </span>
              <Button
                variant="link"
                type="button"
                className="h-auto p-0 text-xs font-bold"
                onClick={() => chooseView('flat')}
              >
                Use the flat map
              </Button>
              <Button
                variant="link"
                type="button"
                className="h-auto p-0 text-xs font-bold"
                onClick={() => setPartsMissing(false)}
              >
                Keep 3D
              </Button>
            </p>
          )}
          {filterShown && (
            <div className="glass-panel pointer-events-auto flex max-w-[740px] flex-col items-center gap-1 p-1">
              <ChoiceChips
                label="Filter quantum priority"
                className="justify-center gap-1.5"
                options={QUANTUM_FOCUS_OPTIONS.map(({ id, shortLabel }) => {
                  const places = isAttackFocus(id)
                    ? facts.focusLevels[id].scenario.size + facts.focusLevels[id].exposed.size
                    : id === 'pqc'
                      ? facts.summary.pqcBuildings
                      : null
                  return {
                    value: id,
                    label: places === null ? shortLabel : `${shortLabel} (${places})`,
                  }
                })}
                value={quantumFocus}
                onChange={(v) => onChangeQuantumFocus(v as QuantumFocus)}
              />
              <p className="px-2 pb-0.5 text-center text-xs text-fg2">
                {quantumFocus === 'all' || !highlightIds ? (
                  <>
                    <span className="font-semibold text-status-error">
                      Up to {facts.summary.exposedServices} of {facts.summary.totalServices}{' '}
                      services exposed
                    </span>{' '}
                    · Decrypt later: {focusCountsShort(facts.focusLevels.hndl)} · Forge later:{' '}
                    {focusCountsShort(facts.focusLevels.hnfl)}.
                  </>
                ) : isAttackFocus(quantumFocus) && !searchHighlight && !roleFilter ? (
                  <>
                    {focusCountsInWords(
                      quantumFocus,
                      facts.focusLevels[quantumFocus],
                      CITY_BUILDINGS.length
                    )}{' '}
                    <span data-focus-legend>
                      In the City: {FOCUS_KEY.scenario}; {FOCUS_KEY.exposed}.
                    </span>
                  </>
                ) : (
                  <>
                    {quantumFocus === 'pqc' && !searchHighlight && !roleFilter && (
                      <>{FOCUS_MEANING.pqc} </>
                    )}
                    Highlighting{' '}
                    <span className="font-semibold text-foreground">
                      {highlightIds.size} of {ALL_BUILDINGS.length}
                    </span>{' '}
                    places (others dimmed).
                  </>
                )}{' '}
                <Button
                  variant="link"
                  type="button"
                  className="inline h-auto p-0 text-xs font-bold"
                  ref={howItWorks}
                  data-world-how-it-works
                  onClick={openExplainer}
                >
                  How it works
                </Button>
              </p>
            </div>
          )}
        </div>
      )}
      <div className="pointer-events-none absolute left-3 top-[4.25rem] z-30 flex flex-col gap-1.5 *:pointer-events-auto">
        <div
          className="glass-panel flex flex-col gap-1 self-start p-1"
          role="group"
          aria-label="Camera controls"
        >
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="min-h-touch min-w-touch"
            aria-label="Zoom in"
            title="Zoom in"
            onClick={() => cameraActionRef.current?.zoom(0.8)}
          >
            <Plus className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="min-h-touch min-w-touch"
            aria-label="Zoom out"
            title="Zoom out"
            onClick={() => cameraActionRef.current?.zoom(1.25)}
          >
            <Minus className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="min-h-touch min-w-touch"
            aria-label="Reset camera view"
            title="Reset view"
            onClick={() => cameraActionRef.current?.reset()}
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
          </Button>
        </div>
        {flatMap && !webglFallback && (
          <div className="glass-panel p-1">
            <Button
              variant="outline"
              size="sm"
              type="button"
              className="min-h-touch"
              ref={(el) => {
                // The button that was pressed is gone, so focus moves to the way back.
                if (el && focusBackTo3d.current) {
                  focusBackTo3d.current = false
                  el.focus()
                }
              }}
              onClick={() => chooseView('3d')}
            >
              Back to 3D
            </Button>
          </div>
        )}
      </div>
      {webglFallback && !selected && (
        <p className="glass-panel pointer-events-none absolute bottom-3 right-3 z-20 px-3 py-1 text-xs text-fg2">
          3D is not available on this computer, so this is a picture of the City.
        </p>
      )}
      {/* The map controls end below the camera's buttons, and scroll in a low window. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 *:pointer-events-auto *:max-h-[calc(100%-0.75rem)] *:overflow-y-auto ${
          flatMap && !webglFallback ? 'top-[19.5rem]' : 'top-[15.25rem]'
        }`}
      >
        <Legend
          key={flatMap ? 'flat' : '3d'}
          startCollapsed={flatMap || !roomy}
          hidden={cardOpen || tour !== null}
          filter={filter}
          setFilter={setFilter}
          showLinks={showLinks}
          setShowLinks={setShowLinks}
          showNames={showNames}
          setShowNames={flatMap ? undefined : setShowNames}
          light={light}
          onChangeLight={flatMap ? undefined : onChangeLight}
          onTour={() => goTour(0)}
          onPlaces={openPlaces}
          touring={tour !== null}
          mode={mode}
          searchEntries={searchEntries}
          onSelectSearch={handleSelectSearch}
          activeSearchLabel={searchHighlight?.label ?? null}
          onClearSearch={() => setSearchHighlight(null)}
          roleLabel={roleLabel}
          roleFilter={roleFilter}
          onToggleRoleFilter={() => setRoleFilter((v) => !v)}
        />
      </div>
      {selected && (
        <BuildingPanel
          storyOpen={!!story}
          building={selected}
          cases={casesOf(selected)}
          broken={isQuantumExposed}
          threats={facts.threats.get(selected.id)!}
          highlightThreatId={highlightThreatId}
          initialRoomId={initialRoomId}
          links={facts.links}
          nameOf={nameOf}
          rolePrompt={selectedRolePrompt}
          onSelectBuilding={(id) => goToBuilding(id)}
          takeFocus={tour === null}
          certificateCount={facts.certificates}
          totalBuildings={CITY_BUILDINGS.length}
          unlisted={hasUnlistedProtocols(casesOf(selected))}
          mode={mode}
          quantumFocus={quantumFocus}
          onClearQuantumFocus={onChangeQuantumFocus ? () => onChangeQuantumFocus('all') : undefined}
          storiesFor={storiesForUseCase}
          buildingStories={storiesForBuilding(selected.id)}
          openUseCase={setUseCaseId}
          openStory={setStory}
          onOpenGlobe={
            onOpenGlobe && globeLayersOf(selected.id).length
              ? () => onOpenGlobe(selected.id)
              : undefined
          }
          onClose={() => {
            setSelectedId(null)
            setUseCaseId(null)
          }}
        >
          {openCase ? (
            <UseCaseCard
              useCase={openCase}
              broken={isQuantumExposed(openCase)}
              mode={mode}
              stories={storiesForUseCase(openCase.useCaseId)}
              threats={facts.threats.get(selected.id)!}
              onBack={() => setUseCaseId(null)}
              openStory={setStory}
            />
          ) : undefined}
        </BuildingPanel>
      )}
      {tour !== null && !cardOpen && (
        <TourCard
          panelOpen={sidePanel}
          stop={stop}
          index={tour}
          total={tourStops.length}
          buildingName={stop ? nameOf(stop.buildingId) : undefined}
          stopNames={tourStops.map((s) => nameOf(s.buildingId))}
          threatCount={tourStops.reduce((n, s) => n + s.threats.length, 0)}
          underwayCount={tourStops.reduce((n, s) => n + s.underway.length, 0)}
          leftOut={facts.tourLeftOut}
          onBack={() => goTour(Math.max(0, tour - 1))}
          onNext={() => goTour(tour + 1)}
          onSelectStop={(idx) => goTour(idx)}
          onLeave={() => goTour(null)}
          openStory={setStory}
        />
      )}
      {placesShown && (
        <div className={PLACES_DOCK}>
          <CityPlacesList
            buildings={ALL_BUILDINGS}
            casesOf={casesOf}
            mode={mode}
            quantumFocus={quantumFocus}
            selectedId={selectedId}
            onSelect={(id) => goToBuilding(id)}
            onClose={() => setPlacesOpen(false)}
          />
        </div>
      )}
      {explainer && mode !== 'normal' && (
        <div className={dockedCardArea(sidePanel)}>
          {mode === 'quantum' ? (
            <QuantumExplainer onClose={closeExplainer} onAboutWorld={aboutWorld} hidden={!!story} />
          ) : (
            <AiExplainer onClose={closeExplainer} onAboutWorld={aboutWorld} hidden={!!story} />
          )}
        </div>
      )}
      {story && (
        <StoryViewer
          key={story.id}
          story={story}
          useCase={story.useCaseId ? useCases.get(story.useCaseId) : undefined}
          mode={mode}
          onClose={() => setStory(null)}
        />
      )}
    </div>
  )
}

/** Each part of a buffer stop in its own colour. */
const BUFFER_COLOUR = { bank: 'rail', post: 'steel', beam: 'quantum', stripe: 'wall' } as const

/** Stylized electric passenger train (locomotive + 3 carriages) that runs along RAIL_Z. */
function buildTrain(): THREE.Group {
  const train = new THREE.Group()
  const bodyMat = new THREE.MeshStandardMaterial({ color: TRAIN_PALETTE.body, roughness: 0.45 })
  const stripeMat = new THREE.MeshStandardMaterial({ color: TRAIN_PALETTE.stripe, roughness: 0.4 })
  const roofMat = new THREE.MeshStandardMaterial({ color: TRAIN_PALETTE.roof, roughness: 0.5 })
  const windowMat = new THREE.MeshStandardMaterial({
    color: TRAIN_PALETTE.window,
    roughness: 0.2,
    emissive: EVENING.windowPale,
    emissiveIntensity: 0,
    userData: { eveningGlow: 0.7 },
  })
  const bogieMat = new THREE.MeshStandardMaterial({ color: TRAIN_PALETTE.bogie, roughness: 0.7 })
  const lightMat = new THREE.MeshStandardMaterial({
    color: TRAIN_PALETTE.headlight,
    emissive: TRAIN_PALETTE.headlightGlow,
    emissiveIntensity: 0.5,
  })

  const carLen = 4.6
  const gap = 0.35
  const carCount = 4
  const totalLen = carCount * carLen + (carCount - 1) * gap
  const startX = -totalLen / 2 + carLen / 2

  for (let i = 0; i < carCount; i++) {
    const cx = startX + i * (carLen + gap)
    const car = new THREE.Group()
    car.position.x = cx

    // Undercarriage / bogies
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(carLen - 0.4, 0.45, 1.5), bogieMat)
    chassis.position.y = 0.22
    car.add(chassis)

    // Main body
    const body = new THREE.Mesh(new THREE.BoxGeometry(carLen, 1.55, 1.85), bodyMat)
    body.position.y = 1.2
    car.add(body)

    // Blue livery stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(carLen + 0.04, 0.3, 1.9), stripeMat)
    stripe.position.y = 0.72
    car.add(stripe)

    // Dark window band
    const windows = new THREE.Mesh(new THREE.BoxGeometry(carLen - 0.5, 0.52, 1.9), windowMat)
    windows.position.y = 1.38
    car.add(windows)

    // Roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(carLen - 0.2, 0.24, 1.55), roofMat)
    roof.position.y = 2.08
    car.add(roof)

    // Coupler between cars
    if (i < carCount - 1) {
      const coupler = new THREE.Mesh(new THREE.BoxGeometry(gap + 0.2, 0.8, 1.1), bogieMat)
      coupler.position.set(carLen / 2 + gap / 2, 1.0, 0)
      car.add(coupler)
    }

    // Streamlined cab nose & headlights on both ends
    if (i === 0 || i === carCount - 1) {
      const dir = i === 0 ? -1 : 1
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.25, 1.72), stripeMat)
      nose.position.set(dir * (carLen / 2 + 0.28), 1.05, 0)
      car.add(nose)
      for (const dz of [-0.5, 0.5]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.24), lightMat)
        lamp.position.set(dir * (carLen / 2 + 0.62), 0.78, dz)
        car.add(lamp)
      }
    }

    train.add(car)
  }

  return train
}

/** Bats streaming east from under the Congress Avenue bridge, one instanced draw. */
function buildBats(count = 130) {
  const wings = new THREE.BufferGeometry()
  // Two raised wings; squeezing them vertically makes them beat.
  wings.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [-0.12, 0, 0, 0.14, 0, 0, -0.1, 0.2, 0.42, -0.12, 0, 0, -0.1, 0.2, -0.42, 0.14, 0, 0],
      3
    )
  )
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(PALETTE.steel).multiplyScalar(0.35),
    side: THREE.DoubleSide,
  })
  const mesh = new THREE.InstancedMesh(wings, mat, count)
  mesh.frustumCulled = false
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 0, 1)
  const at = new THREE.Vector3()
  const size = new THREE.Vector3()
  const update = (t: number) => {
    for (let i = 0; i < count; i++) {
      const seed = i * 2.399
      const u = (t * 0.045 + i / count) % 1
      const spread = 0.8 + 5 * u
      at.set(
        2 + 34 * u + Math.sin(seed * 3 + t * 0.7) * spread * 0.5,
        0.9 + 13 * Math.pow(u, 1.4) + Math.sin(seed + t * 1.3) * spread * 0.35,
        RIVER_Z + Math.cos(seed * 1.7 + t * 0.5) * spread
      )
      const s = 0.95 * Math.min(1, u * 9, (1 - u) * 6)
      size.set(s, s * Math.sin(t * 14 + seed), s)
      q.setFromAxisAngle(up, 0.35)
      mesh.setMatrixAt(i, m.compose(at, q, size))
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  update(1)
  return { mesh, update }
}
