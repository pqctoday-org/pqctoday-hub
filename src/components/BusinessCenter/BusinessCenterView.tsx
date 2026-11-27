// SPDX-License-Identifier: AGPL-3.0-only
import { useState, useCallback, useEffect, useMemo } from 'react'
import {
  LayoutDashboard,
  ShieldCheck,
  BookOpen,
  Download,
  Filter,
  Layers,
  X,
  PlayCircle,
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { artifactArchive } from './lib/artifactArchive'
import { NoticeLine, PageHeader, PageSection, StatTiles, StepStrip } from '@/components/grammar'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { PreviewBanner } from '@/components/common/PreviewBanner'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { logEvent, personaLabel } from '@/utils/analytics'
import { useModuleStore } from '@/store/useModuleStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useWorkshopStore, isWorkshopActive } from '@/store/useWorkshopStore'
import { getBusinessCenterZoneEmphasis } from '@/data/personaConfig'
import { getBusinessRoleSequence } from '@/data/businessRoleConfig'
import type { PersonaId } from '@/data/personaIds'
import { useSeedFrameworksFromCountry } from '@/hooks/assessment/useSeedFrameworksFromCountry'
import {
  CSWP39_ZONE_ORDER,
  CSWP39_ZONE_DETAILS,
  zoneFromHash,
  zoneFromQueryParam,
  type ZoneId,
} from '@/data/cswp39ZoneData'
import { usePhaseFilter } from '@/hooks/usePhaseFilter'
import { FRAMEWORK_PHASES } from '@/data/frameworkPhases'
import { useBusinessMetrics } from './hooks/useBusinessMetrics'
import { ZONE_ARTIFACT_TYPES, getArtifactsForZone } from './lib/cswp39StepMapping'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { CardGrid, OutputKindChip, verbLabel } from '@/components/grammar'
import { TYPE_LABELS } from './ArtifactCard'
import { ApplicabilityPanel } from '../applicability/ApplicabilityPanel'
import { CSWP39SectionsNav } from './sections/CSWP39SectionsNav'
import { CSWP39ZonePanel } from './sections/CSWP39ZonePanel'
import { PillarDisclaimer } from './widgets/PillarDisclaimer'
import { ActionItemsSection } from './sections/ActionItemsSection'
import { CompactLearningBar } from './CompactLearningBar'
import { LearningFrameBanner } from './LearningFrameBanner'
import { ARCHITECTURE_PACK_TITLE } from '@/services/architecturePack'
import {
  deriveDensity,
  showSectionsNav,
  showTopToolbar,
  actionItemCap,
  collapseLowerSections,
} from './lib/density'
import { defaultOpenZoneFor } from './lib/lensZone'
import { ArtifactDrawer, type DrawerMode } from './ArtifactDrawer'
import { CryptoAgilityDefinitions } from './widgets/CryptoAgilityDefinitions'
import { ExecutiveWalkthrough } from './ExecutiveWalkthrough'
import { ArchitecturePackPanel } from './ArchitecturePackPanel'
import { OperationsPackPanel } from './OperationsPackPanel'
import { EvidenceBundlePanel } from '@/components/shared/EvidenceBundlePanel'
import { ResearchWorkspacePanel } from '@/components/shared/research/ResearchWorkspacePanel'
import { useCommandCenterOnboardingStore } from '@/store/useCommandCenterOnboardingStore'
import type { ExecutiveDocument, ExecutiveDocumentType } from '@/services/storage/types'
import { commandCenterIntroFor } from '@/data/commandCenterIntro'
import { formatDateStamp } from '@/lib/format'

// What a persona's Command Center learn button opens, and how many of its
// recommended sequence the welcome state foregrounds. The intro (lede and the
// four questions) comes from commandCenterIntroFor.
function learnCtaFor(persona: PersonaId | null): { label: string; to: string } {
  switch (persona) {
    case 'grc':
      return { label: 'Start GRC Learning', to: '/learn/pqc-grc' }
    case 'developer':
      return { label: 'Learn the crypto APIs', to: '/learn/crypto-dev-apis' }
    case 'architect':
      return { label: 'Start the architecture path', to: '/learn/arch-quantum-impact' }
    case 'researcher':
      return { label: 'Read the revision log', to: '/revisions' }
    case 'ops':
      return { label: 'Start operations learning', to: '/learn/migration-program' }
    case 'cert-engineer':
      return { label: 'Start certification learning', to: '/learn/crypto-product-certification' }
    case null:
    case 'executive':
      return { label: 'Start Executive Learning', to: '/learn/exec-quantum-impact' }
    default:
      return { label: 'Open your learning path', to: '/learn' }
  }
}

function topToolCountFor(persona: PersonaId | null): number {
  if (persona === 'developer') return 4
  if (persona === 'researcher') return 2
  return 3
}

// Id of the zone map (the strategic plan). "Explore the six zones" and the
// walkthrough's jump link scroll here once the map is shown.
const ZONE_MAP_ANCHOR = 'command-center-zone-map'

/** The tool cards of this page: the tool's Output kind, what it is for, and one Open action. */
function ToolCards({ tools, title }: { tools: typeof BUSINESS_TOOLS; title: string }) {
  return (
    <CardGrid
      title={title}
      hideTitle
      cards={tools.map((tool) => {
        const kind = tool.outputKind
        return {
          id: tool.id,
          title: tool.name,
          chips: kind ? <OutputKindChip word={kind} /> : undefined,
          body: tool.description,
          action: {
            label: verbLabel('open'),
            ariaLabel: `${verbLabel('open')} ${tool.name}`,
            href: `/business/tools/${tool.id}`,
          },
        }
      })}
    />
  )
}

function WelcomeState({ onExploreZones }: { onExploreZones: () => void }) {
  const navigate = useNavigate()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const intro = commandCenterIntroFor(selectedPersona)
  const learnCta = learnCtaFor(selectedPersona)
  // Top N of the persona's own recommended sequence — foregrounded so the
  // best starting points aren't one extra click away at /business/tools.
  const topToolIds = getBusinessRoleSequence(selectedPersona)
    .steps.slice(0, topToolCountFor(selectedPersona))
    .map((s) => s.id)
  const topTools = topToolIds
    .map((id) => BUSINESS_TOOLS.find((t) => t.id === id))
    .filter((t): t is (typeof BUSINESS_TOOLS)[number] => Boolean(t))

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 md:p-8 text-center">
        <LayoutDashboard size={44} className="mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-xl font-semibold mb-2 font-display text-heading">
          Welcome to your PQC Command Center
        </h2>
        <p className="text-sm text-muted-foreground mb-6 max-w-lg mx-auto">{intro.lede}</p>
        {intro.showGuidedOverview && (
          <div className="mb-6">
            <Link
              to="/simulation?run=exec"
              className={cn(buttonVariants({ variant: 'gradient', size: 'sm' }), 'gap-1.5')}
            >
              <PlayCircle size={14} aria-hidden="true" />
              New here? Watch the guided overview
            </Link>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2 text-left max-w-2xl mx-auto">
          {intro.questions.map((item) => (
            <Link
              key={item.q}
              to={item.to}
              className="glass-panel glass-panel-row p-4 hover:border-primary/40 transition-colors group"
            >
              <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                {item.q}
              </p>
              <p className="text-xs text-muted-foreground mt-1 mb-2 leading-relaxed">{item.desc}</p>
              <span className="text-xs font-medium text-primary">{item.cta} →</span>
            </Link>
          ))}
        </div>
      </div>

      {topTools.length > 0 && (
        <section className="space-y-3">
          <h2 className="type-eyebrow">Start with these tools</h2>
          <ToolCards tools={topTools} title="Business tools" />
        </section>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="outline" onClick={onExploreZones}>
          <Layers size={16} className="mr-2" />
          Explore the six zones
        </Button>
        <Button variant="outline" onClick={() => navigate('/compliance?tab=compliance')}>
          <ShieldCheck size={16} className="mr-2" />
          Explore Compliance
        </Button>
        <Button variant="outline" onClick={() => navigate(learnCta.to)}>
          <BookOpen size={16} className="mr-2" />
          {learnCta.label}
        </Button>
      </div>

      <div className="text-center">
        <Link to="/business/tools" className="text-sm font-medium text-primary hover:underline">
          Browse all {BUSINESS_TOOLS.length} planning tools →
        </Link>
      </div>
    </div>
  )
}

function ContextBanner({
  industry,
  country,
  completedAt,
}: {
  industry: string
  country: string
  completedAt: string | null
}) {
  if (!industry && !country && !completedAt) return null

  const parts: string[] = []
  if (industry) parts.push(industry)
  if (country) parts.push(country)
  if (completedAt) {
    parts.push(`Last assessed: ${formatDateStamp(completedAt)}`)
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-6">
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5">·</span>}
          {p}
        </span>
      ))}
    </div>
  )
}

const TYPE_FILTER_ITEMS = [
  { id: 'all', label: 'All Types' },
  ...Object.entries(TYPE_LABELS).map(([id, label]) => ({ id, label })),
]

/**
 * Phase-filtered tools view — rendered only when `?phase=<id>` is active.
 * Narrows the registered BUSINESS_TOOLS to the few tagged for the active phase and
 * fronts them with a compact "Phase N — <name>" header (from FRAMEWORK_PHASES)
 * plus a "clear phase" affordance. When no phase is active this component is not
 * mounted at all, so the default Command Center renders unchanged.
 */
function PhaseToolsView({ onClearPhase }: { onClearPhase: () => void }) {
  const { matches, activePhase } = usePhaseFilter()
  // activePhase is non-null here by construction (caller gates the mount), but
  // guard anyway so the lookup is type-safe. `activePhase` is a validated
  // PhaseId from usePhaseFilter, so the keyed access is safe.
  // eslint-disable-next-line security/detect-object-injection
  const phase = activePhase ? FRAMEWORK_PHASES[activePhase] : null

  const phaseTools = useMemo(
    () => BUSINESS_TOOLS.filter((tool) => matches(tool.frameworkPhase)),
    [matches]
  )

  if (!phase) return null

  const phaseLabel = phase.number !== null ? `Phase ${phase.number} — ${phase.name}` : phase.name

  return (
    <div className="space-y-4">
      <div className="glass-panel p-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1">
            Phase view
          </div>
          <h2 className="text-lg font-semibold font-display text-heading">{phaseLabel}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{phase.tagline}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearPhase}
          className="shrink-0 h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
          aria-label="Clear phase filter"
        >
          <X size={14} />
          Clear phase
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {phaseTools.length} tool{phaseTools.length !== 1 ? 's' : ''} for this phase
        </span>
      </div>

      {phaseTools.length === 0 ? (
        <div className="glass-panel p-6 text-sm text-muted-foreground text-center">
          No business tools are tagged for this phase yet.
        </div>
      ) : (
        <ToolCards tools={phaseTools} title={phaseLabel} />
      )}
    </div>
  )
}

