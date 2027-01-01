// SPDX-License-Identifier: AGPL-3.0-only
// Phone World UX: hybrid illustrated Atlas default (Places) + opt-in 2D schematic city map (Map)
// + step-by-step Critical Threats Tour (Tour) + filterable Globe Sites & Routes directory (Sites).
// Lazily loaded by WorldView on phones (< 600px shorter side) so phones never download Three.js
// or the 4.2 MB globe.html iframe while keeping full URL deep-link parity with desktop.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ChoiceChips, RoleButton } from '@/components/grammar'
import { MobileSheet } from '@/components/Mobile/primitives/Sheet'
import { Button } from '@/components/ui/button'
import { PERSONAS } from '@/data/learningPersonas'
import { usePersonaStore } from '@/store/usePersonaStore'
import { logWorldBuildingOpened, logWorldStoryOpened } from '@/utils/analytics'
import {
  AiExplainer,
  BuildingPanel,
  QuantumExplainer,
  StoryViewer,
  UseCaseCard,
} from '../CityPanels'
import { ALL_BUILDINGS, CITY_BUILDINGS } from '../cityBuildings'
import { hasUnlistedProtocols } from '../cityLinks'
import type { MachineLink } from '../cityLayout'
import { storiesForBuilding, storiesForUseCase, storyById, type CityStory } from '../cityStories'
import { StoryStepContext } from '../storyStep'
import { GLOBE_EXAMPLE_SITE, globeLayersOf } from '../globeCrypto'
import { TOUR_END, stopInAddress } from '../cityTour'
import { useCityFacts } from '../useCityFacts'
import { WORLD_INTRO_TITLE, useWorldIntro } from '../useWorldIntro'
import { useWorldParams, WORLD_BREAK_MODES } from '../useWorldParams'
import { WorldIntroSheetBody } from '../WorldIntro'
import {
  QUANTUM_FOCUS_OPTIONS,
  isQuantumExposed,
  matchesQuantumFocus,
  type QuantumFocus,
} from '../worldCrypto'
import {
  FOCUS_MEANING,
  focusCountsInWords,
  focusCountsShort,
  isAttackFocus,
} from '../quantumFocusLevels'
import type { WorldSearchEntry } from '../worldSearch'
import { personaBuildingIds, roleDecisionForBuilding } from '../worldPersona'
import { MobileCityMap } from './MobileCityMap'
import { MobileWorldPlaces } from './MobileWorldPlaces'
import { MobileWorldSites } from './MobileWorldSites'
import { MobileWorldTour } from './MobileWorldTour'

type MobileWorldTab = 'places' | 'map' | 'tour' | 'sites'

const TABS: { id: MobileWorldTab; label: string }[] = [
  { id: 'places', label: 'Places' },
  { id: 'map', label: 'Map' },
  { id: 'tour', label: 'Tour' },
  { id: 'sites', label: 'Sites' },
]

