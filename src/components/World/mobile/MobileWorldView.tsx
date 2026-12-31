// SPDX-License-Identifier: AGPL-3.0-only
// Phone World UX: hybrid illustrated Atlas default (Places) + opt-in 2D schematic city map (Map)
// + step-by-step Critical Threats Tour (Tour) + filterable Globe Sites & Routes directory (Sites).
// Lazily loaded by WorldView on phones (< 600px shorter side) so phones never download Three.js
// or the 4.2 MB globe.html iframe while keeping full URL deep-link parity with desktop.
import { useEffect, useMemo, useState } from 'react'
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
import { storiesForBuilding, storiesForUseCase, type CityStory } from '../cityStories'
import { globeLayersOf } from '../globeCrypto'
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
    activeRoomId,
    highlightThreatId,
    rawRoom,
    sitesOf,
    rawCountry,
    rawSite,
    rawVendor,
    rawLayer,
    go,
    selectBuilding,
    selectUseCase,
  } = useWorldParams()

  const { useCases, casesOf, facts, nameOf } = useCityFacts()

  const [tab, setTab] = useState<MobileWorldTab>(() =>
    !rawRoom && level === 'globe' ? 'sites' : 'places'
  )
  const [useCaseId, setUseCaseId] = useState<string | null>(activeUseCaseId)
  const [story, setStory] = useState<CityStory | null>(null)
  const [explainerOpen, setExplainerOpen] = useState(false)
  const [roleFilter, setRoleFilter] = useState(false)
  const [tourIndex, setTourIndex] = useState(0)
  const intro = useWorldIntro(params, `${level}|${mode}|${activeBuildingId ?? ''}`)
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

  // Keep Sites tab synced if URL navigates to ?level=globe or ?sites=
  useEffect(() => {
    if (!rawRoom && level === 'globe') setTab('sites')
  }, [level, rawRoom])

  // Sync deep-linked use case when building or usecase param resolves
  useEffect(() => {
    setUseCaseId(activeUseCaseId)
  }, [activeUseCaseId, activeBuildingId])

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
    setUseCaseId(null)
    setExplainerOpen(false)
    selectBuilding(id)
  }

  const handleOpenMachine = (machine: MachineLink) => {
    setUseCaseId(machine.useCaseId)
    setExplainerOpen(false)
    go({ level: 'city', building: machine.buildingId, usecase: machine.useCaseId })
  }

  const handleOpenUseCase = (id: string | null) => {
    setUseCaseId(id)
    selectUseCase(id)
  }

  const handleCloseSheet = () => {
    setUseCaseId(null)
    selectBuilding(null)
  }

  const handleOpenSitesForBuilding = (buildingId: string) => {
    setUseCaseId(null)
    go({ level: 'globe', sites: buildingId })
    setTab('sites')
  }

  const handleSelectTab = (next: MobileWorldTab) => {
    setTab(next)
    if (next === 'sites' && level !== 'globe') {
      go({ level: 'globe' })
    } else if (next !== 'sites' && level === 'globe') {
      go({ level: 'city' })
    }
  }

  const aboutWorld = () => {
    setExplainerOpen(false)
    intro.show()
  }

  const takeTour = () => {
    intro.close()
    setTourIndex(0)
    handleSelectTab('tour')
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

        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-fg2">
          {mode === 'normal' ? (
            <>
              <span>
                <span className="font-semibold text-foreground">
                  {facts.summary.exposedServices}/{facts.summary.totalServices} services
                </span>{' '}
                use quantum-vulnerable public keys ({facts.summary.productionPqcServices} PQC).
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-xs font-bold"
                  onClick={intro.show}
                >
                  How it works
                </Button>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-xs font-bold"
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
                  : `${facts.summary.exposedServices}/${facts.summary.totalServices} exposed · ${facts.summary.hndlBuildings} Decrypt Later · ${facts.summary.hnflBuildings} Forge Later.`}
              </span>
              <Button
                type="button"
                variant="link"
                className="h-auto shrink-0 p-0 text-xs font-bold"
                onClick={() => setExplainerOpen(true)}
              >
                How it works
              </Button>
            </>
          )}
        </div>

        {mode === 'quantum' && (tab === 'places' || tab === 'map') && (
          <ChoiceChips
            label="Filter quantum priority"
            options={QUANTUM_FOCUS_OPTIONS.map((o) => ({ value: o.id, label: o.shortLabel }))}
            value={quantumFocus}
            onChange={(v) => setQuantumFocus(v as QuantumFocus)}
            className="justify-between"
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
              aria-controls={`mobile-world-panel-${t.id}`}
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
            casesOf={casesOf}
            threats={facts.threats}
            highlightIds={highlightIds}
            roleLabel={roleLabel}
            roleFilter={roleFilter}
            onToggleRoleFilter={() => setRoleFilter((v) => !v)}
            onSelectBuilding={handleOpenBuilding}
          />
        )}

        {tab === 'map' && (
          <MobileCityMap
            buildings={ALL_BUILDINGS}
            links={facts.links}
            exposure={facts.exposure}
            mode={mode}
            selectedId={activeBuildingId}
            highlightIds={highlightIds}
            onSelectBuilding={handleOpenBuilding}
            onSelectMachine={handleOpenMachine}
          />
        )}

        {tab === 'tour' && (
          <MobileWorldTour
            stops={facts.tourStops}
            buildings={ALL_BUILDINGS}
            nameOf={nameOf}
            leftOut={facts.tourLeftOut}
            exposure={facts.exposure}
            mode={mode}
            index={tourIndex}
            onChangeIndex={setTourIndex}
            onInspectBuilding={handleOpenBuilding}
            onOpenStory={setStory}
            onGoToMap={() => handleSelectTab('map')}
          />
        )}

        {tab === 'sites' && (
          <MobileWorldSites
            mode={mode}
            sitesOf={sitesOf}
            country={rawCountry}
            vendor={rawVendor}
            site={rawSite}
            layer={rawLayer}
            onSelectCountry={(nextCountry) =>
              nextCountry ? go({ level: 'globe', country: nextCountry }) : go({ level: 'globe' })
            }
            onClearSitesFilter={() => go({ level: 'globe' })}
            onOpenBuilding={(id) => {
              setTab('places')
              go({ level: 'city', building: id })
            }}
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
              selected.name,
              casesOf(selected),
              facts.threats.get(selected.id),
              facts.links.filter((l) => l.to === selected.id).length,
              casesOf(selected).filter(isQuantumExposed).length,
              selected.id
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
        <WorldIntroSheetBody onSelect={intro.close} onTour={takeTour} />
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
        <StoryViewer
          fullScreen
          story={story}
          useCase={story.useCaseId ? useCases.get(story.useCaseId) : undefined}
          mode={mode}
          onClose={() => setStory(null)}
        />
      )}
    </div>
  )
}
