// SPDX-License-Identifier: AGPL-3.0-only
import { ChartBlockBoundary as BlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { buildFlagUrl } from '@/utils/endorsement'
import { useState, useCallback, useEffect, useMemo } from 'react'
import { Download, Layers, PlayCircle, ShieldCheck, BookOpen, X } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { artifactArchive } from './lib/artifactArchive'
import {
  LearningFrame,
  ListPage,
  NextAction,
  NoticeLine,
  PageHeader,
  PageSection,
  RoleButton,
  SegmentedControl,
  StatTiles,
  StepStrip,
  roleButtonClass,
  type ShapeSection,
} from '@/components/grammar'
import { HubLensRow } from '@/components/shared/HubLensRow'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { PreviewBanner } from '@/components/common/PreviewBanner'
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
import { PILOT_SITE_PAGES } from '@/data/pilotGrammarCopy'
import { TYPE_LABELS } from './ArtifactCard'
import { ApplicabilityPanel } from '../applicability/ApplicabilityPanel'
import { CSWP39SectionsNav } from './sections/CSWP39SectionsNav'
import { CSWP39ZonePanel } from './sections/CSWP39ZonePanel'
import { PillarDisclaimer } from './widgets/PillarDisclaimer'
import { ActionItemsSection } from './sections/ActionItemsSection'
import { CompactLearningBar } from './CompactLearningBar'
import { LearningFrameBanner } from './LearningFrameBanner'
import { ARCHITECTURE_PACK_TITLE } from '@/services/architecturePack'
import { deriveDensity, showSectionsNav, showTopToolbar, actionItemCap } from './lib/density'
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
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { globeCountryName } from '@/components/World/worldCoverage'
import {
  worldGlobeCountryHref,
  worldIndustryHref,
  worldRoleHref,
} from '@/components/World/worldHref'

const planningIssueUrl = buildFlagUrl({
  category: 'pqc-tool-endorsement',
  title: 'Command Center failed to load',
  resourceType: 'Hub page',
  resourceId: 'Command Center',
  resourceDetails: 'The planning workspace could not load.',
  pageUrl: '/business',
})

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
  return <ToolCardsBlock tools={tools} title={title} hideTitle />
}

