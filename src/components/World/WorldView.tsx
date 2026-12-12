// SPDX-License-Identifier: AGPL-3.0-only
// World: a local prototype of the Industry Landscape, hosted inside the Hub shell. The level
// slider floats on the left. Globe is the illustrated infrastructure map; City is the civilization
// view: a building opens its panel in place, with drawings of its rooms and what their cryptography
// protects, without leaving the city.
//
// Navigation: the level and the open building live in the address (?level=, ?building=), so
// browser Back, reload and shared links keep the visitor's place. Older links that name a room
// (?room=) open the building that room belongs to, where the room is drawn.
//
// Memory: only one level lives at a time. The city is a lazily loaded chunk and releases its 3D
// scene when left; the Globe frame is mounted only while the Globe is shown.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { logWorldGlobeSiteOpened } from '@/utils/analytics'
import { ALL_BUILDINGS } from './cityBuildings'
import { CITY_ROOMS } from './cityRooms'
import { globeCrypto, globeLayersOf, type GlobeLayerCrypto } from './globeCrypto'
import { globeRecordCards, type GlobeRecordCard } from './globeRecordCards'
import type { BreakMode } from './worldCrypto'
import { useWorldScreen } from './worldScreen'

const CityView = lazy(() => import('./CityView').then((m) => ({ default: m.CityView })))

// The Globe page in its embedded form: no masthead, its filters inside its own Layers panel.
// The page is self-contained (its data, models and pictures are inside it) and ships with the Hub.
const GLOBE_PAGE = '/world/globe.html?embed=descent'

type Level = 'globe' | 'city'
// The World opens on the City; older links to the removed Deep Space and Sky levels do too.
const LEVEL_IDS: readonly string[] = ['globe', 'city']
const isLevel = (v: string | null): v is Level => !!v && LEVEL_IDS.includes(v)

const LEVELS: { id: Level; label: string }[] = [
  { id: 'globe', label: 'Globe' },
  { id: 'city', label: 'City' },
]

const BREAK_MODES: { id: BreakMode; label: string }[] = [
  { id: 'normal', label: 'Protected' },
  { id: 'quantum', label: 'Quantum breaks it' },
  { id: 'ai', label: 'AI-assisted attack' },
]

// The globe runs in its own frame, so its Layers and Map records panels cannot
// be stacked above the slider: hide the slider while either panel is open.
const OPEN_PANEL_SELECTOR =
  '#toggle-layers[aria-expanded="true"], #toggle-records[aria-expanded="true"]'

/** The next address keeps the current Protected / Quantum / AI view. */
function keepMode(prev: URLSearchParams, next: URLSearchParams): URLSearchParams {
  const mode = prev.get('mode')
  if (mode === 'quantum' || mode === 'ai') next.set('mode', mode)
  return next
}

/** The Globe's ids are short slugs; anything else in a message is not counted. */
const isId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9-]{1,200}$/.test(v)

const isRoom = (id: string | null): id is string => !!id && Object.hasOwn(CITY_ROOMS, id)

function globePanelOpen(frame: HTMLIFrameElement | null): boolean {
  try {
    return !!frame?.contentDocument?.querySelector(OPEN_PANEL_SELECTOR)
  } catch {
    return false
  }
}

/** What the Globe page accepts from the Hub: the cryptography view, and which kinds of site to show. */
interface GlobeBridge {
  set: (view: {
    mode: BreakMode
    layers: Record<string, GlobeLayerCrypto>
    records: Record<string, GlobeRecordCard>
  }) => void
  showLayers: (keys: string[]) => void
  /** Back to the kinds of site shown at start. */
  showAll: () => void
  /** Open a country's presence drawer by ISO3 code or country name. */
  openCountry?: (country: string) => void
  /** Open a specific site record by id. */
  openSite?: (siteId: string) => void
  /** Open a site associated with a Migrate vendor id. */
  openVendor?: (vendorId: string) => void
}

function globeWindow(
  frame: HTMLIFrameElement | null
): (Window & { pqcCrypto?: GlobeBridge }) | null {
  try {
    return (frame?.contentWindow as (Window & { pqcCrypto?: GlobeBridge }) | null) ?? null
  } catch {
    return null
  }
}

const pill = (active: boolean) =>
  `h-auto justify-start rounded-full px-3 py-1 text-left text-sm font-semibold transition-colors ${
    active
      ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
      : 'text-foreground hover:bg-muted'
  }`

/** Phones get a short note instead of the 3D World; tablets, computers and unfolded foldables get the World. */
export function WorldView() {
  const fits = useWorldScreen()
  if (!fits)
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <h1 className="type-section-title">The World needs a larger screen</h1>
        <p className="mt-3 text-muted-foreground">
          Open it on a tablet or a computer. On a foldable phone, unfold it.
        </p>
      </div>
    )
  return <WorldScene />
}

