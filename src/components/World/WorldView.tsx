// SPDX-License-Identifier: AGPL-3.0-only
// World: a local prototype of the 3D Industry Landscape, hosted inside the Hub shell. The level
// slider floats on the left: Globe comes from the World Descent preview; City is
// the civilization view: a building opens its panel in place, with a picture of the place and what
// its cryptography protects, without leaving the city. Control rooms open only from the globe.
//
// Navigation: the level, the open room and the building it belongs to live in the address
// (?level=, ?room=, ?building=), so browser Back, reload and shared links keep the visitor's place.
// The preview frame also moves on its own (a globe site opens a control room, a room's exit menu
// opens another room); the Hub follows the frame's current scene so its labels and Back stay true.
//
// Memory: only one level lives at a time. The city is a lazily loaded chunk and releases its 3D
// scene when left; the preview frame is mounted only for the Globe or an opened room.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS } from './cityBuildings'
import { CITY_ROOMS } from './cityRooms'
import { globeCrypto, globeLayersOf, type GlobeLayerCrypto } from './globeCrypto'
import type { BreakMode } from './worldCrypto'
import { useWorldScreen } from './worldScreen'

const CityView = lazy(() => import('./CityView').then((m) => ({ default: m.CityView })))

const PREVIEW_PAGE = '/navigate-3d/preview/world-descent/PQCToday-World-Descent.html'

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

// Same-origin preview: hide its own chrome and step list so only the scene remains.
const INNER_ONLY_CSS = `
  header.masthead, header.scene-heading, nav.scene-slider { display: none !important; }
  html, body, main { margin: 0 !important; padding: 0 !important; height: 100% !important; }
  article#scene { margin: 0 !important; padding: 0 !important; height: 100% !important;
    border: 0 !important; box-shadow: none !important; background: transparent !important; }
  div.layout, div.scene-main { margin: 0 !important; padding: 0 !important; height: 100% !important;
    display: block !important; }
  div.scene-stage { margin: 0 !important; width: 100% !important; height: 100% !important; }
  #poster-stage { height: 100dvh !important; border: 0 !important; border-radius: 0 !important; }
`

// The globe runs in its own frame inside the preview, so its Layers and Map records panels cannot
// be stacked above the slider: hide the slider while either panel is open.
const OPEN_PANEL_SELECTOR =
  '#toggle-layers[aria-expanded="true"], #toggle-records[aria-expanded="true"]'

const isRoom = (id: string | null): id is string => !!id && Object.hasOwn(CITY_ROOMS, id)

/** The scene the preview frame is showing now, which can differ from the one it was opened on. */
function frameScene(frame: HTMLIFrameElement | null): string | null {
  try {
    return frame?.contentDocument?.body?.dataset.activeScene ?? null
  } catch {
    return null
  }
}

function globePanelOpen(frame: HTMLIFrameElement | null): boolean {
  try {
    const inner = frame?.contentDocument?.querySelector<HTMLIFrameElement>('#poster-stage iframe')
    return !!inner?.contentDocument?.querySelector(OPEN_PANEL_SELECTOR)
  } catch {
    return false
  }
}

/** What the Globe page accepts from the Hub: the cryptography view, and which kinds of site to show. */
interface GlobeBridge {
  set: (view: { mode: BreakMode; layers: Record<string, GlobeLayerCrypto> }) => void
  showLayers: (keys: string[]) => void
  /** Back to the kinds of site shown at start. */
  showAll: () => void
}

function globeWindow(
  frame: HTMLIFrameElement | null
): (Window & { pqcCrypto?: GlobeBridge }) | null {
  try {
    const inner = frame?.contentDocument?.querySelector<HTMLIFrameElement>('#poster-stage iframe')
    return (inner?.contentWindow as (Window & { pqcCrypto?: GlobeBridge }) | null) ?? null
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
  useEffect(() => {
    document.title = 'World | PQC Today'
  }, [])
  if (!fits)
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <h1 className="text-xl font-semibold">The World needs a larger screen</h1>
        <p className="mt-3 text-muted-foreground">
          Open it on a tablet or a computer. On a foldable phone, unfold it.
        </p>
      </div>
    )
  return <WorldScene />
}

