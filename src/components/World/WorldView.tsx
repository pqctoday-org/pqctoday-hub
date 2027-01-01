// SPDX-License-Identifier: AGPL-3.0-only
// World: a local prototype of the Industry Landscape, hosted inside the Hub shell. The level
// slider floats on the left. Globe is the illustrated infrastructure map; City is the civilization
// view: a building opens its panel in place, with drawings of its rooms and what their cryptography
// protects, without leaving the city.
//
// Navigation: the level, the open building and the open story live in the address (?level=,
// ?building=, ?story=), so reload and shared links keep the visitor's place. Opening one of them adds
// a step to the browser's history: Back goes from a story to its service, then to its building, then
// to the City, then to the page before. Mode and filters rewrite the current step
// (useWorldAddress.ts). Older links that name a room (?room=) open the building that room belongs to,
// where the room is drawn.
//
// Memory: only one level lives at a time. The city is a lazily loaded chunk and releases its 3D
// scene when left; the Globe frame is mounted only while the Globe is shown.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ChoiceChips, RoleButton } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { worldLayers } from '@/data/worldSourcesData'
import { logWorldGlobeSiteOpened } from '@/utils/analytics'
import { ALL_BUILDINGS } from './cityBuildings'
import {
  GLOBE_EXAMPLE_SITE,
  globeCrypto,
  globeLayersOf,
  type GlobeLayerCrypto,
} from './globeCrypto'
import { countryLine, globePlace, type CountryCounts, type GlobePlace } from './globePlaces'
import { globeRecordCards, type GlobeRecordCard } from './globeRecordCards'
import { StoryStepContext } from './storyStep'
import {
  useWorldParams,
  WORLD_BREAK_MODES,
  type GlobeTarget,
  type WorldLevel,
} from './useWorldParams'
import { useWorldIntro } from './useWorldIntro'
import type { BreakMode } from './worldCrypto'
import { WorldIntroCard } from './WorldIntro'
import { useWorldScreen } from './worldScreen'

const CityView = lazy(() => import('./CityView').then((m) => ({ default: m.CityView })))
const MobileWorldView = lazy(() =>
  import('./mobile/MobileWorldView').then((m) => ({ default: m.MobileWorldView }))
)

// The Globe page in its embedded form: no masthead, its filters inside its own Layers panel.
// The page is self-contained (its data, models and pictures are inside it) and ships with the Hub.
const GLOBE_PAGE = '/world/globe.html?embed=descent'

const LEVELS: { id: WorldLevel; label: string; hint: string }[] = [
  { id: 'globe', label: 'Globe', hint: 'Real-world infrastructure sites' },
  { id: 'city', label: 'City', hint: 'How cryptography protects daily life' },
]

// The globe runs in its own frame, so its Layers, Map records, Country detail, and Site detail
// drawers take the room of the sentence that says what the Globe shows: it steps aside while one is open.
const OPEN_PANEL_SELECTOR =
  '#toggle-layers[aria-expanded="true"], #toggle-records[aria-expanded="true"], #country-record-detail[data-open], #record-detail[data-open], #country-record-detail:not([hidden]).open, #record-detail:not([hidden]).open'

/** The Globe's ids are short slugs or WS-xxxx site IDs; anything else in a message is not counted. */
const isId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{1,200}$/.test(v)

function globeShows(frame: HTMLIFrameElement | null, selector: string): boolean {
  try {
    return !!frame?.contentDocument?.querySelector(selector)
  } catch {
    return false
  }
}

/** What to do on the Globe, in the mode the visitor chose. */
const GLOBE_HINT: Record<BreakMode, string> = {
  normal:
    'Select a marker to see what cryptography protects there, or a flag for a country’s post-quantum work.',
  quantum:
    'Select a marker to see what a quantum computer could break there, and what replaces it.',
  ai: 'Select a marker with a dashed amber frame to see how an attacker could use AI there.',
}

/** What the Globe page accepts from the Hub: the cryptography view, and which kinds of site to show. */
interface GlobeBridge {
  set: (view: {
    mode: BreakMode
    layers: Record<string, GlobeLayerCrypto>
    records: Record<string, GlobeRecordCard>
    /** What the Hub's records say about one place, and what a country is doing. */
    place: (id: string) => GlobePlace | undefined
    countryLine: (country: string, counts?: CountryCounts) => string
  }) => void
  showLayers: (keys: string[]) => void
  /** Back to the kinds of site shown at start. */
  showAll: () => void
  /** Show what the address names; false when the Globe has no such place, marker or country. */
  show?: (target: GlobeTarget) => boolean
  /** Open a site associated with a Migrate vendor id; false when it has none. */
  openVendor?: (vendorId: string) => boolean
}

