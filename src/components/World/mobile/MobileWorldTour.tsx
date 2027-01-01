// SPDX-License-Identifier: AGPL-3.0-only
// Phone Critical Threats Tour: reuses the 2D CityPictureMap with a route overlay above a
// step-by-step card deck covering the Critical attack records along smoothRoute (cityTour.ts).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CityBuilding } from '../cityBuildings'
import { CityPictureMap } from '../CityPictureMap'
import type { CityStory } from '../cityStories'
import { TourRecord, TourStopStory, UntouredAttacks } from '../CityPanels'
import type { TourStop, UntouredAttack } from '../cityTour'
import type { BreakMode } from '../worldCrypto'

const EMPTY_EXPOSURE = new Map<string, number>()

interface MobileWorldTourProps {
  stops: TourStop[]
  buildings: CityBuilding[]
  nameOf: (id: string) => string
  leftOut: number
  untold: UntouredAttack[]
  exposure?: Map<string, number>
  mode?: BreakMode
  index?: number
  onChangeIndex?: (next: number) => void
  onInspectBuilding: (id: string) => void
  onOpenStory: (story: CityStory) => void
  onGoToMap: () => void
  onHowItWorks: () => void
}

export function MobileWorldTour({
  stops,
  buildings,
  nameOf,
  leftOut,
  untold,
  exposure = EMPTY_EXPOSURE,
  mode = 'quantum',
  index: controlledIndex,
  onChangeIndex,
  onInspectBuilding,
  onOpenStory,
  onGoToMap,
  onHowItWorks,
}: MobileWorldTourProps) {
  const [localIndex, setLocalIndex] = useState(0)
  const index = controlledIndex ?? localIndex
  const setIndex = (next: number) => {
    if (onChangeIndex) onChangeIndex(next)
    else setLocalIndex(next)
  }

  const flyToRef = useRef<((x: number, z: number) => void) | null>(null)
  const cameraActionRef = useRef<{ reset: () => void; zoom: (factor: number) => void } | null>(null)

  const byId = useMemo(() => new Map(buildings.map((b) => [b.id, b])), [buildings])
  const stopIndexByBuilding = useMemo(
    () => new Map(stops.map((s, i) => [s.buildingId, i])),
    [stops]
  )
  const tourBuildingIds = useMemo(() => stops.map((s) => s.buildingId), [stops])
  const done = index >= stops.length
  const stop = done ? undefined : stops[index]
  const building = stop ? byId.get(stop.buildingId) : undefined

  useEffect(() => {
    if (building) {
      flyToRef.current?.(building.x, building.z)
    } else if (done) {
      cameraActionRef.current?.reset()
    }
  }, [building, done])

  // The next stop starts at its beginning. Its map, its text and the buttons fit on the screen together,
  // so a reader who has not scrolled stays where they are.
  const root = useRef<HTMLDivElement>(null)
  const shownIndex = useRef(index)
  const heading = useRef<HTMLHeadingElement>(null)
  const focusHeading = useRef(false)
  useEffect(() => {
    if (shownIndex.current === index) return
    shownIndex.current = index
    let scroller = root.current?.parentElement ?? null
    while (scroller && !(scroller.scrollTop > 0)) scroller = scroller.parentElement
    if (scroller) scroller.scrollTop = 0
    // Focus follows to the stop's name, which is read out first.
    if (focusHeading.current) heading.current?.focus({ preventScroll: true })
    focusHeading.current = false
  }, [index])
  const turnTo = (next: number) => {
    focusHeading.current = true
    setIndex(next)
  }

  const totalAttacks = useMemo(() => stops.reduce((n, s) => n + s.threats.length, 0), [stops])
  const totalUnderway = useMemo(() => stops.reduce((n, s) => n + s.underway.length, 0), [stops])

  if (stops.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-fg2">
        No Critical threat tour stops are listed yet.
      </div>
    )
  }

  return (
    <div
      ref={root}
      className="flex min-h-[calc(100dvh-16.5rem)] flex-col gap-2 p-3 pb-0 pt-1"
      data-mobile-world-tour
    >
      {/* The small map with the route, and the stops as one line of dots. */}
      <section>
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-foreground">
            Critical threats tour ·{' '}
            <span className="font-semibold text-primary">
              {done ? 'Tour complete' : `Stop ${index + 1} of ${stops.length}`}
            </span>
          </span>
          <Button
            type="button"
            variant="link"
            className="min-h-touch px-1 text-xs font-bold"
            onClick={onHowItWorks}
          >
            How it works
          </Button>
        </div>
        <div
          role="img"
          aria-label="Route progress through the city"
          className={`relative w-full overflow-hidden rounded-xl border border-border bg-background ${
            done ? 'h-[clamp(200px,32dvh,280px)]' : 'h-[clamp(120px,18dvh,170px)]'
          }`}
        >
          <CityPictureMap
            phone
            showMachines={false}
            buildings={buildings}
            links={[]}
            exposure={exposure}
            mode={mode}
            selectedId={stop?.buildingId ?? null}
            isFaded={(b) => !stopIndexByBuilding.has(b.id)}
            onSelectBuilding={(id) => {
              const stopIdx = stopIndexByBuilding.get(id)
              if (stopIdx !== undefined) setIndex(stopIdx)
              else onInspectBuilding(id)
            }}
            onSelectMachine={() => {}}
            flyToRef={flyToRef}
            cameraActionRef={cameraActionRef}
            tourRoute={{
              buildingIds: tourBuildingIds,
              activeIndex: done ? stops.length : index,
            }}
          />
        </div>
        <div className="mt-1 flex justify-between" role="group" aria-label="Tour stops">
          {stops.map((s, i) => {
            const isCurrent = !done && i === index
            const isVisited = done || i < index
            const label = nameOf(s.buildingId)
            return (
              <Button
                key={s.buildingId}
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Jump to stop ${i + 1}: ${label}`}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => setIndex(i)}
                className="h-7 min-h-0 min-w-6 flex-1 rounded-full p-0"
              >
                <span
                  aria-hidden
                  className={`block rounded-full border-2 ${
                    isCurrent
                      ? 'h-3.5 w-3.5 border-foreground bg-primary'
                      : isVisited
                        ? 'h-2.5 w-2.5 border-primary bg-primary'
                        : 'h-2.5 w-2.5 border-primary bg-card'
                  }`}
                />
              </Button>
            )
          })}
        </div>
      </section>

      {done ? (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <h2 ref={heading} tabIndex={-1} className="type-section-title outline-none">
            All {stops.length} critical stops visited
          </h2>
          <p className="text-sm text-fg2">
            You walked through {totalAttacks} published Critical attack record
            {totalAttacks === 1 ? '' : 's'}
            {totalUnderway > 0 ? ` and ${totalUnderway} underway migration milestones` : ''}.
            {leftOut > 0
              ? ` ${leftOut} other Critical non-attack record${leftOut === 1 ? '' : 's'} sit on the `
              : ' Every record can be opened from the '}
            <Link to="/threats" className="font-semibold text-primary hover:underline">
              Threats page
            </Link>
            .
          </p>
          <UntouredAttacks untold={untold} nameOf={nameOf} />
          <p className="text-xs text-fg2">
            Next steps:{' '}
            <Link to="/assess" className="font-semibold text-primary hover:underline">
              Assess your readiness
            </Link>{' '}
            ·{' '}
            <Link to="/learn" className="font-semibold text-primary hover:underline">
              Continue in Learn
            </Link>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="default" className="flex-1" onClick={onGoToMap}>
              Open the map
            </Button>
            <Button type="button" variant="outline" className="flex-1" onClick={() => turnTo(0)}>
              Restart tour
            </Button>
          </div>
        </section>
      ) : (
        stop && (
          <section className="space-y-2">
            <h2 ref={heading} tabIndex={-1} className="type-section-title outline-none">
              {nameOf(stop.buildingId)}
            </h2>
            <div>
              <ul className="grid gap-2">
                {stop.threats.map((t) => (
                  <TourRecord key={t.threatId} t={t} openStory={onOpenStory} />
                ))}
              </ul>
              <TourStopStory
                stop={stop}
                placeName={nameOf(stop.buildingId)}
                openStory={onOpenStory}
              />
            </div>

            {stop.underway.length > 0 && (
              <div>
                <h3 className="type-eyebrow mb-1">Other Critical records here</h3>
                <ul className="grid gap-2">
                  {stop.underway.map((t) => (
                    <TourRecord key={t.threatId} t={t} openStory={onOpenStory} />
                  ))}
                </ul>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => onInspectBuilding(stop.buildingId)}
            >
              Inspect {nameOf(stop.buildingId)}
            </Button>
          </section>
        )
      )}

      {!done && (
        // Always in reach, above the page's own bar at the foot of the screen.
        <div className="sticky bottom-0 z-10 -mx-3 mt-auto flex items-center gap-2 border-t border-border bg-card px-3 py-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1 gap-1"
            disabled={index === 0}
            onClick={() => turnTo(Math.max(0, index - 1))}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Previous
          </Button>
          <Button
            type="button"
            variant="default"
            className="flex-1 gap-1"
            onClick={() => turnTo(Math.min(stops.length, index + 1))}
          >
            {index + 1 === stops.length ? 'Finish tour' : 'Next stop'}
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      )}
    </div>
  )
}