function WorldScene() {
  const [params, setParams] = useSearchParams()
  const rawLevel = params.get('level')
  const level: Level = isLevel(rawLevel) ? rawLevel : 'city'
  const rawRoom = params.get('room')
  const room = isRoom(rawRoom) ? rawRoom : null
  // The building the open room belongs to, or the one open in the city; the city reopens it.
  const rawBuilding = params.get('building')
  const roomBuildingId = ALL_BUILDINGS.some((b) => b.id === rawBuilding) ? rawBuilding : null
  // Every change is a new history entry, so browser Back steps back through the World.
  const go = useCallback(
    (next: { level: Level; room?: string | null; building?: string | null; sites?: string }) => {
      const p = new URLSearchParams()
      p.set('level', next.level)
      if (next.room) p.set('room', next.room)
      if (next.building) p.set('building', next.building)
      // The Globe opened from a City building shows that building's real-world sites.
      if (next.sites) p.set('sites', next.sites)
      setParams(p)
    },
    [setParams]
  )
  // The building open in the city is kept in the address without adding a history entry, so a
  // reload or a shared link reopens it.
  const selectBuilding = useCallback(
    (id: string | null) => {
      const p = new URLSearchParams({ level: 'city' })
      if (id) p.set('building', id)
      setParams(p, { replace: true })
    },
    [setParams]
  )
  // Bumped to reload the frame at its starting scene when its own level is chosen again.
  const [frameRun, setFrameRun] = useState(0)
  const [seen, setSeen] = useState<{ frame: string; scene: string | null } | null>(null)
  const [mode, setMode] = useState<BreakMode>('normal')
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

  const sceneId = room ?? (level === 'city' ? null : level)

  const frameKey = `${sceneId}-${frameRun}`
  useEffect(() => {
    if (!sceneId) return
    const timer = window.setInterval(() => {
      const scene = frameScene(frameRef.current)
      setSeen((prev) =>
        prev?.frame === frameKey && prev.scene === scene ? prev : { frame: frameKey, scene }
      )
    }, 300)
    return () => {
      window.clearInterval(timer)
      // A later frame can reuse this key (Globe, City, Globe): forget what this one reported.
      setSeen(null)
    }
  }, [sceneId, frameKey])
  // What the frame shows now; null until this frame has reported.
  const current = seen?.frame === frameKey ? seen.scene : null

  useEffect(() => {
    if (sceneId !== 'globe') return
    const timer = window.setInterval(() => setPanelOpen(globePanelOpen(frameRef.current)), 250)
    return () => {
      window.clearInterval(timer)
      setPanelOpen(false)
    }
  }, [sceneId])
  const globePanel = panelOpen && sceneId === 'globe' && (!current || current === 'globe')

  // The Globe reads what cryptography protects from the Hub's own records, and follows the same
  // Protected / Quantum / AI switch as the City.
  const crypto = useMemo(() => globeCrypto(loadIndustryLandscape().useCases), [])
  const rawSites = params.get('sites')
  const sitesOf = rawSites && globeLayersOf(rawSites).length ? rawSites : null
  // What the current Globe page was last given: the view, and the building whose sites it shows.
  // Kept across renders so a mode switch never resets layers the visitor chose.
  const applied = useRef<{ win: Window | null; mode: BreakMode | null; sites: string | null }>({
    win: null,
    mode: null,
    sites: null,
  })
  useEffect(() => {
    if (sceneId !== 'globe') return
    const sync = () => {
      const win = globeWindow(frameRef.current)
      const bridge = win?.pqcCrypto
      if (!win || !bridge) return
      const last = applied.current
      if (last.win !== win) applied.current = { win, mode: null, sites: null }
      const now = applied.current
      if (now.sites !== sitesOf) {
        if (sitesOf) bridge.showLayers(globeLayersOf(sitesOf))
        else if (now.win === last.win && last.sites) bridge.showAll()
        now.sites = sitesOf
      }
      if (now.mode !== mode) {
        bridge.set({ mode, layers: crypto })
        now.mode = mode
      }
    }
    sync()
    const timer = window.setInterval(sync, 300)
    return () => window.clearInterval(timer)
  }, [sceneId, frameKey, mode, crypto, sitesOf])
  // A site's card on the Globe opens its building in the City.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      // Only the Globe page inside the World's own frame may ask.
      if (!event.source || event.source !== globeWindow(frameRef.current)) return
      const data = event.data as { type?: string; building?: string } | null
      if (data?.type !== 'pqc-world-open-building') return
      if (ALL_BUILDINGS.some((b) => b.id === data.building))
        go({ level: 'city', building: data.building })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [go])

  const onLoad = useCallback((event: React.SyntheticEvent<HTMLIFrameElement>) => {
    const doc = event.currentTarget.contentDocument
    if (!doc || doc.getElementById('hub-inner-only')) return
    const style = doc.createElement('style')
    style.id = 'hub-inner-only'
    style.textContent = INNER_ONLY_CSS
    doc.head.appendChild(style)
  }, [])

  const goLevel = (l: Level) => {
    // Choosing the level already shown restarts it, e.g. Globe after a globe site opened a room;
    // City again closes the open building.
    if (l === level && !room && l !== 'city') setFrameRun((n) => n + 1)
    else if (!(l === 'city' && level === 'city' && !room && !roomBuildingId)) go({ level: l })
  }

  // Where the frame actually is: a room it moved to on its own belongs to that room's building.
  const moved = !!sceneId && !!current && current !== sceneId
  const shownRoom = current ? (isRoom(current) ? current : null) : room
  // The building named in the address first, when the shown room is one of its rooms.
  const named = ALL_BUILDINGS.find((b) => b.id === roomBuildingId)
  const roomBuilding =
    (shownRoom && named?.rooms.includes(shownRoom) ? named : undefined) ??
    ALL_BUILDINGS.find((b) => !!shownRoom && b.rooms.includes(shownRoom)) ??
    (room ? named : undefined)
  const inRoom = !!shownRoom && !!roomBuilding
  const backToBuilding = () => go({ level: 'city', building: roomBuilding?.id })
  // The preview's own Back knows whether it has a step of its own to undo, so it never takes the
  // visitor out of the World by stepping back through the page's history instead.
  const frameBack = () => {
    try {
      frameRef.current?.contentDocument?.querySelector<HTMLButtonElement>('#back')?.click()
    } catch {
      /* the frame is same-origin; nothing to do if it is not loaded */
    }
  }
  const openShownRoom = (r: string) => {
    if (r === shownRoom) return
    // Back to the room the frame was opened on: reload it there, the address already names it.
    if (r === room) setFrameRun((n) => n + 1)
    else go({ level: 'city', room: r, building: roomBuilding?.id })
  }
  const frameTitle = shownRoom
    ? `World: ${CITY_ROOMS[shownRoom]?.title ?? shownRoom}`
    : `World: ${LEVELS.find((l) => l.id === level)?.label ?? 'Globe'}`

  return (
    <div
      ref={boxRef}
      className="relative h-[calc(100dvh-4rem)] w-full overflow-hidden"
      style={height ? { height } : undefined}
    >
      {sceneId ? (
        <iframe
          key={frameKey}
          ref={frameRef}
          src={`${PREVIEW_PAGE}?scene=${encodeURIComponent(sceneId)}`}
          title={frameTitle}
          className="h-full w-full border-0"
          allow="fullscreen"
          onLoad={onLoad}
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
            initialBuildingId={roomBuildingId}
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
              className={pill(level === l.id && !room && !moved)}
              aria-current={level === l.id && !room && !moved ? 'step' : undefined}
              onClick={() => goLevel(l.id)}
            >
              {l.label}
            </Button>
          ))}
          {moved && (
            <Button
              variant="ghost"
              type="button"
              className="mt-1 rounded-full border-2 border-ink px-2.5 py-1 text-left text-sm text-primary hover:bg-muted"
              onClick={frameBack}
              aria-label="Back to the previous scene"
            >
              <span aria-hidden="true">←</span> Back
            </Button>
          )}
          {inRoom && roomBuilding && roomBuilding.rooms.length > 1 && (
            <div
              role="group"
              aria-label={`Rooms in ${roomBuilding.name}`}
              className="mt-2 grid gap-1"
            >
              <span className="px-1 text-xs font-semibold text-muted-foreground">
                In {roomBuilding.name}
              </span>
              {roomBuilding.rooms.map((r) => (
                <Button
                  variant="ghost"
                  key={r}
                  type="button"
                  className={`${pill(r === shownRoom)} whitespace-normal`}
                  aria-current={r === shownRoom ? 'page' : undefined}
                  onClick={() => openShownRoom(r)}
                >
                  {CITY_ROOMS[r]?.title ?? r}
                </Button>
              ))}
            </div>
          )}
          {(room || inRoom) && (
            <Button
              variant="ghost"
              type="button"
              className="mt-1 rounded-full border-2 border-ink px-2.5 py-1 text-left text-sm text-primary hover:bg-muted"
              onClick={backToBuilding}
            >
              ← Back to {roomBuilding?.name ?? 'city'}
            </Button>
          )}
        </nav>
      )}

      {level === 'globe' && !room && !moved && !globePanel && (
        <p className="glass-panel pointer-events-none absolute left-1/2 top-16 z-30 w-[min(520px,60vw)] -translate-x-1/2 px-3 py-1.5 text-center text-xs text-fg2">
          <span className="block font-display text-sm font-semibold text-heading">
            The infrastructure the world runs on
          </span>
          Networks, power, payments, transport and the hardware behind them. Select a site to see
          what cryptography protects there, and what a break would mean.
        </p>
      )}

      {level === 'globe' && sitesOf && !room && !moved && !globePanel && (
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

      {(level === 'city' || (level === 'globe' && !moved)) && !room && (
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
