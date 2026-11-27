// SPDX-License-Identifier: AGPL-3.0-only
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
import {
  Search,
  X,
  ChevronDown,
  ArrowRight,
  Star,
  Container,
  FlaskConical,
  ExternalLink,
  RefreshCw,
  Zap,
  Command,
  Monitor,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import {
  WORKSHOP_TOOLS,
  type WorkshopTool,
  type WorkshopCategory,
  type ToolDifficulty,
} from './workshopRegistry'
import {
  CATEGORY_META,
  SIDEBAR_CATEGORIES,
  indexCategoryDescription,
  indexCategoryFromParam,
  indexCategoryName,
  indexCategoryOf,
  roleLabel,
  PERSONA_CHIP_LABEL,
  FEATURE_PLAYGROUNDS,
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
import { MobilePlaygroundView } from '@/components/Mobile/screens/MobilePlaygroundView'
import { useSandboxStore, isSandboxAvailable } from '@/store/useSandboxStore'
import { logEvent, personaLabel } from '@/utils/analytics'
import { SimplifiedViewNotice } from '../common/SimplifiedViewNotice'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import {
  CardGrid,
  Chip,
  EmptyState,
  FacetPill,
  HowItRunsChip,
  PageHeader,
  RoleButton,
  verbLabel,
  type GridCard,
} from '@/components/grammar'
import { playgroundToolMeta } from './toolFrame/toolMeta'
import {
  categoryCounts as categoryToolCounts,
  howItRunsWordsOf,
  playgroundIndexCounts,
} from './indexCounts'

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

const AlgoChips: React.FC<{ algorithms: string[]; locked?: boolean }> = ({
  algorithms,
  locked,
}) => (
  <div className="mt-2 flex flex-wrap items-center gap-1.5">
    {algorithms.slice(0, 3).map((a) => (
      <Chip key={a} family="category" word={a} />
    ))}
    {locked && <Chip family="category" word="Needs runtime" />}
  </div>
)

// ---------------------------------------------------------------------------
// Sidebar nav item
// ---------------------------------------------------------------------------

const NavItem: React.FC<{
  label: React.ReactNode
  count?: number
  active: boolean
  onClick: () => void
}> = ({ label, count, active, onClick }) => (
  <Button
    variant="ghost"
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'w-full justify-between rounded-lg px-2.5 py-2 text-[12.5px] font-normal h-auto',
      active ? 'bg-primary/10 text-primary font-semibold' : 'text-foreground/80 hover:bg-muted/40'
    )}
  >
    <span className="flex min-w-0 items-center gap-2 truncate">{label}</span>
    {count !== undefined && (
      <span
        className={cn('text-[11px] shrink-0', active ? 'text-primary' : 'text-muted-foreground')}
      >
        {count}
      </span>
    )}
  </Button>
)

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
    // Off → try to connect; reveal the access path if it can't.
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
        className="h-auto w-full justify-between rounded-lg px-2.5 py-2 text-[12.5px] font-normal text-foreground/80 hover:bg-muted/40"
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
              status === 'checking' && 'animate-pulse'
            )}
          />
        </span>
      </Button>
      <p className="px-2.5 pt-1 text-[10px] leading-snug text-muted-foreground">{hint}</p>
      {open && !runtimeOn && (
        <div
          role="dialog"
          aria-label="Sandbox access"
          className="glass-panel rounded-2xl absolute bottom-full left-0 right-0 z-40 mb-2 space-y-2 p-3"
        >
          <div className="flex items-start gap-2">
            <Container className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-foreground">Container access required</p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">
                Sandbox scenarios run in isolated Docker containers hosted by PQC Today. File a
                request to have your environment provisioned.
              </p>
            </div>
          </div>
          <a
            href={SANDBOX_ACCESS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1.5 text-[11px] font-medium text-foreground hover:bg-primary/20"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Request sandbox access
          </a>
          <Button
            variant="ghost"
            onClick={() => void probe()}
            disabled={status === 'checking'}
            className="w-full justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-muted-foreground hover:text-foreground"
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
  const [sidebarOpen, setSidebarOpen] = useState(false)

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
  //  • environments are surfaced as their own marquee cards, never as grid tools
  //  • sandbox scenarios stay IN the grid while the runtime is off — they render
  //    dimmed/locked (via `isLocked`) rather than disappearing (Phase 9.4)
  //  • the run-context + difficulty filters narrow what remains
  const visibleTools = useMemo(() => {
    let base = WORKSHOP_TOOLS.filter((t) => !isEnvironmentTool(t.id))
    if (runFilter !== 'all') base = base.filter((t) => runFor(t) === runFilter)
    if (difficulty !== 'All') base = base.filter((t) => t.difficulty === difficulty)
    // WS8c: sandbox scenarios keep their own separate lock/dim treatment
    // (isLocked, above) — device fitness is a browser-tool-only concept, same
    // scope as the per-card DeviceUnmetBadge (`!tool.sandbox && unmet...`).
    if (runsHereOnly) {
      base = base.filter((t) => t.sandbox || toolFitness(t.requires, caps) === 'runs')
    }
    return base
  }, [difficulty, runFilter, runsHereOnly, caps])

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
    if (runFilter !== 'browser' || activeNav === 'overview' || activeNav === 'mytools') return 0
    return WORKSHOP_TOOLS.filter(
      (t) => !isEnvironmentTool(t.id) && t.sandbox && indexCategoryOf(t.category) === activeNav
    ).length
  }, [runFilter, activeNav])

  // WS8c: how many browser tools in this category the "Runs on this device"
  // filter is holding back — same visible-count-plus-one-click-reveal
  // mitigation as hiddenSandboxInCategory above, so defaulting the filter on
  // (mobile) never silently conceals the catalogue's breadth.
  const hiddenByDeviceInCategory = useMemo(() => {
    if (!runsHereOnly || activeNav === 'overview' || activeNav === 'mytools') return 0
    return WORKSHOP_TOOLS.filter(
      (t) =>
        !isEnvironmentTool(t.id) &&
        !t.sandbox &&
        indexCategoryOf(t.category) === activeNav &&
        toolFitness(t.requires, caps) !== 'runs'
    ).length
  }, [runsHereOnly, activeNav, caps])

  /** Clears everything that narrows the list: the search, the difficulty and both run filters. */
  const clearFilters = () => {
    setFilter('q', '')
    setDifficulty('All')
    setRunFilter('all')
    setRunsHereOnly(false)
  }

  /** One tool as one card: the card opens the tool, Save keeps it, a locked sandbox scenario also starts the runtime. */
  const toToolCard = (tool: WorkshopTool, showCategory?: boolean): GridCard => {
    const locked = isLocked(tool)
    const unmet = tool.requires.length > 0 ? unmetRequirements(tool.requires, caps) : []
    const howItRuns = playgroundToolMeta(tool.id)?.howItRuns
    const bookmarked = myPlaygroundTools.includes(tool.id)
    return {
      id: tool.id,
      title: tool.name,
      dataAttrs: {
        'data-tool-card': tool.id,
        'data-playground-result': tool.id,
        ...(locked ? { 'data-locked': 'true' } : {}),
      },
      chips: (
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip family="category" word={DIFFICULTY_LABEL[tool.difficulty]} />
          {howItRuns && <HowItRunsChip word={howItRuns} />}
          {!tool.sandbox && unmet.length > 0 && (
            <span title={`Needs ${unmet.map((r) => REQUIREMENT_LABELS[r]).join(' and ')}`}>
              <Chip family="category" word="Needs a desktop" />
            </span>
          )}
          {isRecommended(tool) && <Chip family="category" word="For you" />}
          {showCategory && <Chip family="category" word={tool.category} />}
        </div>
      ),
      body: (
        <>
          <p>{tool.description}</p>
          <AlgoChips algorithms={tool.algorithms} locked={locked} />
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
      startAction: locked
        ? {
            label: 'Start sandbox runtime',
            onClick: startRuntime,
            disabled: sandboxStatus === 'checking',
            ariaLabel: `Start sandbox runtime for ${tool.name}`,
          }
        : undefined,
      bookmark: {
        label: bookmarked ? 'Remove from My tools' : 'Add to My tools',
        pressed: bookmarked,
        onToggle: () => toggleBookmark(tool.id),
      },
    }
  }

  const renderGrid = (tools: WorkshopTool[], showCategory?: boolean, title = 'Tools') => (
    <CardGrid
      title={title}
      hideTitle
      cards={tools.map((tool) => toToolCard(tool, showCategory))}
      emptyThing="tools"
      onClearFilters={clearFilters}
      className="mt-4"
    />
  )

  /** A full playground or a featured tool as one card with its How it runs chip. */
  const toFeatureCard = (item: (typeof FEATURE_PLAYGROUNDS)[number]): GridCard => {
    const word = howItRunsOfRoute(item.to)
    return {
      id: item.to,
      title: item.title,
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
      dataAttrs: { 'data-feature-playground': item.to },
    }
  }
  const featureCards: GridCard[] = featurePlaygroundsFor(role).map(toFeatureCard)

  /** One card per category: what it holds, how its tools run, how many there are. */
  const categoryCards: GridCard[] = SIDEBAR_CATEGORIES.map((cat) => {
    const counts = categoryToolCounts(cat)
    return {
      id: cat,
      title: indexCategoryName(cat),
      chips: (
        <div className="flex flex-wrap items-center gap-1.5">
          {howItRunsWordsOf(cat).map((word) => (
            <HowItRunsChip key={word} word={word} />
          ))}
        </div>
      ),
      body: (
        <>
          <p>{indexCategoryDescription(cat)}</p>
          <p className="type-small mt-2 text-muted-foreground" data-category-count>
            {counts.tools} {counts.tools === 1 ? 'tool' : 'tools'}
            {counts.sandbox > 0
              ? `: ${counts.tools - counts.sandbox} in-browser, ${counts.sandbox} sandbox`
              : ''}
          </p>
        </>
      ),
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} ${indexCategoryName(cat)}`,
        onClick: () => setActiveNav(cat),
      },
      dataAttrs: { 'data-category-card': cat },
    }
  })

  // ── Sidebar (reused on desktop + stacked on mobile) ───────────────────────
  const sidebar = (
    <aside
      className={cn(
        sidebarOpen ? 'flex' : 'hidden',
        'lg:flex flex-col gap-1 lg:sticky lg:top-0 lg:h-screen lg:w-[264px] lg:flex-none lg:overflow-y-auto lg:border-r lg:border-border lg:py-5 lg:pr-4'
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-1">
        <span className="flex w-8 h-8 items-center justify-center rounded-lg bg-primary/12">
          <FlaskConical className="w-4 h-4 text-primary" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-bold leading-tight text-foreground">Crypto Lab</p>
          <p className="text-[10.5px] text-muted-foreground">
            {GRID_TOOL_COUNT} tools: {BROWSER_TOOL_COUNT} in-browser, {SANDBOX_COUNT} sandbox
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="mt-4 flex flex-1 flex-col gap-0.5" aria-label="Crypto Lab categories">
        <NavItem
          label={<span>◇ Overview</span>}
          active={activeNav === 'overview' && !searchActive}
          onClick={() => {
            setActiveNav('overview')
          }}
        />
        <p className="mt-3 mb-1 px-1 text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground">
          Categories
        </p>
        {SIDEBAR_CATEGORIES.map((cat) => {
          /* eslint-disable security/detect-object-injection -- `cat` is a known WorkshopCategory */
          const Icon = CATEGORY_META[cat].icon
          const count = categoryCounts[cat]
          /* eslint-enable security/detect-object-injection */
          return (
            <NavItem
              key={cat}
              label={
                <>
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{indexCategoryName(cat)}</span>
                </>
              }
              count={count}
              active={activeNav === cat && !searchActive}
              onClick={() => {
                setActiveNav(cat)
                setSidebarOpen(false)
              }}
            />
          )
        })}
      </nav>

      {/* Footer: My tools + Sandbox runtime */}
      <div className="mt-2 border-t border-border pt-2">
        <NavItem
          label={
            <>
              <Star className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>My tools</span>
            </>
          }
          count={myPlaygroundTools.length}
          active={activeNav === 'mytools' && !searchActive}
          onClick={() => {
            setActiveNav('mytools')
            setSidebarOpen(false)
          }}
        />
        <SandboxRuntimeToggle />
      </div>
    </aside>
  )

  // ── Main pane content by mode ─────────────────────────────────────────────
  let mainBody: React.ReactNode
  if (searchActive) {
    mainBody = (
      <section>
        <PageHeader
          title={`Results for “${trimmedSearch}”`}
          titleClassName="page-title"
          count={{
            value: searchResults.length,
            unit:
              searchResults.length === 1
                ? 'tool across all categories'
                : 'tools across all categories',
          }}
        />
        {renderGrid(searchResults, true, 'Search results')}
      </section>
    )
  } else if (activeVerb) {
    const verbName = VERBS.find((v) => v.id === activeVerb)?.label ?? activeVerb
    mainBody = (
      <section>
        <PageHeader
          title={`Tools to ${verbName.toLowerCase()}`}
          titleClassName="page-title"
          count={{
            value: intentTools.length,
            unit:
              intentTools.length === 1
                ? 'tool across all categories'
                : 'tools across all categories',
          }}
          meta={
            <div>
              <RoleButton emphasis="quiet" dense onClick={() => setActiveVerb(null)}>
                Clear
              </RoleButton>
            </div>
          }
        />
        {renderGrid(intentTools, true)}
      </section>
    )
  } else if (activeNav === 'mytools') {
    mainBody = (
      <section>
        <PageHeader
          title="My tools"
          titleClassName="page-title"
          summary="Tools you’ve bookmarked for quick access"
        />
        {myTools.length > 0 ? (
          renderGrid(myTools, true, 'My tools')
        ) : (
          <EmptyState thing="saved tools" reason="not-recorded" />
        )}
      </section>
    )
  } else if (activeNav !== 'overview') {
    const cat = activeNav as WorkshopCategory
    const recommendedInCat = role ? categoryTools.filter(isRecommended).length : 0

    // Sub-theme grouping (only for categories listed in SUBGROUPS). Buckets the
    // already-filtered+sorted tools; unfiled tools land in OTHER_GROUP so nothing
    // can disappear (the taxonomy test keeps that bucket empty in practice).
    // eslint-disable-next-line security/detect-object-injection -- `cat` is a WorkshopCategory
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
    const groupOrder = groups ? [...groups.map((g) => g.label), OTHER_GROUP] : []
    const presentGroups = groupOrder.filter(
      (label, i) => groupOrder.indexOf(label) === i && (byGroup.get(label)?.length ?? 0) > 0
    )
    const selectedGroup = activeSubGroup && byGroup.has(activeSubGroup) ? activeSubGroup : null

    const categoryBody =
      categoryTools.length === 0 ? (
        renderGrid([], false, cat)
      ) : !groups ? (
        renderGrid(categoryTools, false, cat)
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <FacetPill
              label="All"
              count={categoryTools.length}
              pressed={!selectedGroup}
              onToggle={() => setActiveSubGroup(null)}
            />
            {presentGroups.map((label) => (
              <FacetPill
                key={label}
                label={label}
                count={byGroup.get(label)?.length ?? 0}
                pressed={selectedGroup === label}
                onToggle={() => setActiveSubGroup(label)}
              />
            ))}
          </div>
          {selectedGroup ? (
            renderGrid(byGroup.get(selectedGroup) ?? [], false, selectedGroup)
          ) : (
            <div className="space-y-5">
              {presentGroups.map((label) => (
                <div key={label} className="mt-5 first:mt-4">
                  {renderGrid(byGroup.get(label) ?? [], false, label)}
                </div>
              ))}
            </div>
          )}
        </>
      )

    mainBody = (
      <section>
        <PageHeader
          title={indexCategoryName(cat)}
          titleClassName="page-title"
          summary={indexCategoryDescription(cat)}
          count={{
            value: categoryTools.length,
            unit: categoryTools.length === 1 ? 'tool' : 'tools',
          }}
          meta={
            recommendedInCat > 0 ? (
              <p className="type-small font-semibold">
                ★ {recommendedInCat} picked for {roleLabel(role)}
              </p>
            ) : undefined
          }
        />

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

        {lockedSandboxInCategory > 0 && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-status-warning/5 p-3.5">
            <span className="flex w-[30px] h-[30px] shrink-0 items-center justify-center rounded-lg bg-status-warning/12 text-status-warning">
              <Container className="w-4 h-4" aria-hidden="true" />
            </span>
            <p className="flex-1 text-[12px] leading-snug text-foreground/80">
              {lockedSandboxInCategory} Docker{' '}
              {lockedSandboxInCategory === 1 ? 'demo is' : 'demos are'} locked below. Connect the
              sandbox runtime to unlock {lockedSandboxInCategory === 1 ? 'it' : 'them'}.
            </p>
            <RoleButton
              emphasis="primary"
              dense
              onClick={startRuntime}
              disabled={sandboxStatus === 'checking'}
              className="shrink-0"
            >
              Connect runtime
            </RoleButton>
          </div>
        )}

        {hiddenSandboxInCategory > 0 && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-3.5">
            <span className="flex w-[30px] h-[30px] shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Container className="w-4 h-4" aria-hidden="true" />
            </span>
            <p className="flex-1 text-[12px] leading-snug text-foreground/80">
              Showing tools that run in your browser. {hiddenSandboxInCategory} Docker{' '}
              {hiddenSandboxInCategory === 1 ? 'scenario' : 'scenarios'} in this category{' '}
              {hiddenSandboxInCategory === 1 ? 'needs' : 'need'} an access-gated container.
            </p>
            <RoleButton
              emphasis="secondary"
              dense
              onClick={() => setRunFilter('all')}
              className="shrink-0"
            >
              Show {hiddenSandboxInCategory === 1 ? 'it' : 'them'}
            </RoleButton>
          </div>
        )}

        {hiddenByDeviceInCategory > 0 && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-3.5">
            <span className="flex w-[30px] h-[30px] shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Monitor className="w-4 h-4" aria-hidden="true" />
            </span>
            <p className="flex-1 text-[12px] leading-snug text-foreground/80">
              Showing tools that run on this device. {hiddenByDeviceInCategory}{' '}
              {hiddenByDeviceInCategory === 1 ? 'tool' : 'tools'} in this category{' '}
              {hiddenByDeviceInCategory === 1 ? 'needs' : 'need'} a desktop browser.
            </p>
            <RoleButton
              emphasis="secondary"
              dense
              onClick={() => setRunsHereOnly(false)}
              className="shrink-0"
            >
              Show {hiddenByDeviceInCategory === 1 ? 'it' : 'them'}
            </RoleButton>
          </div>
        )}

        {categoryBody}
      </section>
    )
  } else {
    // Overview
    mainBody = (
      <section className="flex flex-col gap-8">
        {(role === 'executive' || role === 'grc') && (
          <ExecutiveRedirectBanner
            className="mb-6"
            title="Crypto Lab is a hands-on engineering workbench."
            subtitle="Crypto-agility — being able to swap algorithms on demand — is a board-level or governance cost and risk decision, not just an implementation detail. You can explore freely below, but for that context you may prefer:"
            ctas={[
              { label: 'Compliance landscape →', to: '/compliance' },
              { label: 'Migration framework →', to: '/migrate' },
              { label: 'Algorithm comparison →', to: '/algorithms' },
            ]}
          />
        )}
        <div>
          <PageHeader
            title="Explore cryptographic operations and models"
            titleClassName="page-title"
            summary="Pick a category on the left, jump into a full playground, or start with what fits your role. Execution badges distinguish sample cryptographic operations, protocol models, calculators and simulations. Docker sandbox scenarios use a separate access-gated runtime. A model or calculator is not evidence of network interoperability."
            count={{
              value: GRID_TOOL_COUNT,
              unit: `tools: ${BROWSER_TOOL_COUNT} in-browser, ${SANDBOX_COUNT} sandbox`,
            }}
          />

          <PythonWorkbenchLink />
          <PersonaPageNote route="/playground" className="mt-4" />
        </div>

        <CardGrid title="Categories" cards={categoryCards} />

        <div>
          <p className="type-eyebrow mb-3">I want to…</p>
          <div className="flex flex-wrap gap-2">
            {VERBS.map((v) => (
              <FacetPill
                key={v.id}
                label={v.label}
                count={verbCounts.get(v.id) ?? 0}
                pressed={false}
                onToggle={() => setActiveVerb(v.id)}
                className={
                  (verbCounts.get(v.id) ?? 0) === 0 ? 'pointer-events-none opacity-40' : undefined
                }
              />
            ))}
          </div>
        </div>

        {/* Round 9, wave 1.5 (2026-09-19): the marquee is per persona — the four
            full playgrounds, then the role's featured tools (cryptoLabMeta). */}
        <CardGrid
          title={
            role
              ? `${FULL_PLAYGROUND_COUNT} full playgrounds and picks for ${roleLabel(role)}`
              : `${FULL_PLAYGROUND_COUNT} full playgrounds and picks`
          }
          cards={featureCards}
        />

        <div>
          <div className="mb-3 flex items-end justify-between">
            {/* No heading over an empty block: with the picks featured above and no other tagged
                tools, nothing follows, so only the count line is left. */}
            {!(picksFeaturedAbove && roleTaggedRest.length === 0) && (
              <h3 className="type-eyebrow">
                {role
                  ? picksFeaturedAbove
                    ? `More tools tagged for ${roleLabel(role)}`
                    : `Recommended for ${roleLabel(role)}`
                  : 'Good places to start'}
              </h3>
            )}
            <p className="type-small ml-auto text-muted-foreground">
              {role
                ? playgroundCountsLine(
                    GRID_TOOL_COUNT,
                    playgroundToolsForRole(role).length,
                    role,
                    rolePicks.length,
                    picksFeaturedAbove
                  )
                : 'Set your role for tailored picks'}
            </p>
          </div>
          {recommendedPool.length > 0
            ? renderGrid(recommendedPool, false, 'Recommended tools')
            : rolePicks.length === 0
              ? renderGrid([], false, 'Recommended tools')
              : null}
          {role && roleTaggedRest.length > 0 && (
            <div className="mt-3">
              <RoleButton
                emphasis="quiet"
                aria-expanded={showAllForRole}
                onClick={() => setShowAllForRole((open) => !open)}
              >
                {showAllForRole
                  ? 'Show fewer'
                  : `Show the other ${roleTaggedRest.length} tools tagged for ${roleLabel(role)}`}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showAllForRole ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </RoleButton>
              {showAllForRole &&
                renderGrid(roleTaggedRest, false, 'Other tools tagged for your role')}
            </div>
          )}
          {roleJourney && (
            <div className="glass-panel mt-3 flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">{roleJourney.rationale}</p>
              <Link
                to={roleJourney.learnTo}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Continue in Learn <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>
    )
  }

  // mobile-ux-layer Phase 9: placed after every hook above (React rules; the
  // desktop-only ones just run and are discarded) but before the desktop
  // JSX — a pure early return with zero risk to the flag-off path (Rule 1).
  // PlaygroundWorkshop takes no simEmbed-style prop and is never rendered
  // inside the simulation, so — like BusinessCenterView — this needs no
  // second guard.
  if (isMobileShell) {
    return <MobilePlaygroundView />
  }

  return (
    <div>
      {/* B+ remediation 1.6 (2026-08-10), corrected after a rendered-UI probe:
          the notice was first placed on InteractivePlayground, which serves
          /playground/interactive — but /playground itself renders THIS grid,
          so a curious reader met the simplified build and still saw nothing
          saying so. The graded cell is this surface. */}
      <SimplifiedViewNotice
        className="mb-4"
        what="Some linked engineering workbenches hide advanced controls until you choose Show every control."
        stillReal="Use each tool’s execution badges and scope notice to distinguish cryptographic operations, models, calculators and demonstrations."
      />
      <div className="lg:flex lg:gap-6">
        {/* Mobile sidebar toggle — hidden on desktop */}
        <Button
          type="button"
          variant="ghost"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((o) => !o)}
          className="lg:hidden mb-3 flex w-full min-h-[44px] items-center justify-between rounded-lg border border-border bg-muted/20 px-4 text-sm font-semibold"
        >
          <span className="flex items-center gap-2">
            <FlaskConical size={16} aria-hidden="true" />
            Browse &amp; filter
          </span>
          <ChevronDown
            className={cn('h-4 w-4 transition-transform', sidebarOpen && 'rotate-180')}
            aria-hidden="true"
          />
        </Button>
        {sidebar}
        <section aria-label="Playground tools" className="min-w-0 flex-1 lg:max-w-[1180px] lg:py-6">
          {/* Control bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={`Search ${GRID_TOOL_COUNT} tools, algorithms or keywords…`}
                aria-label="Search tools"
                data-playground-search
                className="h-[42px] rounded-lg pl-10 text-[13.5px]"
              />
              {searchActive ? (
                <Button
                  variant="ghost"
                  onClick={() => setSearchText('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 h-7 w-7 -translate-y-1/2 p-0 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Open command palette"
                  className="absolute right-1.5 top-1/2 h-7 -translate-y-1/2 gap-1 rounded-md border border-border px-2 text-[10.5px] font-medium text-muted-foreground hover:text-foreground"
                >
                  <Command className="w-3 h-3" aria-hidden="true" />K
                </Button>
              )}
            </div>
            <div role="group" aria-label="Filter by runtime" className="flex gap-1.5">
              {RUN_CHIPS.map((chip) => {
                const active = runFilter === chip.value
                const Icon = chip.icon
                return (
                  <Button
                    key={chip.value}
                    variant="ghost"
                    onClick={() => setRunFilter(chip.value)}
                    aria-pressed={active}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11.5px] h-auto font-medium',
                      active
                        ? 'bg-primary/15 text-primary font-semibold'
                        : 'border border-border bg-muted/30 text-muted-foreground hover:border-primary/40'
                    )}
                  >
                    {Icon && (
                      <Icon
                        className={cn(
                          'w-3.5 h-3.5',
                          chip.value === 'browser' && 'text-status-success',
                          chip.value === 'sandbox' && 'text-status-warning'
                        )}
                        aria-hidden="true"
                      />
                    )}
                    {chip.label}
                  </Button>
                )
              })}
            </div>
            <div role="group" aria-label="Filter by difficulty" className="flex gap-1.5">
              {DIFFICULTY_CHIPS.map((chip) => {
                const active = difficulty === chip.value
                return (
                  <Button
                    key={chip.value}
                    variant="ghost"
                    onClick={() => setDifficulty(chip.value)}
                    aria-pressed={active}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-[11.5px] h-auto font-medium',
                      active
                        ? 'bg-primary text-primary-foreground hover:text-primary-foreground font-semibold hover:bg-primary/90'
                        : 'border border-border bg-muted/30 text-muted-foreground hover:border-primary/40'
                    )}
                  >
                    {chip.label}
                  </Button>
                )
              })}
            </div>
            <div className="flex gap-1.5">
              <Button
                variant="ghost"
                onClick={() => setRunsHereOnly(!runsHereOnly)}
                aria-pressed={runsHereOnly}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-[11.5px] h-auto font-medium',
                  runsHereOnly
                    ? 'bg-primary/15 text-primary font-semibold'
                    : 'border border-border bg-muted/30 text-muted-foreground hover:border-primary/40'
                )}
              >
                Runs on this device
              </Button>
            </div>
          </div>

          <div className="mt-6">{mainBody}</div>
        </section>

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
      </div>

      <details className="glass-panel mt-6 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-foreground">
          Browse all {GRID_TOOL_COUNT} tools and {FULL_PLAYGROUND_COUNT} full playgrounds
        </summary>
        <nav
          aria-label="All Crypto Lab pages"
          className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3"
        >
          {ALL_PLAYGROUND_ROUTES.map(({ to, title }) => (
            <Link key={to} to={to} className="text-sm text-primary hover:underline">
              {title} page
            </Link>
          ))}
        </nav>
      </details>
    </div>
  )
}