const NOTHING_OPEN: GlobeTarget = { site: null, near: null, country: null }
const targetKey = (t: GlobeTarget) => JSON.stringify([t.site, t.near, t.country])

/** What the current Globe page was last given, and what it has open. */
interface AppliedGlobe {
  win: Window | null
  mode: BreakMode | null
  sites: string | null
  vendor: string | null
  layer: string | null
  /** The address target already handled. Comparing with it, and not with what is open, keeps an
   *  address that is a moment behind from undoing what the visitor has just opened. */
  seen: string
  /** What the page has open, by its own report. */
  open: string
}
const notApplied = (win: Window | null = null): AppliedGlobe => ({
  win,
  mode: null,
  sites: null,
  vendor: null,
  layer: null,
  seen: targetKey(NOTHING_OPEN),
  open: targetKey(NOTHING_OPEN),
})

const MISSING = {
  place: 'This link names a place that is not on the Globe.',
  country: 'This link names a country that is not on the Globe.',
  company: 'This company has no place on the Globe.',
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

/** Phones get the illustrated 2D MobileWorldView; tablets, computers and unfolded foldables get the 3D World. */
export function WorldView() {
  const fits = useWorldScreen()
  if (!fits)
    return (
      <Suspense
        fallback={
          <div className="flex min-h-[50dvh] items-center justify-center text-sm text-muted-foreground">
            Loading World…
          </div>
        }
      >
        <MobileWorldView />
      </Suspense>
    )
  return <WorldScene />
}

function WorldScene() {
  const navigate = useNavigate()
  const {
    params,
    level,
    mode,
    setMode,
    quantumFocus,
    setQuantumFocus,
    light,
    setLight,
    buildingId,
    activeBuildingId,
    activeUseCaseId,
    activeRoomId,
    highlightThreatId,
    rawRoom,
    sitesOf,
    rawCountry,
    rawSite,
    rawNear,
    rawVendor,
    rawLayer,
    activeStoryId,
    storyStep,
    showOnGlobe,
    go,
    selectBuilding,
    selectUseCase,
    selectStory,
  } = useWorldParams()
  // Bumped to reload the Globe at its starting view when Globe is chosen again.
  const [frameRun, setFrameRun] = useState(0)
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
    const syncTheme = () => {
      try {
        const doc = frameRef.current?.contentDocument
        if (!doc) return
        doc.documentElement.classList.toggle(
          'dark',
          document.documentElement.classList.contains('dark')
        )
      } catch {
        // Ignore cross-origin or unmounted frame access
      }
    }
    syncTheme()
    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    const checkPanel = () => {
      setPanelOpen(globeShows(frameRef.current, OPEN_PANEL_SELECTOR))
      syncTheme()
    }
    const frame = frameRef.current
    frame?.addEventListener('load', checkPanel)
    // Fallback check when globe.html does not emit postMessage panel events.
    const timer = window.setInterval(checkPanel, 1000)
    return () => {
      observer.disconnect()
      frame?.removeEventListener('load', checkPanel)
      window.clearInterval(timer)
      setPanelOpen(false)
    }
  }, [onGlobe])
  const globePanel = panelOpen && onGlobe

  // The first-visit card. When it closes, focus goes back to "How it works" unless it already moved on.
  const intro = useWorldIntro(params, `${level}|${mode}|${activeBuildingId ?? ''}`)
  const introShown = intro.open && !globePanel
  const [tourRequested, setTourRequested] = useState(false)
  const introWasShown = useRef(false)
  useEffect(() => {
    if (introShown) introWasShown.current = true
    else if (introWasShown.current) {
      introWasShown.current = false
      const active = document.activeElement
      if (!active || active === document.body)
        boxRef.current?.querySelector<HTMLElement>('[data-world-how-it-works]')?.focus()
    }
  }, [introShown])
  const startFromIntro = () => {
    intro.close()
    if (onGlobe) go({ level: 'globe', site: GLOBE_EXAMPLE_SITE })
  }
  const takeTour = () => {
    intro.close()
    setTourRequested(true)
    if (level !== 'city') go({ level: 'city' })
  }

  // The Globe reads what cryptography protects from the Hub's own records, and follows the same
  // Protected / Quantum / AI switch as the City.
  const crypto = useMemo(() => globeCrypto(loadIndustryLandscape().useCases), [])
  // Kinds of site with no City building get a card from the site's own records.
  const records = useMemo(() => globeRecordCards(), [])
  const layerLabel = useMemo(
    () => (rawLayer ? (worldLayers.find((l) => l.layerId === rawLayer)?.label ?? rawLayer) : null),
    [rawLayer]
  )
  // What the current Globe page was last given: the view, and any target building/country/site/vendor/layer.
  // Kept across renders so a mode switch never resets layers the visitor chose.
  const applied = useRef<AppliedGlobe>(notApplied())
  /** Said when a link names something the Globe does not have. */
  const [missing, setMissing] = useState<keyof typeof MISSING | null>(null)
  useEffect(() => {
    if (!onGlobe) {
      // Let go of a Globe page that is no longer shown.
      applied.current = notApplied()
      return
    }
    const target: GlobeTarget = { site: rawSite, near: rawNear, country: rawCountry }
    const sync = () => {
      const win = globeWindow(frameRef.current)
      const bridge = win?.pqcCrypto
      if (!win || !bridge) return
      const samePage = applied.current.win === win
      if (!samePage) applied.current = notApplied(win)
      const now = applied.current
      if (now.sites !== sitesOf) {
        if (sitesOf) bridge.showLayers(globeLayersOf(sitesOf))
        else if (samePage) bridge.showAll()
        now.sites = sitesOf
      }
      if (now.layer !== rawLayer) {
        if (rawLayer) bridge.showLayers([rawLayer])
        else if (samePage && !sitesOf) bridge.showAll()
        now.layer = rawLayer
      }
      if (now.mode !== mode) {
        bridge.set({
          mode,
          layers: crypto,
          records,
          place: (id) => globePlace(id),
          countryLine: (country, counts) => countryLine(country, counts),
        })
        now.mode = mode
      }
      if (now.vendor !== rawVendor) {
        now.vendor = rawVendor
        if (rawVendor && bridge.openVendor?.(rawVendor) === false) {
          setMissing('company')
          showOnGlobe(target, 'keep')
        }
      }
      const key = targetKey(target)
      if (now.seen === key) return
      now.seen = key
      if (now.open === key) return
      if (bridge.show?.(target) === false) {
        setMissing(rawSite || rawNear ? 'place' : 'country')
        // The address does not keep a name that opens nothing.
        showOnGlobe(NOTHING_OPEN, 'keep')
      } else now.open = key
    }
    sync()
    const timer = window.setInterval(sync, 300)
    return () => window.clearInterval(timer)
  }, [
    onGlobe,
    frameKey,
    mode,
    crypto,
    records,
    sitesOf,
    rawCountry,
    rawSite,
    rawNear,
    rawVendor,
    rawLayer,
    showOnGlobe,
  ])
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
        near?: string | null
        country?: string | null
        layer?: string
        step?: string
        href?: string
        open?: boolean
      } | null
      if (data?.type === 'pqc-world-panel-state' && typeof data.open === 'boolean') {
        setPanelOpen(data.open)
        // Until what the link names has been handed to this Globe page, its empty first reports
        // must not clear the link.
        const now = applied.current
        if (now.win !== event.source || !('site' in data)) return
        const open: GlobeTarget = {
          site: isId(data.site) ? data.site : null,
          near: data.near && /^[0-9.]{1,2000}$/.test(data.near) ? data.near : null,
          country: data.country || null,
        }
        const key = targetKey(open)
        if (now.open === key) return
        now.open = key
        if (key !== targetKey(NOTHING_OPEN)) setMissing(null)
        showOnGlobe(open, data.step === 'open' || data.step === 'close' ? data.step : 'keep')
        return
      }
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
    const forwardEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !onGlobe) return
      try {
        // The Globe listens on its document, and an event sent to its window does not reach it.
        frameRef.current?.contentDocument?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
        )
      } catch {
        // Ignore cross-origin frame access
      }
    }
    window.addEventListener('keydown', forwardEscape)
    return () => {
      window.removeEventListener('message', onMessage)
      window.removeEventListener('keydown', forwardEscape)
    }
  }, [go, navigate, onGlobe, showOnGlobe])

  const goLevel = (l: WorldLevel) => {
    // Globe again restarts it at its starting view; City again closes the open building.
    if (l === 'globe' && onGlobe && !sitesOf && !rawLayer) setFrameRun((n) => n + 1)
    else if (l === 'city' && level === 'city') {
      if (buildingId) selectBuilding(null)
    } else go({ level: l })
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
      {/* First on the screen, so first with the Tab key. */}
      <nav
        aria-label="World levels"
        className="glass-panel absolute left-3 top-3 z-40 flex items-center gap-1 p-1"
      >
        {LEVELS.map((l) => (
          <RoleButton
            key={l.id}
            emphasis={level === l.id ? 'primary' : 'quiet'}
            dense
            type="button"
            title={l.hint}
            className="justify-start"
            aria-current={level === l.id ? 'step' : undefined}
            onClick={() => goLevel(l.id)}
          >
            {l.label}
          </RoleButton>
        ))}
      </nav>

      {!rawRoom && (
        <div className="glass-panel absolute left-1/2 top-3 z-40 -translate-x-1/2 p-1">
          <ChoiceChips
            label="What if the cryptography breaks?"
            options={WORLD_BREAK_MODES.map((m) => ({ value: m.id, label: m.label }))}
            value={mode}
            onChange={(v) => setMode(v as BreakMode)}
          />
        </div>
      )}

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
          <StoryStepContext.Provider value={storyStep}>
            <CityView
              mode={mode}
              onChangeMode={setMode}
              quantumFocus={quantumFocus}
              onChangeQuantumFocus={setQuantumFocus}
              light={light}
              onChangeLight={setLight}
              initialBuildingId={activeBuildingId}
              initialUseCaseId={activeUseCaseId}
              initialStoryId={activeStoryId}
              initialRoomId={activeRoomId}
              highlightThreatId={highlightThreatId}
              onSelectBuilding={selectBuilding}
              onSelectUseCase={selectUseCase}
              onSelectStory={selectStory}
              onOpenGlobe={(id) => go({ level: 'globe', sites: id })}
              introOpen={introShown}
              onCloseIntro={intro.close}
              onHowItWorks={intro.show}
              tourRequested={tourRequested}
              onTourStarted={() => setTourRequested(false)}
            />
          </StoryStepContext.Provider>
        </Suspense>
      )}

      {introShown && (
        <WorldIntroCard
          level={onGlobe ? 'globe' : 'city'}
          panelOpen={!onGlobe && !!activeBuildingId}
          onClose={intro.close}
          onSelect={startFromIntro}
          onTour={takeTour}
        />
      )}

      {onGlobe && missing && !introShown && (
        <p
          role="status"
          className="glass-panel absolute left-1/2 top-[3.6rem] z-30 max-w-[min(620px,80vw)] -translate-x-1/2 px-3 py-1.5 text-center text-sm text-foreground"
          data-world-missing
        >
          {MISSING[missing]} Select a marker or a flag, or search in Map records.{' '}
          <Button
            variant="link"
            type="button"
            className="h-auto p-0 text-sm font-bold"
            onClick={() => setMissing(null)}
          >
            Close
          </Button>
        </p>
      )}

      {onGlobe && !missing && !globePanel && !introShown && (
        <p className="glass-panel pointer-events-none absolute left-1/2 top-[3.6rem] z-30 max-w-[min(620px,80vw)] -translate-x-1/2 px-3 py-1 text-center text-xs text-fg2">
          <span className="font-semibold text-heading">
            The Globe shows real places that digital life depends on.
          </span>{' '}
          {GLOBE_HINT[mode]}{' '}
          <Button
            variant="link"
            type="button"
            className="pointer-events-auto h-auto p-0 text-xs font-bold"
            data-world-how-it-works
            onClick={intro.show}
          >
            How it works
          </Button>
        </p>
      )}

      {onGlobe && (sitesOf || rawLayer) && !globePanel && (
        <p className="glass-panel absolute bottom-20 left-1/2 z-30 flex max-w-[min(640px,90vw)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 px-3 py-1.5 text-center text-xs text-fg2">
          {sitesOf
            ? `Real-world sites behind the ${ALL_BUILDINGS.find((b) => b.id === sitesOf)?.name} — select any pin to inspect its exposure.`
            : `Showing layer: ${layerLabel}.`}
          <Button
            variant="link"
            type="button"
            className="h-auto p-0 text-xs font-bold"
            onClick={() => go({ level: 'globe' })}
          >
            Show everything
          </Button>
          {sitesOf && (
            <Button
              variant="link"
              type="button"
              className="h-auto p-0 text-xs font-bold"
              onClick={() => go({ level: 'city', building: sitesOf })}
            >
              ← Back to {ALL_BUILDINGS.find((b) => b.id === sitesOf)?.name}
            </Button>
          )}
        </p>
      )}
    </div>
  )
}