export function BusinessCenterView() {
  const forYou = usePersonaForYou('/business')
  useSeedFrameworksFromCountry()
  const metrics = useBusinessMetrics()
  const deleteExecutiveDocument = useModuleStore((s) => s.deleteExecutiveDocument)
  const updateExecutiveDocument = useModuleStore((s) => s.updateExecutiveDocument)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const workshopActive = useWorkshopStore((s) => isWorkshopActive(s.mode))
  const hasSeenExecWalkthrough = useCommandCenterOnboardingStore((s) => s.hasSeenExecWalkthrough)
  const zoneEmphasis = useMemo(
    () => getBusinessCenterZoneEmphasis(selectedPersona),
    [selectedPersona]
  )
  // Read live from cswp39ZoneData rather than hardcoding a zone count/names —
  // the same "never hardcode derived data" rule applied throughout this
  // 2026-08-01 audit's fixes (e.g. the Library corpus-count correction).
  const curiousPreviewZoneNames = useMemo(
    () =>
      CSWP39_ZONE_ORDER.map((zone) => {
        // eslint-disable-next-line security/detect-object-injection -- `zone` is a ZoneId, a closed union
        return CSWP39_ZONE_DETAILS[zone].title
      }).join(', '),
    []
  )

  // Density adapts the page to the user's persona/experience. See lib/density.ts.
  const density = useMemo(
    () => deriveDensity(selectedPersona, experienceLevel),
    [selectedPersona, experienceLevel]
  )

  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  // ?phase=<id> overlay — when active, the page swaps its zone body for a
  // compact phase header + the BUSINESS_TOOLS narrowed to that phase. When
  // null, the page behaves exactly as before (no visual change).
  const { activePhase } = usePhaseFilter()

  // Clear the phase filter without disturbing any other query params (e.g.
  // ?zone=) so deep-links stay intact.
  const handleClearPhase = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('phase')
        return next
      },
      { replace: true }
    )
  }, [setSearchParams])

  // ?zone=<id> deep-link (used by the Workshop Video Mode and external links).
  // Only valid CSWP-39 zone ids are honoured; anything else is ignored.
  // Resolved synchronously during render so we avoid set-state-in-effect.
  const zoneFromQuery = useMemo<ZoneId | null>(
    () => zoneFromQueryParam(searchParams.get('zone')),
    [searchParams]
  )
  // The zone the selected role opens (see lens-zone). Same zone the open-zone
  // state starts on, so the footer and the open panel name the same zone.
  const lensZone = defaultOpenZoneFor(selectedPersona)
  // The zone on show is the one the address names (?zone=<zone id>), else the zone the role's
  // lens opens. Switching zones writes ?zone= (a plan-zone change replaces the history entry).
  const effectiveOpenZone: ZoneId = zoneFromQuery ?? lensZone

  // A ?zone= deep link arriving scrolls the zone map into view once.
  const [appliedZoneQuery, setAppliedZoneQuery] = useState<ZoneId | null>(null)

  // Whether the full zone map shows on an empty profile. A zone link (?zone=, or a
  // #zone-/#step- hash naming a real zone) or "Explore the six zones" turns it on.
  // It is state captured at arrival, so removing ?zone= from the URL below does not
  // send the page back to the welcome screen.
  const [showZoneMap, setShowZoneMap] = useState<boolean>(
    () => zoneFromQuery !== null || zoneFromHash(window.location.hash) !== null
  )
  // Scroll request, handled after the map is in the DOM. A new object each time,
  // so a repeat request for the same target still scrolls.
  const [scrollRequest, setScrollRequest] = useState<{ id: string } | null>(null)
  const requestZoneMap = useCallback(() => {
    setShowZoneMap(true)
    setScrollRequest({ id: ZONE_MAP_ANCHOR })
  }, [])

  if (zoneFromQuery !== appliedZoneQuery) {
    setAppliedZoneQuery(zoneFromQuery)
    if (zoneFromQuery) setShowZoneMap(true)
  }

  // Legacy hash redirects. Keeps old inbound URLs from CSWP39StepBadge / Report
  // nav (#step-govern), and from the previous §3-§6 iteration (#section-strategic),
  // working after this Fig 3 rebuild. Maps any legacy id to its zone via
  // `legacyToZoneId`.
  useEffect(() => {
    const remapHash = () => {
      const zoneId = zoneFromHash(window.location.hash)
      if (!zoneId) return
      // An old #step-… / #zone-… address becomes ?zone=<zone id>.
      const sp = new URLSearchParams(window.location.search)
      sp.set('zone', zoneId)
      navigate({ search: `?${sp.toString()}`, hash: '' }, { replace: true })
      setShowZoneMap(true)
      setScrollRequest({ id: ZONE_MAP_ANCHOR })
    }
    remapHash()
    window.addEventListener('hashchange', remapHash)
    return () => window.removeEventListener('hashchange', remapHash)
  }, [navigate])

  // Scrolls to the requested target once it is rendered. Declared after the
  // effects that set a request, so a request made on mount is handled in the
  // same commit.
  useEffect(() => {
    if (!scrollRequest) return
    document
      .getElementById(scrollRequest.id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [scrollRequest])

  const handleZoneSelect = useCallback(
    (zone: ZoneId) => {
      logEvent('Business Center', 'Zone Select', personaLabel(zone))
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set('zone', zone)
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const [showFrame, setShowFrame] = useState(false)

  // Filter state
  const [typeFilter, setTypeFilter] = useState('all')

  // Drawer state. Create mode uses `drawerCreateType` with a null document; view/edit
  // use `drawerDoc` with createType cleared. The drawer itself handles the transition
  // from create → view once a new document of the given type is persisted.
  const [drawerDoc, setDrawerDoc] = useState<ExecutiveDocument | null>(null)
  const [drawerCreateType, setDrawerCreateType] = useState<ExecutiveDocumentType | null>(null)
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('view')

  // All artifacts flat list (for ZIP export + filter count)
  const allArtifacts = useMemo(
    () => Object.values(metrics.artifactsByPillar ?? {}).flat(),
    [metrics.artifactsByPillar]
  )
  const filteredArtifacts = useMemo(
    () => (typeFilter === 'all' ? allArtifacts : allArtifacts.filter((d) => d.type === typeFilter)),
    [allArtifacts, typeFilter]
  )

  const handleViewArtifact = useCallback((doc: ExecutiveDocument) => {
    setDrawerDoc(doc)
    setDrawerCreateType(null)
    setDrawerMode('view')
  }, [])

  const handleEditArtifact = useCallback((doc: ExecutiveDocument) => {
    setDrawerDoc(doc)
    setDrawerCreateType(null)
    setDrawerMode('edit')
  }, [])

  const handleCreateArtifact = useCallback((type: ExecutiveDocumentType) => {
    setDrawerDoc(null)
    setDrawerCreateType(type)
    setDrawerMode('create')
  }, [])

  const handleDeleteArtifact = useCallback(
    (doc: ExecutiveDocument) => {
      deleteExecutiveDocument(doc.id)
    },
    [deleteExecutiveDocument]
  )

  const handleCloseDrawer = useCallback(() => {
    setDrawerDoc(null)
    setDrawerCreateType(null)
  }, [])

  // Drawer signals that a new artifact was persisted while in create mode —
  // transition to view the freshly-saved document.
  const handleArtifactCreated = useCallback((doc: ExecutiveDocument) => {
    setDrawerDoc(doc)
    setDrawerCreateType(null)
    setDrawerMode('view')
  }, [])

  const handleRenameArtifact = useCallback(
    (id: string, newTitle: string) => {
      updateExecutiveDocument(id, { title: newTitle })
    },
    [updateExecutiveDocument]
  )

  const handleExportZip = useCallback(async () => {
    if (filteredArtifacts.length === 0) return
    logEvent(
      'Business Center',
      'Export Artifacts ZIP',
      personaLabel(`count=${filteredArtifacts.length}`)
    )
    const zip = artifactArchive(filteredArtifacts)
    const blob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pqc-artifacts.zip'
    a.click()
    URL.revokeObjectURL(url)
  }, [filteredArtifacts])

  const zoneCallbacks = {
    onViewArtifact: handleViewArtifact,
    onEditArtifact: handleEditArtifact,
    onDeleteArtifact: handleDeleteArtifact,
    onRenameArtifact: handleRenameArtifact,
    onCreateArtifact: handleCreateArtifact,
  }

  // One step per CSWP.39 zone, with how many of its artifact types are created.
  const zoneSteps = CSWP39_ZONE_ORDER.map((zone) => ({
    id: zone,
    // eslint-disable-next-line security/detect-object-injection -- `zone` is a ZoneId, a closed union
    label: CSWP39_ZONE_DETAILS[zone].title,
    count: new Set(getArtifactsForZone(metrics, zone).map((doc) => doc.type)).size,
    // The count as done out of total ("0/22"); a zone with nothing that applies shows a dash.
    // eslint-disable-next-line security/detect-object-injection -- `zone` is a ZoneId, a closed union
    countLabel: ZONE_ARTIFACT_TYPES[zone].length
      ? `${new Set(getArtifactsForZone(metrics, zone).map((doc) => doc.type)).size}/${ZONE_ARTIFACT_TYPES[zone].length}`
      : '—',
    data: { 'workshop-target': `business-zone-${zone}` },
  }))
  const createdTypes = zoneSteps.reduce((n, z) => n + z.count, 0)
  const totalTypes = CSWP39_ZONE_ORDER.reduce(
    // eslint-disable-next-line security/detect-object-injection -- `zone` is a ZoneId, a closed union
    (n, zone) => n + ZONE_ARTIFACT_TYPES[zone].length,
    0
  )
  // The architect's pack is the Assets zone's own content; in another zone it follows the zone.
  const packInZone = selectedPersona === 'architect' && effectiveOpenZone === 'assets'
  const overviewTiles = [
    { id: 'artifacts', label: 'Artifacts created', value: `${createdTypes} / ${totalTypes}` },
    {
      id: 'zones',
      label: 'Zones started',
      value: `${zoneSteps.filter((z) => z.count > 0).length} / ${CSWP39_ZONE_ORDER.length}`,
    },
    { id: 'steps', label: 'Next steps', value: String(metrics.actionItems.length) },
    {
      id: 'risk',
      label: 'Risk score',
      value: metrics.riskScore === null ? 'Not assessed' : `${metrics.riskScore} / 100`,
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6" data-testid="bc-dashboard-ready">
      <PageHeader
        eyebrow={zoneEmphasis.headline}
        title="Command Center"
        count={{ value: totalTypes, unit: 'plan items' }}
        summary={
          zoneEmphasis.tagline ??
          'Your PQC readiness command center, organised around the NIST CSWP.39 Fig 3 Crypto Agility Strategic Plan (Considerations for Achieving Crypto Agility, Dec 2025, updated June 2026).'
        }
        titleClassName="page-title"
        forYou={forYou}
        className="mb-4"
      />

      {/* LearningFrame — names what kind of artifact this page is. The
           Command Center is a worked example of a PQC program (NIST CSWP.39
           Fig 3), not a real GRC console. Density label adapts to persona. */}
      <NoticeLine
        about="a worked example of a PQC program"
        notA="a real GRC console"
        onMore={() => setShowFrame((v) => !v)}
        className="mb-4"
      />
      {showFrame && (
        <LearningFrameBanner
          kind="Worked example"
          description="A reference Command Center organised around the NIST CSWP.39 Fig 3 strategic plan. Use it to learn the shape of a real PQC program — then build your own off-platform."
          densityLabel={density}
        />
      )}

      <ContextBanner
        industry={metrics.industry}
        country={metrics.country}
        completedAt={metrics.completedAt}
      />

      {/* Role packs — the architect's review document, the operations pack and
           the researcher's evidence bundle.
           Shown even with nothing saved, because the missing-section list is the path. */}
      {selectedPersona === 'ops' && <OperationsPackPanel />}
      {selectedPersona === 'researcher' && <EvidenceBundlePanel placement="command-center" />}
      {selectedPersona === 'researcher' && <ResearchWorkspacePanel />}

      {/* Curious users land here only via URL deep-link (PERSONA_NAV_PATHS.curious
          omits /business). Show a soft preview banner instead of a hard 403 so
          the page still teaches the shape of a PQC program. (P14-P0-01) */}
      {selectedPersona === 'curious' && (
        <PreviewBanner
          pageContext={`GRC, Architect, Developer, Ops, Researcher (the ${curiousPreviewZoneNames} zones)`}
        />
      )}

      {/* "Board pack in 3 steps" — shown once on an executive's first visit
          (design_handoff_2026_pages/IMPLEMENTATION-PLAN-COMMAND-CENTER-2026-
          08-01.md §3.1); the zone map below is unaffected either way. */}
      {selectedPersona === 'executive' && !hasSeenExecWalkthrough && (
        <ExecutiveWalkthrough onJumpToZoneMap={requestZoneMap} />
      )}

      {/* ?phase=<id> overlay — when a phase is active, replace the zone body
           with a compact phase header + the tools narrowed to that phase. When
           null, the original Command Center body renders unchanged. */}
      {activePhase ? (
        <PhaseToolsView onClearPhase={handleClearPhase} />
      ) : (
        <>
          {/* Filter + Export bar — gated to advanced density. Basic/intermediate
           learners don't need a portfolio toolbar at the top; cross-zone
           filtering belongs on the artifact library page. */}
          {!metrics.isFullyEmpty && allArtifacts.length > 0 && showTopToolbar(density) && (
            <div className="flex flex-wrap items-center gap-3 mb-6 max-md:flex-col max-md:items-stretch">
              <Filter size={14} className="text-muted-foreground shrink-0" />
              <FilterDropdown
                items={TYPE_FILTER_ITEMS}
                selectedId={typeFilter}
                onSelect={setTypeFilter}
                label="Filter by type"
                noContainer
              />
              <span className="text-xs text-muted-foreground">
                {filteredArtifacts.length} artifact{filteredArtifacts.length !== 1 ? 's' : ''}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="ml-auto gap-1.5 max-md:w-full max-md:justify-center max-md:ml-0"
                onClick={handleExportZip}
                disabled={filteredArtifacts.length === 0}
              >
                <Download size={14} />
                Export ZIP
              </Button>
            </div>
          )}

          {/* Page-level empty state — bypassed when a workshop is active so the
           cue tour can target zone panels + artifact placeholders even when
           the user hasn't yet completed an assessment. */}
          {metrics.isFullyEmpty && !workshopActive && !showZoneMap ? (
            <WelcomeState onExploreZones={requestZoneMap} />
          ) : (
            <div className="space-y-6">
              {/* The plan: the six zones as one strip (block 12) with how many of each zone's items are
               done; the zone on show is ?zone=. */}
              <div id={ZONE_MAP_ANCHOR}>
                <PageSection
                  title="CSWP.39 crypto-agility plan"
                  aside="zones and items done, measured live"
                >
                  <div className="flex flex-col gap-2">
                    <StepStrip
                      label="CSWP 39 zones"
                      arrows
                      marks={false}
                      steps={zoneSteps}
                      currentId={effectiveOpenZone}
                      onSelect={(id) => handleZoneSelect(id as ZoneId)}
                    />
                    <p className="type-small text-muted-foreground">
                      The current zone opens below; counts are items done out of items that apply to
                      you.
                    </p>
                  </div>
                </PageSection>
              </div>

              {/* The open zone: its name is the section heading (the page title stays Command Center). */}
              <PageSection
                title={CSWP39_ZONE_DETAILS[effectiveOpenZone].title}
                aside={packInZone ? 'architecture pack' : undefined}
              >
                <div className="flex flex-col gap-4">
                  {packInZone && <ArchitecturePackPanel hideHeading />}
                  <CSWP39ZonePanel
                    key={effectiveOpenZone}
                    zone={effectiveOpenZone}
                    metrics={metrics}
                    open
                    featuredArtifacts={zoneEmphasis.featuredArtifacts[effectiveOpenZone]}
                    density={density}
                    titleHidden
                    {...zoneCallbacks}
                  />
                </div>
              </PageSection>

              {selectedPersona === 'architect' && !packInZone && (
                <PageSection title={ARCHITECTURE_PACK_TITLE}>
                  <ArchitecturePackPanel hideHeading />
                </PageSection>
              )}

              <PillarDisclaimer className="px-1" />

              {/* Personalised next steps, as cards. Cap by density (basic=3, intermediate=4, advanced=5). */}
              <ActionItemsSection metrics={metrics} cap={actionItemCap(density)} />

              {/* The four counts of the page (block 4). */}
              <StatTiles title="Command Center at a glance" tiles={overviewTiles} />

              {/* What applies to your profile — drives prioritization across the strategic plan */}
              <ApplicabilityPanel variant="summary-card" />

              {/* §3-§6 document-section nav — advanced density only. Auditors and
               researchers want it; basic learners get the Fig 3 zone view alone. */}
              {showSectionsNav(density) && <CSWP39SectionsNav onZoneSelect={handleZoneSelect} />}

              {/* Bottom cross-cut: learning bar. Collapsed by default at advanced
               density (developer/researcher persona, or no persona picked yet —
               the default a first-time visitor lands on) so they reach the
               actionable zone panels above faster; header stays visible, one
               click away, not removed. */}
              <CompactLearningBar
                modules={
                  selectedPersona === 'grc' ? metrics.grcModuleProgress : metrics.execModuleProgress
                }
                pathTitle={selectedPersona === 'grc' ? 'GRC Learning Path' : undefined}
                fallbackTo={selectedPersona === 'grc' ? '/learn/pqc-grc' : undefined}
                defaultCollapsed={collapseLowerSections(density)}
              />

              {/* Hidden-by-lens transparency footer (P14-P1-04) — names the zone
               this persona's lens opens and the zones it features, so the user
               knows other lenses exist. Renders only when a persona with a lens
               is selected. Acts as a soft invite to switch role via the chip in
               the page header. */}
              {selectedPersona && Object.keys(zoneEmphasis.featuredArtifacts).length > 0 && (
                <div className="px-1 text-xs text-muted-foreground leading-relaxed border-t border-border/40 pt-3">
                  <span className="font-medium text-foreground">Your {selectedPersona} lens</span>{' '}
                  opens the{' '}
                  <span className="text-primary">{CSWP39_ZONE_DETAILS[lensZone].title}</span> zone
                  and features a curated artifact set (
                  {Object.keys(zoneEmphasis.featuredArtifacts).length} of {CSWP39_ZONE_ORDER.length}{' '}
                  zones featured). Switch persona via the chip in the page header to see other
                  lenses — every zone and artifact stays reachable.
                </div>
              )}

              {/* Glossary surface — primary NIST CSWP 39 definition + alternative
               framework definitions from Appendix B (FS-ISAC, ATIS, ETSI,
               CARAF, 2016 NIST workshop). Low-prominence accordion at the
               bottom of the dashboard so it doesn't compete with the
               strategic plan but is discoverable. (Audit T2.) */}
              <CryptoAgilityDefinitions />
            </div>
          )}
        </>
      )}

      {/* Artifact Drawer — handles view, edit, and create modes for every artifact
          type. Builder components are sourced from the shared businessToolsRegistry
          so the /business/tools/:id route and this drawer stay in lockstep. */}
      {(drawerDoc || drawerCreateType) && (
        <ArtifactDrawer
          document={drawerDoc}
          createType={drawerCreateType}
          mode={drawerMode}
          onClose={handleCloseDrawer}
          onModeChange={setDrawerMode}
          onCreated={handleArtifactCreated}
        />
      )}
    </div>
  )
}
