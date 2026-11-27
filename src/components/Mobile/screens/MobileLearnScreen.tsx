// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState } from 'react'
import { useSearchParams } from 'react-router'
import { PageHeader, PageTabBar, RoleButton } from '@/components/grammar'
import { TOTAL_MODULE_COUNT } from '@/components/PKILearning/redesign/learnRedesign.helpers'
import { usePersonaStore } from '@/store/usePersonaStore'
import type { PersonaId } from '@/data/learningPersonas'
import { MobileMyPathView } from './MobileMyPathView'
import { MobileBrowseAllView } from './MobileBrowseAllView'
import { MobileGuidedRoutingView } from './MobileGuidedRoutingView'
import { YourJourneyView } from '@/components/Journey/YourJourneyView'
import { FirstVisitPrompt } from '@/components/Journey/FirstVisitPrompt'
import { isFirstVisit } from '@/hooks/useJourney'
import { learnModeParam, setLearnModeParam } from '@/lib/learnModeParam'
import { MobileRoleSelection } from '../shell/MobileRoleSelection'
import { MobileWorkshopEntry } from '../shell/MobileWorkshopEntry'

/**
 * Handoff screen 2 — Learn. The same three views the desktop page offers: My Path (the role's
 * journey), Browse all (the whole module catalogue) and Guided (the "Where do I start?" router).
 * Owner decision D3 (2026-11-08): the catalogue and the guided flow are on the phone too; before
 * that the phone had My Path only, and a shared ?mode=browse or ?mode=guided link quietly opened
 * My Path instead.
 *
 * The view is kept in the address (`?mode=mypath|browse|guided`, written with replace), so links
 * work on both layouts and a link followed while this screen is open — for example one from the
 * chat assistant, `/learn?mode=browse&track=Protocols` — switches the view and the track chip.
 * Browse all keeps its own `track` and `q`; leaving it drops them.
 *
 * A link to the desktop's workforce (NICE) view, `?view=nice`, opens Browse all here with a note
 * that the workforce view is on the desktop site. The note shows only while Browse all is open.
 *
 * Still on the desktop site only, by decision: the workforce (NICE) view and the algorithm and
 * standard filters. A role is not needed for Browse all or Guided; My Path asks for one.
 */
type LearnMode = 'journey' | 'browse' | 'mypath' | 'guided'

const MODES: readonly LearnMode[] = ['journey', 'browse', 'mypath', 'guided']

/**
 * The view a link asks for. A valid `mode` wins. Without one, the desktop's workforce link
 * (`?view=nice`) opens Browse all, the catalogue it sits in on the phone; anything else opens
 * My Path, as before.
 */
function modeOf(
  raw: string | null,
  niceLink: boolean,
  facetLink: boolean,
  journeyLink: boolean,
  opening: LearnMode
): LearnMode {
  if ((MODES as readonly string[]).includes(raw ?? '')) return raw as LearnMode
  if (journeyLink) return 'journey'
  if (niceLink || facetLink) return 'browse'
  return opening
}

const TAB_LABELS: Record<LearnMode, string> = {
  journey: 'Your journey',
  browse: 'All modules',
  mypath: 'Recommended order',
  guided: 'Guided',
}

export function MobileLearnScreen() {
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const [roleSwitchOpen, setRoleSwitchOpen] = useState(false)
  const [params, setParams] = useSearchParams()
  const niceLink = params.get('view') === 'nice'
  // Learn opens on Your journey; on a first visit (no role, objective or history) it opens on All
  // modules. Decided once, so choosing a role on the first screen does not move the learner.
  const [opening] = useState<LearnMode>(() => (isFirstVisit() ? 'browse' : 'journey'))
  const mode = modeOf(
    learnModeParam(params),
    niceLink,
    params.has('stage') || params.has('area'),
    params.get('view') === 'journey',
    opening
  )
  const baseId = useId()
  const tabId = (m: string) => `${baseId}-tab-${m}`
  const panelId = (m: string) => `${baseId}-panel-${m}`

  const selectMode = (next: LearnMode) => {
    setParams(
      (prev) => {
        const out = new URLSearchParams(prev)
        setLearnModeParam(out, next)
        // The track and the search words belong to Browse all alone.
        if (next !== 'browse') {
          out.delete('track')
          out.delete('q')
        }
        // The sub-view, objective and step belong to Your journey alone.
        if (next !== 'journey') {
          out.delete('jview')
          out.delete('objective')
          out.delete('step')
          out.delete('new')
        }
        if (out.get('view') === 'journey') out.delete('view')
        return out
      },
      { replace: true }
    )
  }

  return (
    <div className="px-4 pb-4 pt-4">
      {/* The page's one level-one heading: the phone header title is plain text. */}
      <PageHeader
        title="Learn"
        titleClassName="page-title"
        count={{ value: TOTAL_MODULE_COUNT, unit: 'modules' }}
        className="mb-3"
      />
      {niceLink && mode === 'browse' && (
        <p
          data-testid="mobile-learn-nice-note"
          className="type-small mb-3 rounded-lg border border-border bg-card px-3 py-2 text-muted-foreground"
        >
          The workforce (NICE) view is on the desktop site. Here is the full module catalogue.
        </p>
      )}
      <PageTabBar
        label="Learn view"
        className="mb-4"
        tabs={MODES.map((m) => ({ slug: m, label: TAB_LABELS[m] }))}
        value={mode}
        onChange={(slug) => selectMode(slug as LearnMode)}
        tabId={tabId}
        panelId={panelId}
      />

      <div role="tabpanel" id={panelId(mode)} aria-labelledby={tabId(mode)}>
        {mode === 'journey' && <YourJourneyView />}
        {mode === 'mypath' && (
          <MyPathPanel
            selectedPersona={selectedPersona as PersonaId | null}
            onPickRole={() => setRoleSwitchOpen(true)}
          />
        )}
        {mode === 'browse' && (
          <>
            <FirstVisitPrompt />
            <MobileBrowseAllView />
          </>
        )}
        {mode === 'guided' && <MobileGuidedRoutingView />}
      </div>

      <p className="type-small mt-4 text-center text-muted-foreground">
        The workforce (NICE) view and the algorithm and standard filters are on the desktop site.
      </p>

      <MobileRoleSelection
        variant="switch"
        open={roleSwitchOpen}
        onClose={() => setRoleSwitchOpen(false)}
      />
    </div>
  )
}

function MyPathPanel({
  selectedPersona,
  onPickRole,
}: {
  selectedPersona: PersonaId | null
  onPickRole: () => void
}) {
  if (!selectedPersona) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-4 py-6 text-center">
        <p className="type-small text-muted-foreground">
          Pick a role for a guided path tuned to you.
        </p>
        <RoleButton emphasis="primary" onClick={onPickRole}>
          Pick a role
        </RoleButton>
      </div>
    )
  }
  return (
    <>
      <MobileMyPathView persona={selectedPersona} />
      {/* Guided workshop was reachable only from Home (2026-08-24 audit R4.5) — invisible from
          the education hub itself. Same self-gating entry Home already renders (idle/paused
          states only; nothing while running, since the dock owns that). */}
      <div className="mt-4 border-t border-border pt-4">
        <MobileWorkshopEntry />
      </div>
    </>
  )
}
