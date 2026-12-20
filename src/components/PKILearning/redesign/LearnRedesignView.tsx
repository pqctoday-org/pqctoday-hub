// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { cn } from '@/lib/utils'
import { FacetPill, LensBar, PageHeader, PageTabBar, RoleButton } from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { usePersonaStore } from '@/store/usePersonaStore'
import { PERSONAS, PRACTICE_QUIZ_LABEL, type PersonaId } from '@/data/learningPersonas'
import { NICE_COMPETENCY_AREAS, type NiceProficiencyTier } from '@/data/niceFramework'
import { getNiceMapping } from '@/data/niceModuleMapping'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { MyPathView } from './MyPathView'
import { BrowseAllView } from './BrowseAllView'
import { RoleMapPage, JourneyPanelPage } from './JourneyPages'
import { LEARN_TABS, tabFromParams, type Tab } from './learnTabs'
import { PILOT_LEARN } from '@/data/pilotGrammarCopy'
import type { LearnFrame } from './learnFrame'
import { lessonHasFacets, parseFacets } from '@/data/learnFacets'
import { PERSONA_ORDER, TOTAL_MODULE_COUNT } from './learnRedesign.helpers'
import { useUpdatesCount } from '@/components/Journey/mountPoints'
import { isFirstVisit } from '@/hooks/useJourney'
import { learnModeParam, setLearnModeParam } from '@/lib/learnModeParam'

/**
 * The Learn page's five tabs (decision 85). Your path holds the stages, the Essentials / Full track
 * switch, the "Where do I start?" card and the objectives; Role map, My work and Updates are the
 * views that used to be sub-tabs of Your journey; All modules is the whole catalogue.
 *
 * The address keeps the keys older links use: `?mode=journey` (Your path, and with `jview=` the
 * journey's views), `?mode=browse` (All modules), `?mode=mypath` (Your path on a given track) and
 * `?mode=guided` (Your path with the "Where do I start?" card open).
 */

const TIER_LEVELS: Record<NiceProficiencyTier, number> = {
  awareness: 0,
  practitioner: 1,
  expert: 2,
}
const PROFICIENCY: { id: NiceProficiencyTier; label: string }[] = [
  { id: 'awareness', label: 'Awareness' },
  { id: 'practitioner', label: 'Practitioner' },
  { id: 'expert', label: 'Expert' },
]