export function MobileWorldView() {
  const {
    params,
    level,
    mode,
    setMode,
    quantumFocus,
    setQuantumFocus,
    activeBuildingId,
    activeUseCaseId,
    activeStoryId,
    storyStep,
    activeRoomId,
    highlightThreatId,
    rawTab,
    rawStop,
    rawRoom,
    sitesOf,
    rawCountry,
    rawSite,
    rawNear,
    rawVendor,
    rawLayer,
    go,
    selectBuilding,
    selectUseCase,
    selectStory,
    setPhonePlace,
    leaveTourFor,
  } = useWorldParams()

  const { useCases, casesOf, facts, nameOf } = useCityFacts()

  // The tab, the tour stop, the open service and the open story are all read from the address, so
  // reload, Back and shared links show the same thing.
  const tab: MobileWorldTab =
    !rawRoom && level === 'globe'
      ? 'sites'
      : (TABS.find((t) => t.id === rawTab && t.id !== 'sites')?.id ?? 'places')
  const useCaseId = activeUseCaseId
  const story = activeStoryId ? storyById(activeStoryId) : undefined
  const setStory = (s: CityStory) => selectStory(s.id)
  const [explainerOpen, setExplainerOpen] = useState(false)
  const [roleFilter, setRoleFilter] = useState(false)
  // The address names a stop by its building, so a saved link keeps its place when the tour changes.
  const tourPlace = stopInAddress(rawStop)
  const tourAt = facts.tourStops.findIndex((s) => s.buildingId === tourPlace)
  const tourIndex = tourPlace === TOUR_END ? facts.tourStops.length : Math.max(tourAt, 0)
  const setTourIndex = (i: number) =>
    setPhonePlace({ stop: i > 0 ? (facts.tourStops[i]?.buildingId ?? TOUR_END) : null })
  // A place that is no longer a stop opens by itself, not as another stop.
  const formerStop =
    tab === 'tour' &&
    tourPlace !== null &&
    tourPlace !== TOUR_END &&
    tourAt < 0 &&
    ALL_BUILDINGS.some((b) => b.id === tourPlace)
      ? tourPlace
      : null
  useEffect(() => {
    if (formerStop) leaveTourFor(formerStop)
  }, [formerStop, leaveTourFor])
  // As on the desktop, the tour shows its attacks in the quantum view, then gives back the view before it.
  const touring = tab === 'tour' && formerStop === null && tourIndex < facts.tourStops.length
  const modeBeforeTour = useRef<typeof mode | null>(null)
  const wasTouring = useRef(false)
  useEffect(() => {
    if (touring && !wasTouring.current) {
      modeBeforeTour.current = mode === 'quantum' ? null : mode
      if (mode !== 'quantum') setMode('quantum')
    } else if (!touring && wasTouring.current && modeBeforeTour.current && mode === 'quantum')
      setMode(modeBeforeTour.current)
    wasTouring.current = touring
    // Only the start and the end of the tour change the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touring])
  const intro = useWorldIntro(params, `${level}|${mode}|${activeBuildingId ?? ''}`)
  const startFromIntro = () => {
    intro.close()
    if (level === 'globe') go({ level: 'globe', site: GLOBE_EXAMPLE_SITE })
  }
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const roleLabel = selectedPersona ? PERSONAS[selectedPersona].label : null
  const roleBuildingSet = useMemo(
    () => (selectedPersona ? personaBuildingIds(selectedPersona, ALL_BUILDINGS, casesOf) : null),
    [selectedPersona, casesOf]
  )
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
    if (roleFilter && roleBuildingSet) sets.push(roleBuildingSet)
    if (sets.length === 0) return null
    const [first, ...rest] = sets
    if (rest.length === 0) return first
    return new Set([...first].filter((id) => rest.every((s) => s.has(id))))
  }, [mode, quantumFocus, casesOf, facts.threats, roleFilter, roleBuildingSet])

  // Analytics parity with desktop CityView
  useEffect(() => {
    if (activeBuildingId) logWorldBuildingOpened(activeBuildingId)
  }, [activeBuildingId])

  const storyId = story?.id
  useEffect(() => {
    if (storyId) logWorldStoryOpened(storyId)
  }, [storyId])

  const selected = activeBuildingId
    ? ALL_BUILDINGS.find((b) => b.id === activeBuildingId)
    : undefined
  const openCase = useCaseId ? useCases.get(useCaseId) : undefined

  const handleOpenBuilding = (id: string) => {
    setExplainerOpen(false)
    selectBuilding(id)
  }

  const handleOpenMachine = (machine: MachineLink) => {
    setExplainerOpen(false)
    go({ level: 'city', building: machine.buildingId, usecase: machine.useCaseId })
  }

  const handleOpenUseCase = (id: string | null) => {
    selectUseCase(id)
  }

  const handleCloseSheet = () => {
    selectBuilding(null)
  }

  const handleOpenSitesForBuilding = (buildingId: string) => {
    go({ level: 'globe', sites: buildingId })
  }

  const handleSelectTab = (next: MobileWorldTab) => {
    if (next === 'sites') {
      if (level !== 'globe') go({ level: 'globe' })
      return
    }
    // The first tab is the plain address.
    const named = next === 'places' ? null : next
    if (level === 'globe') go({ level: 'city', tab: named })
    else setPhonePlace({ tab: named })
  }

  /** Arrow keys, Home and End move along the tabs, as in any tab list. */
  const handleTabKey = (e: KeyboardEvent<HTMLElement>) => {
    const at = TABS.findIndex((t) => t.id === tab)
    const to = {
      ArrowRight: (at + 1) % TABS.length,
      ArrowLeft: (at + TABS.length - 1) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[e.key]
    if (to === undefined) return
    e.preventDefault()
    handleSelectTab(TABS[to].id)
    document.getElementById(`mobile-world-tab-${TABS[to].id}`)?.focus()
  }

  const handleOpenStoryResult = (entry: WorldSearchEntry) => {
    const found = storyById(entry.targetStoryId ?? '')
    if (!found || !entry.targetBuildingId) return
    if (found.kind !== 'other') setMode(found.kind)
    selectBuilding(entry.targetBuildingId)
    if (entry.targetUseCaseId) selectUseCase(entry.targetUseCaseId)
    selectStory(found.id)
  }

  const aboutWorld = () => {
    setExplainerOpen(false)
    intro.show()
  }

  const howItWorks = () => (mode === 'normal' ? intro.show() : setExplainerOpen(true))

  const takeTour = () => {
    intro.close()
    handleSelectTab('tour')
    setTourIndex(0)
  }

  const shareUrl = selected
    ? `/world?level=city&building=${selected.id}${useCaseId ? `&usecase=${encodeURIComponent(useCaseId)}` : ''}${mode !== 'normal' ? `&mode=${mode}` : ''}${mode === 'quantum' && quantumFocus !== 'all' ? `&focus=${quantumFocus}` : ''}`
    : undefined

  return (
    <div className="flex min-h-full flex-col bg-background" data-mobile-world>
      <h1 className="sr-only">World: the City and Real-World Sites</h1>

      {/* Compact sticky mobile controls */}
      <div className="sticky top-0 z-20 space-y-1.5 border-b border-border bg-card px-3 py-2">
        <ChoiceChips
          label="What if the cryptography breaks?"
          options={WORLD_BREAK_MODES.map((m) => ({ value: m.id, label: m.shortLabel }))}
          value={mode}
          onChange={(v) => setMode(v as typeof mode)}
          className="justify-between"
        />

        {/* The Map and the Tour keep this room for the City; they bring "How it works" themselves. */}
        {tab !== 'map' && tab !== 'tour' && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-fg2">
            {mode === 'normal' ? (
              <>
                <span>
                  <span className="font-semibold text-foreground">
                    Up to {facts.summary.exposedServices} of {facts.summary.totalServices} services
                  </span>{' '}
                  rely on public keys a quantum computer could break;{' '}
                  {facts.summary.productionPqcServices} already use post-quantum cryptography.
                </span>
                <span className="flex shrink-0 flex-col items-end">
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto min-h-touch px-1 py-0 text-xs font-bold"
                    onClick={intro.show}
                  >
                    How it works
                  </Button>
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto min-h-touch px-1 py-0 text-xs font-bold"
                    onClick={() => setMode('quantum')}
                  >
                    Try Quantum →
                  </Button>
                </span>
              </>
            ) : (
              <>
                <span>
                  {mode === 'ai'
                    ? 'AI gets around cryptography; it does not break its math.'
                    : isAttackFocus(quantumFocus)
                      ? focusCountsInWords(
                          quantumFocus,
                          facts.focusLevels[quantumFocus],
                          CITY_BUILDINGS.length
                        )
                      : quantumFocus === 'pqc'
                        ? FOCUS_MEANING.pqc
                        : `Up to ${facts.summary.exposedServices} of ${facts.summary.totalServices} services exposed · Places: Decrypt later, ${focusCountsShort(facts.focusLevels.hndl)} · Forge later, ${focusCountsShort(facts.focusLevels.hnfl)}.`}
                </span>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto min-h-touch shrink-0 px-1 py-0 text-xs font-bold"
                  onClick={() => setExplainerOpen(true)}
                >
                  How it works
                </Button>
              </>
            )}
          </div>
        )}

        {mode === 'quantum' && (tab === 'places' || tab === 'map') && (
          <ChoiceChips
            label="Filter quantum priority"
            options={QUANTUM_FOCUS_OPTIONS.map((o) => ({ value: o.id, label: o.shortLabel }))}
            value={quantumFocus}
            onChange={(v) => setQuantumFocus(v as QuantumFocus)}
            className="justify-between gap-1 [&_[role=radio]]:px-1.5 [&_[role=radio]]:tracking-tight"
          />
        )}

        <div role="tablist" aria-label="World views" className="grid grid-cols-4 gap-1">
          {TABS.map((t) => (
            <RoleButton
              key={t.id}
              id={`mobile-world-tab-${t.id}`}
              type="button"
              role="tab"
              dense
              emphasis={tab === t.id ? 'primary' : 'quiet'}
              aria-selected={tab === t.id}
              aria-controls={tab === t.id ? `mobile-world-panel-${t.id}` : undefined}
              tabIndex={tab === t.id ? 0 : -1}
              onKeyDown={handleTabKey}
              className="justify-center"
              onClick={() => handleSelectTab(t.id)}
            >
              {t.label}
            </RoleButton>
          ))}
        </div>
      </div>

      {/* Active tab panel */}
      <div
        id={`mobile-world-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`mobile-world-tab-${tab}`}
        className="flex-1"
      >
        {tab === 'places' && (
          <MobileWorldPlaces
            buildings={ALL_BUILDINGS}
            mode={mode}
            quantumFocus={quantumFocus}
            casesOf={casesOf}
            threats={facts.threats}
            highlightIds={highlightIds}
            roleLabel={roleLabel}
            roleFilter={roleFilter}
            onToggleRoleFilter={() => setRoleFilter((v) => !v)}
            onSelectBuilding={handleOpenBuilding}
            onOpenStory={handleOpenStoryResult}
          />
        )}

        {tab === 'map' && (
          <MobileCityMap
            buildings={ALL_BUILDINGS}
            links={facts.links}
            exposure={facts.exposure}
            mode={mode}
            focusLevels={
              mode === 'quantum' && isAttackFocus(quantumFocus)
                ? { focus: quantumFocus, sets: facts.focusLevels[quantumFocus] }
                : undefined
            }
            selectedId={activeBuildingId}
            highlightIds={highlightIds}
            onSelectBuilding={handleOpenBuilding}
            onSelectMachine={handleOpenMachine}
            onHowItWorks={howItWorks}
          />
        )}

        {tab === 'tour' && (
          <MobileWorldTour
            stops={facts.tourStops}
            buildings={ALL_BUILDINGS}
            nameOf={nameOf}
            leftOut={facts.tourLeftOut}
            untold={facts.tourUntold}
            exposure={facts.exposure}
            mode={mode}
            index={tourIndex}
            onChangeIndex={setTourIndex}
            onInspectBuilding={handleOpenBuilding}
            onOpenStory={setStory}
            onGoToMap={() => handleSelectTab('map')}
            onHowItWorks={intro.show}
          />
        )}

        {tab === 'sites' && (
          <MobileWorldSites
            mode={mode}
            sitesOf={sitesOf}
            country={rawCountry}
            vendor={rawVendor}
            site={rawSite}
            near={rawNear}
            layer={rawLayer}
            onSelectCountry={(nextCountry) =>
              nextCountry ? go({ level: 'globe', country: nextCountry }) : go({ level: 'globe' })
            }
            onClearSitesFilter={() => go({ level: 'globe' })}
            onOpenBuilding={(id) => go({ level: 'city', building: id, tab: null })}
            onOpenSite={(id) => go({ level: 'globe', site: id })}
          />
        )}
      </div>

      {/* Building & UseCase MobileSheet (large) */}
      <MobileSheet
        open={!!selected && !story}
        onClose={handleCloseSheet}
        title={selected?.name}
        large
        maxHeightClassName="max-h-[80dvh]"
        shareUrl={shareUrl}
        shareTitle={selected ? `World: ${selected.name}` : undefined}
        testId="mobile-world-building-sheet"
      >
        {selected && (
          <BuildingPanel
            embedded
            building={selected}
            cases={casesOf(selected)}
            broken={isQuantumExposed}
            threats={facts.threats.get(selected.id)!}
            highlightThreatId={highlightThreatId}
            initialRoomId={activeRoomId}
            links={facts.links}
            nameOf={nameOf}
            rolePrompt={roleDecisionForBuilding(
              selectedPersona,
              casesOf(selected),
              facts.threats.get(selected.id),
              facts.links.filter((l) => l.to === selected.id).length
            )}
            onSelectBuilding={handleOpenBuilding}
            certificateCount={facts.certificates}
            totalBuildings={CITY_BUILDINGS.length}
            unlisted={hasUnlistedProtocols(casesOf(selected))}
            mode={mode}
            quantumFocus={quantumFocus}
            onClearQuantumFocus={() => setQuantumFocus('all')}
            storiesFor={storiesForUseCase}
            buildingStories={storiesForBuilding(selected.id)}
            openUseCase={handleOpenUseCase}
            openStory={setStory}
            onOpenGlobe={
              globeLayersOf(selected.id).length
                ? () => handleOpenSitesForBuilding(selected.id)
                : undefined
            }
            onClose={handleCloseSheet}
          >
            {openCase ? (
              <UseCaseCard
                useCase={openCase}
                broken={isQuantumExposed(openCase)}
                mode={mode}
                stories={storiesForUseCase(openCase.useCaseId)}
                threats={facts.threats.get(selected.id)!}
                onBack={() => handleOpenUseCase(null)}
                openStory={setStory}
              />
            ) : undefined}
          </BuildingPanel>
        )}
      </MobileSheet>

      {/* First-visit card, reopened from "How it works" */}
      <MobileSheet
        open={intro.open && !selected && !story}
        onClose={intro.close}
        title={WORLD_INTRO_TITLE}
        maxHeightClassName="max-h-[74dvh]"
        testId="mobile-world-intro-sheet"
      >
        <WorldIntroSheetBody level={level} onSelect={startFromIntro} onTour={takeTour} />
      </MobileSheet>

      {/* Mode Explainer MobileSheet */}
      <MobileSheet
        open={explainerOpen && !selected && !story && mode !== 'normal'}
        onClose={() => setExplainerOpen(false)}
        title={mode === 'ai' ? 'AI-assisted attacks' : 'Quantum attacks'}
        maxHeightClassName="max-h-[74dvh]"
        testId="mobile-world-explainer-sheet"
      >
        {mode === 'quantum' && (
          <QuantumExplainer
            embedded
            onClose={() => setExplainerOpen(false)}
            onAboutWorld={aboutWorld}
          />
        )}
        {mode === 'ai' && (
          <AiExplainer embedded onClose={() => setExplainerOpen(false)} onAboutWorld={aboutWorld} />
        )}
      </MobileSheet>

      {/* Full-screen swipeable StoryViewer */}
      {story && (
        <StoryStepContext.Provider value={storyStep}>
          <StoryViewer
            key={story.id}
            fullScreen
            story={story}
            useCase={story.useCaseId ? useCases.get(story.useCaseId) : undefined}
            mode={mode}
            onClose={() => selectStory(null)}
            // The building's sheet is drawn anew: its place in the list keeps the focus meanwhile.
            returnFocus={() =>
              selected
                ? // On the whole map the numbered name is the place's button, not its number.
                  (document.querySelector<HTMLElement>(`[data-map-legend="${selected.id}"]`) ??
                  document.querySelector<HTMLElement>(
                    `[data-place="${selected.id}"], [data-map-building="${selected.id}"]`
                  ))
                : null
            }
          />
        </StoryStepContext.Provider>
      )}
    </div>
  )
}
