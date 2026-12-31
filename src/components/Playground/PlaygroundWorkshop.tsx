// SPDX-License-Identifier: AGPL-3.0-only
import {
  playgroundCatalogueHeading,
  playgroundScopeDescription,
} from './PlaygroundCatalogueFallback'
import { PythonWorkbenchLink } from '@/components/ui/PythonWorkbenchLink'
//
// Crypto Lab Workbench — the /playground page.
//
// An app-like two-pane layout: a persistent sidebar (domain categories + a
// single "Viewing as" role selector + My tools + a Sandbox runtime toggle) and
// a main pane with one search field, difficulty chips, an Overview landing, a
// per-category grid, and a tool-detail modal. Replaces the previous monolith
// that stacked seven overlapping ways to organise the same tools.
//
// Sandbox model: "runs in a Docker container" is a cross-cutting *facet*
// (WorkshopTool.sandbox), not a category. Scenarios live in their real domain,
// carry a "Sandbox" badge, and render locked (dimmed) until the runtime probe
// reports the container reachable. Access is gated via useSandboxStore.
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { playgroundReturnState, usePlaygroundCatalogState } from '@/hooks/usePlaygroundCatalogState'
import { ArrowRight, Container, ExternalLink, RefreshCw, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '../ui/button'
import {
  WORKSHOP_TOOLS,
  type WorkshopTool,
  type WorkshopCategory,
  type ToolDifficulty,
} from './workshopRegistry'
import {
  SIDEBAR_CATEGORIES,
  indexCategoryDescription,
  indexCategoryFromParam,
  indexCategoryName,
  indexCategoryOf,
  roleLabel,
  PERSONA_CHIP_LABEL,
  FEATURE_PLAYGROUNDS,
  FULL_PLAYGROUNDS,
  featurePlaygroundsFor,
  SANDBOX_ACCESS_URL,
} from './cryptoLabMeta'
import { playgroundToolsForRole } from '@/data/roleTools'
import { playgroundJourneyFor } from '@/data/playgroundRoleJourneys'
import type { PersonaId } from '@/data/personaIds'
import {
  runFor,
  isEnvironmentTool,
  SUBGROUPS,
  subGroupFor,
  OTHER_GROUP,
  VERBS,
  VALID_VERB_IDS,
  verbsFor,
  expandSearchQuery,
  type VerbId,
} from './cryptoLabTaxonomy'
import { CommandPalette } from './CommandPalette'
import { ExecutiveRedirectBanner } from '../common/ExecutiveRedirectBanner'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import {
  useDeviceCapabilities,
  unmetRequirements,
  toolFitness,
  REQUIREMENT_LABELS,
} from '@/hooks/useDeviceCapabilities'
import { useIsBelowLgViewport } from '@/hooks/useIsBelowLgViewport'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { useSandboxStore, isSandboxAvailable } from '@/store/useSandboxStore'
import { logEvent, personaLabel } from '@/utils/analytics'
import { SimplifiedViewNotice } from '../common/SimplifiedViewNotice'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import {
  CardGrid,
  Chip,
  EmptyState,
  Expander,
  FacetColumn,
  type FacetColumnGroup,
  FacetPill,
  HowItRunsChip,
  InlineCodeText,
  FilterRow,
  LearningFrame,
  LensBar,
  ListFooter,
  ListPage,
  NextAction,
  NoticeLine,
  PageHeader,
  RoleButton,
  StatTiles,
  type StatTile,
  verbLabel,
  type GridCard,
  type ShapeSection,
} from '@/components/grammar'
import { playgroundToolMeta } from './toolFrame/toolMeta'
import { SANDBOX_SCENARIOS, type SandboxScenario } from '@/data/sandboxScenarios'
import { additionalEvidenceLabels, evidenceForTool } from './toolEvidence'
import { playgroundIndexCounts } from './indexCounts'
import { PILOT_PLAYGROUND } from '@/data/pilotGrammarCopy'

function SandboxScenarioWorkflowExpander({ scenario }: { scenario: SandboxScenario }) {
  const [open, setOpen] = useState(false)
  return (
    <Expander
      title="View scenario workflow"
      compact
      open={open}
      onOpenChange={setOpen}
      className="mt-1 border-b-0 pt-0.5"
    >
      {open && (
        <div className="space-y-1.5 pt-1 type-small text-muted-foreground">
          <p className="text-foreground/90">
            <InlineCodeText text={scenario.useCase} />
          </p>
          <p>
            <strong className="text-foreground">Container tool:</strong> {scenario.tool.name}
          </p>
          <p>
            <strong className="text-foreground">What running locally establishes:</strong> Executes
            the real container workflow above in an isolated Docker runtime; this browser preview
            documents the scenario scope only and does not run live cryptography or capture output.
          </p>
        </div>
      )}
    </Expander>
  )
}

// ---------------------------------------------------------------------------
// Constants & small style maps
// ---------------------------------------------------------------------------

// The counts on the page come from the route table and the registry (indexCounts.ts): one tool
// count, split into browser and sandbox, and the full playgrounds counted beside it.
const {
  tools: GRID_TOOL_COUNT,
  inBrowser: BROWSER_TOOL_COUNT,
  sandbox: SANDBOX_COUNT,
  fullPlaygrounds: FULL_PLAYGROUND_COUNT,
} = playgroundIndexCounts()

/**
 * One line explaining the three numbers a role sees on the overview: every
 * tool in the grid, the ready in-browser tools whose registry tags name the
 * role (the same count the role's Home board shows), and the picks to start
 * with. Exported for tests.
 */
export function playgroundCountsLine(
  total: number,
  tagged: number,
  role: PersonaId,
  toStart: number,
  picksFeaturedAbove = false
): string {
  // When the picks are already the featured cards above, they are not "to start" in a list below.
  const picks = picksFeaturedAbove ? `${toStart} featured above` : `${toStart} to start`
  // eslint-disable-next-line security/detect-object-injection -- role is the typed PersonaId union
  return `${total} tools · ${tagged} tagged for ${PERSONA_CHIP_LABEL[role]} · ${picks}`
}

const ALL_PLAYGROUND_ROUTES = Array.from(
  new Map(
    [
      ...FEATURE_PLAYGROUNDS.map(({ to, title }) => [to, { to, title }] as const),
      // The KMIP environment tool redirects to /playground/cacp, which the
      // feature list already holds — count that page once.
      ...WORKSHOP_TOOLS.filter((t) => !isEnvironmentTool(t.id)).map(
        ({ id, name }) => [`/playground/${id}`, { to: `/playground/${id}`, title: name }] as const
      ),
    ].map(([to, route]) => [to, route])
  ).values()
)

type DifficultyValue = 'All' | ToolDifficulty
const DIFFICULTY_CHIPS: { value: DifficultyValue; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

type RunValue = 'all' | 'browser' | 'sandbox'
const RUN_CHIPS: { value: RunValue; label: string; icon?: React.ElementType }[] = [
  { value: 'all', label: 'All' },
  { value: 'browser', label: 'In-browser', icon: Zap },
  { value: 'sandbox', label: 'Sandbox', icon: Container },
]

const DIFFICULTY_LABEL: Record<ToolDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

/** The How it runs word of a full playground, from its route. */
const howItRunsOfRoute = (to: string) =>
  playgroundToolMeta(to.replace(/^\/playground\//, ''))?.howItRuns

// `mytools` and `overview` are pseudo-nav targets alongside the real categories.
type NavTarget = 'overview' | 'mytools' | (string & {})

// ---------------------------------------------------------------------------
// Presentational atoms
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Sidebar Sandbox-runtime toggle
// ---------------------------------------------------------------------------
//
// "Runs in a container" is real, access-gated state — it can't be faked on.
// Clicking probes the runtime; while it checks, the switch shows a checking
// state; if it can't connect, an access panel (request access + retry) drops
// so a click always produces a visible, explanatory response.
const SandboxRuntimeToggle: React.FC = () => {
  const status = useSandboxStore((s) => s.status)
  const probe = useSandboxStore((s) => s.probe)
  const disable = useSandboxStore((s) => s.disable)
  const setLocalSandboxEnabled = useSandboxStore((s) => s.setLocalSandboxEnabled)
  const runtimeOn = isSandboxAvailable(status)
  const [open, setOpen] = useState(false)
  const wrapperRef = React.useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onEsc)
    }
  }, [open])

  const handleClick = () => {
    if (status === 'checking') return
    if (runtimeOn) {
      // On → turn it off (sandbox scenarios re-lock/dim in place).
      disable()
      setOpen(false)
      return
    }
    // Off → explicit user opt-in to probe the local/configured sandbox runtime;
    // reveal the access path if it can't connect.
    setLocalSandboxEnabled(true)
    void probe()
    setOpen(true)
  }

  const hint = runtimeOn
    ? `Runtime active · ${SANDBOX_COUNT} sandbox scenarios unlocked`
    : status === 'checking'
      ? 'Checking sandbox…'
      : `Off · ${SANDBOX_COUNT} Docker scenarios locked`

  // Solid, contrasting switch (knob colour differs from the track in both themes).
  const trackClass = runtimeOn
    ? 'bg-status-success'
    : status === 'checking'
      ? 'bg-status-warning'
      : 'bg-muted-foreground/40'

  return (
    <div ref={wrapperRef} className="relative">
      <Button
        variant="ghost"
        onClick={handleClick}
        aria-pressed={runtimeOn}
        aria-expanded={open}
        className="h-auto w-full justify-between rounded-lg px-2.5 py-2 type-small font-normal text-foreground/80 hover:bg-muted/40"
      >
        <span>Sandbox runtime</span>
        <span
          className={cn(
            'relative inline-block h-[18px] w-8 rounded-full transition-colors',
            trackClass
          )}
          aria-hidden="true"
        >
          <span
            className={cn(
              'absolute top-0.5 h-3.5 w-3.5 rounded-full bg-foreground transition-all',
              runtimeOn ? 'right-0.5' : 'left-0.5',
              status === 'checking' && 'text-primary'
            )}
          />
        </span>
      </Button>
      <p className="px-2.5 pt-1 type-small leading-snug text-muted-foreground">{hint}</p>
      {open && !runtimeOn && (
        <div
          role="dialog"
          aria-label="Sandbox access"
          className="glass-panel rounded-2xl absolute bottom-full left-0 right-0 z-40 mb-2 space-y-2 p-3"
        >
          <div className="flex items-start gap-2">
            <Container className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="type-small font-semibold text-foreground">Container access required</p>
              <p className="mt-0.5 type-small leading-relaxed text-muted-foreground">
                Sandbox scenarios run in isolated Docker containers hosted by PQC Today. File a
                request to have your environment provisioned.
              </p>
            </div>
          </div>
          <a
            href={SANDBOX_ACCESS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1.5 type-small font-medium text-foreground hover:bg-primary/20"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Request sandbox access
          </a>
          <Button
            variant="ghost"
            onClick={() => void probe()}
            disabled={status === 'checking'}
            className="w-full justify-center gap-1.5 rounded-lg px-2.5 py-1.5 type-small text-muted-foreground hover:text-foreground"
          >
            <RefreshCw
              className={cn('h-3 w-3', status === 'checking' && 'animate-spin')}
              aria-hidden="true"
            />
            Retry probe
          </Button>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export const PlaygroundWorkshop = () => {
  const navigate = useNavigate()
  const isMobileShell = useIsMobileShell()
  const phoneGutter = usePhoneGutter()
  const {
    params: searchParams,
    setParams: setSearchParams,
    setFilter,
  } = usePlaygroundCatalogState()

  // Older links open a tool as /playground?tool=<id>. The catalog never read
  // that parameter, so those links landed on the overview with nothing
  // selected. Send a known tool id to its own page, keeping any other
  // parameters (for example ?step=), and replace the history entry so Back
  // still works.
  const toolParam = searchParams.get('tool')
  useEffect(() => {
    if (!toolParam || !WORKSHOP_TOOLS.some((t) => t.id === toolParam)) return
    const rest = new URLSearchParams(searchParams)
    rest.delete('tool')
    const query = rest.toString()
    navigate(`/playground/${toolParam}${query ? `?${query}` : ''}`, { replace: true })
  }, [toolParam, searchParams, navigate])

  // Role — backed by the shared persona store (mirrors Learn). Read-only here:
  // the global top-bar role switcher is the single write control (Phase 0.2).
  const role = usePersonaStore((s) => s.selectedPersona)

  // Bookmarks — backed by the shared bookmark store ("My tools").
  const myPlaygroundTools = useBookmarkStore((s) => s.myPlaygroundTools)
  const toggleBookmark = useBookmarkStore((s) => s.toggleMyPlaygroundTool)

  // Sandbox runtime. It stays idle until the visitor explicitly asks to
  // connect; opening the public Playground must never probe localhost or any
  // other private address.
  const sandboxStatus = useSandboxStore((s) => s.status)
  const probe = useSandboxStore((s) => s.probe)
  const runtimeOn = isSandboxAvailable(sandboxStatus)

  // Local UI state.
  const searchText = searchParams.get('q') ?? ''
  const setSearchText = (value: string) => setFilter('q', value)
  // The tools tagged for the role beyond the few picks shown first (overview only).
  const [showAllForRole, setShowAllForRole] = useState(false)
  const difficulty =
    DIFFICULTY_CHIPS.find(({ value }) => value === searchParams.get('difficulty'))?.value ?? 'All'
  const setDifficulty = (value: DifficultyValue) =>
    setFilter('difficulty', value === 'All' ? null : value)
  const caps = useDeviceCapabilities()
  const isBelowLg = useIsBelowLgViewport()
  // WS8c (2026-08-07): the device-fitness badge and modal explanation already
  // shipped (WS8) — this is the filter itself, the piece the plan flagged as
  // still missing. Default follows the plan's own spec: off on desktop (a
  // wide-screen visitor is rarely capability-constrained and defaulting on
  // would silently hide tools for no reason), on below `lg` (the viewport
  // where a real capability mismatch — Safari/Firefox missing SAB, mainly —
  // is actually common). A one-time default, not a live viewport tracker: a
  // visitor's own toggle should not be overridden by a later resize.
  const [defaultRunsHereOnly] = useState(isBelowLg)
  const runsParam = searchParams.get('runs')
  const runsHereOnly = runsParam === '1' || (runsParam !== '0' && defaultRunsHereOnly)
  const setRunsHereOnly = (value: boolean) => setFilter('runs', value ? '1' : '0')
  // WS6a-bis (2026-08-02): default to the browser catalogue. `WORKSHOP_TOOLS`
  // includes 24 Docker sandbox scenarios (workshopRegistry.tsx pushes them in),
  // so an 'all' default meant ~41% of the cards a visitor scrolled could not be
  // executed in the browser at all — a discoverability tax on the 34 that can.
  // The Sandbox/All chips are one click away and `hiddenSandboxInCategory`
  // below keeps the hidden count visible, so breadth is never concealed.
  const runFilter =
    RUN_CHIPS.find(({ value }) => value === searchParams.get('runtime'))?.value ?? 'browser'
  const setRunFilter = (value: RunValue) => setFilter('runtime', value === 'browser' ? null : value)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [listShown, setListShown] = useState(25)

  // Command palette shortcuts: ⌘K / Ctrl-K always toggles; `/` opens it only
  // when the user isn't typing in a field (so it never hijacks the search box).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
        return
      }
      if (e.key === '/' && !paletteOpen) {
        const el = document.activeElement as HTMLElement | null
        const typing =
          !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
        if (!typing) {
          e.preventDefault()
          setPaletteOpen(true)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paletteOpen])

  // Active nav target lives in the URL (?cat=) so it is shareable.
  // An older `?cat=Digital Identity` link lands on the category that now holds that tool.
  const navParam = searchParams.get('cat')
  const activeNav: NavTarget =
    navParam === 'mytools' ? navParam : (indexCategoryFromParam(navParam) ?? 'overview')
  const setActiveNav = useCallback(
    (target: NavTarget) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (target === 'overview') next.delete('cat')
          else next.set('cat', target)
          next.delete('group') // sub-theme is per-category; reset on nav change
          next.delete('verb') // leaving the intent view
          next.delete('q')
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  // Intent ("I want to…") view lives in ?verb= (shareable, cross-category).
  const verbParam = searchParams.get('verb')
  const activeVerb: VerbId | null =
    verbParam && VALID_VERB_IDS.has(verbParam as VerbId) ? (verbParam as VerbId) : null
  const setActiveVerb = useCallback(
    (verb: VerbId | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (verb) {
            next.set('verb', verb)
            next.delete('cat') // intent spans categories
            next.delete('group')
          } else {
            next.delete('verb')
          }
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  // Active sub-theme within a category lives in ?group= (shareable).
  const activeSubGroup = searchParams.get('group')
  const setActiveSubGroup = useCallback(
    (label: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (label) next.set('group', label)
          else next.delete('group')
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const trimmedSearch = searchText.trim()
  const searchActive = trimmedSearch.length > 0
  const isLocked = useCallback((t: WorkshopTool) => !!t.sandbox && !runtimeOn, [runtimeOn])
  const isRecommended = useCallback(
    (t: WorkshopTool) => !!role && t.recommendedPersonas.includes(role),
    [role]
  )

  // Tool universe feeding search, categories and counts (nav narrows further):
  //  • environments have their own marquee cards outside search
  //  • sandbox scenarios stay IN the grid while the runtime is off — they render
  //    dimmed/locked (via `isLocked`) rather than disappearing (Phase 9.4)
  //  • the run-context + difficulty filters narrow what remains
  const visibleTools = useMemo(() => {
    let base = WORKSHOP_TOOLS.filter((t) => searchActive || !isEnvironmentTool(t.id))
    if (runFilter !== 'all') base = base.filter((t) => runFor(t) === runFilter)
    if (difficulty !== 'All') base = base.filter((t) => t.difficulty === difficulty)
    // WS8c: sandbox scenarios keep their own separate lock/dim treatment
    // (isLocked, above) — device fitness is a browser-tool-only concept, same
    // scope as the per-card DeviceUnmetBadge (`!tool.sandbox && unmet...`).
    if (runsHereOnly) {
      base = base.filter((t) => t.sandbox || toolFitness(t.requires, caps) === 'runs')
    }
    return base
  }, [difficulty, runFilter, runsHereOnly, caps, searchActive])

  // Stable sort: recommended-for-role first, locked sandbox scenarios last.
  const sortTools = useCallback(
    (tools: WorkshopTool[]) => {
      const score = (t: WorkshopTool) => (isLocked(t) ? 2 : isRecommended(t) ? 0 : 1)
      return [...tools].sort((a, b) => score(a) - score(b))
    },
    [isLocked, isRecommended]
  )

  // Per-category counts for the sidebar (respect the difficulty filter).
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const cat of SIDEBAR_CATEGORIES) {
      // eslint-disable-next-line security/detect-object-injection -- `cat` is a known WorkshopCategory
      counts[cat] = visibleTools.filter((t) => indexCategoryOf(t.category) === cat).length
    }
    return counts
  }, [visibleTools])

  // Search matches name + description + algorithms + keywords + category, after
  // expanding the query through SEARCH_SYNONYMS.
  //
  // Why the expansion exists: the registry writes this domain's central idea
  // inconsistently — "pqc" matched 12 of 34 native tools while "post-quantum",
  // spelled out, matched 2. A visitor who types the site's own subject in full
  // saw almost nothing. Fixing that by pasting both spellings into ~30 keyword
  // arrays would work once and rot the first time a tool is added, so the
  // synonym lives here instead, where every tool gets it for free.
  const searchResults = useMemo(() => {
    if (!searchActive) return []
    const q = trimmedSearch.toLowerCase()
    const queries = expandSearchQuery(q)
    const hit = (hay: string) => queries.some((term) => hay.includes(term))
    return sortTools(
      visibleTools.filter(
        (t) =>
          hit(t.name.toLowerCase()) ||
          hit(t.description.toLowerCase()) ||
          t.algorithms.some((a) => hit(a.toLowerCase())) ||
          t.keywords.some((k) => hit(k)) ||
          hit(t.category.toLowerCase())
      )
    )
  }, [searchActive, trimmedSearch, visibleTools, sortTools])

  // Include the standalone Full Playgrounds in catalog search so queries like
  // "KAT", "ACVP", "validation", "PKCS#11", "KMIP", or "Wycheproof" surface
  // the corresponding workbench instead of 0 tools.
  const searchFullPlaygrounds = useMemo(() => {
    if (!searchActive) return []
    const q = trimmedSearch.toLowerCase()
    const queries = expandSearchQuery(q)
    const hit = (hay: string) => queries.some((term) => hay.includes(term))
    return FULL_PLAYGROUNDS.filter((item) => {
      if (runFilter === 'sandbox' && !item.requiresLocalSandbox) return false
      return (
        hit(item.title.toLowerCase()) ||
        hit(item.description.toLowerCase()) ||
        hit(item.tag.toLowerCase()) ||
        (item.keywords?.some((k) => hit(k.toLowerCase())) ?? false)
      )
    })
  }, [searchActive, trimmedSearch, runFilter])

  const myTools = useMemo(
    () => sortTools(visibleTools.filter((t) => myPlaygroundTools.includes(t.id))),
    [visibleTools, myPlaygroundTools, sortTools]
  )

  const categoryTools = useMemo(() => {
    if (activeNav === 'overview' || activeNav === 'mytools') return []
    return sortTools(visibleTools.filter((t) => indexCategoryOf(t.category) === activeNav))
  }, [activeNav, visibleTools, sortTools])

  // Intent view: every visible tool tagged with the active verb.
  const intentTools = useMemo(
    () =>
      activeVerb ? sortTools(visibleTools.filter((t) => verbsFor(t.id).includes(activeVerb))) : [],
    [activeVerb, visibleTools, sortTools]
  )

  // The command palette is a global finder: locked sandbox tools stay searchable
  // (consistent with "dim, not hide") so a user can find one and see why it's
  // locked; independent of the difficulty / run-context chips.
  const paletteUniverse = useMemo(() => WORKSHOP_TOOLS.filter((t) => !isEnvironmentTool(t.id)), [])

  // Per-verb counts for the overview "I want to…" row (respect active filters).
  const verbCounts = useMemo(() => {
    const counts = new Map<VerbId, number>(VERBS.map((v) => [v.id, 0]))
    for (const t of visibleTools) {
      for (const v of verbsFor(t.id)) counts.set(v, (counts.get(v) ?? 0) + 1)
    }
    return counts
  }, [visibleTools])

  const roleJourney = role ? playgroundJourneyFor(role) : null

  // One canonical role journey drives this pool, the marquee and role boards.
  // Executive and GRC intentionally stop after two demonstrations and exit to
  // Learn; technical roles receive three ordered browser exercises.
  const rolePicks = useMemo(() => {
    if (!role || !roleJourney) {
      return sortTools(
        visibleTools.filter((t) => t.difficulty === 'beginner' && !isLocked(t))
      ).slice(0, 3)
    }
    return roleJourney.toolIds.flatMap((id) => {
      const tool = visibleTools.find((candidate) => candidate.id === id)
      return tool && !isLocked(tool) ? [tool] : []
    })
  }, [role, roleJourney, visibleTools, isLocked, sortTools])

  // The marquee above already shows the role's picks as cards, so the Recommended grid and the
  // "other tools" list do not repeat them.
  const marqueeRoutes = useMemo(
    () => new Set(featurePlaygroundsFor(role).map((item) => item.to)),
    [role]
  )
  const recommendedPool = useMemo(
    () => (role ? rolePicks.filter((t) => !marqueeRoutes.has(`/playground/${t.id}`)) : rolePicks),
    [role, rolePicks, marqueeRoutes]
  )
  // Every pick is already a featured card above: nothing is left for the Recommended grid, so the
  // heading and the count line must describe what follows instead (the other tagged tools, or
  // nothing when the role has none).
  const picksFeaturedAbove = role !== null && rolePicks.length > 0 && recommendedPool.length === 0

  // The role-tagged tools the picks above do not show, in the role journey's order. Respects the
  // difficulty and run filters, like the picks do.
  const roleTaggedRest = useMemo(() => {
    if (!role) return []
    const shown = new Set(rolePicks.map((t) => t.id))
    const visible = new Set(visibleTools.map((t) => t.id))
    return playgroundToolsForRole(role).filter(
      (t) => visible.has(t.id) && !shown.has(t.id) && !marqueeRoutes.has(`/playground/${t.id}`)
    )
  }, [role, rolePicks, marqueeRoutes, visibleTools])

  // ── Actions ──────────────────────────────────────────────────────────────
  const openTool = useCallback(
    (tool: WorkshopTool) => {
      logEvent('Playground', 'Tool Open', personaLabel(tool.id))
      navigate(`/playground/${tool.id}`, { state: playgroundReturnState(searchParams, tool.id) })
    },
    [navigate, searchParams]
  )

  const startRuntime = useCallback(() => {
    void probe()
  }, [probe])

  // Sandbox scenarios in the active category that render locked/dimmed because
  // the runtime is off (they unlock in place once connected — they were never
  // removed from the grid, see `visibleTools` above).
  const lockedSandboxInCategory = useMemo(() => {
    if (runtimeOn || activeNav === 'overview' || activeNav === 'mytools') return 0
    // Only meaningful while sandbox cards are actually rendered — when the run
    // filter is 'browser' they are filtered out, and `hiddenSandboxInCategory`
    // owns the messaging instead.
    if (runFilter === 'browser') return 0
    return WORKSHOP_TOOLS.filter(
      (t) => !isEnvironmentTool(t.id) && t.sandbox && indexCategoryOf(t.category) === activeNav
    ).length
  }, [runtimeOn, activeNav, runFilter])

  // How many container scenarios the browser-default filter is holding back in
  // this category. WS6a-bis's mitigation: the count is always visible and one
  // click reveals them, so defaulting to the browser catalogue never hides the
  // breadth of what the sandbox offers.
  const hiddenSandboxInCategory = useMemo(() => {
    if (runFilter !== 'browser' || activeNav === 'mytools') return 0
    return WORKSHOP_TOOLS.filter(
      (t) =>
        !isEnvironmentTool(t.id) &&
        t.sandbox &&
        (activeNav === 'overview' || indexCategoryOf(t.category) === activeNav)
    ).length
  }, [runFilter, activeNav])

  // WS8c: how many browser tools in this category the "Runs on this device"
  // filter is holding back — same visible-count-plus-one-click-reveal
  // mitigation as hiddenSandboxInCategory above, so defaulting the filter on
  // (mobile) never silently conceals the catalogue's breadth.
  const hiddenByDeviceInCategory = useMemo(() => {
    if (!runsHereOnly || activeNav === 'mytools') return 0
    return WORKSHOP_TOOLS.filter(
      (t) =>
        !isEnvironmentTool(t.id) &&
        !t.sandbox &&
        (activeNav === 'overview' || indexCategoryOf(t.category) === activeNav) &&
        toolFitness(t.requires, caps) !== 'runs'
    ).length
  }, [runsHereOnly, activeNav, caps])

  /** Clears everything that narrows the list: the search, the difficulty and both run filters. */
  const clearFilters = () => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        next.delete('q')
        next.delete('difficulty')
        next.set('runtime', 'all')
        next.set('runs', '0')
        return next
      },
      { replace: true, preventScrollReset: true }
    )
  }

  // When most tools carry the role's tag the chip says nothing; the role's picks still sort first.
  const mostAreRecommended =
    !!role && visibleTools.filter(isRecommended).length > visibleTools.length / 2

  const sandboxStartAction = (name: string): GridCard['startAction'] => ({
    label: 'Start sandbox runtime',
    onClick: startRuntime,
    disabled: sandboxStatus === 'checking',
    ariaLabel: `Start sandbox runtime for ${name}`,
  })

  /** One tool as one card: the card opens the tool, Save keeps it, a locked sandbox scenario also starts the runtime. */
  const toToolCard = (tool: WorkshopTool, showCategory?: boolean): GridCard => {
    const locked = isLocked(tool)
    const unmet = tool.requires.length > 0 ? unmetRequirements(tool.requires, caps) : []
    const howItRuns = playgroundToolMeta(tool.id)?.howItRuns
    const bookmarked = myPlaygroundTools.includes(tool.id)
    const evidence = evidenceForTool(tool.id)
    const evidenceLabels = additionalEvidenceLabels(evidence, howItRuns)
    const sandboxScenario =
      locked && tool.sandbox ? SANDBOX_SCENARIOS.find((s) => `sbx-${s.id}` === tool.id) : undefined
    return {
      id: tool.id,
      tag: tool.pt_id,
      title: tool.name,
      icon: <tool.icon size={17} aria-hidden="true" />,
      dataAttrs: {
        'data-tool-card': tool.id,
        'data-playground-result': tool.id,
        ...(locked ? { 'data-locked': 'true' } : {}),
      },
      // One chip shape on the card: the tool-type word. Difficulty, category and algorithms are the meta line.
      chips: (
        <div className="flex flex-wrap items-center gap-1.5">
          {howItRuns && <HowItRunsChip word={howItRuns} />}
          {!tool.sandbox && unmet.length > 0 && (
            <span aria-label={`Needs ${unmet.map((r) => REQUIREMENT_LABELS[r]).join(' and ')}`}>
              <Chip family="category" word="Needs a desktop" />
            </span>
          )}
          {locked && <Chip family="category" word="Needs runtime" />}
          {isRecommended(tool) && !mostAreRecommended && <Chip family="category" word="For you" />}
        </div>
      ),
      body: (
        <>
          <p className="type-small text-muted-foreground">
            {[
              showCategory
                ? indexCategoryName(indexCategoryOf(tool.category) as WorkshopCategory)
                : null,
              DIFFICULTY_LABEL[tool.difficulty],
              tool.pt_id,
              tool.sandbox ? 'Sandbox' : 'In-browser',
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className="line-clamp-2">{tool.description}</p>
          {evidence && (
            <p className="type-small text-muted-foreground">
              {evidenceLabels.length > 0 && <strong>{evidenceLabels.join(' · ')}. </strong>}
              {evidence.summary}
            </p>
          )}
          {tool.algorithms.length > 0 && (
            <p className="type-small text-muted-foreground">{tool.algorithms.join(' · ')}</p>
          )}
          {sandboxScenario && <SandboxScenarioWorkflowExpander scenario={sandboxScenario} />}
        </>
      ),
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} ${tool.name}`,
        href: `/playground/${tool.id}`,
        state: playgroundReturnState(searchParams, tool.id),
        onNavigate: () => logEvent('Playground', 'Tool Open', personaLabel(tool.id)),
        dataAttrs: { 'data-playground-open': '' },
      },
      startAction: locked ? sandboxStartAction(tool.name) : undefined,
      bookmark: {
        label: bookmarked ? 'Remove from My tools' : 'Add to My tools',
        pressed: bookmarked,
        onToggle: () => toggleBookmark(tool.id),
      },
    }
  }

  const renderGrid = (
    tools: WorkshopTool[],
    showCategory?: boolean,
    title = 'Tools',
    opts: { hideTitle?: boolean; aside?: React.ReactNode } = {}
  ) => (
    <CardGrid
      title={title}
      hideTitle={opts.hideTitle ?? true}
      aside={opts.aside}
      cards={tools.map((tool) => toToolCard(tool, showCategory))}
      emptyThing="tools"
      onClearFilters={clearFilters}
    />
  )

  /** A full playground or a featured tool as one card with its How it runs chip. */
  const toFeatureCard = (item: (typeof FEATURE_PLAYGROUNDS)[number]): GridCard => {
    const word = howItRunsOfRoute(item.to)
    return {
      id: item.to,
      title: item.title,
      icon: <item.icon size={17} aria-hidden="true" />,
      chips: word ? <HowItRunsChip word={word} /> : undefined,
      body: (
        <>
          <p>{item.description}</p>
          <p className="type-code mt-2 text-muted-foreground">{item.tag}</p>
        </>
      ),
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} ${item.title}`,
        href: item.to,
      },
      startAction:
        item.requiresLocalSandbox && !runtimeOn ? sandboxStartAction(item.title) : undefined,
      dataAttrs: { 'data-feature-playground': item.to },
    }
  }
  const featureCards: GridCard[] = featurePlaygroundsFor(role).map(toFeatureCard)

  const roleOn = !!role && searchParams.get('prefs') !== 'off'
  // Tools already featured above the list (the full-playground cards and, with a role on, its
  // picks) are not repeated in it: each link on the overview appears once.
  const featuredIds = new Set<string>([
    ...featureCards.map((card) => card.id.replace(/^\/playground\//, '')),
    ...(roleOn ? rolePicks.map((t) => t.id) : []),
  ])
  // The full list of visible tools (sorted), paged 25 at a time.
  const sortedVisible = sortTools(visibleTools).filter((t) => !featuredIds.has(t.id))
  const featuredAbove = visibleTools.length - sortedVisible.length
  const allVisibleCount = sortedVisible.length

  // ── Filter column: one set of groups, a left column on desktop and a disclosure on phones ──
  const nonEnvTools = WORKSHOP_TOOLS.filter((t) => !isEnvironmentTool(t.id))
  const fullMode =
    searchParams.get('kind') === 'full' && !searchActive && !activeVerb && activeNav === 'overview'
  const activeCategory: WorkshopCategory | null =
    activeNav !== 'overview' && activeNav !== 'mytools' ? (activeNav as WorkshopCategory) : null
  // eslint-disable-next-line security/detect-object-injection -- `activeCategory` is a WorkshopCategory or null
  const activeSubGroups = activeCategory ? SUBGROUPS[activeCategory] : undefined
  const subGroupCounts = new Map<string, number>()
  if (activeSubGroups) {
    for (const t of categoryTools) {
      const label = subGroupFor(t) ?? OTHER_GROUP
      subGroupCounts.set(label, (subGroupCounts.get(label) ?? 0) + 1)
    }
  }
  const subGroupOrder = activeSubGroups ? [...activeSubGroups.map((g) => g.label), OTHER_GROUP] : []
  const presentSubGroups = subGroupOrder.filter(
    (label, i) => subGroupOrder.indexOf(label) === i && (subGroupCounts.get(label) ?? 0) > 0
  )
  const selectedSubGroup =
    activeSubGroup && subGroupCounts.has(activeSubGroup) ? activeSubGroup : null

  const difficultyCount = (d: ToolDifficulty) =>
    nonEnvTools.filter((t) => t.difficulty === d).length

  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'quick',
      title: 'Quick views',
      items: [
        {
          id: 'mytools',
          label: 'My tools',
          count: myPlaygroundTools.length,
          pressed: activeNav === 'mytools',
          onToggle: (next) => setActiveNav(next ? 'mytools' : 'overview'),
        },
        {
          id: 'full',
          label: 'Full playgrounds',
          count: FULL_PLAYGROUND_COUNT,
          pressed: fullMode,
          onToggle: (next) => setFilter('kind', next ? 'full' : null),
        },
        {
          id: 'device',
          label: 'Runs on this device',
          pressed: runsHereOnly,
          onToggle: (next) => setRunsHereOnly(next),
        },
      ],
    },
    {
      id: 'categories',
      title: 'Categories',
      items: SIDEBAR_CATEGORIES.map((cat) => ({
        id: `cat-${cat}`,
        label: indexCategoryName(cat),
        // eslint-disable-next-line security/detect-object-injection -- `cat` is a known WorkshopCategory
        count: categoryCounts[cat],
        pressed: activeNav === cat && !searchActive,
        onToggle: (next: boolean) => setActiveNav(next ? cat : 'overview'),
      })),
    },
    ...(activeCategory && presentSubGroups.length > 0
      ? [
          {
            id: 'subgroups',
            title: `In ${indexCategoryName(activeCategory)}`,
            items: presentSubGroups.map((label) => ({
              id: `sub-${label}`,
              label,
              count: subGroupCounts.get(label) ?? 0,
              pressed: selectedSubGroup === label,
              onToggle: (next: boolean) => setActiveSubGroup(next ? label : null),
            })),
          },
        ]
      : []),
    {
      id: 'runs',
      title: 'Runs',
      items: RUN_CHIPS.map((chip) => ({
        id: `run-${chip.value}`,
        label: chip.label,
        count:
          chip.value === 'all'
            ? nonEnvTools.length
            : chip.value === 'browser'
              ? BROWSER_TOOL_COUNT
              : SANDBOX_COUNT,
        pressed: runFilter === chip.value,
        onToggle: (next: boolean) => setRunFilter(next ? chip.value : 'all'),
      })),
    },
    {
      id: 'intents',
      title: 'I want to…',
      items: VERBS.map((v) => ({
        id: `verb-${v.id}`,
        label: v.label,
        count: verbCounts.get(v.id) ?? 0,
        pressed: activeVerb === v.id,
        onToggle: (next: boolean) => setActiveVerb(next ? v.id : null),
      })),
    },
    {
      id: 'sandbox',
      title: 'Sandbox',
      children: <SandboxRuntimeToggle />,
    },
  ]

  const facetColumn = (
    <div className="flex flex-col gap-4">
      <div>
        <p className="type-eyebrow">Crypto Lab</p>
        <p className="type-small text-muted-foreground">
          {GRID_TOOL_COUNT} tools: {BROWSER_TOOL_COUNT} in-browser (including featured workbenches),{' '}
          {SANDBOX_COUNT} sandbox
        </p>
      </div>
      <FacetColumn groups={facetGroups} label="Filter the tools" />
    </div>
  )

  // ── Filters: one row (lens, category pills, search) on a laptop; the Filters sheet and the search on a phone ──
  const roleLensControl = role ? (
    <FacetPill
      label={`Role: ${roleLabel(role)}`}
      pressed={roleOn}
      onToggle={(next) => setFilter('prefs', next ? null : 'off')}
    />
  ) : (
    <span className="type-small text-muted-foreground">Set your role in the top bar</span>
  )

  const lensBar = (
    <LensBar
      dimensions={[
        {
          dimension: 'Role',
          available: true,
          options: [],
          value: null,
          control: roleLensControl,
        },
        {
          dimension: 'Proficiency',
          available: true,
          options: DIFFICULTY_CHIPS.filter((c) => c.value !== 'All').map((c) => c.label),
          value: difficulty === 'All' ? null : DIFFICULTY_LABEL[difficulty],
          notMappedPercent: 0,
        },
        { dimension: 'NICE area', available: false, options: [], value: null },
        { dimension: 'Industry', available: false, options: [], value: null },
        { dimension: 'Geography', available: false, options: [], value: null },
      ]}
      onChange={(dimension, value) => {
        if (dimension !== 'Proficiency') return
        const chosen = DIFFICULTY_CHIPS.find((c) => c.label === value)
        setDifficulty(chosen?.value ?? 'All')
      }}
    />
  )

  const activeFilterChips: { id: string; label: string; onClear: () => void }[] = [
    ...(activeNav !== 'overview' && activeNav !== 'mytools'
      ? [
          {
            id: 'cat',
            label: `Category: ${indexCategoryName(activeNav as WorkshopCategory)}`,
            onClear: () => setActiveNav('overview'),
          },
        ]
      : []),
    ...(activeVerb
      ? [{ id: 'verb', label: `I want to: ${activeVerb}`, onClear: () => setActiveVerb(null) }]
      : []),
    ...(difficulty !== 'All'
      ? [
          {
            id: 'difficulty',
            label: `Proficiency: ${DIFFICULTY_LABEL[difficulty]}`,
            onClear: () => setDifficulty('All'),
          },
        ]
      : []),
    // The browser catalogue is the page's own default: the Runs group shows it; only a change is a filter in force.
    ...(runFilter === 'sandbox'
      ? [
          {
            id: 'runs',
            label: `Runs: ${RUN_CHIPS.find((c) => c.value === runFilter)?.label ?? runFilter}`,
            onClear: () => setRunFilter('all'),
          },
        ]
      : []),
    ...(runsHereOnly
      ? [{ id: 'device', label: 'Runs on this device', onClear: () => setRunsHereOnly(false) }]
      : []),
  ]

  const searchProps = {
    value: searchText,
    onChange: setSearchText,
    label: 'Search playground',
    placeholder: `Search ${GRID_TOOL_COUNT} tools or keywords…`,
    dataAttrs: { 'data-playground-search': '' } as Record<`data-${string}`, string>,
  }

  const filters = isMobileShell ? (
    <div data-filter-part className="flex items-center gap-1.5" data-playground-controls="phone">
      <FilterDrawer
        filterContent={
          <div className="flex flex-col gap-4">
            {lensBar}
            {facetColumn}
          </div>
        }
        activeFilterCount={activeFilterChips.length}
        onClearAll={clearFilters}
      />
      <div className="min-w-0 flex-1">
        <FilterRow
          facetKey="q"
          facets={[]}
          value={null}
          onFacetChange={() => {}}
          search={searchProps}
        />
      </div>
    </div>
  ) : (
    <FilterRow
      facetKey="cat"
      label="Category"
      lens={lensBar}
      facets={SIDEBAR_CATEGORIES.map((cat) => ({
        slug: cat,
        label: indexCategoryName(cat),
        // eslint-disable-next-line security/detect-object-injection -- `cat` is a known WorkshopCategory
        count: categoryCounts[cat],
      }))}
      value={activeCategory}
      onFacetChange={(slug) => setActiveNav(slug ? (slug as WorkshopCategory) : 'overview')}
      search={searchProps}
    />
  )

  // ── The notice band: the one educational line; every other note of the page folds into its More ──
  const scopeNotes = (
    <>
      {lockedSandboxInCategory > 0 && (
        <p className="flex flex-wrap items-center gap-2">
          {lockedSandboxInCategory} Docker {lockedSandboxInCategory === 1 ? 'demo is' : 'demos are'}{' '}
          locked below. Connect the sandbox runtime to unlock{' '}
          {lockedSandboxInCategory === 1 ? 'it' : 'them'}.
          <RoleButton
            emphasis="primary"
            dense
            onClick={startRuntime}
            disabled={sandboxStatus === 'checking'}
          >
            Connect runtime
          </RoleButton>
        </p>
      )}
      {hiddenSandboxInCategory > 0 && (
        <p className="flex flex-wrap items-center gap-2">
          Showing tools that run in your browser. {hiddenSandboxInCategory} Docker{' '}
          {hiddenSandboxInCategory === 1 ? 'scenario' : 'scenarios'} in this category{' '}
          {hiddenSandboxInCategory === 1 ? 'needs' : 'need'} an access-gated container.
          <RoleButton emphasis="secondary" dense onClick={() => setRunFilter('all')}>
            Show {hiddenSandboxInCategory === 1 ? 'it' : 'them'}
          </RoleButton>
        </p>
      )}
      {hiddenByDeviceInCategory > 0 && (
        <p className="flex flex-wrap items-center gap-2">
          Showing tools that run on this device. {hiddenByDeviceInCategory}{' '}
          {hiddenByDeviceInCategory === 1 ? 'tool' : 'tools'} in this category{' '}
          {hiddenByDeviceInCategory === 1 ? 'needs' : 'need'} a desktop browser.
          <RoleButton emphasis="secondary" dense onClick={() => setRunsHereOnly(false)}>
            Show {hiddenByDeviceInCategory === 1 ? 'it' : 'them'}
          </RoleButton>
        </p>
      )}
    </>
  )
  const hasScopeNotes =
    lockedSandboxInCategory > 0 || hiddenSandboxInCategory > 0 || hiddenByDeviceInCategory > 0

  const notice = (
    <>
      <NoticeLine
        about="runs in your browser or a sandbox"
        notA="production crypto"
        more={
          <div className="flex flex-col gap-2">
            <p>{playgroundScopeDescription}</p>
            {(role === 'executive' || role === 'grc') && (
              <ExecutiveRedirectBanner
                title="Crypto Lab is a hands-on engineering workbench."
                subtitle="Crypto-agility — being able to swap algorithms on demand — is a board-level or governance cost and risk decision, not just an implementation detail. You can explore freely below, but for that context you may prefer:"
                ctas={[
                  { label: 'Compliance landscape →', to: '/compliance' },
                  { label: 'Migration framework →', to: '/migrate' },
                  { label: 'Algorithm comparison →', to: '/algorithms' },
                ]}
              />
            )}
            {hasScopeNotes && scopeNotes}
          </div>
        }
      />
      {/* Preview access (curious readers only): a note about the simplified view that is in effect. */}
      <div data-notice className="empty:hidden">
        <SimplifiedViewNotice
          what="Some linked engineering workbenches hide advanced controls until you choose Show every control."
          stillReal="Use each tool’s execution badges and scope notice to distinguish cryptographic operations, models, calculators and demonstrations."
        />
      </div>
    </>
  )

  // ── The header, by what the list shows ──
  const forYou = role
    ? { role: roleLabel(role), content: <PersonaPageNote route="/playground" /> }
    : undefined
  let header: React.ReactNode
  let main: React.ReactNode
  let tiles: React.ReactNode
  const sections: ShapeSection[] = []
  const paletteButton = (
    <RoleButton emphasis="quiet" dense onClick={() => setPaletteOpen(true)}>
      Command palette ⌘K
    </RoleButton>
  )

  if (searchActive) {
    const searchCards = [
      ...searchFullPlaygrounds.map(toFeatureCard),
      ...searchResults.map((tool) => toToolCard(tool, true)),
    ]
    header = (
      <PageHeader
        eyebrow="Playground"
        title={`Results for “${trimmedSearch}”`}
        forYou={forYou}
        titleClassName="page-title"
        count={{
          value: searchCards.length,
          unit: searchCards.length === 1 ? 'tool' : 'tools',
        }}
      />
    )
    main = (
      <CardGrid
        title="Search results"
        hideTitle
        aside={paletteButton}
        cards={searchCards}
        emptyThing="tools"
        onClearFilters={clearFilters}
      />
    )
  } else if (activeVerb) {
    const verbName = VERBS.find((v) => v.id === activeVerb)?.label ?? activeVerb
    header = (
      <PageHeader
        eyebrow="Playground"
        title={`Tools to ${verbName.toLowerCase()}`}
        titleClassName="page-title"
        count={{ value: intentTools.length, unit: intentTools.length === 1 ? 'tool' : 'tools' }}
      />
    )
    main = renderGrid(intentTools, true, 'Tools', { aside: paletteButton })
  } else if (activeNav === 'mytools') {
    header = (
      <PageHeader
        eyebrow="Playground"
        title="My tools"
        titleClassName="page-title"
        summary="Tools you’ve bookmarked for quick access"
        count={{ value: myTools.length, unit: myTools.length === 1 ? 'tool' : 'tools' }}
      />
    )
    main =
      myTools.length > 0 ? (
        renderGrid(myTools, true, 'My tools', { aside: paletteButton })
      ) : (
        <EmptyState thing="saved tools" reason="not-recorded" />
      )
  } else if (fullMode) {
    const fullCards = FULL_PLAYGROUNDS.map(toFeatureCard)
    header = (
      <PageHeader
        eyebrow="Playground"
        title="Full playgrounds"
        titleClassName="page-title"
        summary="Complete workbenches with their own pages. Each one is also reachable from the category it belongs to."
        count={{ value: fullCards.length, unit: 'full playgrounds' }}
      />
    )
    main = (
      <>
        <CardGrid title="Full playgrounds" hideTitle cards={fullCards} />
        <PythonWorkbenchLink />
      </>
    )
  } else if (activeNav !== 'overview') {
    const cat = activeNav as WorkshopCategory
    const recommendedInCat = role ? categoryTools.filter(isRecommended).length : 0
    const groups = SUBGROUPS[cat]
    const byGroup = new Map<string, WorkshopTool[]>()
    if (groups) {
      for (const t of categoryTools) {
        const label = subGroupFor(t) ?? OTHER_GROUP
        const arr = byGroup.get(label)
        if (arr) arr.push(t)
        else byGroup.set(label, [t])
      }
    }
    header = (
      <PageHeader
        eyebrow="Playground"
        title={indexCategoryName(cat)}
        titleClassName="page-title"
        summary={indexCategoryDescription(cat)}
        count={{
          value: categoryTools.length,
          unit: categoryTools.length === 1 ? 'tool' : 'tools',
          title:
            recommendedInCat > 0 ? `${recommendedInCat} picked for ${roleLabel(role)}` : undefined,
        }}
        forYou={forYou}
      />
    )
    const categoryBody =
      categoryTools.length === 0 ? (
        renderGrid([], false, cat, { aside: paletteButton })
      ) : !groups || selectedSubGroup ? (
        renderGrid(
          selectedSubGroup
            ? (byGroup.get(selectedSubGroup) ?? [])
            : categoryTools.slice(0, listShown),
          false,
          selectedSubGroup ?? indexCategoryName(cat),
          { aside: paletteButton }
        )
      ) : (
        <div className="flex flex-col gap-4">
          {presentSubGroups.map((label) => (
            <React.Fragment key={label}>
              {renderGrid(byGroup.get(label) ?? [], false, label, {
                aside: `${byGroup.get(label)?.length ?? 0} tools`,
              })}
            </React.Fragment>
          ))}
        </div>
      )
    main = (
      <>
        {cat === 'HSM / PKCS#11' && (
          <CardGrid
            title="PKCS#11 HSM Playground"
            hideTitle
            columns={1}
            cards={FEATURE_PLAYGROUNDS.filter((item) => item.to === '/playground/hsm').map(
              toFeatureCard
            )}
          />
        )}
        {categoryBody}
        {!groups && categoryTools.length > listShown && (
          <ListFooter
            shown={listShown}
            total={categoryTools.length}
            onShowMore={() => setListShown((n) => n + 25)}
          />
        )}
      </>
    )
  } else {
    // Overview: header, one notice line, the one filter row, the difficulty doors, then the list of
    // every visible tool (25 at a time). The full playgrounds and the role's picks follow in sections.
    const door = (id: ToolDifficulty, label: string): StatTile => ({
      id,
      label,
      value: String(difficultyCount(id)),
      action: 'See the list ›',
      pressed: difficulty === id,
      onSelect: () => setDifficulty(difficulty === id ? 'All' : id),
    })
    tiles = (
      <StatTiles
        title="By difficulty"
        hideTitle={false}
        aside={`from ${GRID_TOOL_COUNT} playground tools`}
        phoneLayout="two-column-actions"
        tiles={[
          door('beginner', 'beginner'),
          door('intermediate', 'intermediate'),
          door('advanced', 'advanced'),
          {
            id: 'full',
            label: 'full playgrounds',
            value: String(FULL_PLAYGROUND_COUNT),
            action: 'See the list ›',
            onSelect: () => setFilter('kind', 'full'),
          },
        ]}
      />
    )
    header = (
      <PageHeader
        title={playgroundCatalogueHeading.title}
        decision={PILOT_PLAYGROUND.decision}
        takeaway={PILOT_PLAYGROUND.takeaway}
        titleClassName="page-title"
        count={{ value: GRID_TOOL_COUNT, unit: 'tools' }}
        forYou={forYou}
      />
    )
    main = (
      <>
        {renderGrid(sortedVisible.slice(0, listShown), true, 'All tools', {
          hideTitle: false,
          aside: (
            <span className="flex items-center gap-2">
              <span>
                {allVisibleCount} tools
                {featuredAbove > 0 ? `, ${featuredAbove} featured below` : ''}
              </span>
              {paletteButton}
            </span>
          ),
        })}
        {allVisibleCount > 0 && (
          <ListFooter
            shown={Math.min(listShown, allVisibleCount)}
            total={allVisibleCount}
            onShowMore={() => setListShown((n) => n + 25)}
          />
        )}
      </>
    )
    sections.push({
      id: 'full-playgrounds',
      title: role
        ? `${FULL_PLAYGROUND_COUNT} full playgrounds and picks for ${roleLabel(role)}`
        : `${FULL_PLAYGROUND_COUNT} full playgrounds and picks`,
      summary: role
        ? playgroundCountsLine(
            GRID_TOOL_COUNT,
            playgroundToolsForRole(role).length,
            role,
            rolePicks.length,
            picksFeaturedAbove
          )
        : 'The complete workbenches, then the tools that fit your role',
      count: featureCards.length,
      content: (
        <div className="flex flex-col gap-3">
          <CardGrid title="Full playgrounds and picks" hideTitle cards={featureCards} />
          {roleJourney && (
            <p className="type-small flex flex-wrap items-center gap-2 text-muted-foreground">
              {roleJourney.rationale}
              <Link
                to={roleJourney.learnTo}
                className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-primary-legible underline underline-offset-2"
              >
                Continue in Learn <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </p>
          )}
          <PythonWorkbenchLink />
        </div>
      ),
    })
    // With every pick featured and nothing else tagged for the role, no section sits over an empty list.
    if ((roleOn || !role) && !(picksFeaturedAbove && roleTaggedRest.length === 0)) {
      const recTitle = role
        ? picksFeaturedAbove
          ? `More tools tagged for ${roleLabel(role)}`
          : `Recommended for ${roleLabel(role)}`
        : 'Good places to start'
      sections.push({
        id: 'recommended',
        title: recTitle,
        count: recommendedPool.length + roleTaggedRest.length,
        summary: role
          ? `Tools tagged for ${roleLabel(role)} beyond the picks`
          : 'Set your role for tailored picks',
        content: (
          <div className="flex flex-col gap-3">
            {recommendedPool.length > 0
              ? renderGrid(recommendedPool, false, 'Recommended tools')
              : rolePicks.length === 0
                ? renderGrid([], false, 'Recommended tools')
                : null}
            {role && roleTaggedRest.length > 0 && (
              <Expander
                open={showAllForRole}
                onOpenChange={setShowAllForRole}
                title={
                  showAllForRole
                    ? 'Show fewer'
                    : `Show the other ${roleTaggedRest.length} tools tagged for ${roleLabel(role)}`
                }
              >
                {showAllForRole &&
                  renderGrid(roleTaggedRest, false, 'Other tools tagged for your role')}
              </Expander>
            )}
          </div>
        ),
      })
    }
  }
  sections.push({
    id: 'all-pages',
    title: `Browse all ${GRID_TOOL_COUNT} tools and ${FULL_PLAYGROUND_COUNT} full playgrounds`,
    summary: 'Every Crypto Lab page by name',
    count: ALL_PLAYGROUND_ROUTES.length,
    content: (
      <nav
        aria-label="All Crypto Lab pages"
        className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3"
      >
        {ALL_PLAYGROUND_ROUTES.map(({ to, title }) => (
          <Link key={to} to={to} className="type-small text-primary-legible underline">
            {title} page
          </Link>
        ))}
      </nav>
    ),
  })

  return (
    <>
      <ListPage
        className={cn('pb-24', phoneGutter)}
        header={header}
        notice={notice}
        learningFrame={
          <LearningFrame
            variant="light"
            establishes={PILOT_PLAYGROUND.learningFrame.establishes}
            doesNot={PILOT_PLAYGROUND.learningFrame.doesNot}
          />
        }
        filters={filters}
        activeFilters={{ filters: activeFilterChips, onClearAll: clearFilters }}
        tiles={tiles}
        facets={
          isMobileShell ? undefined : (
            <div className="flex flex-col gap-4">
              <FacetColumn
                groups={facetGroups.filter((g) => g.id !== 'categories')}
                label="Filter the tools"
              />
            </div>
          )
        }
        facetsLabel="Filter the tools"
        main={main}
        nextAction={
          <NextAction
            hubStep={PILOT_PLAYGROUND.nextAction.hubStep}
            ownToolsStep={PILOT_PLAYGROUND.nextAction.ownToolsStep}
          />
        }
        sections={sections}
      />
      {paletteOpen && (
        <CommandPalette
          tools={paletteUniverse}
          onClose={() => setPaletteOpen(false)}
          onPickTool={(tool) => {
            setPaletteOpen(false)
            openTool(tool)
          }}
          onPickVerb={(verb) => {
            setPaletteOpen(false)
            setActiveVerb(verb)
          }}
          onPickPlayground={(to) => {
            setPaletteOpen(false)
            navigate(to)
          }}
        />
      )}
    </>
  )
}