function ToolCardsBlock({
  tools,
  title,
  actions,
  hideTitle = false,
}: {
  tools: typeof BUSINESS_TOOLS
  title: string
  actions?: React.ReactNode
  hideTitle?: boolean
}) {
  return (
    <CardGrid
      title={title}
      hideTitle={hideTitle}
      description={actions && <div className="flex flex-wrap gap-2">{actions}</div>}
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

/** The welcome state (nothing saved yet): the four board questions, then the role's start-here tools. */
function WelcomeBlocks({ onExploreZones }: { onExploreZones: () => void }) {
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
    <>
      <CardGrid
        title="Welcome to your PQC Command Center"
        hideTitle={false}
        description={intro.lede}
        aside={
          intro.showGuidedOverview ? (
            <Link to="/simulation?run=exec" className={roleButtonClass('secondary', true)}>
              <PlayCircle size={14} aria-hidden="true" />
              New here? Watch the guided overview
            </Link>
          ) : undefined
        }
        cards={intro.questions.map((item) => ({
          id: item.q,
          title: item.q,
          body: item.desc,
          action: { label: item.cta, href: item.to, ariaLabel: `${item.cta}: ${item.q}` },
        }))}
      />
      {topTools.length > 0 && (
        <ToolCardsBlock
          tools={topTools}
          title="Start with these tools"
          actions={
            <>
              <RoleButton dense onClick={onExploreZones}>
                <Layers size={14} aria-hidden="true" />
                Explore the six zones
              </RoleButton>
              <Link
                to="/compliance?tab=progress-landscape&pillar=comply"
                className={roleButtonClass('secondary', true)}
              >
                <ShieldCheck size={14} aria-hidden="true" />
                Explore Compliance
              </Link>
              <Link to={learnCta.to} className={roleButtonClass('secondary', true)}>
                <BookOpen size={14} aria-hidden="true" />
                {learnCta.label}
              </Link>
              <Link to="/business/tools" className={roleButtonClass('quiet', true)}>
                Browse all {BUSINESS_TOOLS.length} planning tools →
              </Link>
            </>
          }
        />
      )}
    </>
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
      <div className="rounded-2xl border border-border bg-card p-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="type-eyebrow font-semibold text-primary mb-1">Phase view</div>
          <h2 className="type-section-title">{phaseLabel}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{phase.tagline}</p>
        </div>
        <RoleButton
          emphasis="quiet"
          dense
          onClick={onClearPhase}
          className="shrink-0"
          aria-label="Clear phase filter"
        >
          <X size={14} aria-hidden="true" />
          Clear phase
        </RoleButton>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {phaseTools.length} tool{phaseTools.length !== 1 ? 's' : ''} for this phase
        </span>
      </div>

      {phaseTools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground text-center">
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

  const [allZones, setAllZones] = useState(false)
  const handleZoneSelect = useCallback(
    (zone: ZoneId) => {
      setAllZones(false)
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

  const isPhone = useIsMobileShell()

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
  const liveDrawerDoc = useMemo(() => {
    if (!drawerDoc) return null
    return allArtifacts.find((d) => d.id === drawerDoc.id) ?? drawerDoc
  }, [allArtifacts, drawerDoc])
  const filteredArtifacts = useMemo(
    () => (typeFilter === 'all' ? allArtifacts : allArtifacts.filter((d) => d.type === typeFilter)),
    [allArtifacts, typeFilter]
  )

  const handleViewArtifact = useCallback(
    (doc: ExecutiveDocument) => {
      setDrawerDoc(doc)
      setDrawerCreateType(null)
      setDrawerMode('view')
    },
    [setDrawerMode]
  )

  const handleEditArtifact = useCallback(
    (doc: ExecutiveDocument) => {
      setDrawerDoc(doc)
      setDrawerCreateType(null)
      setDrawerMode('edit')
    },
    [setDrawerMode]
  )

  const handleCreateArtifact = useCallback(
    (type: ExecutiveDocumentType) => {
      setDrawerDoc(null)
      setDrawerCreateType(type)
      setDrawerMode('create')
    },
    [setDrawerMode]
  )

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
  const handleArtifactCreated = useCallback(
    (doc: ExecutiveDocument) => {
      setDrawerDoc(doc)
      setDrawerCreateType(null)
      setDrawerMode('view')
    },
    [setDrawerMode]
  )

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
  const visibleZones = allZones ? CSWP39_ZONE_ORDER : [effectiveOpenZone]
  const packInZone = selectedPersona === 'architect' && visibleZones.includes('assets')
  const firstNextAction = metrics.actionItems[0]
  const overviewTiles = [
    { id: 'artifacts', label: 'Artifacts created', value: `${createdTypes} / ${totalTypes}` },
    {
      id: 'zones',
      label: 'Zones started',
      value: `${zoneSteps.filter((z) => z.count > 0).length} / ${CSWP39_ZONE_ORDER.length}`,
    },
    {
      id: 'steps',
      label: 'Next steps',
      value: String(metrics.actionItems.length),
      action: firstNextAction ? `Next: ${firstNextAction.title}` : undefined,
    },
    {
      id: 'risk',
      label: 'Risk score',
      value: metrics.riskScore === null ? 'Not assessed' : `${metrics.riskScore} / 100`,
    },
  ]

  const showToolbar = !metrics.isFullyEmpty && allArtifacts.length > 0 && showTopToolbar(density)
  const welcome = metrics.isFullyEmpty && !workshopActive && !showZoneMap

  const ccGlobeCountry = globeCountryName(metrics.country)
  const header = (
    <PageHeader
      eyebrow={zoneEmphasis.headline}
      title="Command Center"
      editorialQuestion="What needs governance first?"
      count={{ value: totalTypes, unit: 'plan items' }}
      decision={PILOT_SITE_PAGES.commandCenter.decision}
      takeaway={zoneEmphasis.tagline ?? PILOT_SITE_PAGES.commandCenter.takeaway}
      titleClassName="page-title"
      forYou={forYou}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <WorldLinkPill
            to={
              metrics.industry
                ? worldIndustryHref(metrics.industry)
                : selectedPersona
                  ? worldRoleHref(selectedPersona)
                  : '/world?level=city'
            }
            label={
              metrics.industry
                ? 'See sector in the World'
                : selectedPersona
                  ? 'See role in the World'
                  : 'See it in the World'
            }
            title="Open the matching place or role room in the World City"
            testId="command-center-world-link"
          />
          {ccGlobeCountry && (
            <WorldLinkPill
              to={worldGlobeCountryHref(ccGlobeCountry)}
              label={`${ccGlobeCountry} on the Globe`}
              title={`Open ${ccGlobeCountry} on the World Globe`}
              testId="command-center-world-globe-link"
            />
          )}
        </div>
      }
    />
  )

  // The band's More holds what names this page: a worked example, its density, the profile it is
  // read for, the pillar disclaimer and the lens note.
  const noticeMore = (
    <div className="flex flex-col gap-2">
      <LearningFrameBanner
        kind="Worked example"
        description="A reference Command Center organized around the NIST CSWP.39 Fig 3 strategic plan. Use it to learn the shape of a real PQC program — then build your own off-platform."
        densityLabel={density}
      />
      <ContextBanner
        industry={metrics.industry}
        country={metrics.country}
        completedAt={metrics.completedAt}
      />
      <PillarDisclaimer />
      {selectedPersona && Object.keys(zoneEmphasis.featuredArtifacts).length > 0 && (
        <p className="type-small text-muted-foreground">
          <span className="font-medium text-foreground">Your {selectedPersona} lens</span> opens the{' '}
          <span className="text-primary-legible">{CSWP39_ZONE_DETAILS[lensZone].title}</span> zone
          and features a curated artifact set ({Object.keys(zoneEmphasis.featuredArtifacts).length}{' '}
          of {CSWP39_ZONE_ORDER.length} zones featured). Change the Role pill to see other lenses —
          every zone and artifact stays reachable.
        </p>
      )}
    </div>
  )
  const notice = (
    <>
      <NoticeLine
        about="a worked example of a PQC program"
        notA="a real GRC console"
        more={noticeMore}
      />
      {/* Curious users land here only via URL deep-link (PERSONA_NAV_PATHS.curious
          omits /business): a soft preview note instead of a hard 403. (P14-P0-01) */}
      {selectedPersona === 'curious' && (
        <div data-notice>
          <PreviewBanner
            pageContext={`GRC, Architect, Developer, Ops, Researcher (the ${curiousPreviewZoneNames} zones)`}
          />
        </div>
      )}
    </>
  )

  const filters = <HubLensRow facetKey="command" persona={selectedPersona} isPhone={isPhone} />

  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="measured live from what you have saved"
      tiles={overviewTiles}
    />
  )

  // Filter and Export: tools beside the plan heading (advanced density; once artifacts exist).
  const planTools = showToolbar ? (
    <>
      <FilterDropdown
        items={TYPE_FILTER_ITEMS}
        selectedId={typeFilter}
        onSelect={setTypeFilter}
        label="Filter by type"
        noContainer
      />
      <span className="type-small text-muted-foreground">
        {filteredArtifacts.length} artifact{filteredArtifacts.length !== 1 ? 's' : ''}
      </span>
      <RoleButton dense onClick={handleExportZip} disabled={filteredArtifacts.length === 0}>
        <Download size={14} aria-hidden="true" />
        Export ZIP
      </RoleButton>
    </>
  ) : undefined

  const planBlocks = (
    <div className="flex flex-col gap-6">
      {/* The plan: the six zones as one strip (block 12) with how many of each zone's items are
          done; the zone on show is ?zone=. */}
      <div id={ZONE_MAP_ANCHOR}>
        <PageSection
          title="CSWP.39 crypto-agility plan"
          aside={
            <>
              <SegmentedControl
                ariaLabel="Zone view"
                look="tool"
                options={[
                  { value: 'one', label: 'One zone' },
                  { value: 'all', label: 'All zones' },
                ]}
                value={allZones ? 'all' : 'one'}
                onChange={(value) => setAllZones(value === 'all')}
              />
              {planTools}
            </>
          }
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
              Counts are items done out of items that apply to you.
            </p>
          </div>
        </PageSection>
      </div>

      {visibleZones.map((zone) => (
        <PageSection
          key={zone}
          title={CSWP39_ZONE_DETAILS[zone].title}
          aside={packInZone && zone === 'assets' ? 'architecture pack' : undefined}
        >
          <div className="flex flex-col gap-4">
            {packInZone && zone === 'assets' && <ArchitecturePackPanel hideHeading />}
            <CSWP39ZonePanel
              zone={zone}
              metrics={metrics}
              open
              featuredArtifacts={zoneEmphasis.featuredArtifacts[zone]}
              density={density}
              titleHidden
              {...zoneCallbacks}
            />
          </div>
        </PageSection>
      ))}

      <div>
        <Link to="/business/tools" className={roleButtonClass('quiet', true)}>
          Browse all {BUSINESS_TOOLS.length} planning tools →
        </Link>
      </div>
      {/* Personalised next steps, as cards. Cap by density (basic=3, intermediate=4, advanced=5). */}
      <ActionItemsSection metrics={metrics} cap={actionItemCap(density)} />
    </div>
  )

  const main = activePhase ? (
    <PhaseToolsView onClearPhase={handleClearPhase} />
  ) : welcome ? (
    <WelcomeBlocks onExploreZones={requestZoneMap} />
  ) : (
    planBlocks
  )

  // Role packs and the rest of the page, as named closed sections after the plan (decision 115).
  const learningModules = metrics.roleModuleProgress
  const sections: ShapeSection[] = [
    ...(selectedPersona === 'architect' && !packInZone
      ? [
          {
            id: 'architecture-pack',
            level: 'evidence' as const,
            title: ARCHITECTURE_PACK_TITLE,
            summary: 'The architect’s review document, collected from your saved sections',
            content: <ArchitecturePackPanel hideHeading />,
          },
        ]
      : []),
    ...(selectedPersona === 'ops'
      ? [
          {
            id: 'operations-pack',
            level: 'evidence' as const,
            title: 'Operations pack',
            summary: 'The operations review document, collected from your saved sections',
            content: <OperationsPackPanel hideHeading />,
          },
        ]
      : []),
    ...(selectedPersona === 'researcher'
      ? [
          {
            id: 'evidence-bundle',
            level: 'evidence' as const,
            title: 'Evidence bundle and research workspace',
            summary: 'Bundle the sources you saved and keep your research notes',
            content: (
              <>
                <EvidenceBundlePanel placement="command-center" />
                <ResearchWorkspacePanel />
              </>
            ),
          },
        ]
      : []),
    ...(selectedPersona === 'executive' && !hasSeenExecWalkthrough
      ? [
          {
            id: 'board-pack-steps',
            level: 'details' as const,
            title: 'Board pack in 3 steps',
            summary: 'A first-look shortcut for executives; shown until you dismiss it',
            content: <ExecutiveWalkthrough hideHeading onJumpToZoneMap={requestZoneMap} />,
          },
        ]
      : []),
    ...(activePhase
      ? []
      : [
          {
            id: 'applies-to-you',
            level: 'details' as const,
            title: 'What applies to your profile',
            summary: 'Industry, country and the frameworks that set the priorities in the plan',
            content: <ApplicabilityPanel variant="summary-card" />,
          },
          ...(showSectionsNav(density)
            ? [
                {
                  id: 'document-sections',
                  level: 'related' as const,
                  title: 'NIST CSWP.39 by document section',
                  summary: 'Jump to §3, §4, §5 and §6 of the document',
                  content: <CSWP39SectionsNav bare onZoneSelect={handleZoneSelect} />,
                },
              ]
            : []),
          {
            id: 'learning-path',
            level: 'related' as const,
            title: metrics.roleLearningPathTitle,
            summary: 'How far you are through the learning that goes with this plan',
            count: `${learningModules.filter((module) => module.status === 'completed').length}/${learningModules.length} modules`,
            content: (
              <CompactLearningBar
                modules={learningModules}
                pathTitle={metrics.roleLearningPathTitle}
                fallbackTo={metrics.roleLearningFallbackTo}
                defaultCollapsed={false}
              />
            ),
          },
          {
            id: 'crypto-agility-definitions',
            level: 'limits' as const,
            title: 'How does NIST CSWP 39 define crypto agility?',
            summary: 'The primary definition and the alternatives from Appendix B',
            content: <CryptoAgilityDefinitions bare />,
          },
        ]),
  ]

  return (
    <div data-testid="bc-dashboard-ready">
      <ListPage
        className="max-w-7xl mx-auto px-4 sm:px-6 py-6"
        header={header}
        notice={notice}
        learningFrame={
          <LearningFrame
            variant="light"
            establishes={PILOT_SITE_PAGES.commandCenter.learningFrame.establishes}
            doesNot={PILOT_SITE_PAGES.commandCenter.learningFrame.doesNot}
          />
        }
        filters={filters}
        tiles={welcome || activePhase ? undefined : tiles}
        main={
          <BlockBoundary
            title="Command Center"
            errorThing="the planning workspace"
            reportUrl={planningIssueUrl}
          >
            {main}
          </BlockBoundary>
        }
        nextAction={
          <NextAction
            hubStep={PILOT_SITE_PAGES.commandCenter.nextAction.hubStep}
            ownToolsStep={PILOT_SITE_PAGES.commandCenter.nextAction.ownToolsStep}
          />
        }
        sections={sections}
      />

      {/* Artifact Drawer — handles view, edit, and create modes for every artifact
          type. Builder components are sourced from the shared businessToolsRegistry
          so the /business/tools/:id route and this drawer stay in lockstep. */}
      {(liveDrawerDoc || drawerCreateType) && (
        <ArtifactDrawer
          document={liveDrawerDoc}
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
