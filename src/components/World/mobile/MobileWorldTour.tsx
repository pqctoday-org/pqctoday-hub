// SPDX-License-Identifier: AGPL-3.0-only
// Phone Critical Threats Tour: reuses the 2D CityPictureMap with a route overlay above a
// step-by-step card deck covering every Critical attack record along smoothRoute (cityTour.ts).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { THREAT_RECORD_TYPE_LABELS, getThreatRecordType } from '@/data/threatRecordTypes'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import type { CityBuilding } from '../cityBuildings'
import { CityPictureMap } from '../CityPictureMap'
import { placePicture } from '../cityPlaces'
import type { CityStory } from '../cityStories'
import { TourStopStory } from '../CityPanels'
import { threatHeadline, threatsUrl } from '../cityThreats'
import { THREAT_STORY, WHY_NO_STORY, storyById, type TourStop } from '../cityTour'
import { tourSentence } from '../cityTourText'
import type { BreakMode } from '../worldCrypto'

const EMPTY_EXPOSURE = new Map<string, number>()

interface MobileWorldTourProps {
  stops: TourStop[]
  buildings: CityBuilding[]
  nameOf: (id: string) => string
  leftOut: number
  exposure?: Map<string, number>
  mode?: BreakMode
  index?: number
  onChangeIndex?: (next: number) => void
  onInspectBuilding: (id: string) => void
  onOpenStory: (story: CityStory) => void
  onGoToMap: () => void
}

export function MobileWorldTour({
  stops,
  buildings,
  nameOf,
  leftOut,
  exposure = EMPTY_EXPOSURE,
  mode = 'quantum',
  index: controlledIndex,
  onChangeIndex,
  onInspectBuilding,
  onOpenStory,
  onGoToMap,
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
  const pic = building ? placePicture(building.id) : undefined

  useEffect(() => {
    if (building) {
      flyToRef.current?.(building.x, building.z)
    } else if (done) {
      cameraActionRef.current?.reset()
    }
  }, [building, done])

  // Another stop starts at the top, with the map in view; the reader was at the buttons below it.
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
    // "Next stop" is out of sight now, or gone on the last stop: focus follows to the stop's name.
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
    <div ref={root} className="space-y-3 p-3 pb-24" data-mobile-world-tour>
      {/* 2D CityPictureMap with tour route overlay + interactive stop jump strip */}
      <section className="rounded-2xl border border-border bg-card p-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-bold text-foreground">Critical Threats Tour</span>
          <span className="font-semibold text-primary">
            {done ? 'Tour complete' : `Stop ${index + 1} of ${stops.length}`}
          </span>
        </div>
        <div
          role="img"
          aria-label="Route progress through the city"
          className="relative h-[188px] w-full overflow-hidden rounded-xl border border-border bg-background"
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
        <div
          className="mt-2 flex flex-wrap items-center justify-center"
          role="group"
          aria-label="Tour stops"
        >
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
                className="min-h-touch min-w-touch rounded-full p-0"
              >
                <span
                  aria-hidden
                  className={`block rounded-full border-2 transition-transform ${
                    isCurrent
                      ? 'h-3 w-3 border-foreground bg-primary'
                      : isVisited
                        ? 'h-2.5 w-2.5 border-primary bg-status-success'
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
              Explore 2D Map
            </Button>
            <Button type="button" variant="outline" className="flex-1" onClick={() => turnTo(0)}>
              Restart tour
            </Button>
          </div>
        </section>
      ) : (
        stop && (
          <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              {pic && (
                <img
                  src={pic.src}
                  alt={pic.alt}
                  width={96}
                  height={64}
                  className="h-16 w-24 shrink-0 rounded-xl border border-border bg-muted/40 object-contain"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="type-eyebrow">
                  Stop {index + 1} of {stops.length}
                </p>
                <h2 ref={heading} tabIndex={-1} className="type-section-title outline-none">
                  {nameOf(stop.buildingId)}
                </h2>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="type-eyebrow text-status-error">
                Critical attack records ({stop.threats.length})
              </h3>
              <ul className="grid gap-2">
                {stop.threats.map((t) => {
                  const sid = THREAT_STORY[t.threatId]
                  const story = sid ? storyById(sid) : undefined
                  return (
                    <li
                      key={t.threatId}
                      className="rounded-xl border border-border bg-background p-2.5 text-sm"
                    >
                      <Link
                        to={threatsUrl(canonicalThreatIndustry(t.industry), t.threatId)}
                        className="font-semibold text-primary hover:underline"
                      >
                        {threatHeadline(t)}
                      </Link>
                      <p className="mt-1 text-foreground" data-tour-sentence>
                        {tourSentence(t)}
                      </p>
                      {!story && WHY_NO_STORY[t.threatId] && (
                        <p className="mt-1 text-xs text-fg2">{WHY_NO_STORY[t.threatId]}</p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-fg2">
                        <span>{THREAT_RECORD_TYPE_LABELS[getThreatRecordType(t)]}</span>
                        {story && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="gap-1"
                            onClick={() => onOpenStory(story)}
                          >
                            <Images className="h-3.5 w-3.5" aria-hidden />
                            See what happens
                          </Button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
              <TourStopStory
                stop={stop}
                placeName={nameOf(stop.buildingId)}
                openStory={onOpenStory}
              />
            </div>

            {stop.underway.length > 0 && (
              <div className="rounded-xl border border-border bg-background p-2.5 text-xs text-fg2">
                <span className="font-semibold text-foreground">Also on record here: </span>
                {stop.underway.map((u, idx) => (
                  <span key={u.threatId}>
                    {idx > 0 && ' · '}
                    <Link
                      to={threatsUrl(canonicalThreatIndustry(u.industry), u.threatId)}
                      className="text-primary hover:underline"
                    >
                      {threatHeadline(u)}
                    </Link>
                  </span>
                ))}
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
        <div className="flex items-center gap-2">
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
