// SPDX-License-Identifier: AGPL-3.0-only
// World: a local prototype of the 3D Industry Landscape, hosted inside the Hub shell. The level
// slider floats on the left: Deep Space, Sky and Globe come from the World Descent preview; City is
// the civilization view, where every building leads to its use cases and rooms.
//
// Memory: only one level lives at a time. The city is a lazily loaded chunk and releases its 3D
// scene when left; the preview frame is mounted only for Space, Sky, Globe or an opened room.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { BreakMode } from './CityView'

const CityView = lazy(() => import('./CityView').then((m) => ({ default: m.CityView })))

const PREVIEW_PAGE = '/navigate-3d/preview/world-descent/PQCToday-World-Descent.html'

type Level = 'space' | 'sky' | 'globe' | 'city'

const LEVELS: { id: Level; label: string }[] = [
  { id: 'space', label: 'Deep Space' },
  { id: 'sky', label: 'Sky' },
  { id: 'globe', label: 'Globe' },
  { id: 'city', label: 'City' },
]

const BREAK_MODES: { id: BreakMode; label: string }[] = [
  { id: 'normal', label: 'Protected' },
  { id: 'quantum', label: 'Quantum breaks it' },
  { id: 'ai', label: 'AI breaks it' },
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
`

// The globe runs in its own frame inside the preview, so its Layers and Map records panels cannot
// be stacked above the slider: hide the slider while either panel is open.
const OPEN_PANEL_SELECTOR =
  '#toggle-layers[aria-expanded="true"], #toggle-records[aria-expanded="true"]'

function globePanelOpen(frame: HTMLIFrameElement | null): boolean {
  try {
    const inner = frame?.contentDocument?.querySelector<HTMLIFrameElement>('#poster-stage iframe')
    return !!inner?.contentDocument?.querySelector(OPEN_PANEL_SELECTOR)
  } catch {
    return false
  }
}

const pill = (active: boolean) =>
  `h-auto justify-start rounded-full px-3 py-1 text-left text-sm font-semibold transition-colors ${
    active ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
  }`

export function WorldView() {
  const [level, setLevel] = useState<Level>('globe')
  const [room, setRoom] = useState<string | null>(null)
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
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  useEffect(() => {
    document.title = 'World | PQC Today'
  }, [])

  const sceneId = room ?? (level === 'city' ? null : level)

  useEffect(() => {
    if (sceneId !== 'globe') return
    const timer = window.setInterval(() => setPanelOpen(globePanelOpen(frameRef.current)), 250)
    return () => window.clearInterval(timer)
  }, [sceneId])

  const onLoad = useCallback((event: React.SyntheticEvent<HTMLIFrameElement>) => {
    const doc = event.currentTarget.contentDocument
    if (!doc || doc.getElementById('hub-inner-only')) return
    const style = doc.createElement('style')
    style.id = 'hub-inner-only'
    style.textContent = INNER_ONLY_CSS
    doc.head.appendChild(style)
  }, [])

  const goLevel = (l: Level) => {
    setRoom(null)
    setLevel(l)
  }

  return (
    <div
      ref={boxRef}
      className="relative h-[calc(100dvh-4rem)] w-full overflow-hidden"
      style={height ? { height } : undefined}
    >
      {sceneId ? (
        <iframe
          key={sceneId}
          ref={frameRef}
          src={`${PREVIEW_PAGE}?scene=${encodeURIComponent(sceneId)}`}
          title="World: discover the cryptography that protects our world"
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
          <CityView mode={mode} onOpenRoom={setRoom} />
        </Suspense>
      )}

      {!(sceneId === 'globe' && panelOpen) && (
        <nav
          aria-label="World levels"
          className="glass-panel absolute left-4 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-1 p-2"
        >
          {LEVELS.map((l) => (
            <Button
              variant="ghost"
              key={l.id}
              type="button"
              className={pill(level === l.id && !room)}
              aria-current={level === l.id && !room ? 'step' : undefined}
              onClick={() => goLevel(l.id)}
            >
              {l.label}
            </Button>
          ))}
          {room && (
            <Button
              variant="ghost"
              type="button"
              className="mt-1 rounded-full border-2 border-ink px-2.5 py-1 text-left text-sm text-primary hover:bg-muted"
              onClick={() => setRoom(null)}
            >
              ← Back to city
            </Button>
          )}
        </nav>
      )}

      {level === 'city' && !room && (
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
