// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { GraduationCap, Compass, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/common/PageHeader'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { usePersonaStore } from '@/store/usePersonaStore'
import { PERSONAS, PRACTICE_QUIZ_LABEL, type PersonaId } from '@/data/learningPersonas'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePersonaPathItems } from '../usePersonaPathItems'
import { WhereToStartTree } from '../WhereToStartTree'
import { MyPathView } from './MyPathView'
import { BrowseAllView } from './BrowseAllView'
import { parseFacets } from '@/data/learnFacets'
import { PERSONA_ORDER, TOTAL_MODULE_COUNT, TRACK_COUNT } from './learnRedesign.helpers'
import { MobileLearnScreen } from '@/components/Mobile/screens/MobileLearnScreen'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import { YourJourneyView } from '@/components/Journey/YourJourneyView'
import { FirstVisitPrompt } from '@/components/Journey/FirstVisitPrompt'
import { isFirstVisit } from '@/hooks/useJourney'
import { learnModeParam, setLearnModeParam } from '@/lib/learnModeParam'

/** 2026-08-02: 'guided' promoted from a separate `showRouter` toggle button
 *  into a real third mode, so the page offers one row of peers instead of a
 *  mode pair plus a floating toggle that rendered the same tree above them.
 *  Release 5 adds 'journey' (Your journey, objectives and steps kept on the
 *  device). 'path' is the persona's recommended order, now labelled
 *  "Recommended order" so it cannot be confused with Your journey; 'browse' is
 *  labelled "All modules". The stored ids and the ?mode= values are unchanged. */
type Mode = 'journey' | 'path' | 'browse' | 'guided'

/**
 * Redesigned /learn surface. Two modes anchored by a persistent persona lens:
 *  - My Path   → "what should I do next?" (persona journey, reused spine)
 *  - Browse all → "where's that one module?" (full catalog + Advanced tray)
 *
 * Everything is computed from the persona path + the module manifest. Replaces
 * the old five-mode Dashboard, retired at /learn/legacy (now redirects here).
 */
const MODE_BUTTONS: { id: Mode; label: string }[] = [
  { id: 'journey', label: 'Your journey' },
  { id: 'browse', label: 'All modules' },
  { id: 'path', label: 'Recommended order' },
  { id: 'guided', label: 'Guided routing' },
]