export const LearnRedesignView = () => {
  const navigate = useNavigate()
  const isPhone = useIsMobileShell()
  const phoneGutter = usePhoneGutter(useIsEmbedded())
  const [searchParams, setSearchParams] = useSearchParams()
  const deepLinkNice = searchParams.get('view') === 'nice'
  // ?track= presets the catalogue's track filter (restored from the legacy dashboard).
  const deepLinkTrack = searchParams.get('track') ?? undefined
  const isEmbed = useIsEmbedded()

  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const setPersona = usePersonaStore((s) => s.setPersona)
  const forYou = usePersonaForYou('/learn')
  const updatesCount = useUpdatesCount()

  // ?persona= presets the role (restored from the legacy dashboard so chatbot and corpus
  // "learn as <role>" deep links work). Applied once.
  const personaHydratedRef = useRef(false)
  useEffect(() => {
    if (personaHydratedRef.current) return
    const p = searchParams.get('persona')
    if (p && (PERSONA_ORDER as readonly string[]).includes(p)) {
      personaHydratedRef.current = true
      setPersona(p as PersonaId)
    }
  }, [searchParams, setPersona])

  // Learn opens on Your path; on a first visit (no role, objective or history) it opens on All modules.
  // Decided once, so choosing a role on the first screen does not move the learner.
  const [opening] = useState<Tab>(() => (isFirstVisit() ? 'browse' : 'path'))
  // Embedded in the Simulation the address belongs to the simulation: the tab is kept here.
  const [embedTab, setEmbedTab] = useState<Tab>(() => tabFromParams(searchParams, opening))
  const tab: Tab = isEmbed ? embedTab : tabFromParams(searchParams, opening)

  const selectTab = useCallback(
    (next: Tab) => {
      if (isEmbed) {
        setEmbedTab(next)
        return
      }
      setSearchParams(
        (sp) => {
          const params = new URLSearchParams(sp)
          setLearnModeParam(params, next === 'browse' ? 'browse' : 'journey')
          if (next === 'path' || next === 'browse') params.delete('jview')
          else params.set('jview', next)
          // The track and the search words belong to All modules alone; the journey's own keys to the journey.
          if (next !== 'browse') {
            params.delete('track')
            params.delete('q')
          }
          if (next !== 'path') {
            params.delete('objective')
            params.delete('step')
            params.delete('new')
            params.delete('tier')
          }
          if (next !== 'role-map') params.delete('role')
          if (params.get('view') === 'journey') params.delete('view')
          return params
        },
        { replace: true }
      )
    },
    [isEmbed, setSearchParams]
  )

  // ── The lens ──────────────────────────────────────────────────────────────────
  const facets = parseFacets(searchParams)
  const profParam = searchParams.get('prof')
  const prof = PROFICIENCY.find((p) => p.id === profParam) ?? null
  const area = facets.area
  const roleNarrowing = Boolean(selectedPersona) && searchParams.get('prefs') !== 'off'
  const setParam = (key: string, value: string | null) =>
    setSearchParams(
      (sp) => {
        const next = new URLSearchParams(sp)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true }
    )
  const isVisible = useMemo(() => {
    const maxTier = prof ? TIER_LEVELS[prof.id] : null
    return (moduleId: string) => {
      if (maxTier !== null) {
        const m = getNiceMapping(moduleId)
        if (m && TIER_LEVELS[m.tier] > maxTier) return false
      }
      return lessonHasFacets(moduleId, { stage: null, area })
    }
  }, [prof, area])

  const roleDimension = {
    dimension: 'Role' as const,
    available: true,
    options: [],
    value: null,
    // The reader's chosen role narrows the path; the pill shows it, and "All roles" clears it (?prefs=off).
    control: (
      <FilterDropdown
        pill="Role"
        disabled={!selectedPersona}
        items={[
          { id: 'All', label: 'All roles' },
          ...(selectedPersona
            ? [{ id: selectedPersona, label: PERSONAS[selectedPersona].label }]
            : []),
        ]}
        selectedId={roleNarrowing && selectedPersona ? selectedPersona : 'All'}
        onSelect={(id) => setParam('prefs', id === 'All' ? 'off' : null)}
        defaultLabel="All roles"
        ariaLabel="Role"
      />
    ),
  }
  const isCuriousPersona = selectedPersona === 'curious'
  const lensBar = (
    <LensBar
      order={isCuriousPersona ? ['Role', 'Proficiency'] : ['Role', 'Proficiency', 'NICE area']}
      groupNotMapped
      dimensions={[
        ...(tab === 'path' ? [roleDimension] : []),
        {
          dimension: 'Proficiency',
          available: true,
          options: PROFICIENCY.map((p) => p.label),
          value: prof?.label ?? null,
        },
        ...(!isCuriousPersona
          ? [
              {
                dimension: 'NICE area' as const,
                available: true,
                options: Object.values(NICE_COMPETENCY_AREAS).map((a) => a.title),
                value: area ? NICE_COMPETENCY_AREAS[area].title : null,
              },
            ]
          : []),
        { dimension: 'Industry', available: false, options: [], value: null },
        { dimension: 'Geography', available: false, options: [], value: null },
      ]}
      onChange={(dimension, label) => {
        if (dimension === 'Proficiency')
          setParam('prof', PROFICIENCY.find((p) => p.label === label)?.id ?? null)
        else if (dimension === 'NICE area')
          setParam(
            'area',
            Object.values(NICE_COMPETENCY_AREAS).find((a) => a.title === label)?.id ?? null
          )
      }}
    />
  )
  const activeLens = (prof ? 1 : 0) + (area ? 1 : 0)
  const clearLens = () =>
    setSearchParams(
      (sp) => {
        const next = new URLSearchParams(sp)
        next.delete('prof')
        next.delete('area')
        return next
      },
      { replace: true }
    )

  // Register this page's actions with the global top bar. Gated on `!isEmbed`, like the header.
  useEffect(() => {
    if (isEmbed) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({ title: 'Learn' })
    return () => clearPageActions()
  }, [isEmbed])

  const tabs = LEARN_TABS.map((tab) => ({
    ...tab,
    count: tab.slug === 'updates' && updatesCount > 0 ? updatesCount : undefined,
  }))
  // A link to an objective, a step or the new-objective form opens the objectives section.
  const objectiveOpen =
    searchParams.has('objective') || searchParams.has('step') || searchParams.has('new')

  // The one filter row of the tabs that narrow a list. On a phone it is the Filters sheet button
  // (the lens sits in the sheet) beside the role pill; a tab with no list to narrow has none.
  const lensRow = isPhone ? (
    <div data-filter-part className="flex flex-wrap items-center gap-1.5">
      <FilterDrawer filterContent={lensBar} activeFilterCount={activeLens} onClearAll={clearLens} />
      {tab === 'path' && selectedPersona && roleNarrowing && (
        <FacetPill
          label={`Role: ${PERSONAS[selectedPersona].label}`}
          pressed
          onToggle={() => setParam('prefs', 'off')}
          title="Clear the role"
        />
      )}
    </div>
  ) : (
    lensBar
  )

  // My work leads with the reader's own progress, not with the catalogue's introduction and quiz.
  const header = isEmbed ? null : tab === 'my-work' ? (
    <PageHeader
      title="My work"
      titleClassName="page-title"
      summary="Your progress, saved notes and outputs in one place."
    />
  ) : (
    <PageHeader
      title="Learn"
      titleClassName="page-title"
      decision={PILOT_LEARN.decision}
      takeaway={PILOT_LEARN.takeaway}
      count={{ value: TOTAL_MODULE_COUNT, unit: 'modules' }}
      summary={`The catalog holds ${TOTAL_MODULE_COUNT} interactive modules.`}
      forYou={forYou}
      actions={
        <RoleButton emphasis="secondary" dense onClick={() => navigate('/learn/quiz')}>
          {PRACTICE_QUIZ_LABEL}
        </RoleButton>
      }
    />
  )
  const tabBar = (
    <PageTabBar
      label="Learn views"
      tabs={tabs}
      value={tab}
      onChange={(slug) => selectTab(slug as Tab)}
      tabId={(slug) => `learn-tab-${slug}`}
      panelId={(slug) => `learn-panel-${slug}`}
    />
  )
  const frame: LearnFrame = {
    header,
    tabs: tabBar,
    lensRow,
    lensBar,
    isPhone,
    activeLens,
    clearLens,
  }

  return (
    <div className={cn(phoneGutter)} data-testid="learn-page">
      <div role="tabpanel" id={`learn-panel-${tab}`} aria-labelledby={`learn-tab-${tab}`}>
        {tab === 'path' && (
          <MyPathView
            frame={frame}
            personaId={roleNarrowing && selectedPersona ? (selectedPersona as PersonaId) : null}
            onOpenCatalog={() => selectTab('browse')}
            isVisible={isVisible}
            objectiveOpen={objectiveOpen}
            guidedOpen={learnModeParam(searchParams) === 'guided'}
          />
        )}
        {tab === 'role-map' && <RoleMapPage frame={frame} />}
        {(tab === 'my-work' || tab === 'updates') && <JourneyPanelPage frame={frame} view={tab} />}
        {tab === 'browse' && (
          <BrowseAllView
            frame={frame}
            personaId={selectedPersona}
            initialNiceMode={deepLinkNice}
            initialTrack={deepLinkTrack}
            isVisible={isVisible}
          />
        )}
      </div>
    </div>
  )
}