function WorldScene() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const rawLevel = params.get('level')
  const level: Level = isLevel(rawLevel) ? rawLevel : 'city'
  const rawBuilding = params.get('building')
  const buildingId = ALL_BUILDINGS.some((b) => b.id === rawBuilding) ? rawBuilding : null
  // An older link to a room opens the building it belongs to, where the room is drawn.
  const rawRoom = params.get('room')
  const roomHome = isRoom(rawRoom)
    ? ((rawBuilding
        ? ALL_BUILDINGS.find((b) => b.id === rawBuilding && b.rooms.includes(rawRoom))
        : undefined) ?? ALL_BUILDINGS.find((b) => b.rooms.includes(rawRoom)))
    : undefined
  // Every change is a new history entry, so browser Back steps back through the World.
  const go = useCallback(
    (next: { level: Level; building?: string | null; sites?: string }) => {
      setParams((prev) => {
        const p = new URLSearchParams()
        p.set('level', next.level)
        if (next.building) p.set('building', next.building)
        // The Globe opened from a City building shows that building's real-world sites.
        if (next.sites) p.set('sites', next.sites)
        return keepMode(prev, p)
      })
    },
    [setParams]
  )
  // The building open in the city is kept in the address without adding a history entry, so a
  // reload or a shared link reopens it.
  const selectBuilding = useCallback(
    (id: string | null) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams({ level: 'city' })
          if (id) p.set('building', id)
          return keepMode(prev, p)
        },
        { replace: true }
      )
    },
    [setParams]
  )
  useEffect(() => {
    if (!rawRoom) return
    setParams(
      (prev) => {
        const p = new URLSearchParams({ level: 'city' })
        if (roomHome) p.set('building', roomHome.id)
        return keepMode(prev, p)
      },
      { replace: true }
    )
  }, [rawRoom, roomHome, setParams])
  // A link from another Hub page (?usecase=, ?threat=, ?module=, ?tool=, ?product=, ?ref=,
  // ?protocol=, ?mechanism=) opens the City building that holds or cites that resource (worldLinks.ts).
  const rawUseCase = params.get('usecase')
  const rawThreat = params.get('threat')
  const rawModule = params.get('module')
  const rawTool = params.get('tool')
  const rawProduct = params.get('product')
  const rawRef = params.get('ref')
  const rawProtocol = params.get('protocol')
  const rawMechanism = params.get('mechanism')
  const needsUseCaseResolve =
    !!rawUseCase &&
    (!buildingId ||
      !ALL_BUILDINGS.some((b) => b.id === buildingId && b.useCaseIds.includes(rawUseCase)))
  const needsThreatResolve = !!rawThreat && !buildingId
  const needsResourceResolve = !!(
    rawModule ||
    rawTool ||
    rawProduct ||
    rawRef ||
    rawProtocol ||
    rawMechanism
  )
  useEffect(() => {
    if (!needsUseCaseResolve && !needsThreatResolve && !needsResourceResolve) return
    let live = true
    void Promise.all([import('./worldLinks'), import('@/data/threatsData')]).then(
      ([links, { threatsData }]) => {
        if (!live) return
        const useCases = loadIndustryLandscape().useCases
        let id: string | undefined
        let uc: string | undefined
        let targetMode: BreakMode | undefined
        if (needsUseCaseResolve && rawUseCase) {
          id = links.buildingForUseCase(rawUseCase)
          uc = id ? rawUseCase : undefined
        } else if (needsThreatResolve && rawThreat) {
          const t = threatsData.find((x) => x.threatId === rawThreat)
          id = t ? links.buildingForThreat(t, useCases) : undefined
        } else {
          const resolved = rawModule
            ? links.targetForLearnModule(rawModule, useCases)
            : rawTool
              ? links.targetForTool(rawTool, useCases)
              : rawProduct
                ? links.targetForProduct(rawProduct, useCases)
                : rawRef
                  ? links.targetForLibraryRef(rawRef, useCases)
                  : rawProtocol
                    ? links.targetForProtocol(rawProtocol, useCases)
                    : rawMechanism
                      ? links.targetForMechanism(rawMechanism, useCases)
                      : undefined
          id = resolved?.buildingId
          uc = resolved?.useCaseId
          targetMode = resolved?.mode
        }
        setParams(
          (prev) => {
            const p = new URLSearchParams({ level: 'city' })
            if (id) p.set('building', id)
            if (uc) p.set('usecase', uc)
            if (needsThreatResolve && rawThreat && id) p.set('threat', rawThreat)
            if (targetMode && targetMode !== 'normal') {
              p.set('mode', targetMode)
              return p
            }
            return keepMode(prev, p)
          },
          { replace: true }
        )
      }
    )
    return () => {
      live = false
    }
  }, [
    needsUseCaseResolve,
    needsThreatResolve,
    needsResourceResolve,
    rawUseCase,
    rawThreat,
    rawModule,
    rawTool,
    rawProduct,
    rawRef,
    rawProtocol,
    rawMechanism,
    setParams,
  ])
  // Bumped to reload the Globe at its starting view when Globe is chosen again.
  const [frameRun, setFrameRun] = useState(0)
  // The Protected / Quantum / AI view is kept in the address, so a reload or a shared link keeps it.
  const rawMode = params.get('mode')
  const mode: BreakMode = BREAK_MODES.some((m) => m.id === rawMode)
    ? (rawMode as BreakMode)
    : 'normal'
  const setMode = useCallback(
    (next: BreakMode) => {
      if (next === mode) return
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          if (next === 'normal') p.delete('mode')
          else p.set('mode', next)
          return p
        },
        { replace: true }
      )
    },
    [mode, setParams]
  )
  const [panelOpen, setPanelOpen] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  // The header's height changes with the banner and the screen width, so the view is sized from
  // where it actually starts rather than from a fixed allowance; it then never scrolls its page.
  const [height, setHeight] = useState<number | null>(null)
  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const fit = () => {
      const scroller = box.parentElement?.closest<HTMLElement>('.overflow-y-auto')
      const bottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight
      const top = box.getBoundingClientRect().top + (scroller?.scrollTop ?? 0)
      const scrollerTop = scroller ? scroller.getBoundingClientRect().top : 0
      setHeight(Math.max(320, Math.floor(bottom - scrollerTop - (top - scrollerTop))))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(document.body)
    // A banner above the view can open or close without the page resizing.
    if (box.parentElement) observer.observe(box.parentElement)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  // An older room link shows the City while the address is rewritten.
  const onGlobe = !rawRoom && level === 'globe'
  const frameKey = `globe-${frameRun}`
  useEffect(() => {
    if (!onGlobe) return
    const timer = window.setInterval(() => setPanelOpen(globePanelOpen(frameRef.current)), 250)
    return () => {
      window.clearInterval(timer)
      setPanelOpen(false)
    }
  }, [onGlobe])
  const globePanel = panelOpen && onGlobe

  // The Globe reads what cryptography protects from the Hub's own records, and follows the same
  // Protected / Quantum / AI switch as the City.
  const crypto = useMemo(() => globeCrypto(loadIndustryLandscape().useCases), [])
  // Kinds of site with no City building get a card from the site's own records.
  const records = useMemo(() => globeRecordCards(), [])
  const rawSites = params.get('sites')
  const sitesOf = rawSites && globeLayersOf(rawSites).length ? rawSites : null
  const rawCountry = params.get('country')
  const rawSite = params.get('site')
  const rawVendor = params.get('vendor')
  const rawLayer = params.get('layer')
  // What the current Globe page was last given: the view, and any target building/country/site/vendor/layer.
  // Kept across renders so a mode switch never resets layers the visitor chose.
  const applied = useRef<{
    win: Window | null
    mode: BreakMode | null
    sites: string | null
    country: string | null
    site: string | null
    vendor: string | null
    layer: string | null
  }>({
    win: null,
    mode: null,
    sites: null,
    country: null,
    site: null,
    vendor: null,
    layer: null,
  })
  useEffect(() => {
    if (!onGlobe) {
      // Let go of a Globe page that is no longer shown.
      applied.current = {
        win: null,
        mode: null,
        sites: null,
        country: null,
        site: null,
        vendor: null,
        layer: null,
      }
      return
    }
    const sync = () => {
      const win = globeWindow(frameRef.current)
      const bridge = win?.pqcCrypto
      if (!win || !bridge) return
      const last = applied.current
      if (last.win !== win) {
        applied.current = {
          win,
          mode: null,
          sites: null,
          country: null,
          site: null,
          vendor: null,
          layer: null,
        }
      }
      const now = applied.current
      if (now.sites !== sitesOf) {
        if (sitesOf) bridge.showLayers(globeLayersOf(sitesOf))
        else if (now.win === last.win && last.sites) bridge.showAll()
        now.sites = sitesOf
      }
      if (now.layer !== rawLayer) {
        if (rawLayer) bridge.showLayers([rawLayer])
        now.layer = rawLayer
      }
      if (now.mode !== mode) {
        bridge.set({ mode, layers: crypto, records })
        now.mode = mode
      }
      if (now.country !== rawCountry) {
        if (rawCountry) bridge.openCountry?.(rawCountry)
        now.country = rawCountry
      }
      if (now.site !== rawSite) {
        if (rawSite) bridge.openSite?.(rawSite)
        now.site = rawSite
      }
      if (now.vendor !== rawVendor) {
        if (rawVendor) bridge.openVendor?.(rawVendor)
        now.vendor = rawVendor
      }
    }
    sync()
    const timer = window.setInterval(sync, 300)
    return () => window.clearInterval(timer)
  }, [onGlobe, frameKey, mode, crypto, records, sitesOf, rawCountry, rawSite, rawVendor, rawLayer])
  // A site's card on the Globe opens its building in the City or navigates within the Hub SPA.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      // Only the Globe page inside the World's own frame may ask.
      if (!event.source || event.source !== globeWindow(frameRef.current)) return
      const data = event.data as {
        type?: string
        building?: string
        site?: string
        layer?: string
        href?: string
      } | null
      if (data?.type === 'pqc-world-site-opened') {
        if (isId(data.site) && isId(data.layer)) logWorldGlobeSiteOpened(data.site, data.layer)
        return
      }
      if (data?.type === 'pqc-world-navigate') {
        if (typeof data.href === 'string' && /^\/(?![/\\])/.test(data.href)) {
          navigate(data.href)
        }
        return
      }
      if (data?.type !== 'pqc-world-open-building') return
      if (ALL_BUILDINGS.some((b) => b.id === data.building))
        go({ level: 'city', building: data.building })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [go, navigate])

  const goLevel = (l: Level) => {
    // Globe again restarts it at its starting view; City again closes the open building.
    if (l === 'globe' && onGlobe && !sitesOf) setFrameRun((n) => n + 1)
    else if (!(l === 'city' && level === 'city' && !buildingId)) go({ level: l })
  }

  return (
    <div
      ref={boxRef}
      className="relative h-[calc(100dvh-4rem)] w-full overflow-hidden"
      style={height ? { height } : undefined}
    >
      <h1 className="sr-only">World: the City and the Globe</h1>
      <p className="sr-only">
        A City of everyday buildings shows the cryptography behind each building&apos;s services,
        which of them a quantum computer would break, and how far each has moved to post-quantum
        algorithms. The Globe maps real infrastructure sites, each with the source it rests on.
      </p>
      {onGlobe ? (
        <iframe
          key={frameKey}
          ref={frameRef}
          src={GLOBE_PAGE}
          title="World: Globe"
          className="h-full w-full border-0"
          allow="fullscreen"
        />
      ) : (
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Building the city…
            </div>
          }
        >
          <CityView
            mode={mode}
            initialBuildingId={rawRoom ? (roomHome?.id ?? null) : buildingId}
            initialUseCaseId={
              buildingId &&
              rawUseCase &&
              ALL_BUILDINGS.some((b) => b.id === buildingId && b.useCaseIds.includes(rawUseCase))
                ? rawUseCase
                : null
            }
            highlightThreatId={buildingId && rawThreat ? rawThreat : null}
            onSelectBuilding={selectBuilding}
            onOpenGlobe={(id) => go({ level: 'globe', sites: id })}
          />
        </Suspense>
      )}

      {!globePanel && (
        <nav
          aria-label="World levels"
          className="glass-panel absolute left-4 top-1/2 z-40 flex max-h-[calc(100%-2rem)] -translate-y-1/2 flex-col gap-1 overflow-y-auto p-2"
        >
          {LEVELS.map((l) => (
            <Button
              variant="ghost"
              key={l.id}
              type="button"
              className={pill(level === l.id)}
              aria-current={level === l.id ? 'step' : undefined}
              onClick={() => goLevel(l.id)}
            >
              {l.label}
            </Button>
          ))}
        </nav>
      )}

      {onGlobe && !globePanel && (
        <p className="glass-panel pointer-events-none absolute left-1/2 top-[3.6rem] z-30 max-w-[min(560px,70vw)] -translate-x-1/2 px-3 py-1 text-center text-xs text-fg2">
          <span className="font-semibold text-heading">The infrastructure the world runs on.</span>{' '}
          Select a site to see what protects it.
        </p>
      )}

      {onGlobe && sitesOf && !globePanel && (
        <p className="glass-panel absolute bottom-20 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 px-3 py-1.5 text-xs text-fg2">
          Showing sites like the {ALL_BUILDINGS.find((b) => b.id === sitesOf)?.name}.
          <Button
            variant="link"
            type="button"
            className="h-auto p-0 text-xs"
            onClick={() => go({ level: 'globe' })}
          >
            Show everything
          </Button>
        </p>
      )}

      {!rawRoom && (
        <div
          role="radiogroup"
          aria-label="What if the cryptography breaks?"
          className="glass-panel absolute left-1/2 top-3 z-40 flex -translate-x-1/2 gap-1 p-1"
        >
          {BREAK_MODES.map((m) => (
            <Button
              variant="ghost"
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              className={pill(mode === m.id)}
              onClick={() => setMode(m.id)}
            >
              {m.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