export const LearnRedesignView = () => {
  const navigate = useNavigate()
  const isMobileShell = useIsMobileShell()
  const [searchParams, setSearchParams] = useSearchParams()
  const deepLinkNice = searchParams.get('view') === 'nice'
  // ?track= presets the Browse catalog filter (restored from the legacy dashboard).
  const deepLinkTrack = searchParams.get('track') ?? undefined
  // ?stage= and ?area= name a stage or a NICE area (the targets of /go/STG:<n> and /go/NICE:<area>); either one opens Browse
  const deepLinkFacets = parseFacets(searchParams)
  const hasFacets = deepLinkFacets.stage !== null || deepLinkFacets.area !== null

  const isEmbed = useIsEmbedded()

  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const setPersona = usePersonaStore((s) => s.setPersona)

  // ?persona= presets the persona lens (restored from the legacy dashboard so
  // chatbot/corpus "learn as <role>" deep-links work again). Applied once.
  const personaHydratedRef = useRef(false)
  useEffect(() => {
    if (personaHydratedRef.current) return
    const p = searchParams.get('persona')
    if (p && (PERSONA_ORDER as readonly string[]).includes(p)) {
      personaHydratedRef.current = true
      setPersona(p as PersonaId)
    }
  }, [searchParams, setPersona])

  // First open defaults to "My Path" — the page's headline ("one guided path …
  // tuned to your role"). With no role yet, My Path shows the cold-start prompt to
  // pick a role; landing on the dense Browse catalog instead read as "off". The
  // ?mode= deep-link (mypath|browse|guided) opens that view; the legacy ?view=nice opens Browse.
  const [mode, setMode] = useState<Mode>(() => {
    const m = learnModeParam(searchParams)
    if (m === 'journey' || searchParams.get('view') === 'journey') return 'journey'
    if (m === 'browse') return 'browse'
    if (m === 'guided') return 'guided'
    if (m === 'mypath') return 'path'
    if (deepLinkNice || hasFacets) return 'browse'
    // Learn opens on Your journey; on a first visit (no role, objective or history) it opens on All modules.
    return isFirstVisit() ? 'browse' : 'journey'
  })
  // A link followed while this page is open (?mode=journey, ?view=journey, ?mode=browse ...) switches
  // the view. Adjusted during render, when the address changes, rather than in an effect.
  const modeParam = learnModeParam(searchParams)
  const viewParam = searchParams.get('view')
  const [seenLink, setSeenLink] = useState({ modeParam, viewParam })
  if (seenLink.modeParam !== modeParam || seenLink.viewParam !== viewParam) {
    setSeenLink({ modeParam, viewParam })
    const linked: Mode | null =
      modeParam === 'journey' || viewParam === 'journey'
        ? 'journey'
        : modeParam === 'browse'
          ? 'browse'
          : modeParam === 'guided'
            ? 'guided'
            : modeParam === 'mypath'
              ? 'path'
              : null
    if (linked && linked !== mode) setMode(linked)
  }

  // Toggle mode and reflect it in ?mode= so the active mode is shareable/
  // restorable. Skip the URL write when embedded (don't touch /simulation).
  const selectMode = useCallback(
    (next: Mode) => {
      setMode(next)
      if (isEmbed) return
      setSearchParams(
        (sp) => {
          const params = new URLSearchParams(sp)
          setLearnModeParam(params, next === 'path' ? 'mypath' : next)
          // The sub-view, objective and step belong to Your journey alone.
          if (next !== 'journey') {
            params.delete('jview')
            params.delete('objective')
            params.delete('step')
            params.delete('new')
          }
          if (params.get('view') === 'journey') params.delete('view')
          return params
        },
        { replace: true }
      )
    },
    [isEmbed, setSearchParams]
  )

  const pathSummary = usePersonaPathItems(selectedPersona)

  const metaLine = useMemo(() => {
    if (mode === 'journey') return 'Your objectives, steps and role map · kept on this device'
    if (mode === 'path' && selectedPersona && pathSummary) {
      const hours = Math.max(1, Math.round(pathSummary.estimatedMinutes / 60))
      return `${PERSONAS[selectedPersona].label} · ${pathSummary.moduleCount} modules · ~${hours}h`
    }
    return `${TOTAL_MODULE_COUNT} modules · ${TRACK_COUNT} tracks`
  }, [mode, selectedPersona, pathSummary])

  // Register this page's actions with the global top bar (page-action-strip
  // rollout, 2026-08-01) — the info/dataSource indicator renders there now,
  // not as a row on the page itself. Mirrors TimelineView.tsx's pattern.
  // Gated on `!isEmbed`, same as the PageHeader render below. The `actions`
  // Quiz button stays on PageHeader itself — it's out of scope for this
  // rollout (only dataSource/onExport/endorse/flag move to the store).
  useEffect(() => {
    if (isEmbed) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'Learn',
      dataSource: `${TOTAL_MODULE_COUNT} modules · ${TRACK_COUNT} tracks`,
    })
    return () => clearPageActions()
  }, [isEmbed])

  if (isMobileShell) return <MobileLearnScreen />

  return (
    <div className="space-y-4">
      {/* Header — shared PageHeader, identical to /compliance and every other
          data page (centered icon + title + description + one action cluster).
          The always-available Quiz entry rides in that cluster via `actions`
          rather than floating in a bespoke row. Suppressed when embedded. */}
      {!isEmbed && (
        <PageHeader
          icon={GraduationCap}
          title="Learn"
          description="One guided path through post-quantum cryptography — tuned to your role."
          testId="learn-page-header"
          // Quiz sits beside the description rather than in its own row — it is
          // this page's only action, so the row cost a full band of vertical
          // space for one button (2026-08-02).
          actionsInline
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/learn/quiz')}
              className="gap-1.5"
            >
              <ListChecks size={14} aria-hidden="true" />
              {PRACTICE_QUIZ_LABEL}
            </Button>
          }
        />
      )}

      {!isEmbed && <PersonaPageNote route="/learn" />}

      {/* Mode toggle — My Path / Browse all / Guided routing.
          The "Viewing as" persona row that used to sit above this was removed
          on 2026-08-02: persona selection already lives in the top bar, so this
          was a second control for the same state on the page most likely to be
          entered with a persona already chosen. Guided routing was NOT part of
          that duplication (it asks where to start, not who you are), so rather
          than being removed with the row it became the third mode here. */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center bg-muted/30 border border-border rounded-xl p-1">
          {MODE_BUTTONS.map(({ id, label }) => (
            <Button
              key={id}
              variant="ghost"
              size="sm"
              aria-pressed={mode === id}
              onClick={() => selectMode(id)}
              className={`text-xs rounded-lg min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 ${
                mode === id
                  ? 'bg-gradient-to-br from-primary to-accent text-background font-bold'
                  : 'text-muted-foreground'
              }`}
            >
              {id === 'guided' ? <Compass size={13} aria-hidden="true" /> : null}
              {label}
            </Button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">{metaLine}</span>
      </div>

      {/* Body */}
      {mode === 'journey' ? (
        <YourJourneyView />
      ) : mode === 'guided' ? (
        <WhereToStartTree defaultOpen />
      ) : mode === 'path' ? (
        selectedPersona ? (
          <MyPathView
            personaId={selectedPersona as PersonaId}
            onOpenCatalog={() => selectMode('browse')}
          />
        ) : (
          <div className="space-y-3">
            <div className="glass-panel flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 rounded-xl px-4 py-3 text-center">
              {/* "Pick a role above" until 2026-08-02, when the page-local
                  persona row was removed as a duplicate of the top bar's. The
                  role picker is still one click away, just no longer on this
                  page — so name where it actually is. */}
              <span className="text-sm text-muted-foreground">
                Pick a role in the top bar for a guided path — or
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => selectMode('browse')}
                className="min-h-[44px] md:min-h-0"
              >
                Browse all {TOTAL_MODULE_COUNT} modules
              </Button>
            </div>
            <WhereToStartTree defaultOpen />
          </div>
        )
      ) : (
        <>
          <FirstVisitPrompt />
          <BrowseAllView
            personaId={selectedPersona}
            initialNiceMode={deepLinkNice}
            initialTrack={deepLinkTrack}
          />
        </>
      )}
    </div>
  )
}
