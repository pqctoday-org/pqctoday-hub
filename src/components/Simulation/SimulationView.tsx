// SPDX-License-Identifier: AGPL-3.0-only
/**
 * SimulationView — the PQC-migration "Mission Control" console.
 *
 * A serious-game over the existing hub: pick an organization profile, race the
 * Mosca clock (X+Y>Z), and climb the framework's phases up a 0–4 maturity ladder
 * — staffing/briefing an AI team and choosing sound vs trap "next moves". A
 * conductor over the hub: every resource is a real Command-Center tool /
 * Playground sandbox / Learn workshop. State persists via useSimulationStore.
 * Design: reports/framework-gap/SIMULATION-DESIGN.md + the Mission Control handoff.
 *
 * PHASE COUNT: the played lifecycle is 9 (P0–P7 + the terminal Verification &
 * Closure band), which is what LIFECYCLE_PHASES/the ladder renders — but PhaseId
 * has TEN values. The spanning `foundations` band is a real, separately-selectable
 * `sel` that renders through this same per-phase view; it is reached from its own
 * dashed row under the ladder, not from LIFECYCLE. This comment said "9 phases"
 * flatly until 2026-08-02, which is why the distinction is spelled out here.
 *
 * PER-PHASE VIEW (2026-08-02): the active phase opens on ONE thing — the decision
 * — with gates, resources and intel behind Decide/Progress/Resources/Signals tabs
 * (`activePhaseTab`), one panel mounted at a time. This replaced both a ~9-block
 * co-render and the GUIDED-vs-Expert mode split that existed only to hide the
 * intel rail from beginners.
 */
import { Fragment, useMemo, useState, useEffect, useRef, Suspense, type ReactNode } from 'react'
import { FileText, Pencil } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import {
  BUSINESS_TOOL_COMPONENTS,
  WORKSHOP_TOOL_COMPONENTS,
  SIM_LEARN_MODULES,
  isEmbeddableModule,
  EmbeddedLearnProvider,
  ARTIFACT_TYPE_TO_TOOL_ID,
  TOOL_LABELS_BY_ARTIFACT_TYPE,
  MODULE_CATALOG,
} from './resourceContract'
import { OPEN_PARAM, decodeOpen, encodeOpen, resolveOpen } from '@/simulation/resourceUrl'
import {
  canEmbedStep,
  isAssessStep,
  isTimelineStep,
  isAlgorithmTabStep,
  isReferenceEmbedStep,
  isScenarioStep,
  isStepComplete,
  isBlockedEmbedHref,
  type StepCompletionContext,
} from './embedContract'
import { SIM_ALGORITHM_TABS } from './algorithmTabs'
import { SIM_REFERENCE_EMBEDS } from './referenceEmbeds'
import {
  useSimAutoRunPlayer,
  isWalkthroughMode,
  isPhaseMode,
  type RunMode,
} from './autorun/useSimAutoRunPlayer'
import {
  SimPlayChoiceModal,
  type SimPlayDefaultCard,
  type SimPlayChoice,
} from './SimPlayChoiceModal'
import { SimAutoRunOverlay } from './autorun/SimAutoRunOverlay'
import { readOverviewBookmark, overviewResumeIndex } from './autorun/overviewResume'
import { SimConceptPeek } from './autorun/SimConceptPeek'
import { logEvent } from '@/utils/analytics'
import { SimArtifactReveal } from './autorun/SimArtifactReveal'
import { SimExecWalkthroughComplete } from './autorun/SimExecWalkthroughComplete'
import { SimPhaseRunComplete } from './autorun/SimPhaseRunComplete'
import { SimBriefSheet } from './autorun/SimBriefSheet'
import { WorkshopResultCard } from './autorun/WorkshopResultCard'
import {
  autoRunIntroQueue,
  autoRunWalkthroughQueue,
  docFor,
  estimatedMinutes,
} from './autorun/simAutoRun'
import { MarkdownView } from '@/components/ui/MarkdownView'
import { edgeKey } from '@/data/simArchitecture'
import { decideResourceRestore } from '@/simulation/restoreDecision'
import {
  EXEC_TOUR_STAGES,
  EXEC_TOUR_OPENING_CONCEPTS,
  EXEC_TOUR_CONCEPTS,
  type TourConcept,
} from './autorun/execTourConfig'
import { SimPassIntroModal } from './autorun/SimPassIntroModal'
import { SimPhaseIntroModal } from './autorun/SimPhaseIntroModal'
import { SimScenarioIntroCard } from './autorun/SimScenarioIntroCard'
import { getScenario } from './autorun/scenarioConfig'
import { transformationStatus } from './autorun/transformationStatus'
import { TransformationStatusPanel } from './autorun/TransformationStatusPanel'
import { RunActionsMenu, type RunActionItem } from './RunActionsMenu'
import { SimulationStartBar } from './SimulationStartBar'
import { SimAssistantButton, SimAssistantPanel, useSimAssistantPadding } from './SimAssistant'
import { SimStartScreen } from './SimStartScreen'
import { SAMPLE_ORG_INPUT } from './sampleOrganisation'
import { SimPhoneChooser } from './SimPhoneChooser'
import { SimPhoneDialog } from './SimPhoneDialog'
import { SimModeDialog } from './SimModeDialog'
import { SimNotice, type SimNoticeMessage } from './SimNotice'
import { decisionForStep } from './decisionForStep'
import { phoneLinkTarget } from './simPhoneLinks'
import { SimPhoneChapter } from './autorun/SimPhoneChapter'
import { usePhoneSimLayout } from './usePhoneSimLayout'
import { SimTermsPanel } from './SimTermsPanel'
import { clearTrapTally } from './simTrapTally'
import { EmbedLoading } from './EmbedLoading'
import {
  Expander,
  PageTabBar,
  RoleButton,
  StepStrip,
  TagChip,
  type PageTab,
  type StripStep,
} from '@/components/grammar'

import { TimelineEmbed } from '@/components/shared/widgets/TimelineEmbed'
import { LibraryEmbed } from '@/components/shared/widgets/LibraryEmbed'
import { ComplianceEmbed } from '@/components/shared/widgets/ComplianceEmbed'
import { ThreatsEmbed } from '@/components/shared/widgets/ThreatsEmbed'
import { CompleteStepAction } from '../PKILearning/common/CompleteStepAction'
import { parseTimelineScope } from '@/data/timelineScope'
import { MigrateWorkbenchEmbed } from '@/components/shared/widgets/MigrateWorkbenchEmbed'
import { SandboxScenarioEmbed } from '@/components/Playground/SandboxScenarioEmbed'
import { PlaygroundProvider } from '@/components/Playground/PlaygroundProvider'
import { AssessViewRedesign } from '@/components/Assess/redesign/AssessViewRedesign'
import { Button } from '@/components/ui/button'
import {
  FRAMEWORK_PHASES,
  FRAMEWORK_AUTHOR,
  FRAMEWORK_LICENSE,
  FRAMEWORK_NAME,
  FRAMEWORK_URL,
  FRAMEWORK_VERSION,
  LIFECYCLE_PHASES,
  PHASE_ORDER,
  type PhaseId,
} from '@/data/frameworkPhases'
import { MATURITY_LEVEL_NAMES, PHASE_WIN_LEVEL, LEVEL_EVIDENCE } from '@/data/phaseMaturity'
import { SIM_MISSIONS } from '@/data/simMissions'
import { SECTORS, SIM_CRQC_YEAR } from '@/data/moscaClock'
import { deriveSimClock } from './hooks/useSimClock'
import { JURISDICTION_RULES, checkChoice } from '@/data/jurisdiction'
import { deadlineScopeFor } from '@/data/moscaClock'
import { JURISDICTION_AUTHORITY_NOTE, JURISDICTION_BY_CODE } from '@/data/jurisdictionsData'
import { useArchetypeChangeNotice } from '@/hooks/useArchetypeChangeNotice'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { ROLE_CROSSWALK, personaToRoles } from '@/data/roleCrosswalk'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import type { ExecutiveDocument, ExecutiveDocumentType } from '@/services/storage/types'
import { ArtifactDrawer } from '@/components/BusinessCenter/ArtifactDrawer'
import {
  SIM_TREES,
  flattenTree,
  achievedTreeLevel,
  isGatingStep,
  type TreeStep,
  type TreeActivity,
} from '@/simulation'
import {
  topBandLevel,
  frameworkLevel,
  scenarioCompletionFraction,
} from '@/simulation/maturityScale'
import { pickBriefCheckQuestion } from '@/simulation/briefCheck'
import { useSandboxAvailable } from '@/components/Playground/useSandboxAvailable'
import { useSandboxStore } from '@/store/useSandboxStore'
import { computeReadiness } from '@/simulation/readiness'
import {
  isDeclaredPlanningEdge,
  isPlanningChoice,
  planningForArchitecture,
} from '@/simulation/edgePlanningProgress'
import { buildScoreboard } from '@/simulation/scoreboard'
import { resetRunLearningWork } from '@/simulation/resetRunLearningWork'
import { runQuarter } from '@/simulation/quarterEngine'
import {
  buildSimRoadmapDoc,
  serializeSimRoadmap,
  type SimRoadmapInput,
} from '@/simulation/simRoadmap'
import { sectorStepsForPhase } from '@/simulation/sectorTrack'
import { getBalance, type DifficultyId } from '@/data/simBalance'
import { DIFF_NOTES, DIFF_ORDER } from './difficultyOptions'
import { Eyebrow, Ring, Dial, PlanningBadge, MandateBadge } from './atoms'
import { RibbonTermTooltip } from './RibbonTermTooltip'
import { SimTour } from './SimTour'
import { KIND_CHIP, markSimResume, markSimExited, clearSimExcursion } from './simChrome'
import { canResolveDeepLink } from '@/simulation/deepLinks'
import {
  ResCol,
  resLinks,
  type ResItem,
  DecisionSection,
  type DecisionProgress,
  QuarterReport,
  type QuarterReportData,
} from './sections'
import { type MoveCtx } from '@/data/simMoves'
import {
  useAssessSnapshot,
  buildAssessReportDoc,
  moscaInputsFromAssess,
  recommendationByModule,
  simProfileFromAssess,
  simJurisdictionFromAssess,
  complianceFromAssess,
  kpisFromAssess,
  frameworkRiskFromAssess,
  algorithmBacklogFromAssess,
  twoTrackFromAssess,
  boostsFromAssess,
  projectReadiness,
  type AssessRec,
} from '@/simulation/assessBridge'
import { deriveMaturity, MATURITY_LEVELS, MATURITY_DOMAINS } from '@/data/maturityModel'
import {
  computeThreatLevels,
  portfolioFor,
  portfolioValue,
  programBudgetTarget,
  exposeAssets,
  insuranceCoverage,
  insurancePremium,
  type OrgSize,
  type SensitivityTier,
} from '@/data/simAssets'
import { ArchitecturePanel } from './ArchitecturePanel'
import { connectionOperationSummary } from '@/data/simOperationCapabilities'
import { ARCHITECTURES, edgeState } from '@/data/simArchitecture'
import { TrapInsightsPanel } from './TrapInsightsPanel'
import { useSimulationStore, RUN_START, renameUkJurisdiction } from '@/store/useSimulationStore'
import { hasRunStarted } from '@/simulation/runState'
import { archStepShortfall } from '@/simulation/archCapacity'
import { FRAMEWORK_COVERAGE, hasCompleteCoverage } from '@/simulation/frameworkCoverage'
import { readRunMetric, type RunMetricInputs } from '@/simulation/runMetrics'
import { runQualityIndicators, indicatorsLabel } from '@/simulation/qualityIndicators'
import {
  logSimEvidenceRecorded,
  logSimReturnPathFailure,
  logSimRunQuality,
} from '@/utils/analytics'
import { EmbedRunContextProvider } from '@/components/shared/embedRunContext'
import { validateSave, previewSave, type SavePreview } from '@/simulation/saveSchema'
import {
  distinctRunQuarters,
  documentApplicability,
  evidenceId,
  hasEvidence,
  runFingerprint,
  type EvidenceKind,
  type EvidenceStatus,
} from '@/simulation/evidence'
import { computeRunScore } from '@/simulation/runScore'
import { useModuleStore } from '@/store/useModuleStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useAssessmentResultStore } from '@/store/useAssessmentResultStore'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { computeAssessment } from '@/hooks/useAssessmentEngine'
import {
  loadSampleOrganisation,
  unloadSampleOrganisation,
  SAMPLE_ORG_KEY,
} from './sampleOrganisation'
import { useLearnerEvidenceRecorder } from './hooks/useLearnerEvidenceRecorder'
import { isAutoRunFillActive } from './autorun/autoRunFill'
import { securedBudgetShare } from '@/simulation/securedShare'
import { MeasureStatus, OtherWorldNote, RecurrenceProgressBanner } from './stepStatus'
import { useAwarenessScore } from '@/hooks/useAwarenessScore'
import { ModuleCompletionCard } from '@/components/PKILearning/ModuleCompletionCard'
import { SimRunComplete } from './SimRunComplete'
import { SimConfirmDialog } from './SimConfirmDialog'
import { QuizGateModal } from './QuizGateModal'
import { pickQuizQuestion, gateCoverageFor } from '@/simulation/quizSelection'
import type { QuizQuestion } from '@/components/PKILearning/modules/Quiz/types'
import { BrandLogo } from '@/components/brand/BrandLogo'

// ---- option lists (from real hub data) ----------------------------------
const SIZE_HINTS: Record<string, string> = {
  small: 'cloud-first startup',
  mid: 'hybrid enterprise',
  large: 'enterprise + on-prem + OT',
  global: 'multi-region + telecom + financial',
}
const SIZES = (['small', 'mid', 'large', 'global'] as const).map((id) => ({
  id,
  label: id[0].toUpperCase() + id.slice(1),
  hint: SIZE_HINTS[id],
}))
const SEATS: { id: PersonaId; label: string; fullLabel: string }[] = (
  Object.keys(personaToRoles) as PersonaId[]
)
  .filter((p) => personaToRoles[p].length > 0)
  .map((id) => ({
    id,
    // Visible pill text stays abbreviated to fit the header.
    label:
      id === 'ops'
        ? 'Operations'
        : id === 'architect'
          ? 'Architect'
          : PERSONAS[id].label.split(' ')[0],
    // W6.6: the full role, for the accessible name.
    fullLabel: PERSONAS[id].label,
  }))

/** The phases a seat owns, as the seat pickers show them. */
const ownedPhaseNames = (seat: PersonaId, full = false): string =>
  LIFECYCLE.filter((p) =>
    Object.values(ROLE_CROSSWALK).some((r) => r.phases.includes(p) && r.persona === seat)
  )
    .map((p) =>
      full ? FRAMEWORK_PHASES[p].name : p === 'verify-close' ? 'Closure' : p.toUpperCase()
    )
    .join(', ') || 'P0'

// difficulty cycle order for the MODE dial (WS-14)

// 09-28 nav remediation (WP5): the Resources tab's step for one listed item —
// shared by the tab and the `?open=` resolver, so a resource link resolves to
// exactly the step the tab would have opened.
type ResLeg = 'learn' | 'activities' | 'reference'
function resourceStep(leg: ResLeg, it: ResItem): TreeStep {
  if (leg === 'learn') return { kind: 'learn', label: it.label, to: it.to, moduleId: it.id }
  if (leg === 'reference') return { kind: 'reference', label: it.label, to: it.to, refId: it.id }
  // Business tools embed via the ACTIVITY arm (they emit an artifact).
  // Playground/workshop tools (RNG, TLS sim, VPN sim, envelope-encrypt …) live
  // in WORKSHOP_TOOL_COMPONENTS — the same registry the journey workshops embed
  // through — so route them via the WORKSHOP arm too, keeping them UNDER the
  // "● Simulation mode" header instead of navigating out to /playground.

  return WORKSHOP_TOOL_COMPONENTS[it.id]
    ? { kind: 'workshop', label: it.label, to: it.to, workshopId: it.id }
    : { kind: 'activity', label: it.label, to: it.to, artifactType: TOOL_TO_ARTIFACT[it.id] }
}
function resourceStepsFor(phase: PhaseId, sector: string, seat: string): TreeStep[] {
  return (['learn', 'activities', 'reference'] as const).flatMap((leg) =>
    resLinks(leg, phase, sector, seat).map((it) => resourceStep(leg, it))
  )
}

// The store's seed SEAT (useSimulationStore SEED.seat). SEAT defaults from the
// user's persona only while it is still this seed value — once the player has
// switched SEAT themselves, the persona default no longer overrides it.
/**
 * The landing's stated run lengths, from the same estimator as the play-choice
 * modal (never an advertised figure). Trees are static, so compute once, lazily.
 */
let landingMinutes: { walkthrough: number; intro: number } | null = null
function getLandingMinutes(): { walkthrough: number; intro: number } {
  landingMinutes ??= {
    walkthrough: estimatedMinutes(autoRunWalkthroughQueue(false).map((i) => i.step)),
    intro: estimatedMinutes(autoRunIntroQueue().map((i) => i.step)),
  }
  return landingMinutes
}

/** sourceInputKey of a result loaded from the sample organization, not an assessment. */
const SEAT_SEED_DEFAULT = 'executive'

// Event-time clock at module scope so it stays out of the component render body
// (the React Compiler purity rule forbids impure calls like Date.now() there).
const nowMs = () => Date.now()

// phases that act on the estate / infrastructure → the architecture view is shown
const ARCH_PHASES = new Set<PhaseId>(['p1', 'p5', 'p6'])
/** The active phase's four views. 'decide' is the default on every phase switch —
 *  a player should never land on another phase's Resources tab by accident. */
type PhaseTab = 'decide' | 'progress' | 'resources' | 'signals'
const PHASE_TAB_SLUGS: readonly PhaseTab[] = ['decide', 'progress', 'resources', 'signals']
/** The four views of a phase, as the page tab bar's tabs (the slug is the address: ?tab=progress). */
const PHASE_TABS: PageTab[] = [
  { slug: 'decide', label: 'Decide' },
  { slug: 'progress', label: 'Progress' },
  { slug: 'resources', label: 'Resources' },
  { slug: 'signals', label: 'Signals' },
]
/** W6.4 — what each phone headline figure actually measures. Shown under the
 *  number itself, because a figure a learner cannot interrogate is a figure
 *  they can only take on trust. */
const MOBILE_SIGNAL_NOTES: Record<string, string> = {
  'Migration phases (L2 floor)':
    'Phases whose activities have reached the framework’s Level 2 "done well enough to proceed" bar.',
  'Program maturity':
    'The weakest domain across the framework’s own 0–4 ladder — not a percentage of what this simulation happens to offer.',
  'Program complete':
    'Every phase cleared to the top band this simulation ships. That is scenario completion, not certified organizational maturity.',
  'Quantum-exposed value':
    'Illustrative: modeled from the assessment catalog at a default org scale, not measured for your organization.',
  'Years to act (Mosca)':
    'Shelf life (X) + migration time (Y) against time remaining (Z). The horizon is a planning anchor, not a published date.',
  'Game funds':
    'Illustrative game units earned through Phase 0 activities. These are not currency and do not represent program funding.',
  Turn: 'The run’s current reporting period. Recurring criteria need it to advance.',
}

/** W5.3 — every resource id the trees in THIS build can resolve. An imported
 *  run may reference a module/workshop/reference that has since been renamed or
 *  removed; the import preview names those rather than silently restoring a run
 *  whose evidence points at nothing. */
const KNOWN_RESOURCE_IDS = (() => {
  const ids = new Set<string>()
  for (const tree of Object.values(SIM_TREES)) {
    for (const step of tree ? flattenTree(tree) : []) {
      for (const id of [
        step.moduleId,
        step.refId,
        step.workshopId,
        step.catalogId,
        step.scenarioId,
        step.artifactType,
      ]) {
        if (id) ids.add(id)
      }
    }
  }
  return ids
})()
const TIER_CHIP: Record<SensitivityTier, string> = {
  critical: 'bg-destructive/15 text-destructive',
  high: 'bg-warning/15 text-warning',
  medium: 'bg-primary/15 text-primary',
  low: 'bg-muted text-muted-foreground',
}
// reverse of ARTIFACT_TYPE_TO_TOOL_ID: business tool id → the artifact type it emits
const TOOL_TO_ARTIFACT: Record<string, ExecutiveDocumentType> = Object.fromEntries(
  (Object.entries(ARTIFACT_TYPE_TO_TOOL_ID) as [ExecutiveDocumentType, string][]).map(
    ([type, tool]) => [tool, type]
  )
)

// Played migration phases for the sim board (P0–P7 + terminal Verification &
// Closure; excludes only the spanning Foundations band). Shared SoT with the
// quarter engine — see LIFECYCLE_PHASES in frameworkPhases.ts.
const LIFECYCLE = LIFECYCLE_PHASES

// SEAT and MODE now use explicit dropdown pickers instead of cycling.

// Event-time dice for the End-Quarter simulation are seeded (WS-02): the engine
// derives a per-quarter RNG from the run seed via `quarterRng` and uses
// `chanceWith` / `sampleWith` from `@/simulation/rng`, so a seed + turn
// reproduces a quarter and no Math.random() sits on the runtime path.

/**
 * W2a — fires the reward ceremony for a module completed INSIDE the sim. The
 * standalone ModuleCompletionWatcher is gated `!isEmbed`, so in-sim learners
 * otherwise get no belt/score beat. Keyed by moduleId (so it resets per module)
 * and fires once on the live status→completed transition (a module already
 * complete on mount never auto-fires). No "next module" CTA — that would
 * navigate out of the sim; the player stays on the board.
 */
function SimModuleCompletionWatcher({ moduleId, title }: { moduleId: string; title: string }) {
  const status = useModuleStore((s) => s.modules[moduleId]?.status)
  const award = useAwarenessScore()
  const wasCompleted = useRef(status === 'completed')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const justCompleted = !wasCompleted.current && status === 'completed'
    wasCompleted.current = status === 'completed'
    if (!justCompleted) return
    const id = setTimeout(() => setOpen(true), 0)
    return () => clearTimeout(id)
  }, [status])
  if (!open) return null
  return (
    <ModuleCompletionCard
      variant="module"
      title={title}
      belt={{ name: award.belt.name, color: award.belt.color, textColor: award.belt.textColor }}
      score={award.score}
      nextBelt={award.nextBelt ? { name: award.nextBelt.name } : null}
      pointsToNextBelt={award.pointsToNextBelt}
      progress={null}
      nextLabel={null}
      onClose={() => setOpen(false)}
    />
  )
}

// ---- main ----------------------------------------------------------------
export function SimulationView() {
  const navigate = useNavigate()
  // Per-phase progressive disclosure (2026-08-02): the active phase's view opens
  // on the ONE thing to act on — the decision — and everything else (gates,
  // resources, intel signals) sits behind an explicit tab rather than being
  // co-rendered. Replaces both the GUIDED/Expert mode split and the old rail's
  // "Show N more" disclosure boolean. Local state, deliberately not persisted:
  // it always resets to 'decide' on a phase switch, so there is nothing to keep.
  const {
    size,
    country,
    sector,
    seat,
    sel,
    mobilePlayOpen,
    setMobilePlayOpen,
    edgeDecisions,
    setEdgeDecision,
    year,
    q,
    crqcShift,
    seed,
    setSize,
    setCountry,
    setSector,
    setSeat,
    setSel,
    applyQuarter,
    applyDecisionSetback,
    reset,
    visitedRefs,
    markRefVisited,
    visitedWorkshops,
    markWorkshopVisited,
    visitedScenarios,
    markScenarioVisited,
    auto,
    autoCompleteSteps,
    clearAuto,
    evidence,
    recordEvidence,
    clearLearnEvidence,
    insuranceAssumed,
    setInsuranceAssumed,
    activeTab,
    setActiveTab,
    setOpenStepRef,
    returnPathFailures,
    noteReturnPathFailure,
    attempts,
    recordAttempt,
    clearAttempt,
    exportSave,
    importSave,
    difficulty,
    setDifficulty,
    restartWithDifficulty,
    markTourSeen,
    runCompleteSeen,
    markRunComplete,
    l2CompleteSeen,
    markL2Complete,
    recordObjectiveAchieved,
    objectiveAchievedYears,
    seenConceptPeeks,
    markConceptPeekSeen,
    securedBudgetM,
    spentBudgetM,
    delegatedSpendByPhase,
    setSecuredBudget,
    trapsThisRun,
    incrementTrapsThisRun,
    recordSimRunCompletion,
    setSeed,
  } = useSimulationStore()
  // W5.5: store-backed so a reload / navigate-away-and-back returns the player
  // to the tab they were working in. It still resets to 'decide' on a
  // deliberate phase switch (the effect below) — a phase change and a reload
  // are different events and should not behave the same.
  const activePhaseTab = activeTab as PhaseTab
  const setActivePhaseTab = (t: PhaseTab) => setActiveTab(t)
  // WS-14: the active difficulty balance the engine + scoring read (config swap).
  const balance = getBalance(difficulty)
  // Every phase CHANGE opens on Decide. Keyed on `sel`, so this covers BOTH
  // ways the phase changes — a manual ladder click and the narrated auto-run,
  // which advances through the same setSel store action (useSimAutoRunPlayer).
  // One interaction model, click-driven or AI-driven.
  //
  // W5.5: it must NOT fire on mount. The effect used to run on every mount,
  // which is why a reload (or leaving the route and coming back) always landed
  // on Decide even when the player had been working in Resources. A phase
  // switch and a reload are different events; only the first resets the tab.
  const lastSelRef = useRef(sel)
  useEffect(() => {
    if (lastSelRef.current === sel) return
    lastSelRef.current = sel
    setActivePhaseTab('decide')
  }, [sel])
  const [report, setReport] = useState<QuarterReportData | null>(null)
  // Phone screens or board: ONE rule for the classes below and for every dialog that has a
  // phone and a board version, so the two versions are never mounted together. It is not a
  // plain `md:` class because a large phone on its side is wider than 768 px.
  const isPhone = usePhoneSimLayout()
  const [simNotice, setSimNotice] = useState<SimNoticeMessage | null>(null)
  const dismissNotice = () => setSimNotice(null)
  // 09-28 nav remediation (WP2): once the run has started, the Mode dial asks
  // before starting a new run on the next difficulty instead of mutating the
  // run in place (it was a hidden undo for a stuck wrong pick).
  const runStarted = useSimulationStore((s) => hasRunStarted(s, RUN_START))
  const [pendingDifficulty, setPendingDifficulty] = useState<DifficultyId | null>(null)
  const [modeDialogOpen, setModeDialogOpen] = useState(false)
  const [seatDialogOpen, setSeatDialogOpen] = useState(false)
  const pickDifficulty = (next: DifficultyId) => {
    if (next === difficulty) return
    if (runStarted) setPendingDifficulty(next)
    else setDifficulty(next)
  }
  // re-opened the sim from the top nav → start a clean excursion (clears both the
  // "peek" resume flag and any prior HUB-quit marker the hub header reads)
  useEffect(() => {
    clearSimExcursion()
  }, [])
  // in-sim embedding: a Learn module (panel under the sim header), an activity
  // editor (Business-Center tool), or the assessment wizard. Keeps the player
  // inside /simulation. The assess embed re-runs / refines the assessment past
  // the initial gate; on completion it closes back to the board (no /report nav).
  const [learnEmbed, setLearnEmbed] = useState<{
    moduleId: string
    title: string
    /** Tab to open the module at (from ?tab= in the tree's `to` URL, e.g. 'workshop'). */
    tab?: string
    /** 0-indexed workshop step (from ?step= in the tree's `to` URL). */
    step?: number
    section?: string
  } | null>(null)
  // A record panel opened inside an embedded page is fixed to the screen. Tell it where the page
  // starts, so it sits below the game's bars and never covers "Mark complete" or "Back to board".
  const embedBodyRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const place = () => {
      const el = embedBodyRef.current
      if (el)
        el.style.setProperty('--viewer-top', `${Math.round(el.getBoundingClientRect().top)}px`)
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  })

  const [activityEmbed, setActivityEmbed] = useState<{
    artifactType: ExecutiveDocumentType
    title: string
    previewData?: string
    /** Opened from a recurrence step: how many distinct reporting periods the
     *  criterion needs this artifact saved in (1 + recurrenceQuarters). */
    recurrenceNeeded?: number
  } | null>(null)
  const [assessEmbed, setAssessEmbed] = useState<{ title: string; refId?: string } | null>(null)
  const [workshopEmbed, setWorkshopEmbed] = useState<{
    workshopId: string
    title: string
    /** 0-indexed step to open the workshop at (from ?step=N in the tree's `to` URL). */
    step?: number
  } | null>(null)
  const [timelineEmbed, setTimelineEmbed] = useState<{
    title: string
    to: string
    refId?: string
  } | null>(null)
  const [catalogEmbed, setCatalogEmbed] = useState<{
    title: string
    layer?: string
    catalogId?: string
  } | null>(null)
  // C5-full: one embed state for ALL Algorithms tabs, driven by SIM_ALGORITHM_TABS.
  const [algorithmTabEmbed, setAlgorithmTabEmbed] = useState<{
    refId: string
    title: string
  } | null>(null)
  // Full-page reference resources (Migrate, …) embedded under the sim header
  // instead of navigating away, driven by SIM_REFERENCE_EMBEDS.
  const [referenceEmbed, setReferenceEmbed] = useState<{
    refId: string
    title: string
    // WP5.5 — a compliance-cert-check step's `?cert=` (parsed from its `to`) so
    // the embed can open on that specific record, matching the standalone route.
    cert?: string
    // WP5.5 — a library step's `?topic=` (parsed from its `to`) — replaces the
    // old title-regex, which silently un-scoped a step on any label rewording.
    topic?: string
    /** The step link's whole query string, for widgets that open on a tab or
     *  filter (Algorithms tab, landscape sector). */
    params?: string
  } | null>(null)
  // C3: a live sandbox lab embedded under the sim header (SandboxScenarioEmbed).
  const [scenarioEmbed, setScenarioEmbed] = useState<{
    scenarioId: string
    title: string
  } | null>(null)
  // WS-04: ArchitecturePanel embedded under the sim header — the edge-migration
  // decision step, reachable from the ladder in every mode (not just the Expert
  // rail). No id to track beyond the label: completion is the cumulative
  // edge-decision count against the step's minDecisions (see embedContract.ts).
  const [architectureEmbed, setArchitectureEmbed] = useState<{
    title: string
    minDecisions?: number
  } | null>(null)
  // WP2.5: the comprehension check gating a Learn module's "Mark complete" —
  // null when no gate is currently open. Un-marking an already-complete module
  // (the toggle's "undo" path) never opens this; only the FIRST completion does.
  const [quizGate, setQuizGate] = useState<{
    moduleId: string
    title: string
    question: QuizQuestion
  } | null>(null)
  // mobile-ux-layer (WS-2/WS-3): the phone "Brief + check" sheet — an
  // `activity` step's generated document, or a `workshop` step's pre-computed
  // result card, each with a comprehension check drawn from a sibling learn
  // module. Captured at OPEN time (not re-derived from the live `nextMove`
  // while the sheet is showing) so the sheet's content can't shift under the
  // player if a store update advances `nextMove` mid-interaction.
  const [sheetFor, setSheetFor] = useState<{ step: TreeStep; act: TreeActivity } | null>(null)
  // Is a Docker sandbox actually reachable? Scenario (lab) steps are gated on this:
  // when unavailable they show LOCKED and never open or auto-complete (bonus steps,
  // so they never block a maturity band either — see isGatingStep).
  const sandboxAvail = useSandboxAvailable()
  const localSandboxEnabled = useSandboxStore((s) => s.localSandboxEnabled)
  const setLocalSandboxEnabled = useSandboxStore((s) => s.setLocalSandboxEnabled)

  const LearnComp = learnEmbed ? SIM_LEARN_MODULES[learnEmbed.moduleId] : null

  const ReferenceComp = referenceEmbed
    ? SIM_REFERENCE_EMBEDS[referenceEmbed.refId]?.Component
    : null
  const activityToolId = activityEmbed
    ? ARTIFACT_TYPE_TO_TOOL_ID[activityEmbed.artifactType]
    : undefined
  // eslint-disable-next-line security/detect-object-injection
  const ActivityComp = activityToolId ? BUSINESS_TOOL_COMPONENTS[activityToolId] : null

  const WorkshopComp = workshopEmbed ? WORKSHOP_TOOL_COMPONENTS[workshopEmbed.workshopId] : null
  // Only one embed can be open at a time — clear them all, then the caller sets
  // its own. Keeps openStep's branches from each having to null every sibling
  // (which silently breaks when a new embed kind is added).
  const clearAllEmbeds = () => {
    setLearnEmbed(null)
    setActivityEmbed(null)
    setAssessEmbed(null)
    setWorkshopEmbed(null)
    setTimelineEmbed(null)
    setCatalogEmbed(null)
    setAlgorithmTabEmbed(null)
    setReferenceEmbed(null)
    setScenarioEmbed(null)
    setArchitectureEmbed(null)
  }
  // W6.6 — the element that opened the embed, so focus can go back to it when
  // the pane closes. Without this, "Back to board" dropped focus to <body> and a
  // keyboard or screen-reader user lost their place in the step list entirely.
  const embedOpenerRef = useRef<HTMLElement | null>(null)
  // 09-28 nav remediation (WP5): `openStepPane` opens the pane only (the
  // auto-run, restore and URL sync use it); `openStep` is a USER open, which
  // also pushes one history entry so browser Back closes the pane instead of
  // leaving /simulation. Returns whether a pane actually opened.
  const openStepPane = (s: TreeStep): boolean => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      embedOpenerRef.current = document.activeElement
    }
    // Embedded steps render inline without a URL/route change, so they're
    // invisible to the pathname-based pageview tracker (AnalyticsTracker in
    // App.tsx) — log them explicitly instead.
    logEvent('Simulation', 'Embed Open', `${s.kind}:${s.label}`)
    // W5.5: remember WHICH resource is open, so a reload returns to the
    // resource and not merely to the tab that listed it.
    setOpenStepRef(s)
    if (s.kind === 'learn' && s.moduleId && isEmbeddableModule(s.moduleId)) {
      clearAllEmbeds()
      const lqIdx = s.to.indexOf('?')
      const lp = lqIdx >= 0 ? new URLSearchParams(s.to.slice(lqIdx + 1)) : null
      const learnTab = lp?.get('tab') ?? undefined
      const learnStepStr = lp?.get('step') ?? null
      const learnStep =
        learnStepStr !== null && /^\d+$/.test(learnStepStr) ? parseInt(learnStepStr, 10) : undefined
      setLearnEmbed({
        moduleId: s.moduleId,
        title: s.label,
        tab: learnTab,
        step: learnStep,
        section: lp?.get('section') ?? undefined,
      })
    } else if (s.kind === 'activity' && s.artifactType) {
      clearAllEmbeds()
      const proposal =
        autoRunPlayer.running &&
        isWalkthroughMode(autoRunPlayer.mode) &&
        s.artifactType === 'board-deck'
          ? docFor(s.artifactType, sector)
          : undefined
      setActivityEmbed({
        artifactType: s.artifactType,
        title: s.label,
        previewData: proposal?.data,
      })
    } else if (s.kind === 'recurrence' && s.recurrenceOf) {
      // A recurring criterion operates the SAME tool again in a later quarter,
      // so it opens that tool here, exactly like the activity step that first
      // produced it — never a hard navigation out of the run.
      clearAllEmbeds()
      setActivityEmbed({
        artifactType: s.recurrenceOf,
        title: s.label,
        recurrenceNeeded: 1 + (s.recurrenceQuarters ?? 1),
      })
    } else if (s.kind === 'workshop' && s.workshopId && WORKSHOP_TOOL_COMPONENTS[s.workshopId]) {
      clearAllEmbeds()
      const qIdx = s.to.indexOf('?')
      const stepStr = qIdx >= 0 ? new URLSearchParams(s.to.slice(qIdx + 1)).get('step') : null
      const parsedStep = stepStr !== null ? parseInt(stepStr, 10) : NaN
      setWorkshopEmbed({
        workshopId: s.workshopId,
        title: s.label,
        step: !isNaN(parsedStep) ? parsedStep : undefined,
      })
    } else if (s.kind === 'catalog') {
      clearAllEmbeds()
      setCatalogEmbed({ title: s.label, layer: s.catalogLayer, catalogId: s.catalogId })
    } else if (isTimelineStep(s)) {
      clearAllEmbeds()
      setTimelineEmbed({ title: s.label, to: s.to, refId: s.refId })
    } else if (isAlgorithmTabStep(s) && s.refId) {
      clearAllEmbeds()
      setAlgorithmTabEmbed({ refId: s.refId, title: s.label })
    } else if (isAssessStep(s)) {
      clearAllEmbeds()
      setAssessEmbed({ title: s.label, refId: s.refId })
    } else if (isReferenceEmbedStep(s) && s.refId) {
      // Full-page reference (Migrate, …) embedded under the header.
      clearAllEmbeds()
      // WP5.5 — carry a compliance-cert-check step's `?cert=` / a library step's
      // `?topic=` into the embed (same query-string-parse pattern as the
      // Learn/workshop branches above); cert was previously dropped at this exact
      // seam, and topic was derived from the label via a regex instead of `to`.
      const rqIdx = s.to.indexOf('?')
      const rp = rqIdx >= 0 ? new URLSearchParams(s.to.slice(rqIdx + 1)) : null
      setReferenceEmbed({
        refId: s.refId,
        title: s.label,
        cert: rp?.get('cert') ?? undefined,
        topic: rp?.get('topic') ?? undefined,
        params: rp?.toString() || undefined,
      })
    } else if (isScenarioStep(s) && s.scenarioId) {
      // C3: live sandbox lab embedded under the header — only when a sandbox is
      // actually reachable. Otherwise it stays a LOCKED bonus step (see the ladder
      // UI) so the player never hits a broken/unreachable panel and can't complete
      // a lab that didn't run.
      if (sandboxAvail !== 'available') return false
      clearAllEmbeds()
      setScenarioEmbed({ scenarioId: s.scenarioId, title: s.label })
    } else if (s.kind === 'architecture') {
      clearAllEmbeds()
      setArchitectureEmbed({ title: s.label, minDecisions: s.minDecisions })
    } else {
      return false
    }
    // NOTE: opening an embed no longer auto-completes the step. Completion is an
    // explicit "Mark complete" click in the embed header (review steps), the
    // tool's own Save (activity), or the in-body Save (algorithm choice tabs) —
    // a step is never silently done just by being viewed. AI delegation (`auto`)
    // still bulk-completes via its own button + the quarter engine.
    return true
  }
  // The `?open=` value the open pane is tied to (null when it was opened
  // without one — the auto-run's peeks). Lets the URL sync tell "the URL moved
  // on (Back/Forward)" from "a pane the URL never knew about".
  const urlOpenRef = useRef<string | null>(null)
  // The value a close is removing. Closing clears the pane at once, but going
  // Back is asynchronous — until the URL catches up, the sync effect must not
  // read the still-present value as "reopen this".
  const closingOpenRef = useRef<string | null>(null)
  const location = useLocation()
  // `phase` is the tree the step lives in, when that is not the current phase
  // (closure opens Phase 5's architecture), so a reload can find it again.
  const openStep = (s: TreeStep, phase: string = sel) => {
    if (!openStepPane(s)) return
    const value = encodeOpen(phase, s)
    urlOpenRef.current = value
    const next = new URLSearchParams(searchParams)
    if (next.get(OPEN_PARAM) === value) return
    next.set(OPEN_PARAM, value)
    // The history state carries the whole step: this session created it, so
    // Back/Forward can reopen exactly it; `simOpenOwned` marks the entry as
    // ours, so closing can go Back rather than stack another entry.
    navigate({ search: `?${next.toString()}` }, { state: { simOpen: s, simOpenOwned: true } })
  }
  const closeEmbedPane = () => {
    // A deliberate "Back to board" is not a resume point — forget the resource
    // so the next reload lands on the board the player chose to return to.
    setOpenStepRef(null)
    clearAllEmbeds()
    // W6.6 — return focus where it came from. Deferred a frame so the board has
    // re-rendered and the target is back in the document.
    const opener = embedOpenerRef.current
    embedOpenerRef.current = null
    if (opener && opener !== document.body) {
      // 09-28 (WP7a): the board (and the button that opened the pane) unmounts
      // while a pane is open, so the saved element is usually a detached node
      // by now — fall back to its re-rendered twin (same tag + text).
      // The board re-mounts over the next frames, so retry briefly.
      const tag = opener.tagName
      const text = opener.textContent
      let tries = 0
      const refocus = () => {
        const target = opener.isConnected
          ? opener
          : Array.from(document.querySelectorAll<HTMLElement>(tag)).find(
              (el) => el.textContent === text
            )
        if (target) target.focus()
        else if (++tries < 10) setTimeout(refocus, 50)
      }
      requestAnimationFrame(refocus)
    }
  }
  const closeEmbed = () => {
    closeEmbedPane()
    const current = searchParams.get(OPEN_PARAM)
    if (!current) return
    urlOpenRef.current = null
    closingOpenRef.current = current
    // Our own entry → go Back (Forward reopens it). A bookmarked / restored
    // URL → drop the param in place and stay on /simulation.
    if ((location.state as { simOpenOwned?: boolean } | null)?.simOpenOwned) navigate(-1)
    else {
      const next = new URLSearchParams(searchParams)
      next.delete(OPEN_PARAM)
      setSearchParams(next, { replace: true })
    }
  }
  // Live auto-run playthrough (Play 0→7) — drives the real sim like manual play:
  // opens each tool inline for a peek, then returns to the board so its sections
  // tick off in view; the clock advances Q1 2026 → Q1 2035.
  const autoRunPlayer = useSimAutoRunPlayer({ openStep: openStepPane, closeEmbed })
  // Interactive play files its own evidence (artifacts per quarter, visits,
  // decisions) — the auto-run files its own, so it is excluded while driving.
  useLearnerEvidenceRecorder(() => autoRunPlayer.running || isAutoRunFillActive())
  const overviewBookmark = useSimulationStore((s) => s.overviewBookmark)
  const overviewResume = useMemo(() => {
    const bookmark = readOverviewBookmark(overviewBookmark)
    const mode = bookmark?.mode ?? 'walkthrough'
    return {
      mode,
      saved: bookmark !== null,
      valid:
        overviewResumeIndex(
          bookmark,
          autoRunWalkthroughQueue(mode === 'walkthrough-deep'),
          mode
        ) !== undefined,
    }
  }, [overviewBookmark])

  // W5.5 — RESUME THE RESOURCE. The tab already survives a reload; this restores
  // what was open inside it. Runs once on mount, re-opening through `openStep`
  // itself rather than a second copy of its branching, so a resumed resource is
  // opened exactly the way clicking it would. Only a step that still exists in
  // the current phase's tree is restored — a save referencing a resource this
  // build no longer ships is dropped rather than reopened as a broken pane.
  const restoredResourceRef = useRef(false)
  // 09-28 nav remediation (WP7a / WP5.6): run the restore ONCE, after the
  // persisted store has hydrated — even when there is nothing to restore. It
  // used to key off the first non-null `openStepRef`, so when nothing was saved
  // the player's own first click re-triggered it: a second open that
  // overwrote the focus-return target and logged "Embed Open" twice.
  const [hydrated, setHydrated] = useState(() => useSimulationStore.persist.hasHydrated())
  useEffect(() => {
    if (hydrated) return
    if (useSimulationStore.persist.hasHydrated()) {
      setHydrated(true)
      return
    }
    return useSimulationStore.persist.onFinishHydration(() => setHydrated(true))
  }, [hydrated])
  useEffect(() => {
    if (isPhone) return // a phone has no pane to reopen it in
    const st = useSimulationStore.getState()
    const saved = st.openStepRef as unknown as TreeStep | null
    const decision = decideResourceRestore({
      alreadyRestored: restoredResourceRef.current,
      hydrated,
      savedStep: saved,
      selectedPhase: st.sel,
      searchParams,
      sandboxAvail,
      isScenarioStep,
      canEmbedStep,
    })
    if (decision.latch) restoredResourceRef.current = true
    if (decision.action === 'wait' || decision.action === 'noop') return
    if (decision.action === 'clear-saved') {
      setOpenStepRef(null)
      return
    }
    if (decision.action === 'restore' && openStepPane(decision.step)) {
      // Tie the URL to it (replace — a reload is not a new history step), so
      // closing it and copying the link behave the same as a fresh open.
      urlOpenRef.current = decision.encodedOpen
      const next = new URLSearchParams(searchParams)
      next.set(OPEN_PARAM, decision.encodedOpen)
      setSearchParams(next, { replace: true })
    } else {
      // W7.5: the run remembered a resource this build cannot reopen, so the
      // learner is silently dropped on the board instead of where they were.
      noteReturnPathFailure()
      logSimReturnPathFailure(sel, 'unresolvable-resume')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, sandboxAvail])

  // Deep link: /simulation?run=<mode> auto-starts a run directly, skipping the
  // PLAY modal entirely — a URL is a pre-committed choice already made by
  // whoever shared or clicked it (simulation-unified-play-mechanism-plan,
  // "deep-link consistency"), unlike the in-app button which always asks.
  // 'exec'/'exec-deep' map to the walkthrough family for URL friendliness;
  // 'climb'/'climb-deep' pass straight through. Then strips the param so a
  // reload doesn't re-trigger it.
  const [searchParams, setSearchParams] = useSearchParams()
  const ranExecDeepLink = useRef(false)
  const startRun = autoRunPlayer.start
  useEffect(() => {
    if (ranExecDeepLink.current) return
    const runParam = searchParams.get('run')
    const RUN_PARAM_TO_MODE: Partial<Record<string, RunMode>> = {
      exec: 'walkthrough',
      'exec-deep': 'walkthrough-deep',
      climb: 'climb',
      'climb-deep': 'climb-deep',
    }
    // eslint-disable-next-line security/detect-object-injection
    const mode = runParam ? RUN_PARAM_TO_MODE[runParam] : undefined
    if (!mode) return
    ranExecDeepLink.current = true
    startRun({ mode })
    const next = new URLSearchParams(searchParams)
    next.delete('run')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams, startRun])

  // The phase tabs have an address (?tab=resources; Decide, the first tab, has none). An address
  // that names a tab opens it; choosing a tab adds a history entry (handoff 3.2).
  const urlTab = searchParams.get('tab')
  const previousUrlTab = useRef(urlTab)
  useEffect(() => {
    const was = previousUrlTab.current
    previousUrlTab.current = urlTab
    if (urlTab && PHASE_TAB_SLUGS.includes(urlTab as PhaseTab) && urlTab !== activePhaseTab)
      setActivePhaseTab(urlTab as PhaseTab)
    // Back from a tab to the address without one is the first tab, Decide.
    else if (!urlTab && was && activePhaseTab !== 'decide') setActivePhaseTab('decide')
    // Only an address change adopts a tab; a tab change writes the address (next effect).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlTab])
  const lastWrittenTab = useRef(activePhaseTab)
  useEffect(() => {
    if (lastWrittenTab.current === activePhaseTab) return
    lastWrittenTab.current = activePhaseTab
    const next = new URLSearchParams(searchParams)
    if (activePhaseTab === 'decide') next.delete('tab')
    else next.set('tab', activePhaseTab)
    if (next.toString() !== searchParams.toString()) setSearchParams(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePhaseTab])

  // 09-28 nav remediation (WP5): the URL drives the pane. Back (param gone)
  // closes a pane the URL opened; Forward or a pasted link reopens it. A value
  // this session pushed carries its step in history state; anything else must
  // resolve to one of that phase's real steps — it is never navigated to, and
  // an unresolvable value is stripped and counted as a failed return path.
  // Re-runs on the open resource too, not only the URL: if Back lands before
  // React renders the pushed `?open=`, push + pop net out to the SAME search
  // string, so `searchParams` never changes — comparing state here (URL has
  // no value, yet the pane is tied to one) still closes it.
  const openStepRefNow = useSimulationStore((s) => s.openStepRef)
  useEffect(() => {
    if (!hydrated) return
    const value = searchParams.get(OPEN_PARAM)
    if (value && value === closingOpenRef.current) return // a close in flight
    closingOpenRef.current = null
    if (!value) {
      if (urlOpenRef.current) {
        urlOpenRef.current = null
        closeEmbedPane()
      }
      return
    }
    if (value === urlOpenRef.current) return
    const decoded = decodeOpen(value, PHASE_ORDER)
    const fromState = (location.state as { simOpen?: TreeStep } | null)?.simOpen
    let step: TreeStep | null =
      decoded && fromState && encodeOpen(decoded.phase, fromState) === value ? fromState : null
    if (!step && decoded) {
      const phaseId = decoded.phase as PhaseId
      // eslint-disable-next-line security/detect-object-injection
      const tree = SIM_TREES[phaseId]
      step = resolveOpen(
        decoded,
        [...(tree ? flattenTree(tree) : []), ...resourceStepsFor(phaseId, sector, seat)],
        {
          isEmbeddable: isEmbeddableModule,
          // eslint-disable-next-line security/detect-object-injection
          label: (id) => `Learn: ${MODULE_CATALOG[id]?.title ?? id}`,
        }
      )
    }
    if (step && isScenarioStep(step) && sandboxAvail === 'checking') return // settle first
    if (isPhone) {
      const next = new URLSearchParams(searchParams)
      next.delete(OPEN_PARAM)
      const target = decoded ? phoneLinkTarget(step) : 'none'
      if (decoded && target !== 'none' && decoded.phase !== sel) setSel(decoded.phase as PhaseId)
      if (step && target === 'page') {
        markSimResume()
        if (step.kind === 'reference' && step.refId) markRefVisited(step.refId)
        // Replace, so Back leaves the lesson instead of opening it again.
        navigate(step.to, { replace: true })
        return
      }
      setSearchParams(next, { replace: true })
      if (target === 'decide') {
        setMobilePlayOpen(true)
        return
      }
      setSimNotice({ tone: 'error', message: 'That link no longer opens anything here.' })
      noteReturnPathFailure()
      logSimReturnPathFailure(sel, 'unresolvable-resume')
      return
    }
    if (decoded && step && canEmbedStep(step)) {
      if (decoded.phase !== sel) setSel(decoded.phase as PhaseId)
      if (openStepPane(step)) {
        urlOpenRef.current = value
        return
      }
    }
    const next = new URLSearchParams(searchParams)
    next.delete(OPEN_PARAM)
    setSearchParams(next, { replace: true })
    noteReturnPathFailure()
    logSimReturnPathFailure(sel, 'unresolvable-resume')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, hydrated, sandboxAvail, openStepRefNow])

  // The phone has no tabs: `?tab=progress` and `?tab=resources` open that section of the
  // Overview instead. Used once, then dropped, so it cannot pull the player back here later.
  const [phoneSections, setPhoneSections] = useState({ progress: false, resources: false })
  const [phoneSectionTarget, setPhoneSectionTarget] = useState<string | null>(null)
  useEffect(() => {
    if (!isPhone || !hydrated || (urlTab !== 'progress' && urlTab !== 'resources')) return
    setMobilePlayOpen(false)
    setPhoneSections((open) => ({ ...open, [urlTab]: true }))
    setPhoneSectionTarget(`sim-phone-${urlTab}`)
    const next = new URLSearchParams(searchParams)
    next.delete('tab')
    setSearchParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPhone, hydrated, urlTab])
  useEffect(() => {
    if (!phoneSectionTarget) return
    document.getElementById(phoneSectionTarget)?.scrollIntoView?.({ block: 'start' })
    setPhoneSectionTarget(null)
  }, [phoneSectionTarget])

  // Deep link: /simulation?phase=p3 jumps the board to that phase on load — e.g.
  // a Learn module's "practice this in the sim" CTA can target the exact phase it
  // teaches, instead of the generic /simulation entry point. Validated against the
  // real phase set (a typo/renamed id is silently ignored, not a broken jump); the
  // param is consumed then stripped, same as ?run. This IS "Play This Phase v1" —
  // no separate `?run=phase` link is needed, jumping the board to the phase is the
  // whole of v1's behavior. `arrivedViaPhaseRef` remembers it (post-strip) as a
  // signal for which card the PLAY modal pre-selects.
  const ranPhaseDeepLink = useRef(false)
  const arrivedViaPhaseRef = useRef<PhaseId | null>(null)
  useEffect(() => {
    if (ranPhaseDeepLink.current) return
    const phaseParam = searchParams.get('phase')
    if (!phaseParam) return
    ranPhaseDeepLink.current = true
    // Array membership, not `in FRAMEWORK_PHASES` — a plain-object `in` check also
    // matches inherited Object.prototype keys (?phase=toString would otherwise pass).
    if (PHASE_ORDER.includes(phaseParam as PhaseId)) {
      setSel(phaseParam as PhaseId)
      arrivedViaPhaseRef.current = phaseParam as PhaseId
    }
    const next = new URLSearchParams(searchParams)
    next.delete('phase')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams, setSel])

  // Deep link: /simulation?seed=<n> — WP4.6 "Challenge a colleague": same world
  // (deterministic quarter events/AI progress), different choices. Validated as a
  // positive integer; applies ONLY to a genuinely fresh run (no quarter elapsed
  // yet) — never mutates a run already in progress, matching the ?run/?phase
  // deep-links' own "consumed once, then stripped" contract.
  const ranSeedDeepLink = useRef(false)
  useEffect(() => {
    if (ranSeedDeepLink.current) return
    const seedParam = searchParams.get('seed')
    if (!seedParam) return
    ranSeedDeepLink.current = true
    const n = Number(seedParam)
    // 09-28 (WP2): the same "fresh run" definition the Mode dial and the store
    // guard use — not just "no quarter elapsed yet".
    const isFreshRun = !hasRunStarted(useSimulationStore.getState(), RUN_START)
    if (Number.isInteger(n) && n > 0 && isFreshRun) {
      setSeed(n)
      // W5.4: apply the rest of the scenario configuration the link carries, so
      // "the same world" is actually the same world. Each value is validated
      // against its own allowlist; anything unrecognised is ignored rather than
      // written through. Only ever applied to a genuinely fresh run.
      const d = searchParams.get('difficulty')
      if (d && DIFF_ORDER.includes(d as DifficultyId)) setDifficulty(d as DifficultyId)
      const sz = searchParams.get('size')
      if (sz && SIZES.some((o) => o.id === sz)) setSize(sz)
      const sec = searchParams.get('sector')
      if (sec) setSector(sec)
      // links shared before the UK's code became GB still say country=UK
      const c = renameUkJurisdiction({ country: searchParams.get('country') }).country as
        string | null
      if (c && JURISDICTION_RULES[c]) setCountry(c)
    }
    const next = new URLSearchParams(searchParams)
    for (const key of ['seed', 'difficulty', 'size', 'sector', 'country']) next.delete(key)
    setSearchParams(next, { replace: true })
  }, [
    searchParams,
    setSearchParams,
    setSeed,
    setDifficulty,
    setSize,
    setSector,
    setCountry,
    year,
    q,
  ])

  // While the Executive Overview walkthrough is playing (or on its end screen), the
  // maturity/objective scoreboard and the "did you beat Q-Day?" win ceremony are
  // suppressed — it's a tour, not a scored run, and it shows no dates. Climb (Play 0→7)
  // and all interactive play fall through unchanged (mode is never 'walkthrough' there).
  const suppressWinUI =
    isWalkthroughMode(autoRunPlayer.mode) && (autoRunPlayer.running || autoRunPlayer.done)

  // Concept peeks (non-blocking) surfaced during the walkthrough, keyed to the current
  // phase: HNDL + Mosca at the open (p0), the two-track model at the roadmap, hybrid at
  // pilots. Empty outside a running walkthrough.
  // 09-28 nav remediation (WP3.7): the walkthrough's cards ignored ✕ — its list
  // never filtered anything, and ✕ only wrote the interactive `seenConceptPeeks`.
  // Dismissals during a tour live here and clear when the run ends, so a
  // re-watched tour shows its cards again.
  const [dismissedTourPeeks, setDismissedTourPeeks] = useState<string[]>([])
  useEffect(() => {
    if (!autoRunPlayer.running) setDismissedTourPeeks([])
  }, [autoRunPlayer.running])
  const walkthroughConcepts = useMemo<TourConcept[]>(() => {
    if (!isWalkthroughMode(autoRunPlayer.mode) || !autoRunPlayer.running) return []
    const phase = autoRunPlayer.phaseFocus?.phase
    if (!phase) return []
    const ids: TourConcept['id'][] = []
    if (phase === EXEC_TOUR_STAGES[0]?.phase) ids.push(...EXEC_TOUR_OPENING_CONCEPTS)
    const stage = EXEC_TOUR_STAGES.find((s) => s.phase === phase)
    if (stage?.conceptCards) ids.push(...stage.conceptCards)
    return ids.filter((id) => !dismissedTourPeeks.includes(id)).map((id) => EXEC_TOUR_CONCEPTS[id])
  }, [
    autoRunPlayer.mode,
    autoRunPlayer.running,
    autoRunPlayer.phaseFocus?.phase,
    dismissedTourPeeks,
  ])

  // WP2.3: the same concept peeks, brought to INTERACTIVE play — first entry to the
  // phase they're keyed to, then never again (seenConceptPeeks). Suppressed while a
  // walkthrough is actually running so the two systems never compete for the same
  // fixed-position slot (walkthroughConcepts owns it then).
  const interactiveConceptPeeks = useMemo<TourConcept[]>(() => {
    if (isWalkthroughMode(autoRunPlayer.mode) && autoRunPlayer.running) return []
    // 09-28: not while a resource is open — the card sat over the embedded
    // module's own content. It comes back (unseen) on the board.
    if (openStepRefNow) return []
    const ids: TourConcept['id'][] = []
    if (sel === EXEC_TOUR_STAGES[0]?.phase) ids.push(...EXEC_TOUR_OPENING_CONCEPTS)
    const stage = EXEC_TOUR_STAGES.find((s) => s.phase === sel)
    if (stage?.conceptCards) ids.push(...stage.conceptCards)
    return ids.filter((id) => !seenConceptPeeks.includes(id)).map((id) => EXEC_TOUR_CONCEPTS[id])
  }, [sel, autoRunPlayer.mode, autoRunPlayer.running, seenConceptPeeks, openStepRefNow])
  // The two sets are mutually exclusive by construction (each requires the other's
  // running/not-running gate), so a single combined list is always unambiguous.
  const conceptPeeks =
    walkthroughConcepts.length > 0 ? walkthroughConcepts : interactiveConceptPeeks

  // real hub completion state: generated artifacts + Learn-module progress
  const docs = useModuleStore((s) => s.artifacts.executiveDocuments)
  // Read-only inspection of a generated artifact (click a completed row → drawer in view mode).
  const [viewDoc, setViewDoc] = useState<ExecutiveDocument | null>(null)
  const moduleProgress = useModuleStore((s) => s.modules)
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  // C5-full: confirming a "choice that counts" Algorithms tab (Transition /
  // Detailed) records its artifact tagged with DISTINCT sim provenance (the spec's
  // moduleId, so a standalone doc never pre-completes this) and marks the task done
  // via the sim-scoped visited-ref. Registry-driven — one handler for every tab.
  const handleConfirmAlgorithmTab = (selected: string[]) => {
    if (!algorithmTabEmbed) return
    const { refId } = algorithmTabEmbed
    // eslint-disable-next-line security/detect-object-injection
    const spec = SIM_ALGORITHM_TABS[refId]
    if (!spec || spec.completion === 'review') return
    markRefVisited(refId)
    addExecutiveDocument({
      id: `${spec.completion.moduleId}-${nowMs()}`,
      moduleId: spec.completion.moduleId,
      type: spec.completion.artifactType,
      title: spec.completion.title,
      data: JSON.stringify({ source: spec.completion.moduleId, selected }),
      createdAt: nowMs(),
    })
    // Stay open so the "Saved ✓" state is visible; the player returns via
    // "✕ Back to board" (no auto-close — R9).
  }
  const catalogCompleted = useSimulationStore((s) => s.catalogCompleted)
  const markCatalogStepDone = useSimulationStore((s) => s.markCatalogStepDone)
  // A catalog task (review the Workbench) completes on an explicit "Mark complete"
  // click in the embed header — not silently on open (D-b).
  // read-only Assess → Sim bridge: offer to import a completed assessment as the
  // Phase-0 scoping artifact (data only; the sim's gate still decides it counts).
  const assessSnap = useAssessSnapshot()
  // The sample organization is loaded as an assessment result (loadSampleOrg), so a
  // snapshot alone does not mean the reader assessed anything; the marker says which.
  const sampleRun = useAssessmentResultStore((s) => s.sourceInputKey === SAMPLE_ORG_KEY)
  const ownAssessment = !!assessSnap && !sampleRun
  // SELF-UNLOCK: the sim unlocks off the assessment RESULT (useAssessSnapshot),
  // which is normally computed by the /report page. A player who completes the
  // assessment from the sim gate and is returned here never visits /report, so
  // the form is `complete` but no result is persisted → the gate would wrongly
  // re-appear ("run your assessment"). Derive the result from the completed form
  // so the sim opens unlocked. Runs once; a later /report visit recomputes a
  // richer result and harmlessly overwrites this.
  const {
    assessmentStatus: assessFormStatus,
    getInput: getAssessInput,
    reset: resetAssessment,
  } = useAssessmentStore()
  useEffect(() => {
    if (assessFormStatus !== 'complete') return
    const input = getAssessInput?.()
    if (!input) return
    // Compare against the CURRENT input, not just "does a result already
    // exist" — a stale result (sample org, or an earlier answer set the
    // player has since edited) must still trigger a fresh compute here.
    const inputKey = JSON.stringify(input)
    if (useAssessmentResultStore.getState().sourceInputKey === inputKey) return
    const result = computeAssessment(input)
    useAssessmentResultStore.getState().setResult(result)
    useAssessmentResultStore.setState({
      completedAt: new Date().toISOString(),
      sourceInputKey: inputKey,
    })
  }, [assessSnap, assessFormStatus, getAssessInput])
  // Sample-org cold start — used by the start screen's "Play with a sample company"
  // and "Watch a guided tour" so the sim can be tried (and auto-run) without first
  // running a real assessment. Replaced the moment the user runs their own.
  const loadSampleOrg = loadSampleOrganisation
  const assistantPadding = useSimAssistantPadding()

  // The org profile is now SOURCED FROM THE ASSESSMENT (single source of truth):
  // ORG / JURISDICTION / SECTOR dials are read-only and derive from here. SEAT
  // defaults from the persona; MODE (difficulty) stays freely editable.
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const setExecOverviewSeen = usePersonaStore((s) => s.setExecOverviewSeen)
  // Walkthrough end screen: open once when the tour completes (mark the overview seen),
  // and reset when a new run starts. Dismissing sticks (the ref guards re-opening).
  const [walkthroughDoneOpen, setWalkthroughDoneOpen] = useState(false)
  const walkthroughCelebratedRef = useRef(false)
  useEffect(() => {
    if (isWalkthroughMode(autoRunPlayer.mode) && autoRunPlayer.done) {
      if (!walkthroughCelebratedRef.current) {
        walkthroughCelebratedRef.current = true
        setWalkthroughDoneOpen(true)
        if (autoRunPlayer.mode !== 'intro') setExecOverviewSeen(true)
      }
    } else if (!autoRunPlayer.done) {
      walkthroughCelebratedRef.current = false
      setWalkthroughDoneOpen(false)
    }
  }, [autoRunPlayer.mode, autoRunPlayer.done, setExecOverviewSeen])
  // Play-This-Phase end screen: same one-shot-per-run pattern as the walkthrough
  // above, but its own guard/state — a distinct mode family that must reset
  // independently of the walkthrough's. The triggering effect lives further
  // down (after `fullyMature` is computed) — see the WP2.7 ceremony-stacking
  // guard there: it deliberately does NOT fire when the run ceremony is ALSO
  // due, so the two completion modals can never stack.
  const [phaseRunDoneOpen, setPhaseRunDoneOpen] = useState(false)
  const phaseRunCelebratedRef = useRef(false)
  const assessFrameworkRisk = useMemo(
    () => (assessSnap ? frameworkRiskFromAssess(assessSnap.result) : null),
    [assessSnap]
  )
  // Org profile derived from the assessment (sector/size + jurisdiction archetype).
  const assessProfile = useMemo(
    () => (assessSnap ? simProfileFromAssess(assessSnap.result) : null),
    [assessSnap]
  )
  // Jurisdiction: the real country name to DISPLAY + the archetype code the
  // mechanics use, and whether the country is a 1:1 modeled jurisdiction.
  const assessJurisdiction = useMemo(
    () => (assessSnap ? simJurisdictionFromAssess(assessSnap.result) : null),
    [assessSnap]
  )
  // SYNC the read-only dials FROM the assessment (single source of truth). Only
  // writes when the derived value differs from the store (no render loop). SEAT
  // takes the persona default ONLY while SEAT is still the seed value — a later
  // user SEAT switch is never overwritten.
  useEffect(() => {
    if (!assessProfile) return
    if (assessProfile.sector && assessProfile.sector !== sector) setSector(assessProfile.sector)
    if (assessProfile.size && assessProfile.size !== size) setSize(assessProfile.size)
    if (assessProfile.country && assessProfile.country !== country)
      setCountry(assessProfile.country)
  }, [assessProfile, sector, size, country, setSector, setSize, setCountry])
  const seatChosenRef = useRef(false)
  useEffect(() => {
    // Seed SEAT from the persona only if it's a valid seat AND the player hasn't
    // changed SEAT yet (still the seed default). Don't fight a later user switch.
    // "Hasn't changed" covers a player who chose the default seat on purpose, and a run
    // already under way: neither is moved to another seat.
    if (
      !seatChosenRef.current &&
      evidence.length === 0 &&
      Object.keys(attempts).length === 0 &&
      selectedPersona &&
      seat === SEAT_SEED_DEFAULT &&
      selectedPersona !== SEAT_SEED_DEFAULT &&
      SEATS.some((s) => s.id === selectedPersona)
    )
      setSeat(selectedPersona)
  }, [selectedPersona, seat, setSeat, evidence, attempts])
  const chooseSeat = (id: PersonaId) => {
    seatChosenRef.current = true
    setSeat(id)
  }
  const importAssessReport = () => {
    if (!assessSnap) return
    addExecutiveDocument(buildAssessReportDoc(assessSnap.result, nowMs()))
    // Auto-fill the sim's setup dials from the assessed org (still editable).
    const prof = simProfileFromAssess(assessSnap.result)
    if (prof.sector) setSector(prof.sector)
    if (prof.size) setSize(prof.size)
    if (prof.country) setCountry(prof.country)
  }
  // Assess-derived clock inputs (X shelf-life, Y migration years) when available
  const assessMosca = assessSnap ? moscaInputsFromAssess(assessSnap.result) : null
  // Assess recommendations keyed by learn-module id → badge matching next-move steps
  const assessRecByModule: Map<string, AssessRec> = assessSnap
    ? recommendationByModule(assessSnap.result)
    : new Map()
  // Assess-derived intel surfaced read-only in the phase views (no level granting):
  // applicable compliance (P0), category-score KPIs (any phase), and the
  // algorithm backlog + two-track split (P3/P5).
  const assessCompliance = useMemo(
    () => (assessSnap ? complianceFromAssess(assessSnap.result) : []),
    [assessSnap]
  )
  const assessKpis = assessSnap ? kpisFromAssess(assessSnap.result) : null
  const assessBacklog = useMemo(
    () => (assessSnap ? algorithmBacklogFromAssess(assessSnap.result) : []),
    [assessSnap]
  )
  const assessTwoTrack = useMemo(
    () => (assessSnap ? twoTrackFromAssess(assessSnap.result) : undefined),
    [assessSnap]
  )
  const assessBoosts = useMemo(
    () => (assessSnap ? boostsFromAssess(assessSnap.result) : []),
    [assessSnap]
  )
  const assessDrivers = assessSnap?.result.categoryDrivers ?? null
  // RESET clears run state and explicitly run-owned examples. Shared Learn
  // progress and documents with independent or uncertain origins are preserved.
  const [pendingConfirm, setPendingConfirm] = useState<
    'reset' | 'start-over' | 'delegate' | 'end-quarter' | null
  >(null)
  const resetAll = () => setPendingConfirm('reset')
  const runResetAll = () => {
    // 09-28 (WP4.4): stop a live auto-run first — it would otherwise keep
    // driving (and demo-filling) the run being wiped. stop() owns closing its
    // resource; it is a no-op on an idle player.
    autoRunPlayer.stop()
    resetRunLearningWork(useSimulationStore.getState().seed)
    reset()
  }
  // START OVER — the full reset: the game run (as RESET) PLUS the assessment
  // (form + result), so the sim re-locks and re-prompts the assessment from
  // scratch. Clearing the result alone wouldn't be enough — the self-unlock
  // effect would re-derive it from the still-complete form — so resetAssessment()
  // (proxy: form.reset() + result.reset()) clears both.
  const startOver = () => setPendingConfirm('start-over')
  const runStartOver = () => {
    autoRunPlayer.stop()
    resetRunLearningWork(useSimulationStore.getState().seed)
    reset()
    resetAssessment()
  }

  // ---- Unified PLAY entry point (simulation-unified-play-mechanism-plan) ----
  // "▶ Resume" (when resumable) bypasses the modal entirely — the one genuine
  // regression-fix, matching today's actual behavior. Every other case opens
  // the modal; nothing is ever auto-started for a persona/phase-context guess
  // (that was tried, found to undermine the modal's whole point, and reverted —
  // see the plan's rev. 3 notes). Persona/phase-context only pick which card
  // opens visually emphasized.
  const [playModalOpen, setPlayModalOpen] = useState(false)
  const [startTourChooserOpen, setStartTourChooserOpen] = useState(false)
  // Deep-link directly to the "Choose how to play" modal (?play=menu) so a
  // shared link lets the recipient pick the right run length right away,
  // loading the sample organization automatically when no run is active yet.
  const openedPlayModalDeepLink = useRef(false)
  useEffect(() => {
    if (openedPlayModalDeepLink.current) return
    const playParam = searchParams.get('play')
    if (!playParam || !/^(menu|1|true)$/i.test(playParam)) return
    openedPlayModalDeepLink.current = true
    const hasExistingRun = !!assessSnap || evidence.length > 0 || Object.keys(attempts).length > 0
    if (!hasExistingRun) loadSampleOrg()
    setPlayModalOpen(true)
    const next = new URLSearchParams(searchParams)
    next.delete('play')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams, assessSnap, evidence.length, attempts, loadSampleOrg])
  // mobile-ux-layer: the real, isMobileShell-gated interactive Decide view —
  // separate from isPhone above, which is flag-independent and drives
  // the pre-existing read-only phone block. Only p0/p1 get real play for now
  // (IMPLEMENTATION-PLAN.md Phase 9); every other phase keeps the read-only
  // block. A reader taps in deliberately — it never auto-opens on a genuinely
  // fresh visit. It IS store-backed rather than local state (2026-08-24, real
  // production feedback), specifically so it survives navigating away and
  // back: `/simulation` renders outside MainLayout, so any other route fully
  // remounts this component, and a reader who was mid-play landed back on
  // the overview looking like their progress had reset — sel/decisions/
  // budget never did, only this open/closed flag did.
  const isMobileShell = useIsMobileShell()
  // mobile-ux-layer (2026-08-24 audit R1.3): "Watch the Executive Overview"
  // walks the shared `sel` through all 9 phases via autoRunPlayer, and `sel`
  // is persisted — so on a phone, watching once could leave `sel` past p1
  // with the p0/p1 Play button gone for good on that device. Snapshot `sel`
  // when a mobile watch starts and restore it the moment the run stops
  // (autoRunPlayer.running's only false-transition, whether the run finished
  // naturally or was closed early) — desktop's own free phase-ladder makes
  // this unnecessary there, so it's gated to isMobileShell only.
  const mobileWatchSelSnapshot = useRef<PhaseId | null>(null)
  useEffect(() => {
    if (!autoRunPlayer.running && mobileWatchSelSnapshot.current) {
      setSel(mobileWatchSelSnapshot.current)
      mobileWatchSelSnapshot.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRunPlayer.running])
  // The connection picker a closing target opens in Pilots & Migration (phone only).
  const [linkPicker, setLinkPicker] = useState<{
    archStep: TreeStep
    measure: TreeStep
    from: PhaseId
  } | null>(null)
  const decideScrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (decideScrollRef.current) decideScrollRef.current.scrollTop = 0
  }, [sel, linkPicker])
  // Keep the selected phase's chip in view: `?phase=p5` picks one that is off the row's end.
  const phaseChipsRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = phaseChipsRef.current
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!row || !chip) return
    row.scrollLeft = chip.offsetLeft - row.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2
  }, [sel, isPhone, mobilePlayOpen, hydrated])
  const [termsOpen, setTermsOpen] = useState(false)
  const [pendingModeSwitch, setPendingModeSwitch] = useState<RunMode | null>(null)
  const businessPersona = selectedPersona === 'executive' || selectedPersona === 'curious'
  const defaultCard: SimPlayDefaultCard = arrivedViaPhaseRef.current
    ? 'phase'
    : businessPersona
      ? 'walkthrough'
      : 'climb'
  const defaultPhase = arrivedViaPhaseRef.current ?? sel
  // A narrated run walks through the phases. On a phone, remember the one the player had
  // picked, so stopping the run returns them to it.
  const startRunFromMenu = (opts: { mode: RunMode; phase?: PhaseId }) => {
    if (isPhone) mobileWatchSelSnapshot.current = sel
    autoRunPlayer.start(opts)
  }
  const startFromModal = (mode: SimPlayChoice, phase?: PhaseId) => {
    if (mode === 'phase' || mode === 'phase-deep') {
      // A single-phase run never touches the shared climb resume playhead (see
      // usesSharedResumeIndex in useSimAutoRunPlayer), so it can't clobber an
      // in-progress climb — no "start a different path?" confirmation needed.
      startRunFromMenu({ mode, phase })
      setPlayModalOpen(false)
      return
    }
    if (autoRunPlayer.resumable && mode !== autoRunPlayer.resumeMode) {
      setPendingModeSwitch(mode)
      return
    }
    startRunFromMenu({ mode })
    setPlayModalOpen(false)
  }
  // WS-08 — durable save: download the run as JSON / restore it from a file, so a
  // run survives a cache-clear or moves between browsers without an account.
  const importFileRef = useRef<HTMLInputElement>(null)
  const [pendingImport, setPendingImport] = useState<{ text: string; preview: SavePreview } | null>(
    null
  )
  const exportRun = () => {
    const blob = new Blob([exportSave()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pqc-simulation-${year}-Q${q}.json`
    a.click()
    URL.revokeObjectURL(url)
    setSimNotice({ tone: 'ok', message: 'Run saved to your downloads.' })
  }
  // Wave 4 (WP4.6) — "Challenge a colleague": copies a link that starts a FRESH
  // run on the same deterministic seed (same quarter events, same AI progress) —
  // only the player's own choices differ. Read-only: never mutates this run.
  const copyChallenge = () => {
    // W5.4: a seed alone does NOT reproduce the world — difficulty drives every
    // event probability and the country drives the regulatory deadline, so two
    // players on the same seed with different dials played different scenarios
    // while the UI called it "the same world". The link now carries the
    // scenario configuration; the recipient still starts from a clean baseline
    // (no evidence, no documents — nothing personal travels in a link).
    const params = new URLSearchParams({
      seed: String(seed),
      difficulty,
      size,
      sector,
      country,
    })
    const url = `${window.location.origin}/simulation?${params.toString()}`
    navigator.clipboard
      .writeText(url)
      .then(() =>
        setSimNotice({
          tone: 'ok',
          message: 'Challenge link copied — same scenario and seed, clean baseline.',
        })
      )
      .catch(() =>
        setSimNotice({
          tone: 'error',
          message: 'Could not copy the link — copy it from the address bar instead.',
        })
      )
  }
  const onImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    let text: string
    let parsed: unknown
    try {
      text = await file.text()
      parsed = JSON.parse(text)
    } catch {
      setSimNotice({ tone: 'error', message: 'Could not read this file as JSON.' })
      return
    }
    const result = validateSave(parsed)
    if (!result.ok) {
      setSimNotice({
        tone: 'error',
        message: `Save could not be imported. ${result.errors.slice(0, 2).join('. ')}`,
      })
      return
    }
    setPendingImport({
      text,
      preview: previewSave(result.data, (id) => KNOWN_RESOURCE_IDS.has(id)),
    })
  }
  const importConfirmation = pendingImport && (
    <SimConfirmDialog
      title="Restore this simulation run?"
      description={`${pendingImport.preview.scenario} · ${pendingImport.preview.at} · ${pendingImport.preview.difficulty}. This save contains ${pendingImport.preview.evidenceCount} evidence records, including ${pendingImport.preview.demonstrationCount} from demonstrations. ${pendingImport.preview.missingDependencies.length} referenced resources are unavailable in this build. Restoring replaces the current simulation run.`}
      confirmLabel="Restore run"
      onCancel={() => setPendingImport(null)}
      onConfirm={() => {
        mobileWatchSelSnapshot.current = null
        autoRunPlayer.stop()
        if (importSave(pendingImport.text)) {
          setSimNotice({
            tone: 'ok',
            message: `Restored the ${pendingImport.preview.at} simulation run.`,
          })
        } else {
          setSimNotice({
            tone: 'error',
            message: 'The current run is unchanged. The save could not be imported.',
          })
        }
        setPendingImport(null)
      }}
    />
  )
  const leaveSample = () => {
    autoRunPlayer.stop()
    unloadSampleOrganisation()
  }
  const saveActions: RunActionItem[] = [
    {
      key: 'export',
      label: 'Export',
      description: 'Download this run as a JSON save.',
      onSelect: exportRun,
    },
    {
      key: 'import',
      label: 'Import',
      description: 'Review a JSON save before restoring the run.',
      onSelect: () => importFileRef.current?.click(),
    },
  ]
  const docTypes = useMemo(() => new Set((docs ?? []).map((d) => d.type)), [docs])
  const runFp = runFingerprint(size, country, sector)
  const activeRunLearnEvidence = useMemo(
    () => evidence.filter((record) => record.runId === `run-${seed}` && record.kind === 'learn'),
    [evidence, seed]
  )
  // W1: a learn step clears on the learner's own shared completion OR on this
  // run's evidence — which is where a narrated demonstration is recorded. The
  // two stay separate: the run advances without the shared curriculum being
  // marked complete on the learner's behalf.
  const moduleDone = (id?: string) =>
    !!id &&
    (moduleProgress[id]?.status === 'completed' ||
      hasEvidence(activeRunLearnEvidence, { resourceId: id, kind: 'learn' }))
  // W7 (decision Q4 = shared, by design): activity completion is keyed by artifact
  // TYPE, not by which step produced it. So a doc of type T (e.g. a crypto-cbom)
  // satisfies EVERY step that produces T — confirming the P3 Transition tab (which
  // records a crypto-cbom) also completes the P2 CBOM-builder activity, and the P3
  // Detailed tab (crypto-architecture) completes the P1 architecture activity. This
  // is intentional: a CBOM / architecture is ONE real deliverable — producing it
  // once legitimately satisfies the framework's "you have a CBOM" gate wherever it
  // recurs, rather than forcing the player to rebuild the same artifact per phase.
  //
  // W1.4: reuse stays legitimate, but TYPE alone is no longer the whole test —
  // the document must also belong to this run's world (or predate the run).
  const artifactDone = (t?: ExecutiveDocumentType) => {
    if (!t) return false
    const app = documentApplicability({
      type: t,
      docs: docs ?? [],
      records: evidence,
      fingerprint: runFp,
    })
    return app.present && app.matchesWorld
  }
  // A document of this type exists but was saved for a different organization
  // profile (e.g. the sample), so it does not count for this run. Said on
  // screen, because otherwise a step just looks un-done for no reason.
  const artifactOtherWorld = (t?: ExecutiveDocumentType) => {
    if (!t) return false
    const app = documentApplicability({
      type: t,
      docs: docs ?? [],
      records: evidence,
      fingerprint: runFp,
    })
    return app.present && !app.matchesWorld
  }
  const refDone = (id?: string) => !!id && visitedRefs.includes(id)
  // W1.5: the learner's own work, recorded in the RUN. A Simulation check
  // records comprehension of what the sim asked; it deliberately does NOT mark
  // the shared Learn module complete on the learner's behalf, because one
  // question is not the module's whole curriculum.
  const recordLearnerEvidence = (
    kind: EvidenceKind,
    resourceId: string,
    status: EvidenceStatus,
    phase: string = sel
  ) => {
    const runId = `run-${seed}`
    recordEvidence({
      id: evidenceId(runId, phase, kind, resourceId),
      runId,
      phase: phase as PhaseId,
      resourceId,
      kind,
      origin: 'learner',
      status,
      fingerprint: runFp,
      createdAt: Date.now(),
      runQuarter: `Q${q} ${year}`,
    })
    logSimEvidenceRecorded(phase, kind, 'learner')
  }
  const autoKey = (phase: string, to: string) => `${phase}::${to}`
  // WS-04: how many migratable edges this run's architecture actually has — caps
  // an `architecture` step's minDecisions so a fixed threshold can never exceed
  // what a smaller org size has to decide (see embedContract.ts).
  const arch = ARCHITECTURES[size as 'small' | 'mid' | 'large' | 'global']
  // Decision activities count valid current choices independently of effort.
  // Using effort credit here would make a P5 activity depend on its own completion.
  const architectureChoices = planningForArchitecture(arch, 0, edgeDecisions)
  // An explicit P5 setback removes the last current valid choice, never work
  // saved for another case or an unavailable/invalid input.
  const lastCurrentEdgeDecision = Object.keys(edgeDecisions)
    .filter((key) => architectureChoices.selectedKeys.includes(key))
    .at(-1)
  // W2.5 — filled below, once the run's derived values exist.
  const metricInputsRef = useRef<RunMetricInputs | null>(null)
  const edgeDecisionCapacity = architectureChoices.eligibleKeys.length
  // C0: resource-level completion lives in the embed contract's standard
  // convention (isStepComplete); the sim overlays its own rule on top — a step is
  // done if the player did it for real OR it was delegated to the AI team.
  const stepCompletionCtx: StepCompletionContext = {
    isModuleComplete: moduleDone,
    hasArtifact: artifactDone,
    isRefVisited: refDone,
    // C2: a workshop practice leaf is done once opened in-sim (the standalone
    // /playground tool has no separate completion event).
    isWorkshopComplete: (id: string) => visitedWorkshops.includes(id),
    // C7 (Decision 3): a catalog task is done once the player earned it by picking
    // a PQC-capable product while it was open (tracked in `catalogCompleted`).
    isCatalogStepDone: (catalogId: string) => catalogCompleted.includes(catalogId),
    // C3: a sandbox lab step is done once it's been completed in-sim (the lab
    // reports done via the postMessage handshake, or the manual Mark-complete).
    isScenarioComplete: (id: string) => visitedScenarios.includes(id),
    // WS-04: cumulative edge-decision count/capacity for `architecture` steps.
    edgeDecisionCount: () => architectureChoices.selectedKeys.length,
    edgeDecisionCapacity: () => edgeDecisionCapacity,
    // W2.4: recurrence is measured in the RUN's reporting periods.
    recurrenceCount: (type) => distinctRunQuarters(evidence, type, runFp).length,
    // W2.5: a criterion stating a measurable condition is evidenced by the
    // condition, not by a document about it. Read through a ref because the
    // inputs (budget, assets) are derived further down this component — a
    // direct closure over them is a temporal-dead-zone error the moment a
    // completion check runs during the same render pass.
    metricValue: (metricId) =>
      metricInputsRef.current ? readRunMetric(metricId, metricInputsRef.current) : null,
  }
  const stepDone = (s: TreeStep, phase: string) =>
    auto.includes(autoKey(phase, s.to)) || isStepComplete(s, stepCompletionCtx)
  const evidenceLevel = (p: string): number => {
    const ev = LEVEL_EVIDENCE[p as PhaseId]
    if (!ev) return 0
    let lvl = 0
    for (const [lvlStr, types] of Object.entries(ev))
      if (types.some((t) => docTypes.has(t))) lvl = Math.max(lvl, Number(lvlStr))
    return lvl
  }
  // the maturity level EARNED by completing this phase's framework activity tree
  const treeLevel = (p: string): number => {
    const t = SIM_TREES[p as PhaseId]
    return t ? achievedTreeLevel(t, (s) => stepDone(s, p)) : 0
  }
  // STRICT GATING: a phase with an activity tree can only reach level N by passing
  // the gate of every level below it (completing those levels' activities). No
  // manual/seed bypass. Every phase is tree-backed; evidence is a defensive fallback.
  const levelOf = (p: string) => (SIM_TREES[p as PhaseId] ? treeLevel(p) : evidenceLevel(p))
  // mobile-ux-layer (WS-A3): step-done/total for an ARBITRARY phase (not just
  // `sel`) — the mobile overview's phase-switcher tabs show both p0 and p1 at
  // once regardless of which one is currently selected, unlike flatSteps
  // above which is sel-scoped.
  const phaseStepStats = (p: PhaseId) => {
    const tree = SIM_TREES[p]
    const steps = (tree ? flattenTree(tree) : []).filter(isGatingStep)
    return { done: steps.filter((s) => stepDone(s, p)).length, total: steps.length }
  }

  // The TOP maturity band a phase actually ships (its tree's highest level). The
  // framework caps several phases below L4 BY DESIGN — no framework activity sits
  // higher (e.g. p3 tops at L2, p6 at L3) — so progress is scored RELATIVE to each
  // phase's own top band: clearing every band a phase has = 100% of that phase,
  // whether its ladder is 2, 3, or 4 long. Phases with no tree fall back to the
  // global max. (sim-mapping remediation WS3: without this the readiness bar can
  // never fill and program maturity stays frozen at L2 because the risk domain maps
  // only to p3, which can't exceed L2.)
  const MAX_LEVEL = MATURITY_LEVEL_NAMES.length - 1 // levels run 0..4
  const topBandOf = (p: string): number => topBandLevel(SIM_TREES[p as PhaseId], MAX_LEVEL)
  // W2.3 — FRAMEWORK maturity is the source's own 0..4 ladder, never rescaled
  // against whatever this simulator happens to ship. A phase whose ladder stops
  // at L2 reports 2. Rescaling it to 4 reported P3 L2 as fully mature and hid
  // the framework's own L3/L4 criteria entirely.
  const frameworkLevelOf = (p: string): number => frameworkLevel(levelOf(p), MAX_LEVEL)
  // W2 — the framework cells this simulation cannot take the player through for
  // the phase on screen. Shown in Progress so the gap is stated, not hidden.
  const phaseUnsupported = FRAMEWORK_COVERAGE.filter(
    (c) => c.phase === sel && c.status === 'unsupported'
  )

  // DERIVED program maturity (0–5) — read-only. A completed assessment makes the
  // program "Aware" (Level 1); Levels 2–5 are EARNED from the sim, each domain
  // taking the weakest of its mapped phases' earned levels (normalized per-phase so
  // a phase at its own top band counts as maxed). Overall = the weakest domain.
  const maturity = deriveMaturity(!!assessSnap, (p) => frameworkLevelOf(p))
  const lowestDomainLevel = Math.min(...Object.values(maturity.scores))

  // T3.1 — sim-local readiness trend: the assessed org-readiness baseline vs the
  // projection earned by clearing framework maturity in-game. Sim-local only.
  // SCENARIO COMPLETION (not maturity): the share of the exercises this
  // simulation actually offers that the player has finished.
  const scenarioCompletionFrac =
    LIFECYCLE.reduce((s, p) => s + scenarioCompletionFraction(levelOf(p), topBandOf(p)), 0) /
    LIFECYCLE.length
  const readinessTrend =
    assessKpis != null
      ? projectReadiness(assessKpis.organizationalReadiness, scenarioCompletionFrac)
      : null

  // setup-dial-derived facts
  const sizeOpt = SIZES.find((s) => s.id === size) ?? SIZES[1]
  const sectorOpt = SECTORS.find((s) => s.id === sector) ?? SECTORS[0]
  const jur = JURISDICTION_RULES[country]
  // Merged profile line (2026-08-02) — ORG/JURISDICTION/SECTOR were 3 separate
  // read-only dials for facts that are all "from your assessment" and none
  // clickable; combined into one line. Their individual tooltips (the modeled-
  // archetype note + the assessment-industry mapping) both survive, joined.
  const profileTitle = [
    'Org size, jurisdiction and sector — sourced from your assessment.',
    assessJurisdiction && !assessJurisdiction.exact
      ? `${assessJurisdiction.displayName} isn't modeled 1:1 — sim rules use the ${assessJurisdiction.countryCode} archetype.`
      : undefined,
    assessSnap?.result.assessmentProfile?.industry
      ? `Mapped from your assessment industry: ${assessSnap.result.assessmentProfile.industry}.`
      : undefined,
  ]
    .filter(Boolean)
    .join(' ')
  const seatOpt = SEATS.find((s) => s.id === seat) ?? SEATS[0]
  // Researcher / Certification & Validation Engineer / Curious hold no FrameworkRoleId in ROLE_CROSSWALK (personaToRoles
  // deliberately maps them to [] — spec §4 orphan-personas decision, audience
  // segments rather than program jobs), so SEATS never contains them and the
  // interactive board silently plays them as the Executive seat. Acknowledge it
  // rather than saying nothing (dismissible banner below + SEAT dial tooltip).
  const isOrphanSeatPersona =
    selectedPersona === 'researcher' ||
    selectedPersona === 'cert-engineer' ||
    selectedPersona === 'curious'
  const [seatNoticeDismissed, setSeatNoticeDismissed] = useState(false)

  // One-time notice for users whose assessment country gained its own archetype.
  const archetypeNotice = useArchetypeChangeNotice(assessProfile?.country)

  // Mosca clock (turn-aware: fractional year + CRQC shift) — derived in useSimClock (PR6).
  const {
    clock,
    currentYear,
    horizonYear,
    threatHorizonYear,
    regulatoryDueYear,
    bindingHorizon,
    simShelfLifeYears,
    simMigrationYears,
  } = deriveSimClock({
    year,
    q,
    country,
    sector,
    size,
    crqcShift,
    assessMosca,
  })

  // KPIs
  // WS-04: readiness is driven by the fraction of P5 activities completed (per-edge,
  // continuous + attributable), not the coarse P5 maturity level.
  // Bonus scenario (lab) steps don't count toward readiness — they require a
  // sandbox most players don't have, so they'd cap the fraction below 100%.
  const p5Flat = (SIM_TREES.p5 ? flattenTree(SIM_TREES.p5) : []).filter(isGatingStep)
  const p5Frac = p5Flat.length ? p5Flat.filter((s) => stepDone(s, 'p5')).length / p5Flat.length : 0
  // Grounded readiness (WS-04): estate edge decisions (judgment) gated by P5
  // activity completion (effort); jurisdiction drives the separate compliance meter.
  const readiness = computeReadiness(size, p5Frac, edgeDecisions, country)
  const cleared = LIFECYCLE.filter((p) => levelOf(p) >= PHASE_WIN_LEVEL).length
  // The phase journey as the strip's stages: one per lifecycle phase, then the spanning
  // Foundations band. A stage carries its phase number (a diamond for the closing stage), where it
  // stands, the maturity level on the framework's own ladder and, when two phases run together,
  // the marker the ladder always showed (∥ parallel, ⇄ iterative).
  const phaseStripSteps: StripStep[] = [
    ...LIFECYCLE.map((p): StripStep => {
      const fp = FRAMEWORK_PHASES[p]
      const steps = phaseStepStats(p)
      const dlv = frameworkLevelOf(p) // 0–4 on the framework's own ladder
      const owner = Object.values(ROLE_CROSSWALK).some(
        (r) => r.phases.includes(p) && r.persona === seat
      )
      const standing =
        levelOf(p) >= PHASE_WIN_LEVEL ? 'cleared' : p === sel ? 'active' : 'not started'
      return {
        id: p,
        label: fp.name,
        countLabel: `${steps.done}/${steps.total}`,
        mark: String(fp.number ?? '◆'),
        detail: `${standing} · ${MATURITY_LEVEL_NAMES[dlv]}${owner ? ' · you' : ''}`,
        extra:
          fp.parallelWith && fp.parallelWith.length > 0 ? (
            <span className="shrink-0 rounded-[4px] bg-secondary/15 px-1.5 py-0.5 font-mono text-sim-micro font-bold text-secondary">
              {fp.cadence === 'iterative' ? '⇄' : '∥'}{' '}
              {fp.parallelWith.map((id) => FRAMEWORK_PHASES[id].number).join(',')}
            </span>
          ) : undefined,
        trailing: <Ring level={dlv} />,
      }
    }),
    {
      id: 'foundations',
      label: 'Foundations',
      mark: '◆',
      detail: `${sel === 'foundations' ? 'active' : 'spanning'} · L${levelOf('foundations')} · maturity · KPIs · agility · reg-mapping · skills`,
    },
  ]
  // The run is COMPLETE only when every phase reaches its own top band (full maturity) — not
  // merely the L2 win bar. In the breadth-first climb, all-cleared-to-L2 happens at pass 2, so
  // the run-end ceremony must wait for the top-band pass (pass 4 ≈ 2035), not fire at pass 2.
  // Every phase cleared to the top of what this simulation SHIPS. That is
  // scenario completion — the run is over — and deliberately NOT a claim of
  // framework maturity, which stays incomplete while any source cell has no
  // supported evidence path (see frameworkCoverage.ts).
  const scenarioComplete = LIFECYCLE.every((p) => levelOf(p) >= topBandOf(p))
  // A run can complete every exercise the simulation offers (scenarioComplete)
  // without the simulation covering every framework criterion. Only the second
  // condition licenses a "full framework maturity" claim, and it is false while
  // any source cell lacks a supported evidence path.
  const claimsFullFrameworkMaturity = scenarioComplete && hasCompleteCoverage()

  // WP2.7 — ceremony-stacking guard: a "Play This Phase" run that happens to
  // clear the LAST phase needed for full maturity would otherwise open BOTH
  // this phase's end screen AND the run-complete ceremony at once (two
  // stacked modals, z-70 over z-60). The run ceremony is the more important
  // claim (whole-program, not one-phase) and already has its own guard below
  // — so the phase-run screen simply doesn't fire when fullyMature is ALSO
  // true this render; the player sees the run ceremony instead.
  useEffect(() => {
    if (isPhaseMode(autoRunPlayer.mode) && autoRunPlayer.done) {
      if (!phaseRunCelebratedRef.current && !scenarioComplete) {
        phaseRunCelebratedRef.current = true
        setPhaseRunDoneOpen(true)
      }
    } else if (!autoRunPlayer.done) {
      phaseRunCelebratedRef.current = false
      setPhaseRunDoneOpen(false)
    }
  }, [autoRunPlayer.mode, autoRunPlayer.done, scenarioComplete])
  // Transformation status — the board headline (3 objectives + 4 tracks + dynamic HNDL
  // exposure), scenario-driven. Replaces the static, unwinnable Mosca "over by N years" gauge.
  const txStatus = transformationStatus({
    scenario: getScenario(country),
    // Use the same lowest-domain measure and 0–4 scale on every surface.
    programMaturity: lowestDomainLevel,
    p0Level: levelOf('p0'),
    planningGroups: readiness.planning.groups,
    allAtTopBand: scenarioComplete,
    currentYear: year,
    objectiveAchievedYears,
  })
  // WP2.2: the ONE program-progress object every UI surface (ribbon, the
  // TransformationStatusPanel, the run-complete ceremony) reads from — see
  // scoreboard.ts. Packages `cleared`/`fullyMature`/`txStatus`, computed
  // exactly as before, so nothing about the underlying math changes here.
  const scoreboard = buildScoreboard({
    lifecyclePhases: LIFECYCLE,
    levelOf,
    winLevel: PHASE_WIN_LEVEL,
    fullyMature: scenarioComplete,
    txStatus,
  })

  // W2b: run-end ceremony — fire once when every lifecycle phase is cleared. The
  // store flag (run-slice, cleared by RESET) keeps it from re-firing on reload and
  // lets a fresh run celebrate again. Deferred out of render via setTimeout(0).
  const [runCompleteOpen, setRunCompleteOpen] = useState(false)
  const [l2CompleteOpen, setL2CompleteOpen] = useState(false)
  const [openPicker, setOpenPicker] = useState<'seat' | 'mode' | null>(null)
  const l2ClearedAll = cleared >= LIFECYCLE.length
  useEffect(() => {
    if (!l2ClearedAll || l2CompleteSeen || scenarioComplete) return
    const id = setTimeout(() => {
      setL2CompleteOpen(true)
      markL2Complete()
    }, 0)
    return () => clearTimeout(id)
  }, [l2ClearedAll, l2CompleteSeen, scenarioComplete, markL2Complete])
  // Re-openable guide: shows on first run (!tourSeen), and stays re-openable from
  // the ⋯ MORE menu afterwards, independent of the one-time tourSeen flag.
  const [tourOpen, setTourOpen] = useState(false)
  // Shared by the completion effect (WP4.5 lifetime counters) and the ceremony's
  // own score card — computed once so both read the same number.
  const objectivesOnTime = scoreboard.objectives.filter((o) => o.onTime === 'done').length
  useEffect(() => {
    if (!scenarioComplete || runCompleteSeen) return
    const id = setTimeout(() => {
      setRunCompleteOpen(true)
      markRunComplete()
      recordSimRunCompletion({ country, difficulty, trapsThisRun, objectivesOnTime })
      // W7.5 — what KIND of run this was, emitted once at the end. Counts and
      // coarse categories only; it says nothing about how good the learner is,
      // and must never be read that way.
      logSimRunQuality(
        indicatorsLabel(
          runQualityIndicators({
            evidence,
            returnPathFailures,
            startedPhaseSteps: LIFECYCLE.map((p) => {
              const steps = (SIM_TREES[p] ? flattenTree(SIM_TREES[p]!) : []).filter(isGatingStep)
              const done = steps.filter((st) => stepDone(st, p)).length
              // Only phases the learner actually started count toward
              // "unresolved" — an untouched phase is not a loose end.
              return done > 0 ? ([steps.length, done] as [number, number]) : null
            }).filter((x): x is [number, number] => x !== null),
          })
        )
      )
    }, 0)
    return () => clearTimeout(id)
  }, [
    scenarioComplete,
    runCompleteSeen,
    markRunComplete,
    recordSimRunCompletion,
    country,
    difficulty,
    trapsThisRun,
    objectivesOnTime,
  ])

  // (Retired 2026-08-02) A first-visit effect used to flip executive/curious
  // personas into GUIDED mode to spare them the dense Expert console. There is no
  // dense console left to spare anyone from — every phase opens on Decide alone
  // and the intel panels sit behind the Signals tab for all players — so the
  // persona special-case is gone rather than reproduced.

  // Record the program year each objective is FIRST achieved, for the ceremony's on-time
  // badges (idempotent — recordObjectiveAchieved ignores an id already set).
  const objDoneKey = txStatus.objectives.map((o) => `${o.id}:${o.done ? 1 : 0}`).join('|')
  const previousObjectiveDone = useRef(
    new Set(txStatus.objectives.filter((o) => o.done).map((o) => o.id))
  )
  useEffect(() => {
    for (const o of txStatus.objectives) {
      if (
        o.done &&
        !previousObjectiveDone.current.has(o.id) &&
        objectiveAchievedYears[o.id] == null
      )
        recordObjectiveAchieved(o.id, year)
    }
    previousObjectiveDone.current = new Set(
      txStatus.objectives.filter((o) => o.done).map((o) => o.id)
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objDoneKey, year])

  // ---- date-driven quantum threat (HNDL + TNFL), evolving 2026 → 2029 → 2035 ----
  const sizeKey = size as OrgSize
  const threat = computeThreatLevels({
    currentYear,
    shelfLifeYears: simShelfLifeYears,
    crqcShift,
  })

  // ---- enterprise assets + insurance (grounded in the assess-engine catalogue) ----
  const assetsDiscovered = docTypes.has('initial-scoping') // P0 0.2 reveals them
  const totalValueM = portfolioValue(sector, sizeKey)
  // quantum-exposed value = HNDL%·Σ(HNDL assets) + TNFL%·Σ(TNFL assets), date-driven
  const exposure = exposeAssets(portfolioFor(sector, sizeKey), threat.hndl.score, threat.tnfl.score)
  const assets = exposure.rows
  const exposedValueM = exposure.totalM
  // W4.6 — the insurance hypothetical is OPT-IN. Off by default, the scenario
  // makes no coverage assumption at all: quantum-exposed value stands on its
  // own rather than being silently reduced by a policy the player never bought
  // and whose limits/exclusions were never stated.
  const insurancePolicyM = insuranceAssumed ? insuranceCoverage(sizeKey, exposure.rows) : 0
  const premiumM = insuranceAssumed ? insurancePremium(insurancePolicyM) : 0
  const uninsuredM = insuranceAssumed
    ? Math.max(0, Math.round((exposedValueM - insurancePolicyM) * 10) / 10)
    : exposedValueM

  // ---- budget: earned by executing your seat's owned phase work (Executive = P0;
  // GRC = P0/P3/P4/P7/VC; Architect = P1/P2/P3/P5; etc.) so every role can earn funds
  // through its own responsibilities and delegate out-of-role phases. Executive Mandate
  // done by hand earns it from any seat (see securedBudgetShare). ----
  const ownedBudgetPhases = LIFECYCLE.filter((p) =>
    Object.values(ROLE_CROSSWALK).some((r) => r.phases.includes(p) && r.persona === seat)
  )
  const budgetSourcePhases: PhaseId[] = ownedBudgetPhases.length ? ownedBudgetPhases : ['p0']
  const budgetWorkSteps = budgetSourcePhases.flatMap((p) =>
    (SIM_TREES[p] ? flattenTree(SIM_TREES[p]!) : [])
      .filter((s) => s.kind !== 'measure')
      .map((step) => ({ phase: p, step }))
  )
  const budgetDoneCount = budgetWorkSteps.filter(({ phase: p, step }) => stepDone(step, p)).length
  const mandateSteps = (SIM_TREES.p0 ? flattenTree(SIM_TREES.p0) : []).filter(
    (s) => s.kind !== 'measure'
  )
  const securedFrac =
    balance.budget.doneWeight *
    securedBudgetShare(
      { done: budgetDoneCount, total: budgetWorkSteps.length },
      { done: mandateSteps.filter((s) => stepDone(s, 'p0')).length, total: mandateSteps.length },
      delegatedSpendByPhase.p0 != null
    )
  // Difficulty budget lever (WS-14, PR4): Hard secures less per activity.
  const budgetTarget = Math.round(
    programBudgetTarget(sector, sizeKey) * balance.estate.budgetMultiplier
  )
  const budgetSecured = Math.round(budgetTarget * securedFrac * 10) / 10
  // WP4.3 — materialize the derived figure into the store (captured in save/export,
  // read by achievements) whenever it changes; display keeps reading the fresh
  // derived value directly, so there's no one-render lag waiting on the effect.
  useEffect(() => {
    if (securedBudgetM !== budgetSecured) setSecuredBudget(budgetSecured)
  }, [budgetSecured, securedBudgetM, setSecuredBudget])
  // Available budget floors at 0 — incidents can draw the spent side past secured
  // without blocking anything; only the displayed/spendable figure floors.
  const availableBudgetM = Math.max(0, Math.round((budgetSecured - spentBudgetM) * 10) / 10)
  // W2.5 — the measurable run conditions a `measure` step is graded against.
  metricInputsRef.current = {
    budgetSecuredM: budgetSecured,
    budgetTargetM: budgetTarget,
    assetsAccounted: assetsDiscovered ? assets.length : 0,
    assetsTotal: assets.length,
    edgeDecisions: architectureChoices.selectedKeys.length,
    edgeCapacity: edgeDecisionCapacity,
    evidenceTotal: evidence.length,
    evidenceByLearner: evidence.filter((e) => e.origin === 'learner').length,
    quartersElapsed: (year - RUN_START.year) * 4 + (q - RUN_START.q),
  }

  // active phase
  const phase = FRAMEWORK_PHASES[sel]
  const level = levelOf(sel)
  const phaseCleared = level >= PHASE_WIN_LEVEL
  const phaseRoles = Object.values(ROLE_CROSSWALK).filter((r) => r.phases.includes(sel))
  const phaseOwned = phaseRoles.some((r) => r.persona === seat)
  const mission = SIM_MISSIONS[sel]
  // role delegation: a phase that is NOT the player's role can be auto-completed by
  // the AI team (or the player can still choose to do it). Reversible (clearAuto).
  const phaseAutoKeys = (
    SIM_TREES[sel] ? flattenTree(SIM_TREES[sel]!).filter(isGatingStep) : []
  ).map((s) => autoKey(sel, s.to))
  const phaseAutoActive = phaseAutoKeys.some((k) => auto.includes(k))
  // Distinguish explicit player Auto-complete delegation from a single quarterly AI tick.
  const phaseFullyDelegated =
    delegatedSpendByPhase[sel] != null ||
    (phaseAutoKeys.length > 0 && phaseAutoKeys.every((k) => auto.includes(k)))
  // WP4.3 — delegation costs budget (per undone step, scaled by difficulty). The
  // button disables with an explanation rather than a dead click when it can't
  // be afforded; the incomplete steps are what the AI team would still need to run.
  const phaseUndoneCount = phaseAutoKeys.filter((k) => !auto.includes(k)).length
  const delegationCostM = Math.round(phaseUndoneCount * balance.ai.delegationCostPerStepM * 10) / 10
  const canAffordDelegation = availableBudgetM >= delegationCostM
  const delegateToAI = () => setPendingConfirm('delegate')
  const currencySym = country === 'US' ? '$' : country === 'GB' ? '£' : '€'
  // Framework activity tree for this phase, banded by maturity level. LEVELS
  // unlock sequentially — a level is EARNED only when all its steps are done, and
  // lower levels are required first (achievedTreeLevel). But WITHIN the active
  // level (the in-progress band) the player may open/complete every incomplete
  // step in ANY ORDER — see the maturity-gates ladder, which expands the active
  // band into individually-openable controls. Higher bands stay locked.
  const phaseTree = SIM_TREES[sel]
  // Bonus scenario (lab) steps are excluded from the required-progress tally so a
  // locked lab never holds the count below full (they never gate the level either).
  const flatSteps = (phaseTree ? flattenTree(phaseTree) : []).filter(isGatingStep)
  const stepsTotal = flatSteps.length
  const stepsDone = flatSteps.filter((s) => stepDone(s, sel)).length
  // mobile-ux-layer (WS-1): "move receipt" — a one-line summary of what the
  // last decision on the ACTIVE phase actually changed (step count, level,
  // budget), shown under the phone Decide view right after a correct pick.
  // Computed purely from store deltas around the action (no new model,
  // matching the plan's own constraint): snapshot the previous render's
  // values in a ref and diff against the current render's; reset whenever
  // `sel` changes so switching phases never manufactures a fake "move".
  const [moveReceipt, setMoveReceipt] = useState<string | null>(null)
  const moveReceiptRef = useRef({ sel, stepsDone, level, budgetSecured })
  // A wrong pick's clock setback lands in the store synchronously but only
  // shows up in `clock.yearsToHorizon` on the NEXT render — this records the
  // pre-setback value + the exact quarters just charged (the same value
  // handed to applyDecisionSetback below) so the effect can build the
  // "−N quarters · Years to act X → Y" receipt off real before/after clock
  // reads once that render lands, instead of re-deriving the arithmetic.
  const pendingWrongPickRef = useRef<{ quarters: number; yearsBefore: number } | null>(null)
  useEffect(() => {
    const prev = moveReceiptRef.current
    if (prev.sel === sel && prev.stepsDone !== stepsDone) {
      const parts = [`Step ${stepsDone}/${stepsTotal} done`]
      if (level !== prev.level) parts.push(`L${prev.level} → L${level}`)
      const budgetDelta = Math.round((budgetSecured - prev.budgetSecured) * 10) / 10
      if (budgetDelta !== 0)
        parts.push(`Game funds ${budgetDelta > 0 ? '+' : ''}${budgetDelta} units`)
      setMoveReceipt(parts.join(' · '))
      // mobile-ux-layer (WS-5): "phase-cleared toast from the strip" — fires
      // the moment THIS completion is what pushed the phase over the win
      // line (prev.level below it, current level at/above it), regardless of
      // whether the player is still inside Decide or already back on the
      // strip. Guarded to isMobileShell only — desktop already has its own
      // in-board "✓ PHASE CLEARED" banner (DecisionSection) and must not
      // gain a NEW toast it never had.
      if (isMobileShell && prev.level < PHASE_WIN_LEVEL && level >= PHASE_WIN_LEVEL) {
        setSimNotice({
          tone: 'ok',
          message: `${phase.name} scenario cleared — sample Gate ${phaseTree?.gate?.id ?? ''}`,
        })
      }
      pendingWrongPickRef.current = null
    } else if (pendingWrongPickRef.current && prev.sel === sel) {
      const { quarters, yearsBefore } = pendingWrongPickRef.current
      setMoveReceipt(
        `−${quarters} quarter${quarters > 1 ? 's' : ''} · Years to act ${yearsBefore.toFixed(1)}y → ${clock.yearsToHorizon.toFixed(1)}y`
      )
      pendingWrongPickRef.current = null
    } else if (prev.sel !== sel) {
      setMoveReceipt(null)
      pendingWrongPickRef.current = null
    }
    moveReceiptRef.current = { sel, stepsDone, level, budgetSecured }
  }, [sel, stepsDone, level, budgetSecured, stepsTotal, clock.yearsToHorizon])
  // index of the first not-yet-done step. -1 ⇒ all done. This drives only the
  // DecisionSection's "recommended" next move — it is NOT the only way to act:
  // the active band's steps are all openable (any order) in the ladder below.
  const firstOpenIdx = flatSteps.findIndex((s) => !stepDone(s, sel))
  // C1 #3 + W2c — phase debrief: recommend the learn modules the player advanced
  // past WITHOUT actually completing. Fires when the phase is cleared OR when it
  // was delegated to the AI team (phaseAutoActive) — so delegating a phase never
  // silently buries the study you skipped (audit gap #6: delegation must stay
  // honest about unverified understanding).
  const recommendedStudy =
    phaseCleared || phaseAutoActive
      ? flatSteps.filter((s, i, arr) => {
          if (s.kind !== 'learn' || !s.moduleId || !isEmbeddableModule(s.moduleId)) return false
          if (moduleDone(s.moduleId)) return false // player already completed it
          return arr.findIndex((o) => o.moduleId === s.moduleId) === i // dedupe by module
        })
      : []
  // The tree DRIVES the recommended move. Build step→(level,activity) metadata in
  // the same flattened order as flatSteps; the recommendation is simply the first
  // not-yet-done leaf. firstOpenIdx === -1 ⇒ every level earned.
  // Same order + filter as flatSteps (bonus scenario steps excluded) so firstOpenIdx
  // indexes into this metadata correctly.
  const stepMeta = (phaseTree?.levels ?? [])
    .flatMap((band) =>
      band.activities.flatMap((act) => act.steps.map((step) => ({ band, act, step })))
    )
    .filter((m) => isGatingStep(m.step))
  const nextMove = firstOpenIdx < 0 ? null : (stepMeta[firstOpenIdx] ?? null)
  // 09-28 (content plan P5): an architecture next move can need more migration
  // decisions than the P5 effort gate has unlocked yet — say so on the card.
  const archShortfall =
    nextMove?.step.kind === 'architecture' && nextMove.step.minDecisions
      ? archStepShortfall(
          size as 'small' | 'mid' | 'large' | 'global',
          p5Frac,
          edgeDecisions,
          nextMove.step.minDecisions
        )
      : null
  // The effort gate asks for "other Pilots tasks" first, but the board offers one task at a time.
  // When it offers the architecture task, the player can do it now; credit still follows effort.
  const archDecideNow = nextMove?.step.kind === 'architecture'
  // W3: the attempt already recorded for this exact step (run/phase/activity/
  // step), so a reload or rerender re-renders the decision the player made
  // rather than reopening it.
  const nextMoveAttempt = nextMove
    ? attempts[`${sel}:${nextMove.act.id}:${nextMove.step.to}`]
    : undefined
  // Assess recommendation matching the current next-move's learn module (badge only)
  const nextMoveRec =
    nextMove?.step.kind === 'learn' && nextMove.step.moduleId
      ? assessRecByModule.get(nextMove.step.moduleId)
      : undefined

  // The decision of a framework step is made once: later tasks of the same step show it as made.
  // That holds for a wrong pick too: the player saw the sound move and did the earlier task.
  const nextMoveKey = nextMove ? `${sel}:${nextMove.act.id}:${nextMove.step.to}` : ''
  const carriedDecision = nextMove
    ? decisionForStep(attempts, `${sel}:${nextMove.act.id}:`, nextMoveKey)
    : null
  const nextMoveActivityDecided = carriedDecision !== null
  const nextMoveDecidedWrong = carriedDecision === 'wrong'
  // What is missing: the tasks of the current step, and what is left in the level and the phase.
  const decisionProgress: DecisionProgress | undefined = nextMove
    ? {
        tasks: stepMeta
          .filter((m) => m.band.level === nextMove.band.level && m.act.id === nextMove.act.id)
          .map((m) => ({
            label: m.step.label,
            kind: m.step.kind,
            done: stepDone(m.step, sel),
            current: m.step === nextMove.step,
          })),
        leftInLevel: stepMeta.filter(
          (m) => m.band.level === nextMove.band.level && !stepDone(m.step, sel)
        ).length,
        leftToClear: stepMeta.filter(
          (m) => m.band.level <= PHASE_WIN_LEVEL && !stepDone(m.step, sel)
        ).length,
      }
    : undefined
  // Where to go once this phase has nothing left: the next phase with open tasks, in play order.
  const playOrder = [...LIFECYCLE, 'foundations' as const]
  // How big the game is, said up front: every task, and the shorter first finish line (each
  // lifecycle phase cleared, which is the first win screen).
  const runSize = (() => {
    let total = 0
    let done = 0
    let firstGoal = 0
    let firstGoalDone = 0
    for (const p of playOrder) {
      for (const band of SIM_TREES[p]?.levels ?? []) {
        for (const act of band.activities) {
          for (const step of act.steps) {
            if (!isGatingStep(step)) continue
            const isDone = stepDone(step, p)
            total += 1
            if (isDone) done += 1
            if (p !== 'foundations' && band.level <= PHASE_WIN_LEVEL) {
              firstGoal += 1
              if (isDone) firstGoalDone += 1
            }
          }
        }
      }
    }
    return { total, done, firstGoal, firstGoalDone }
  })()
  const openPhases = playOrder.filter((p) => {
    const st = phaseStepStats(p)
    return st.total > 0 && st.done < st.total
  })
  const nextOpenPhase =
    [...playOrder.slice(playOrder.indexOf(sel) + 1), ...playOrder].find(
      (p) => p !== sel && openPhases.includes(p)
    ) ?? null
  const everyPhaseDone = openPhases.length === 0
  const phaseDisplayName = (p: PhaseId) =>
    p === 'foundations' ? 'Foundations' : FRAMEWORK_PHASES[p].name
  const nextPhaseOffer =
    !nextMove && nextOpenPhase
      ? {
          name: phaseDisplayName(nextOpenPhase),
          onGo: () => {
            setSel(nextOpenPhase)
            setActivePhaseTab('decide')
          },
        }
      : null

  // right column is phase-relevant: the artifacts THIS phase produces (deduped by
  // type, carrying the framework label) and which of them the player has generated.
  const phaseArtifacts = Array.from(
    new Map(
      (phaseTree?.levels ?? [])
        .flatMap((b) => b.activities.flatMap((a) => a.steps))
        .filter((s) => s.kind === 'activity' && s.artifactType)
        .map((s) => [s.artifactType!, s.label] as const)
    ),
    ([type, label]) => ({ type, label })
  )
  const phaseArtifactTypes = new Set(phaseArtifacts.map((a) => a.type))
  const phaseDocs = (docs ?? []).filter((d) => phaseArtifactTypes.has(d.type))
  const moveCtx: MoveCtx = {
    country: {
      id: country,
      label: jur?.authority ?? JURISDICTION_AUTHORITY_NOTE[country]?.authority ?? country,
      hybrid: jur?.hybrid ?? 'interim',
      // Empty when the authority states no end state — never assume one.
      endState: jur?.endState ?? '',
      force: JURISDICTION_BY_CODE[country]?.force,
    },
    sector: { id: sector, label: sectorOpt.label, x: sectorOpt.shelfLifeYears },
    size: { id: size, label: sizeOpt.label },
    over: clock.over,
  }

  // ---- End Quarter loop ----
  // The quarter math is a pure, seeded function (runQuarter); the view just feeds
  // it the gating reads and applies the result to the store.
  const endQuarter = () => {
    const {
      newAutoKeys,
      quarter,
      report: qReport,
    } = runQuarter({
      year,
      q,
      seed,
      crqcShift,
      seat,
      country,
      sectorLabel: sectorOpt.label,
      simMigrationYears,
      simShelfLifeYears,
      clockYearsToHorizon: clock.yearsToHorizon,
      balance,
      levelOf,
      evidenceLevel,
      stepDone,
      // Preserve the existing quarter-consequence model's overall planning
      // input. Named confidentiality-purpose coverage is reported separately
      // by txStatus; this is not that protection-coverage result.
      hndlExposure: 1 - readiness.pct / 100,
      securedBudget: availableBudgetM,
    })
    if (newAutoKeys.length) autoCompleteSteps(newAutoKeys)
    applyQuarter(quarter)
    setReport(qReport)
  }

  // End quarter does not finish a task. Ask first when the player has answered the current step's
  // question but not done its task: that is the moment the button gets pressed by mistake. A
  // repeated check that is waiting on the next quarter is the one task End quarter does advance.
  const endQuarterLeavesTask =
    !!nextMove && nextMove.step.kind !== 'recurrence' && nextMoveActivityDecided
  const requestEndQuarter = () => {
    if (endQuarterLeavesTask) setPendingConfirm('end-quarter')
    else endQuarter()
  }
  // WS-15 — opt-in: commit this run as a draft roadmap into the Command Center.
  // Inverse of the read-only Assess→Sim bridge; never touches the assessment.
  const buildRoadmapInput = (): SimRoadmapInput => ({
    sector,
    size,
    country,
    difficulty,
    phases: LIFECYCLE.map((p) => ({
      id: p,
      name: FRAMEWORK_PHASES[p].name,
      level: levelOf(p),
      cleared: levelOf(p) >= PHASE_WIN_LEVEL,
    })),
    clearedCount: cleared,
    totalPhases: LIFECYCLE.length,
    readinessPct: readiness.pct,
    yearsToHorizon: clock.yearsToHorizon,
    over: clock.over,
    // Wave 5 (WP5.1) — additive: the same live values the ribbon/ceremony
    // already compute, captured at commit time for the /report section.
    alignmentPct: readiness.alignmentPct,
    objectives: scoreboard.objectives.map((o) => ({
      id: o.id,
      label: o.label,
      byYear: o.byYear,
      done: o.done,
      achievedYear: objectiveAchievedYears[o.id],
    })),
    score: computeRunScore({
      quartersUsed: (year - RUN_START.year) * 4 + (q - RUN_START.q),
      difficulty,
      trapsThisRun,
      alignmentPct: readiness.alignmentPct,
      objectivesOnTime,
      objectivesTotal: scoreboard.objectives.length,
    }),
    verifyCloseCleared: levelOf('verify-close') >= PHASE_WIN_LEVEL,
  })
  const commitPlan = () => {
    addExecutiveDocument(buildSimRoadmapDoc(buildRoadmapInput(), nowMs()))
    setSimNotice({ tone: 'ok', message: 'Draft roadmap committed to the Command Center.' })
  }
  // 07-29 review E-M2 — the ceremony's "Save my roadmap": commit to the
  // Command Center AND download a markdown takeaway, so the run's learning
  // summary isn't gated on remembering COMMIT PLAN before the ceremony.
  const saveRoadmapFromCeremony = () => {
    const input = buildRoadmapInput()
    addExecutiveDocument(buildSimRoadmapDoc(input, nowMs()))
    const blob = new Blob([serializeSimRoadmap(input)], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pqc-roadmap-${year}-Q${q}.md`
    a.click()
    URL.revokeObjectURL(url)
    setSimNotice({
      tone: 'ok',
      message: 'Roadmap saved to the Command Center and downloaded as markdown.',
    })
  }

  // REQUIRE-ASSESSMENT GATE — the simulation runs on the user's assessed
  // organization (single source of truth). With no completed assessment there is
  // nothing to scope the run from, so we show a prompt instead of the console.
  // The page identity (header + Exit to hub) stays; the dials/board/KPIs do not.
  // W5.3 — an imported/restored run stands on its own: the save carries the
  // scenario the assessment would otherwise supply, and it may hold real
  // progress. Gating it behind a fresh assessment made a shared or restored run
  // unopenable in a clean browser.
  const hasRestoredRun = evidence.length > 0 || Object.keys(attempts).length > 0
  if (!assessSnap && !hasRestoredRun) {
    // "View report" only when there is a report to view (owner decision, 4.229: "Hide it
    // when there's no report"). Same rule as the Report page: a stored assessment result,
    // or a started/finished assessment whose answers are enough to compute one. With
    // neither, the Report page would show only the worked example.
    const hasReport =
      !!assessSnap ||
      ((assessFormStatus === 'complete' || assessFormStatus === 'in-progress') &&
        !!getAssessInput?.())
    const landingMinutes = getLandingMinutes()
    const startSampleTour = (...args: Parameters<typeof startFromModal>) => {
      setStartTourChooserOpen(false)
      loadSampleOrg()
      startFromModal(...args)
    }
    return (
      <div
        className="fixed inset-0 flex flex-col bg-background text-foreground"
        style={assistantPadding}
      >
        <SimAssistantPanel />
        <SimulationStartBar onExit={() => autoRunPlayer.stop()} />
        <SimNotice notice={simNotice} onDismiss={dismissNotice} />
        {startTourChooserOpen && !isPhone ? (
          <main
            className="flex min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:p-6"
            data-testid="sim-start-tour-chooser"
          >
            <SimPlayChoiceModal
              inline
              onClose={() => setStartTourChooserOpen(false)}
              onInteractive={() => {
                setStartTourChooserOpen(false)
                loadSampleOrg()
              }}
              onStart={startSampleTour}
              defaultCard={defaultCard}
              defaultPhase={defaultPhase}
              sectorLabel={`${SAMPLE_ORG_INPUT.industry}, ${SAMPLE_ORG_INPUT.country}`}
              inputSource="sample"
            />
          </main>
        ) : (
          <div className={startTourChooserOpen ? 'invisible contents' : 'contents'}>
            <SimStartScreen
              persona={selectedPersona}
              phaseCount={LIFECYCLE.length}
              taskCount={runSize.total}
              firstGoalTaskCount={runSize.firstGoal}
              introMinutes={Math.round(landingMinutes.intro)}
              overviewMinutes={Math.round(landingMinutes.walkthrough)}
              hasReport={hasReport}
              onPlaySample={loadSampleOrg}
              onWatch={() => setStartTourChooserOpen(true)}
              onImport={() => importFileRef.current?.click()}
              fileInput={
                <input
                  ref={importFileRef}
                  type="file"
                  accept="application/json,.json"
                  aria-label="Saved simulation file"
                  onChange={onImportFile}
                  className="hidden"
                  aria-hidden="true"
                />
              }
            />
          </div>
        )}
        {/* A phone gets its own full-screen menu here too: the board's three-card version opened
            part-way down, with its heading and close button out of sight. */}
        {startTourChooserOpen && isPhone && (
          <SimPhoneChooser
            phaseLabel={FRAMEWORK_PHASES[defaultPhase].name}
            introMinutes={Math.round(landingMinutes.intro)}
            overviewMinutes={Math.round(landingMinutes.walkthrough)}
            overview={overviewResume}
            covered={false}
            onClose={() => setStartTourChooserOpen(false)}
            onIntro={() => startSampleTour('intro')}
            onOverview={() => startSampleTour(overviewResume.mode)}
            onRestartOverview={() => {
              useSimulationStore.getState().setOverviewBookmark(null)
              startSampleTour(overviewResume.mode)
            }}
            onFullJourney={() => startSampleTour('climb')}
            onPlayPhase={() => {
              setStartTourChooserOpen(false)
              loadSampleOrg()
              setSel(defaultPhase)
              setMobilePlayOpen(true)
            }}
          />
        )}
        {importConfirmation}
      </div>
    )
  }

  // PR3 — which collapsible rail panels are active for THIS phase (pinned
  // Critical assets + Artifacts are excluded). Mirrors the per-panel guards
  // below; drives the disclosure's count + named list so it stays phase-aware.
  const showRailKpis = !!assessKpis
  const showRailTrend = !!readinessTrend
  const showRailCompliance = sel === 'p0' && assessCompliance.length > 0
  const showRailArch = ARCH_PHASES.has(sel)
  const showRailQuantum = sel === 'p3' && !!assessFrameworkRisk
  const showRailBacklog =
    (sel === 'p3' || sel === 'p5') && (assessBacklog.length > 0 || !!assessTwoTrack)
  const showRailBoosts = sel === 'p0' && assessBoosts.length > 0
  const showRailDrivers = sel === 'p3' && !!assessDrivers
  // Signals tab — how many "From your assessment" panels does THIS phase have?
  // Each is phase-gated (p0 / p3 / p5), so most phases have only the always-on
  // Assessment KPIs. The group renders whenever there's at least one panel, but
  // its HEADING only appears at 2+: a section header introducing a single card
  // reads as broken, and the KPI card already says "· informational" so its
  // provenance is clear without one.
  const assessmentSignalCount = [
    showRailKpis,
    showRailCompliance,
    showRailBoosts,
    showRailQuantum,
    showRailBacklog,
    showRailDrivers && !!assessDrivers,
  ].filter(Boolean).length
  const hasAssessmentSignals = assessmentSignalCount > 0

  // 09-28 nav remediation (WP6.3): the phone had no Reset, no Mode and no
  // Terms — the desktop "More" menu lives in the desktop-only header.
  const phoneMenuItems: RunActionItem[] = [
    {
      key: 'seat',
      label: `Seat: ${seatOpt.label}`,
      description: 'The role you play. Your AI team runs the rest.',
      onSelect: () => setSeatDialogOpen(true),
    },
    {
      key: 'mode',
      label: `Mode: ${difficulty[0]!.toUpperCase()}${difficulty.slice(1)}`,
      description: 'See all three and what each one changes.',
      onSelect: () => setModeDialogOpen(true),
    },
    {
      key: 'challenge',
      label: 'Challenge a colleague',
      description: 'Copy a link — same world, different choices.',
      onSelect: copyChallenge,
    },
    {
      key: 'assessment',
      label: 'Edit assessment',
      description: 'Change the organization this run is based on.',
      onSelect: () => {
        markSimResume()
        navigate('/assess')
      },
    },
    ...(sampleRun
      ? [
          {
            key: 'leave-sample',
            label: 'Leave sample',
            description: 'Put the sample company away and go back to the start screen.',
            onSelect: leaveSample,
          },
        ]
      : []),
    {
      key: 'reset',
      label: 'Reset run',
      description: 'Start this run again — your assessment is kept.',
      onSelect: resetAll,
    },
    {
      key: 'terms',
      label: 'Terms & glossary',
      description: 'Plain-English sim vocabulary + the full PQC glossary.',
      onSelect: () => setTermsOpen(true),
    },
    ...saveActions,
  ]
  // The phone screens' one column: narrow when upright, wider when the phone is on its side.
  const phoneColumn = 'w-full max-w-[340px] landscape:max-w-[600px]'
  // Readable text and 44 px buttons for everything inside the phone screens, including the parts
  // shared with the board, whose small labels are sized for a mouse and a large display.
  const phoneSizes =
    '[--text-sim-chip:11px] [--text-sim-micro:12px] [&_button]:min-h-touch [&_button]:min-w-touch [&_[data-step-link]]:min-h-touch'
  const phoneAction = `${phoneColumn} gap-1.5`
  // "-29.8y" reads as a typing error; say which side of the line the run is on.
  const phoneYears =
    clock.yearsToHorizon < 0
      ? `${Math.abs(clock.yearsToHorizon).toFixed(1)} years past`
      : `${clock.yearsToHorizon.toFixed(1)} years to act`
  const phoneMenuTrigger =
    'size-touch shrink-0 rounded-md border border-border p-0 type-body font-bold text-foreground hover:bg-muted'

  // 09-28 nav remediation (WP6.2): the phone's per-kind completion control for
  // a step — ONE implementation shared by the Decide view (the next move) and
  // the Overview's Resources list (any step of the current level), so the two
  // can never drift. `act` is the step's framework activity (the Brief/result
  // sheets draw their check from it); without one the sheet can't open.
  // A `measure` step is a condition read from the run, not a resource: show
  // its live value against the criterion's threshold, plus the action that
  // moves it when the sim has one to open (the phase's architecture panel).
  const renderMeasure = (
    step: TreeStep,
    opts: {
      canOpen: boolean
      compact?: boolean
      hideLabel?: boolean
      /** Phone: the action goes to Pilots & Migration and shows every connection there. */
      toPicker?: boolean
    }
  ) => {
    const value = step.metricId ? stepCompletionCtx.metricValue(step.metricId) : null
    // The phase's own architecture step, else Phase 5's (closure measures the
    // estate but has no architecture panel of its own).
    const lastArchStep = (p: PhaseId) => {
      const t = SIM_TREES[p]
      return (t ? flattenTree(t) : []).filter((x) => x.kind === 'architecture').at(-1)
    }
    const measuresEstate =
      step.metricId === 'migration-coverage-pct' || step.metricId === 'migration-decisions'
    const ownArch = measuresEstate ? lastArchStep(sel as PhaseId) : undefined
    const archStep = ownArch ?? (measuresEstate ? lastArchStep('p5') : undefined)
    const archPhase = ownArch ? sel : 'p5'
    const pickerStep = measuresEstate ? lastArchStep('p5') : undefined
    return (
      <MeasureStatus
        step={step}
        value={value}
        compact={opts.compact}
        hideLabel={opts.hideLabel}
        onAct={
          opts.canOpen && archStep
            ? () => openStep(archStep, archPhase)
            : opts.toPicker && pickerStep
              ? () => {
                  setLinkPicker({ archStep: pickerStep, measure: step, from: sel as PhaseId })
                  setSel('p5')
                  setMobilePlayOpen(true)
                }
              : undefined
        }
        actLabel={opts.toPicker ? `Go to ${FRAMEWORK_PHASES.p5.name}` : 'Open the architecture'}
      />
    )
  }
  const renderPhoneCompletion = (step: TreeStep, act: TreeActivity | undefined) => {
    if (step.kind === 'measure') {
      // The phone rows that call this already show the step label above it.
      return (
        <div className="mt-2">
          {renderMeasure(step, {
            canOpen: false,
            toPicker: true,
            compact: true,
            hideLabel: true,
          })}
        </div>
      )
    }
    if (step.kind === 'recurrence' && step.recurrenceOf) {
      const type = step.recurrenceOf
      const quarters = distinctRunQuarters(evidence, type, runFp)
      const needed = 1 + (step.recurrenceQuarters ?? 1)
      const savedNow = quarters.includes(`Q${q} ${year}`)
      const toolLabel = TOOL_LABELS_BY_ARTIFACT_TYPE[type]?.name
      return (
        <div className="mt-2 space-y-1.5">
          <RecurrenceProgressBanner
            quarters={quarters}
            needed={needed}
            currentQuarter={`Q${q} ${year}`}
          />
          {quarters.length < needed && !savedNow && act && (
            <Button
              type="button"
              variant="ghost"
              onClick={() =>
                // The same brief + check the activity step uses, filed again for
                // this quarter.
                setSheetFor({ step: { ...step, kind: 'activity', artifactType: type }, act })
              }
              className="h-auto w-full rounded-md border border-warning/50 bg-warning/10 px-3 py-2 type-small font-bold text-warning hover:bg-warning/20"
            >
              Review the brief again{toolLabel ? ` — ${toolLabel}` : ''}
            </Button>
          )}
        </div>
      )
    }
    if (step.kind === 'learn' && step.moduleId) {
      const moduleId = step.moduleId
      if (moduleDone(moduleId)) {
        return (
          <div className="mt-2 rounded-md border border-success/40 bg-success/5 px-3 py-2 type-small font-bold text-success">
            {moduleProgress[moduleId]?.status === 'completed'
              ? '✓ Completed in Learn'
              : '✓ Activity recorded for this run'}
          </div>
        )
      }
      return (
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            const q = pickQuizQuestion(moduleId, seed)
            if (q) {
              setQuizGate({ moduleId, title: step.label, question: q })
            } else {
              // No check exists for this module: record it as read,
              // self-reported. Never claim it was comprehension-checked.
              recordLearnerEvidence('learn', moduleId, 'viewed')
            }
          }}
          className="mt-2 h-auto w-full rounded-md border border-success/50 bg-success/10 px-3 py-2 type-small font-bold text-success hover:bg-success/20"
        >
          Mark complete
        </Button>
      )
    }
    if (step.kind === 'catalog' && step.catalogId) {
      const catalogId = step.catalogId
      return (
        <div className="mt-2">
          <CompleteStepAction
            recordsArtifact={false}
            saved={catalogCompleted.includes(catalogId)}
            onClick={() => markCatalogStepDone(catalogId)}
          />
        </div>
      )
    }
    if (step.kind === 'activity') {
      const done = !!step.artifactType && artifactDone(step.artifactType)
      if (done) {
        return (
          <div className="mt-2 rounded-md border border-success/40 bg-success/5 px-3 py-2 type-small font-bold text-success">
            ✓ Artifact on file — this step is credited.
          </div>
        )
      }
      const toolLabel = step.artifactType
        ? TOOL_LABELS_BY_ARTIFACT_TYPE[step.artifactType]?.name
        : undefined
      const button = (
        <Button
          type="button"
          variant="ghost"
          onClick={() => act && setSheetFor({ step, act })}
          className="mt-2 h-auto w-full rounded-md border border-warning/50 bg-warning/10 px-3 py-2 type-small font-bold text-warning hover:bg-warning/20"
        >
          Read the brief{toolLabel ? ` — ${toolLabel}` : ''}
        </Button>
      )
      return artifactOtherWorld(step.artifactType) ? (
        <>
          <OtherWorldNote compact />
          {button}
        </>
      ) : (
        button
      )
    }
    if (step.kind === 'workshop' && step.workshopId) {
      const workshopId = step.workshopId
      const done = visitedWorkshops.includes(workshopId)
      if (done) {
        return (
          <div className="mt-2 rounded-md border border-success/40 bg-success/5 px-3 py-2 type-small font-bold text-success">
            ✓ Result reviewed — this step is credited.
          </div>
        )
      }
      return (
        <Button
          type="button"
          variant="ghost"
          onClick={() => act && setSheetFor({ step, act })}
          className="mt-2 h-auto w-full rounded-md border border-accent/50 bg-accent/10 px-3 py-2 type-small font-bold text-accent hover:bg-accent/20"
        >
          See the result
        </Button>
      )
    }
    if (step.kind === 'architecture' && step.minDecisions) {
      // WS-3 (plan §4.3): a compact, inline edge picker — no sheet
      // needed. Same judging logic as desktop's ArchitecturePanel
      // (checkChoice against jurisdiction) and the same store action
      // (setEdgeDecision); completion is the cumulative decision
      // count vs this step's threshold (embedContract.ts), exactly
      // like the desktop instance below.
      const arch = ARCHITECTURES[size as 'small' | 'mid' | 'large' | 'global']
      const migratable = arch.edges.filter(
        (e) => e.vulnerable && edgeState(arch, e) === 'migratable'
      )
      const phonePlanning = planningForArchitecture(arch, p5Frac, edgeDecisions)
      const decidedCount = phonePlanning.selectedKeys.length
      const target = Math.min(step.minDecisions, migratable.length)
      const decided = arch.edges.filter((e) =>
        Object.prototype.hasOwnProperty.call(edgeDecisions, edgeKey(e))
      )
      // 09-28 (WP6.5): a decided link can be taken back.
      const undoList = (decided.length > 0 || phonePlanning.unknownKeys.length > 0) && (
        <div className="flex flex-wrap gap-1">
          {decided.map((e) => (
            <Button
              key={edgeKey(e)}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEdgeDecision(edgeKey(e), null)}
              aria-label={`Undo ${e.from} to ${e.to} (${e.protocol})`}
              className="h-auto px-2 py-0.5 type-small font-semibold text-muted-foreground"
            >
              ↺ {e.from} → {e.to}
            </Button>
          ))}
          {phonePlanning.unknownKeys.map((key) => (
            <Button
              key={key}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEdgeDecision(key, null)}
              aria-label={`Remove saved choice for unknown link ${key}`}
              className="h-auto max-w-full break-all whitespace-normal px-2 py-0.5 type-small"
            >
              Remove out-of-case choice: {key}
            </Button>
          ))}
        </div>
      )
      const planningNote = (
        <div className="type-small text-muted-foreground">
          Choices cover the link&apos;s declared confidentiality/authenticity purposes in this
          sample plan. They do not execute cryptographic checks. Endpoint operation statuses are
          explicit fictional assumptions, not vendor claims; conditional or missing operations do
          not qualify.
          <Expander compact title="Scenario endpoint capabilities">
            <ul>
              {arch.edges.map((edge) => (
                <li key={edgeKey(edge)}>
                  {edge.from} → {edge.to} ({edge.protocol}):{' '}
                  {connectionOperationSummary(arch, edge)}
                </li>
              ))}
            </ul>
          </Expander>
          {target === 0 && (
            <p>No operation-eligible links in this case. This step is not complete.</p>
          )}
          {phonePlanning.overCapacity && (
            <p className="text-warning" role="status">
              Your decisions are saved and count for the task. They earn migration credit once more
              Pilots (P5) tasks are done.
            </p>
          )}
          {(phonePlanning.unavailableKeys.length > 0 ||
            phonePlanning.invalidChoiceKeys.length > 0) && (
            <p>Unavailable or invalid saved choices receive no credit and can be undone.</p>
          )}
        </div>
      )
      if (target > 0 && decidedCount >= target) {
        return (
          <div className="mt-2 space-y-1.5">
            {planningNote}
            <div className="rounded-md border border-success/40 bg-success/5 px-3 py-2 type-small font-bold text-success">
              ✓ {decidedCount}/{target} migration decisions made — this step is credited.
            </div>
            {undoList}
          </div>
        )
      }
      const undecided = migratable.filter((e) => !isPlanningChoice(edgeDecisions[edgeKey(e)]))
      return (
        <div className="mt-2 space-y-1.5">
          {planningNote}
          {undoList}
          <div className="type-small font-bold text-muted-foreground">
            {decidedCount}/{target} decisions — pick Hybrid or Pure PQC for each link:
          </div>
          {undecided.slice(0, 4).map((e) => {
            const key = edgeKey(e)
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5"
              >
                <span className="min-w-0 flex-1 type-small font-semibold text-foreground">
                  <span className="block truncate">
                    {e.from} → {e.to} ({e.protocol})
                  </span>
                  <span className="block whitespace-normal type-small font-normal text-muted-foreground">
                    {isDeclaredPlanningEdge(e)
                      ? `${e.criticality} · ${e.requiredPurposes.join(' + ')}`
                      : 'Case purpose unassessed'}
                  </span>
                  <span className="block whitespace-normal type-small font-normal text-muted-foreground">
                    {connectionOperationSummary(arch, e)}
                  </span>
                </span>
                <div className="flex shrink-0 gap-1">
                  {(['hybrid', 'pure'] as const).map((choice) => {
                    const verdict = checkChoice(country, choice)
                    return (
                      <Button
                        key={choice}
                        type="button"
                        variant="outline"
                        size="sm"
                        title={verdict.reason}
                        onClick={() => setEdgeDecision(key, choice)}
                        className={`h-auto px-2 py-1 type-small font-bold ${
                          verdict.level === 'fail'
                            ? 'border-destructive/40 text-destructive'
                            : verdict.level === 'warn'
                              ? 'border-warning/40 text-warning'
                              : 'border-success/40 text-success'
                        }`}
                      >
                        {choice === 'hybrid' ? 'Hybrid' : 'Pure PQC'}
                      </Button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )
    }
    return null
  }
  // The body swaps to an embedded resource (Learn module, tool, reference page …).
  const simEmbedOpen = Boolean(
    learnEmbed ||
    activityEmbed ||
    assessEmbed ||
    workshopEmbed ||
    timelineEmbed ||
    catalogEmbed ||
    algorithmTabEmbed ||
    referenceEmbed ||
    scenarioEmbed ||
    architectureEmbed
  )
  // The concept tips. On the board they sit in the left column UNDER the Phase journey,
  // so no phase is ever covered (owner decision, 4.229: "Move the tip clear of the
  // list"); while an embedded resource fills the body there is no board, so they float.
  const conceptPeek = (placement: 'floating' | 'inline') => (
    <SimConceptPeek
      placement={placement}
      concepts={conceptPeeks}
      onDismiss={(id) =>
        walkthroughConcepts.length > 0
          ? setDismissedTourPeeks((d) => (d.includes(id) ? d : [...d, id]))
          : markConceptPeekSeen(id)
      }
      onLearnMore={(moduleId) =>
        openStep({
          kind: 'learn',
          label: `Learn: ${moduleId}`,
          to: `/learn/${moduleId}`,
          moduleId,
        })
      }
    />
  )
  return (
    <>
      {/* mobile-ux-layer (WS-1, sim-mobile-full-play): real interactive play
          for EVERY phase (+ Foundations) — reusing the same DecisionSection +
          store wiring the desktop board uses (all the props below are the
          exact real values the board computes — nothing re-derived). Until
          this plan, this was p0/p1-only (Phase 9); every phase has a real
          framework tree (SIM_TREES), so the restriction was never a content
          gap, just an unimplemented guard. canEmbed is forced false here: the
          real embed pane (learnEmbed/etc.) renders inside the desktop-only
          `hidden md:flex` wrapper below, so it would be invisible on a phone —
          resources open via the real Link/deep-link path instead. Reached by
          a deliberate tap (setMobilePlayOpen(true)) from the run-home screen
          below. */}
      {isMobileShell && mobilePlayOpen ? (
        <div
          // 09-28 nav remediation: distinct keys on the two phone screens. They
          // were the same element type at the same tree position, so React
          // reused ONE scrolled <div> — scroll the Overview down to tap Play and
          // Decide opened scrolled too, with "← Overview" hidden above the fold.
          key="sim-mobile-decide"
          className={`${isPhone ? 'flex' : 'hidden'} fixed inset-0 z-50 flex-col overflow-auto bg-background px-4 pb-6 text-foreground ${phoneSizes}`}
          ref={decideScrollRef}
          data-testid="sim-mobile-decide"
        >
          {/* Stays at the top: the way back, the turn and the menu are always one tap away. */}
          <div className="sticky top-0 z-10 -mx-4 mb-3 flex shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-4 pb-1.5 pt-[calc(0.375rem+env(safe-area-inset-top,0px))]">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setMobilePlayOpen(false)}
              className="h-auto min-h-touch gap-1 p-0 type-small font-bold text-muted-foreground hover:bg-transparent"
            >
              ← Overview
            </Button>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sim-micro font-bold text-muted-foreground">
                Q{q} {year}
              </span>
              {/* 09-28 (WP6.6): End quarter was only on the phone Overview. */}
              {!autoRunPlayer.running && !autoRunPlayer.done && (
                <RoleButton
                  emphasis="secondary"
                  className="min-h-touch"
                  onClick={requestEndQuarter}
                >
                  End quarter →
                </RoleButton>
              )}
              <RunActionsMenu
                items={phoneMenuItems}
                triggerClassName={phoneMenuTrigger}
                placement="phone"
              />
            </div>
          </div>
          <div className="mb-3">
            <span className="type-eyebrow font-mono text-sim-micro font-bold text-primary">
              {/* WS-1: Foundations has no number (FRAMEWORK_PHASES.foundations.number
                  is null, a spanning band, not a lifecycle phase) — this was never
                  exercised while mobile play was p0/p1-only. */}
              {phase.number !== null
                ? `Phase ${phase.number}`
                : sel === 'verify-close'
                  ? 'Verify & Close'
                  : 'Foundations'}{' '}
              {phaseCleared ? '· cleared' : '· active'}
            </span>
            <h1 className="page-title">{phase.name}</h1>
            {phaseTree?.gate && (
              <p className="mt-0.5 type-small text-muted-foreground">
                Gate {phaseTree.gate.id}: {phaseTree.gate.criterion}
              </p>
            )}
          </div>
          {linkPicker && sel === 'p5' && (
            <section
              aria-labelledby="sim-link-picker-title"
              data-testid="sim-link-picker"
              className="mb-4 rounded-lg border border-primary/40 bg-card p-3"
            >
              <h2 id="sim-link-picker-title" className="type-block-title">
                Decide the connections
              </h2>
              {/* Every eligible connection, not only this phase's own share: closing the
                  program is measured over all of them. */}
              {renderPhoneCompletion(
                { ...linkPicker.archStep, minDecisions: Number.MAX_SAFE_INTEGER },
                undefined
              )}
              <div className="mt-2">
                {renderMeasure(linkPicker.measure, { canOpen: false, compact: true })}
              </div>
              <RoleButton
                emphasis="secondary"
                className="mt-2 min-h-touch"
                onClick={() => {
                  setSel(linkPicker.from)
                  setLinkPicker(null)
                }}
              >
                ← Back to {FRAMEWORK_PHASES[linkPicker.from].name}
              </RoleButton>
            </section>
          )}
          <DecisionSection
            revealOutcome={isPhone}
            phaseId={sel}
            ctx={moveCtx}
            nextMove={nextMove}
            level={level}
            stepsDone={stepsDone}
            stepsTotal={stepsTotal}
            gate={phaseTree?.gate}
            pitfalls={phaseTree?.pitfalls ?? []}
            onVisitRef={markRefVisited}
            canEmbed={() => false}
            onOpenStep={() => {}}
            // mobile-ux-layer (WS-A1): canEmbed is forced false above (no embed
            // pane on a phone), so this is the ONLY completion path a mobile
            // player has — without it, a correct pick only ever links away and
            // the step can never finish. Mirrors the desktop embed header's
            // per-kind completion exactly (SimulationView's learnEmbed
            // Mark-complete + the review-kind CompleteStepAction block above):
            // learn is quiz-gated same as desktop, catalog uses the same
            // CompleteStepAction, reference already self-completes via the
            // deep-link's own onClick. activity is display-only — its artifact
            // comes from a Business tool (out of mobile scope for now), so it
            // auto-credits from the same artifactDone() signal desktop uses
            // and is labeled a "laptop step" rather than faked done.
            renderCompletion={(step) => renderPhoneCompletion(step, nextMove?.act)}
            renderMeasure={(step) => renderMeasure(step, { canOpen: false, toPicker: true })}
            assessRec={nextMoveRec}
            onTrapPicked={incrementTrapsThisRun}
            allowRetry={balance.decisions.freeRetryOnWrongPick}
            runSeed={seed}
            attempt={nextMoveAttempt}
            activityAlreadyDecided={nextMoveActivityDecided}
            activityDecidedWrong={nextMoveDecidedWrong}
            progress={decisionProgress}
            nextPhase={nextPhaseOffer}
            runFinished={everyPhaseDone}
            onDecide={recordAttempt}
            onClearAttempt={clearAttempt}
            // WS-1: mirrors the desktop DecisionSection instance exactly (incl.
            // the p5 edge-decision rollback) — this used to hard-code p0/p1's
            // formula only, which was correct while mobile play was p0/p1-only
            // but would have silently under-charged a wrong pick on p1/p5 once
            // every phase became playable here.
            wrongPickCostQuarters={sel === 'p1' || sel === 'p5' ? 2 : 1}
            onWrongPick={(label) => {
              // Same real setback the desktop board applies — WP4.4 uniform
              // stakes, 2 quarters on Inventory (p1) / Pilots (p5), 1 elsewhere.
              const quarters = sel === 'p1' || sel === 'p5' ? 2 : 1
              // On Pilots (p5) a wrong call also rolls back a migrated estate
              // link, exactly like the desktop instance.
              // 09-28 (WP7c): the MOST RECENT decision (string keys keep insertion
              // order) — `[0]` rolled back the oldest.
              const revertId = sel === 'p5' ? lastCurrentEdgeDecision : undefined
              const extra = revertId ? ` — rolled back link ${revertId}` : ''
              pendingWrongPickRef.current = { quarters, yearsBefore: clock.yearsToHorizon }
              applyDecisionSetback(
                quarters,
                `Lost ${quarters} quarter${quarters > 1 ? 's' : ''} to rework — wrong call: ${label}${extra}`,
                revertId
              )
            }}
          />
          {/* mobile-ux-layer (WS-1): the move receipt — what THIS decision
              actually changed, computed from real store deltas (§3.3). */}
          {moveReceipt && (
            <div
              className="mb-3 rounded-md border border-border bg-muted/40 px-3 py-1.5 font-mono type-code font-bold text-foreground"
              data-testid="sim-move-receipt"
            >
              {moveReceipt}
            </div>
          )}
          <TrapInsightsPanel hideWhenEmpty />
          {(phaseCleared || phaseAutoActive) && recommendedStudy.length > 0 && (
            <div
              className={`mb-4 rounded-lg border p-3 ${
                phaseAutoActive
                  ? 'border-warning/30 bg-warning/5'
                  : 'border-success/30 bg-success/5'
              }`}
            >
              {phaseAutoActive ? (
                <Eyebrow className="text-warning">⚠ Run by your AI team — study to verify</Eyebrow>
              ) : (
                <Eyebrow className="text-success">✓ Phase cleared — recommended study</Eyebrow>
              )}
              <p className="mt-1 mb-2 type-small text-muted-foreground">
                {phaseAutoActive
                  ? `Your AI team cleared this phase. You haven't completed ${recommendedStudy.length} of its module${recommendedStudy.length !== 1 ? 's' : ''} — study to actually understand what was done:`
                  : `You advanced past ${recommendedStudy.length} module${recommendedStudy.length !== 1 ? 's' : ''} without completing them. Study to deepen your understanding:`}
              </p>
              <div className="flex flex-wrap gap-2">
                {recommendedStudy.map((s) => (
                  <Link
                    key={s.moduleId}
                    to={s.to}
                    className="h-auto rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 type-small font-bold text-primary hover:bg-primary/20"
                  >
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
          <p className="mt-1 type-small leading-snug text-muted-foreground">
            Delegating a phase to your AI team, the Signals tab, and in-sim resource embedding are
            on a laptop — resources here open in a new page instead. Progress and Resources are on
            the Overview.
          </p>
        </div>
      ) : (
        <div
          key="sim-mobile-overview"
          // 09-28 nav remediation: NOT justify-center — when the content is
          // taller than the screen, centring pushes its top above the scroll
          // origin, where it can never be scrolled to (the menu, heading and
          // part of the phase chips were unreachable on a 13-mini-sized phone).
          // first/last-child auto margins still centre short content. And no
          // child may shrink: the phase-chip row (overflow-x-auto, so min-height
          // 0) was being squashed to half height, clipping every chip.
          className={`${isPhone ? 'flex' : 'hidden'} fixed inset-0 z-50 flex-col items-center justify-start overflow-auto bg-background px-5 py-4 text-center gap-4 [&>*]:shrink-0 [&>:first-child]:mt-auto [&>:last-child]:mb-auto ${phoneSizes}`}
          data-testid="sim-mobile-overview"
          // mobile-ux-layer (WS-B2): the +1.5rem is the idle bottom
          // padding — the transport bar's real published height is added on
          // top only while a run is active, so the stats/CTAs below can
          // always scroll fully clear of it instead of being covered with no
          // way to reach the last ~325px of content.
          style={{ paddingBottom: 'calc(var(--sim-transport-h, 0px) + 1.5rem)' }}
        >
          {/* Whose data this is, the mode and the turn: the board's header says it, so the phone
              does too. */}
          <div className={`${phoneColumn} flex items-start justify-between gap-2 text-left`}>
            <div className="min-w-0 type-small text-muted-foreground" data-testid="sim-run-strip">
              <div className="font-semibold text-foreground">
                {sizeOpt.label} · {sectorOpt.label} · {assessJurisdiction?.displayName ?? country}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <TagChip>{ownAssessment ? 'Your assessment' : 'Sample data'}</TagChip>
                <span>{seatOpt.label} seat</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Q{q} {year}
                </span>
              </div>
            </div>
            <SimAssistantButton className="ml-auto" />
            <RunActionsMenu
              items={phoneMenuItems}
              triggerClassName={phoneMenuTrigger}
              placement="phone"
            />
          </div>
          {/* During a narrated run the chapter takes this place (below). */}
          {!autoRunPlayer.running && !autoRunPlayer.done && (
            <>
              <div className="space-y-1">
                <h1 className="page-title">Your migration</h1>
                <p className="type-small text-muted-foreground">
                  {everyPhaseDone
                    ? 'Every phase is complete. This run is finished.'
                    : 'Pick a phase, then play it.'}
                </p>
                {(scenarioComplete || l2ClearedAll) && (
                  <RoleButton
                    emphasis="secondary"
                    className="min-h-touch"
                    data-testid="reopen-result"
                    onClick={() =>
                      scenarioComplete ? setRunCompleteOpen(true) : setL2CompleteOpen(true)
                    }
                  >
                    {scenarioComplete
                      ? '🏁 Run complete — see your result'
                      : '🏁 See your result so far'}
                  </RoleButton>
                )}
                <p className="type-small text-muted-foreground" data-testid="run-size">
                  {runSize.done} of {runSize.total} tasks done.{' '}
                  {runSize.firstGoalDone < runSize.firstGoal
                    ? `First finish line: clear all ${LIFECYCLE.length} phases (${
                        runSize.firstGoal - runSize.firstGoalDone
                      } tasks to go).`
                    : runSize.done < runSize.total
                      ? `All ${LIFECYCLE.length} phases are cleared. The rest is the advanced levels.`
                      : 'There is nothing left to do in this run.'}
                </p>
              </div>
              {/* mobile-ux-layer (WS-1): phase strip — ALL lifecycle phases +
              Foundations, not just p0/p1 (2026-08-24 audit R1.3's p0/p1-only
              switcher). Every chip is tappable regardless of "cleared/active/
              available" state, exactly like the desktop phase ladder just
              below in the `hidden md:flex` board (`onClick={() => setSel(p)}`,
              no gate check there either) — phases are NOT sequentially locked
              in this engine (SIM_MOVES/achievedTreeLevel gate LEVELS within a
              phase, never phase selection itself), so this strip doesn't
              invent a lock the desktop board doesn't have. A phase not yet
              cleared still shows which framework gate it's working toward
              (title tooltip + the Decide view's own header once opened). */}
              {isMobileShell && (
                <div
                  ref={phaseChipsRef}
                  className={`${phoneColumn} flex gap-1.5 overflow-x-auto pb-1`}
                  role="group"
                  aria-label="Choose a playable phase"
                >
                  {[...LIFECYCLE, 'foundations' as const].map((p) => {
                    const stats = phaseStepStats(p)
                    const fpName = p === 'foundations' ? 'Foundations' : FRAMEWORK_PHASES[p].name
                    const cleared = levelOf(p) >= PHASE_WIN_LEVEL
                    const gate = SIM_TREES[p]?.gate
                    return (
                      <Button
                        key={p}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSel(p)}
                        aria-pressed={sel === p}
                        title={
                          !cleared && gate
                            ? `Gate ${gate.id}: ${gate.criterion}`
                            : cleared
                              ? 'Cleared'
                              : undefined
                        }
                        className={`h-auto shrink-0 flex-col gap-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 type-small font-bold ${
                          sel === p
                            ? 'border-primary bg-background text-primary shadow-sm'
                            : 'border-border text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        <span>{fpName}</span>
                        <span className="font-mono text-sim-chip font-normal">
                          {stats.done}/{stats.total} · L{levelOf(p)}
                          {cleared ? ' · cleared' : sel === p ? ' · active' : ''}
                        </span>
                      </Button>
                    )
                  })}
                </div>
              )}
              {/* mobile-ux-layer (WS-1): real interactive play for EVERY phase now
            (was p0/p1 only) — a deliberate tap, never auto-opened on a
            genuinely fresh phase. Label reflects real progress (level > 0,
            the same already-computed signal phaseCleared uses) rather than
            always reading "now" — a reader backing out via ← Overview, or
            landing here on a fresh /simulation visit after playing earlier,
            deserves to see this is a real phase in progress, not a
            start-over prompt (2026-08-24, real production feedback). */}
              {isMobileShell && !autoRunPlayer.running && !autoRunPlayer.done && (
                <RoleButton
                  type="button"
                  emphasis="primary"
                  dense
                  className={phoneAction}
                  onClick={() => {
                    // A finished phase has nothing to resume: go to the next one with open tasks.
                    if (!nextMove && nextOpenPhase) setSel(nextOpenPhase)
                    setMobilePlayOpen(true)
                  }}
                >
                  {!nextMove && nextOpenPhase
                    ? `▶ Next: play ${phaseDisplayName(nextOpenPhase)}`
                    : !nextMove
                      ? `✓ ${phase.name} is complete — review it`
                      : stepsDone > 0
                        ? `▶ Resume ${phase.name}`
                        : `▶ Play ${phase.name} now`}
                </RoleButton>
              )}
              {/* mobile-ux-layer (WS-4): "End quarter" — the same real store action
              (endQuarter, wired to the desktop header's own button) the board
              uses; QuarterReport itself is hoisted below (out of the
              desktop-only wrapper) so it's visible here too. Without this a
              phone run's clock only ever moved on a wrong pick — a silent
              difficulty change vs desktop. */}
              {!autoRunPlayer.running && !autoRunPlayer.done && (
                <RoleButton
                  emphasis="secondary"
                  className={phoneAction}
                  onClick={requestEndQuarter}
                >
                  End quarter →
                </RoleButton>
              )}
              {!autoRunPlayer.running && !autoRunPlayer.done && (
                <RoleButton
                  type="button"
                  emphasis={isMobileShell ? 'quiet' : 'primary'}
                  dense
                  className={phoneAction}
                  onClick={() => {
                    if (isMobileShell) mobileWatchSelSnapshot.current = sel
                    autoRunPlayer.start({
                      mode: isPhone ? overviewResume.mode : 'walkthrough',
                    })
                  }}
                >
                  {isPhone
                    ? '▶ Watch the Executive Overview — phone brief'
                    : '▶ Watch the Executive Overview'}
                </RoleButton>
              )}
              {/* W6.4 — compact phone PROGRESS. The phone shell had no Progress
              view at all, so a player could not see which maturity bands they
              had earned, what evidence was behind them, or what the phase gate
              actually required. This is the compact form the plan asks for,
              not the whole desktop layout. */}
              {isMobileShell && (
                <div id="sim-phone-progress" className={phoneColumn}>
                  <Expander
                    panelProps={{ id: 'sim-phone-progress-panel' }}
                    open={phoneSections.progress}
                    onOpenChange={(open) => setPhoneSections((v) => ({ ...v, progress: open }))}
                    className="rounded-lg border border-border bg-card px-3 text-left"
                    title={
                      <span className="text-xs font-bold text-foreground">
                        Progress · {FRAMEWORK_PHASES[sel]?.name ?? sel} — L{levelOf(sel)} of{' '}
                        {MAX_LEVEL}
                      </span>
                    }
                  >
                    <div className="space-y-1.5 border-t border-border pt-2">
                      {SIM_TREES[sel]?.gate && (
                        <p className="text-sim-micro leading-snug text-muted-foreground">
                          <span className="font-bold text-foreground">
                            Gate {SIM_TREES[sel]!.gate!.id}:
                          </span>{' '}
                          {SIM_TREES[sel]!.gate!.criterion}
                        </p>
                      )}
                      {(SIM_TREES[sel]?.levels ?? []).map((band) => {
                        const earned = levelOf(sel) >= band.level
                        const bandSteps = band.activities
                          .flatMap((a) => a.steps)
                          .filter((st) => isGatingStep(st))
                        const done = bandSteps.filter((st) => stepDone(st, sel)).length
                        return (
                          <div
                            key={band.level}
                            className="flex items-start justify-between gap-2 rounded-md bg-muted/50 px-2 py-1.5"
                          >
                            <span className="text-sim-micro leading-snug text-muted-foreground">
                              <span className="font-bold text-foreground">
                                L{band.level} {MATURITY_LEVEL_NAMES[band.level]}
                              </span>{' '}
                              — {band.indicator}
                            </span>
                            <span
                              className={`shrink-0 font-mono text-sim-micro font-bold ${earned ? 'text-success' : 'text-muted-foreground'}`}
                            >
                              {earned ? '✓' : `${done}/${bandSteps.length}`}
                            </span>
                          </div>
                        )
                      })}
                      <p className="text-sim-micro leading-snug text-muted-foreground">
                        Evidence recorded this run:{' '}
                        <span className="font-bold text-foreground">
                          {evidence.filter((e) => e.phase === sel).length}
                        </span>
                        {evidence.some((e) => e.phase === sel && e.origin !== 'learner') && (
                          <> — some from demonstrations, not your own work.</>
                        )}
                      </p>
                    </div>
                  </Expander>
                </div>
              )}
              {/* W6.4 — compact phone RESOURCES. 09-28 nav remediation (WP6.2): it
              listed the tree's first 8 steps (almost all Level 1), flagged
              activity/architecture as "desktop" although the phone completes
              both, and its "Open →" never marked a reference visited. It now
              lists the CURRENT level's steps — the phone's "do these in any
              order" (desktop's Progress tab) — each with the same completion
              control the Decide view uses. */}
              {isMobileShell &&
                (() => {
                  const tree = SIM_TREES[sel]
                  const band = tree?.levels.find((b) => levelOf(sel) < b.level)
                  const acts = band?.activities ?? []
                  const steps = acts.flatMap((a) =>
                    a.steps.filter((st) => isGatingStep(st)).map((st) => ({ st, act: a }))
                  )
                  // 09-28: sector-track steps (optional) were desktop-only — they
                  // render in the desktop Progress tab, so on a phone the government,
                  // PCI, healthcare … sector modules never appeared at all.
                  const sectorSteps = sectorStepsForPhase(sector, sel)
                  if ((!band || steps.length === 0) && sectorSteps.length === 0) return null
                  return (
                    <div id="sim-phone-resources" className={phoneColumn}>
                      <Expander
                        panelProps={{ id: 'sim-phone-resources-panel' }}
                        open={phoneSections.resources}
                        onOpenChange={(open) =>
                          setPhoneSections((v) => ({ ...v, resources: open }))
                        }
                        className="rounded-lg border border-border bg-card px-3 text-left"
                        title={
                          <span className="text-xs font-bold text-foreground">
                            Resources for this phase{band ? ` · L${band.level} in any order` : ''}
                          </span>
                        }
                      >
                        <div className="space-y-1.5 border-t border-border pt-2">
                          {steps.map(({ st, act }, i) => {
                            const done = stepDone(st, sel)
                            const opensInHub =
                              st.kind !== 'activity' &&
                              st.kind !== 'workshop' &&
                              st.kind !== 'architecture' &&
                              st.kind !== 'measure' &&
                              st.kind !== 'recurrence' &&
                              canResolveDeepLink(st.to)
                            return (
                              <div
                                key={`${st.to}-${i}`}
                                className="rounded-md bg-muted/50 px-2 py-1.5 text-sim-micro leading-snug"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-bold text-foreground">{st.label}</span>
                                  <span
                                    className={`shrink-0 font-mono ${done ? 'text-success' : 'text-muted-foreground'}`}
                                  >
                                    {done ? 'done' : 'open'}
                                  </span>
                                </div>
                                {!done && opensInHub && (
                                  <Link
                                    to={st.to}
                                    onClick={() => {
                                      markSimResume()
                                      if (st.kind === 'reference' && st.refId)
                                        markRefVisited(st.refId)
                                    }}
                                    className="inline-flex min-h-touch items-center font-bold text-primary underline decoration-dotted underline-offset-2"
                                  >
                                    Open →
                                  </Link>
                                )}
                                {!done && renderPhoneCompletion(st, act)}
                              </div>
                            )
                          })}
                          {sectorSteps.length > 0 && (
                            <div className="pt-1" data-testid="phone-sector-steps">
                              <div className="type-eyebrow mb-1 font-mono text-sim-micro font-bold text-muted-foreground">
                                For your sector · optional
                              </div>
                              {sectorSteps.map((ss) => {
                                const done = moduleDone(ss.moduleId)
                                const step: TreeStep = {
                                  kind: 'learn',
                                  label: ss.label,
                                  to: ss.to,
                                  moduleId: ss.moduleId,
                                }
                                return (
                                  <div
                                    key={ss.moduleId}
                                    className="mb-1.5 rounded-md bg-muted/50 px-2 py-1.5 text-sim-micro leading-snug"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="font-bold text-foreground">{ss.label}</span>
                                      <span
                                        className={`shrink-0 font-mono ${done ? 'text-success' : 'text-muted-foreground'}`}
                                      >
                                        {done ? 'done' : 'open'}
                                      </span>
                                    </div>
                                    {!done && (
                                      <Link
                                        to={ss.to}
                                        onClick={() => markSimResume()}
                                        className="inline-flex min-h-touch items-center font-bold text-primary underline decoration-dotted underline-offset-2"
                                      >
                                        Open →
                                      </Link>
                                    )}
                                    {!done && renderPhoneCompletion(step, undefined)}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      </Expander>
                    </div>
                  )
                })()}
              {/* Seven explained figures: closed by default, because open they pushed Play off the
              screen. The two that say how the run is going stay in the title row. */}
              <Expander
                className={`${phoneColumn} rounded-lg border border-border bg-card px-3 text-left`}
                title={
                  <span className="type-small font-bold text-foreground">
                    Run status{' '}
                    <span className="block font-normal text-muted-foreground">
                      {scoreboard.milestone.cleared} of {scoreboard.milestone.total} phases cleared
                      · {phoneYears}
                    </span>
                  </span>
                }
              >
                <dl className="space-y-2 border-t border-border pt-2 text-left">
                  {[
                    {
                      label: 'Migration phases (L2 floor)',
                      value: `${scoreboard.milestone.cleared} of ${scoreboard.milestone.total} cleared`,
                    },
                    {
                      label: 'Program maturity',
                      value: `Level ${Math.round(scoreboard.maturity)} of ${MAX_LEVEL}`,
                    },
                    { label: 'Program complete', value: scoreboard.complete ? 'Yes ✓' : 'Not yet' },
                    {
                      label: 'Quantum-exposed value',
                      value: insuranceAssumed
                        ? `€${Math.round(exposedValueM)}M (€${Math.round(uninsuredM)}M uninsured)`
                        : `€${Math.round(exposedValueM)}M exposed (illustrative)`,
                    },
                    { label: 'Years to act (Mosca)', value: phoneYears },
                    {
                      label: 'Game funds',
                      value: `${budgetSecured} of ${budgetTarget} game units`,
                    },
                    // WS-4 (sim-mobile-full-play): the phone run card had no clock
                    // readout at all — a player had no idea what quarter/year the
                    // run was on until they tapped into a phase's Decide header.
                    { label: 'Turn', value: `Q${q} ${year}` },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-wrap items-center justify-between gap-x-3 rounded-lg border border-border bg-card px-3 py-2"
                    >
                      <dt className="text-xs text-muted-foreground">{row.label}</dt>
                      <dd className="text-sm font-semibold text-foreground">{row.value}</dd>
                      {/* W6.4: every headline number says what it is derived from.
                    The phone showed bare figures with no way to find out. */}
                      {MOBILE_SIGNAL_NOTES[row.label] && (
                        <dd className="mt-1 basis-full text-sim-micro leading-snug text-muted-foreground">
                          {MOBILE_SIGNAL_NOTES[row.label]}
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              </Expander>
            </>
          )}
          {(autoRunPlayer.running || autoRunPlayer.done) && (
            <>
              {/* mobile-ux-layer (WS-B1/B3): defaultCollapsed + publishHeightVar
                  are opt-in props only this (the visible-at-<768px) instance
                  passes — see their doc comments in SimAutoRunOverlay for why
                  the desktop instance below (line ~2240, invisible here but
                  still mounted) must NOT also pass publishHeightVar. */}
              <SimAutoRunOverlay
                player={autoRunPlayer}
                defaultCollapsed
                publishHeightVar
                phone={isPhone}
              />
              <SimPhoneChapter player={autoRunPlayer} className={phoneColumn} />
              {autoRunPlayer.scenarioIntro && (
                <SimScenarioIntroCard
                  scenario={autoRunPlayer.scenarioIntro}
                  onBegin={autoRunPlayer.beginScenario}
                  onDismiss={autoRunPlayer.pauseAndDismissIntro}
                  onStop={autoRunPlayer.stop}
                />
              )}
              {autoRunPlayer.passIntro && !autoRunPlayer.scenarioIntro && (
                <SimPassIntroModal
                  pass={autoRunPlayer.passIntro}
                  onBegin={autoRunPlayer.beginPass}
                  onDismiss={autoRunPlayer.pauseAndDismissIntro}
                  onStop={autoRunPlayer.stop}
                />
              )}
              {autoRunPlayer.phaseIntro && (
                <SimPhaseIntroModal
                  executiveSummary={
                    isWalkthroughMode(autoRunPlayer.mode)
                      ? autoRunPlayer.phaseIntro.summary
                      : undefined
                  }
                  phase={autoRunPlayer.phaseIntro.phase}
                  onBegin={autoRunPlayer.beginPhase}
                  onDismiss={autoRunPlayer.pauseAndDismissIntro}
                  onStop={autoRunPlayer.stop}
                />
              )}
            </>
          )}
          {walkthroughDoneOpen && (
            <SimExecWalkthroughComplete
              brief
              intro={autoRunPlayer.mode === 'intro'}
              onClose={() => setWalkthroughDoneOpen(false)}
            />
          )}
          <Link
            to="/"
            onClick={() => {
              autoRunPlayer.stop()
              markSimExited()
            }}
            className="inline-flex min-h-touch items-center type-small font-bold text-primary underline underline-offset-4"
          >
            Back to hub
          </Link>
        </div>
      )}
      {/* 09-28 nav remediation (WP6.2): the phone's quiz gate and Brief/result
          sheets, hoisted out of the Decide-only branch so the phone Overview's
          Resources list can open the same completion flows. `md:hidden` keeps
          the same CSS guard they had inside the phone containers — at tablet
          widths the desktop instances own these (no double mount). */}
      {isMobileShell && (
        <div className={isPhone ? 'block' : 'hidden'}>
          {/* mobile-ux-layer (WS-A1): the quiz gate a "learn" step's Mark-complete
              above can open. A second instance of the same quizGate/setQuizGate
              state the desktop embed header uses — that one is unreachable here
              (inside the `hidden md:flex` wrapper, now guarded !isMobileShell to
              avoid a double mount). This is a plain fixed-position overlay with
              its own z-[80], so it renders correctly regardless of viewport. */}
          {quizGate && (
            <QuizGateModal
              question={quizGate.question}
              moduleTitle={quizGate.title}
              onCancel={() => setQuizGate(null)}
              onPass={() => {
                recordLearnerEvidence('learn', quizGate.moduleId, 'comprehension-checked')
                setQuizGate(null)
              }}
            />
          )}
          {/* mobile-ux-layer (WS-2): the Brief sheet for an `activity` step —
              reads the SAME generated document the narrated auto-run files
              (autorun/simAutoRun.ts docFor), answers one check drawn from a
              sibling learn module, then credits through the exact same
              addExecutiveDocument call the auto-run uses (no parallel
              completion mechanism). Labeled "(Generated brief)" in the
              artifact title — the 08-27 honesty rule: a desktop user can
              later replace it by building the real one in the tool. */}
          {sheetFor && sheetFor.step.kind === 'activity' && (
            <>
              {(() => {
                const artifactType = sheetFor.step.artifactType
                const doc = artifactType ? docFor(artifactType, sector) : undefined
                const toolLabel = artifactType
                  ? TOOL_LABELS_BY_ARTIFACT_TYPE[artifactType]?.name
                  : undefined
                const checkPick = pickBriefCheckQuestion(sheetFor.act, seed)
                return (
                  <SimBriefSheet
                    kicker={`Generated for ${sectorOpt.label} · ${sizeOpt.label}${
                      toolLabel
                        ? ` — on a laptop you'd build this yourself in the ${toolLabel} tool.`
                        : ''
                    }`}
                    title={doc?.title ?? sheetFor.step.label}
                    checkTitle={sheetFor.step.label}
                    question={checkPick?.question ?? null}
                    fileLabel="File this brief"
                    onFile={() => {
                      if (doc && artifactType) {
                        addExecutiveDocument({
                          id: `sim-mobile-brief-${artifactType}`,
                          moduleId: 'sim-mobile-brief',
                          type: artifactType,
                          title: `${doc.title} (Generated brief)`,
                          data: doc.data,
                          createdAt: nowMs(),
                        })
                      }
                      setSheetFor(null)
                    }}
                    onClose={() => setSheetFor(null)}
                  >
                    <MarkdownView content={doc?.data ?? '_No content available._'} />
                  </SimBriefSheet>
                )
              })()}
            </>
          )}
          {/* mobile-ux-layer (WS-3): the result sheet for a `workshop` step —
              a pre-computed, cited result card (the live playground tool
              can't run on a phone), same check-then-credit shape, credited
              via the same markWorkshopVisited() the desktop embed uses. */}
          {sheetFor && sheetFor.step.kind === 'workshop' && sheetFor.step.workshopId && (
            <>
              {(() => {
                const workshopId = sheetFor.step.workshopId!
                const checkPick = pickBriefCheckQuestion(sheetFor.act, seed)
                return (
                  <SimBriefSheet
                    kicker="Workshop result — practice on a laptop for the interactive version"
                    title={sheetFor.step.label}
                    checkTitle={sheetFor.step.label}
                    question={checkPick?.question ?? null}
                    fileLabel="Log this result"
                    onFile={() => {
                      markWorkshopVisited(workshopId)
                      setSheetFor(null)
                    }}
                    onClose={() => setSheetFor(null)}
                  >
                    <WorkshopResultCard workshopId={workshopId} />
                  </SimBriefSheet>
                )
              })()}
            </>
          )}
        </div>
      )}

      {isPhone && <SimNotice notice={simNotice} onDismiss={dismissNotice} placement="floating" />}
      {isPhone && modeDialogOpen && (
        <SimModeDialog
          current={difficulty}
          runStarted={runStarted}
          onClose={() => setModeDialogOpen(false)}
          onPick={(d) => {
            setModeDialogOpen(false)
            pickDifficulty(d)
          }}
        />
      )}
      {isPhone && seatDialogOpen && (
        <SimPhoneDialog title="Choose your seat" onClose={() => setSeatDialogOpen(false)}>
          <p className="type-small text-muted-foreground">
            You can still play every phase. The seat decides which phases are yours and which your
            AI team helps with. Your progress is kept.
          </p>
          <div role="group" aria-label="Simulation seat" className="mt-3 space-y-2">
            {SEATS.map((s) => (
              <Button
                key={s.id}
                type="button"
                variant="outline"
                size="tile"
                aria-pressed={s.id === seat}
                onClick={() => {
                  chooseSeat(s.id)
                  setSeatDialogOpen(false)
                }}
                className={`w-full flex-col items-start gap-0.5 whitespace-normal rounded-xl p-3 text-left ${
                  s.id === seat ? 'border-primary bg-primary/10' : 'bg-card'
                }`}
              >
                <span className="type-body font-bold text-foreground">
                  {s.label} {s.id === seat ? '✓' : ''}
                </span>
                <span className="type-small font-normal text-muted-foreground">
                  {s.fullLabel}. Owns {ownedPhaseNames(s.id, true)}.
                </span>
              </Button>
            ))}
          </div>
        </SimPhoneDialog>
      )}
      {/* The phone's version of SimPlayChoiceModal (below, inside the board). It covers the
          screen: drawn in the page flow, it used to open below the fold. */}
      {isPhone && playModalOpen && !autoRunPlayer.running && !autoRunPlayer.done && (
        <SimPhoneChooser
          phaseLabel={FRAMEWORK_PHASES[defaultPhase].name}
          introMinutes={Math.round(getLandingMinutes().intro)}
          overviewMinutes={Math.round(getLandingMinutes().walkthrough)}
          overview={overviewResume}
          covered={pendingModeSwitch !== null}
          onClose={() => setPlayModalOpen(false)}
          onIntro={() => startFromModal('intro')}
          onOverview={() => startFromModal(overviewResume.mode)}
          onRestartOverview={() => {
            useSimulationStore.getState().setOverviewBookmark(null)
            startFromModal(overviewResume.mode)
          }}
          onFullJourney={() => startFromModal('climb')}
          onPlayPhase={() => {
            // "Play" opens the real decisions. Only a phase with no framework tree (none
            // today) would fall back to the narrated run.
            if (SIM_TREES[defaultPhase]) {
              setSel(defaultPhase)
              setPlayModalOpen(false)
              setMobilePlayOpen(true)
              return
            }
            startFromModal('phase', defaultPhase)
          }}
        />
      )}

      <SimAssistantPanel />

      {/* Full simulation — hidden on phones (either way up), shown on tablet+ */}
      <div
        className={`${isPhone ? 'hidden' : 'flex'} flex-col fixed inset-0 bg-background text-foreground`}
        style={assistantPadding}
        data-testid="sim-board"
      >
        {/* header — command bar. 2026-08-02: a GUARANTEED 2-row layout (flex-col),
          not incidental flex-wrap — row 1 is identity/context, row 2 is actions,
          so the split is predictable at any viewport width rather than only
          appearing once row 1's content happens to overflow. */}
        <header
          aria-label="Simulation console"
          className="flex shrink-0 flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-2 text-card-foreground"
        >
          <div className="flex shrink-0 items-center gap-2">
            <BrandLogo variant="emblem" size={60} />
            <div>
              <div className="whitespace-nowrap type-body font-extrabold">PQC Today Sim</div>
              {/* 2026-08-02 — subtitle + framework attribution merged into one line
                (was 2 lines); the version stays a real link, just compacted. */}
              <div className="type-eyebrow font-mono text-sim-micro font-bold text-muted-foreground">
                Migration Sim ·{' '}
                <a
                  href={FRAMEWORK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${FRAMEWORK_NAME} ${FRAMEWORK_VERSION} — ${FRAMEWORK_AUTHOR} (${FRAMEWORK_LICENSE})`}
                  className="underline decoration-dotted underline-offset-2 hover:text-muted-foreground"
                >
                  {FRAMEWORK_VERSION} ↗
                </a>
              </div>
            </div>
          </div>
          {/* ORG / JURISDICTION / SECTOR are READ-ONLY — sourced from the user's
            assessment (single source of truth) — one single-line pill, same
            visual family as the SEAT/MODE dials (2026-08-02: was its own 3-line
            box; "Profile"/"Seat"/"Mode" now read as one grouping, not three
            different shapes). The edit-pencil replaces the separate "change in
            /assess →" text link — same destination, docked to what it edits. */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              title={profileTitle}
              aria-label={`Profile: ${sizeOpt.label}, ${assessJurisdiction?.displayName ?? country}, ${sectorOpt.label}. ${ownAssessment ? 'From your assessment.' : 'Sample data, not your organization.'}`}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-muted/40 py-1.5 pl-3 pr-1.5"
            >
              <span className="type-eyebrow font-mono text-sim-micro font-bold text-muted-foreground">
                Profile
              </span>
              {/* Executive journey remediation D3: say on every board screen whether
                  the numbers are a sample or the reader's own assessment. */}
              <span data-testid="sim-data-source">
                <TagChip>{ownAssessment ? 'Your assessment' : 'Sample data'}</TagChip>
              </span>
              <span className="flex flex-wrap items-center gap-1.5 type-small font-bold text-foreground">
                {sizeOpt.label}
                <span className="text-muted-foreground">·</span>
                {assessJurisdiction?.displayName ?? country}
                <MandateBadge country={country} />
                <span className="text-muted-foreground">·</span>
                {sectorOpt.label}
                <PlanningBadge
                  label="est."
                  tip={`Shelf-life X (${sectorOpt.shelfLifeYears}y for ${sectorOpt.label}) is an illustrative planning anchor for how long this sector's data must stay secret — not a published figure. Re-check the live source.`}
                  // a11y (2026-08-24): the badge's default warning-yellow text is
                  // tuned for the app's normal dark content areas — here it sits
                  // on this header's pale bg-foreground pill instead, where it
                  // measured 1.15:1 against WCAG AA's 4.5:1 floor. Recolored to
                  // this header's own already-proven-readable palette (matches
                  // the sibling "Profile"/dial pill styling) rather than the
                  // badge's own light-on-dark defaults.
                  className="border-border bg-muted/40 text-foreground decoration-muted-foreground hover:bg-muted"
                />
              </span>
              <Link
                to="/assess"
                onClick={() => markSimResume()}
                title="Change your organization profile in the assessment"
                aria-label="Change organization profile in the assessment"
                className="grid size-touch shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Pencil size={13} aria-hidden="true" />
              </Link>
              {ownAssessment && (
                <Link
                  to="/report"
                  onClick={() => markSimResume()}
                  title="Open your assessment report"
                  aria-label="Open your assessment report"
                  data-testid="sim-header-report-link"
                  className="grid size-touch shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <FileText size={13} aria-hidden="true" />
                </Link>
              )}
              {sampleRun && (
                // The sample is a stand-in assessment result. Other hub pages that
                // read the assessment would see it too, so the reader can always
                // put it away — the sim then returns to its start screen.
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={leaveSample}
                  data-testid="sim-unload-sample"
                  className="min-h-touch rounded-full px-2.5 font-mono text-sim-micro font-bold uppercase text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Leave sample
                </Button>
              )}
            </div>
            <div className="relative">
              <Dial
                label="Seat"
                value={seatOpt.label}
                valueLabel={seatOpt.fullLabel}
                hint={isOrphanSeatPersona ? 'no role for your persona' : 'rest = AI team'}
                title={
                  isOrphanSeatPersona
                    ? `${selectedPersona ? PERSONAS[selectedPersona].label : 'Your persona'} has no dedicated team role in this program, so the board defaults to Executive — click to choose a seat.`
                    : 'Click to choose your role seat'
                }
                onClick={() => setOpenPicker((p) => (p === 'seat' ? null : 'seat'))}
              />
              {openPicker === 'seat' && (
                <div
                  role="menu"
                  aria-label="Choose simulation seat"
                  className="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-[6px] border border-border bg-card p-1.5 text-left text-foreground shadow-md"
                >
                  {SEATS.map((s) => {
                    const active = s.id === seat
                    return (
                      <Button
                        key={s.id}
                        type="button"
                        variant="ghost"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          chooseSeat(s.id)
                          setOpenPicker(null)
                        }}
                        className={`flex h-auto w-full flex-col items-start rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? 'bg-primary/15 font-bold text-primary'
                            : 'hover:bg-muted text-foreground'
                        }`}
                      >
                        <span className="type-small font-bold">
                          {s.label} {active ? '✓' : ''}
                        </span>
                        <span className="font-mono text-sim-micro text-muted-foreground">
                          Owns: {ownedPhaseNames(s.id)}
                        </span>
                      </Button>
                    )
                  })}
                </div>
              )}
            </div>
            <div className="relative">
              <Dial
                label="Mode"
                value={difficulty[0].toUpperCase() + difficulty.slice(1)}
                hint="clock + budget + stakes"
                title="Difficulty — Easy / Realistic / Hard tune the Mosca clock pressure, budget, and trap stakes."
                onClick={() => setOpenPicker((p) => (p === 'mode' ? null : 'mode'))}
              />
              {openPicker === 'mode' && (
                <div
                  role="menu"
                  aria-label="Choose simulation difficulty"
                  className="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-[6px] border border-border bg-card p-1.5 text-left text-foreground shadow-md"
                >
                  {DIFF_ORDER.map((d) => {
                    const active = d === difficulty
                    return (
                      <Button
                        key={d}
                        type="button"
                        variant="ghost"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          setOpenPicker(null)
                          pickDifficulty(d)
                        }}
                        className={`flex h-auto w-full flex-col items-start rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? 'bg-primary/15 font-bold text-primary'
                            : 'hover:bg-muted text-foreground'
                        }`}
                      >
                        <span className="type-small font-bold capitalize">
                          {d} {active ? '✓' : ''}
                        </span>
                        <span className="font-mono text-sim-micro text-muted-foreground">
                          {DIFF_NOTES[d]}
                        </span>
                      </Button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
          {/* KPI cluster (2026-08-02) — one bordered strip with internal dividers,
            not 4 separate bordered boxes competing with the dials for the same
            row. Folded into the header row itself (sized to the logo's own
            height) rather than a separate full-width ribbon below. Full
            explanatory sub-text lives in each segment's title tooltip. */}
          <div className="flex items-stretch divide-x divide-border overflow-hidden rounded-lg border border-border bg-muted/40">
            {!suppressWinUI && (
              <div data-sim-kpi="maturity" className="flex flex-col gap-px px-2.5 py-1.5 text-left">
                <span className="type-eyebrow font-mono text-sim-micro font-bold text-muted-foreground">
                  Maturity
                </span>
                <span className="flex items-center gap-1.5 type-small font-bold text-foreground">
                  {/* a11y (2026-08-24): text-success measured 2.96:1 against this
                      header's pale/dark pill in light theme (a fixed --success
                      value can't clear AA against BOTH the near-white bar dark
                      theme uses AND the near-black bar light theme uses for this
                      same inverted header). "At floor" now reads via a real dot
                      swatch instead of text color — same fix as the atRisk dot
                      above. */}
                  {txStatus.maturity >= PHASE_WIN_LEVEL && (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-success"
                      aria-hidden="true"
                    />
                  )}
                  {txStatus.maturity.toFixed(1)}/4
                </span>
              </div>
            )}
            <div
              title={
                scoreboard.complete
                  ? 'Governance floor (L2) — Milestone: program complete ✓'
                  : 'Governance floor (L2) — Milestone: full win needs each phase at its own top band'
              }
              className="flex flex-col gap-px px-2.5 py-1.5 text-left"
            >
              <span className="type-eyebrow font-mono text-sim-micro font-bold text-muted-foreground">
                Gov L2
              </span>
              {/* a11y (2026-08-24): same text-success contrast issue as Maturity
                  above — this figure isn't state-conditional (always the
                  milestone count), so it just moves to the header's own
                  guaranteed-readable text color rather than gaining a dot. */}
              <span className="type-small font-bold text-foreground">
                {scoreboard.milestone.cleared}/{scoreboard.milestone.total}
              </span>
            </div>
            <div className="flex flex-col gap-px px-2.5 py-1.5 text-left">
              <span className="type-eyebrow flex items-center gap-1 font-mono text-sim-micro font-bold text-muted-foreground">
                Q-Day
                {/* The horizon is a SOFT figure and must carry a PlanningBadge, like
                    the sector shelf-life above. It regressed to a bare `title` on the
                    parent div, which is invisible to keyboard and screen-reader users
                    and silently un-marks the estimate as an estimate. Caught by
                    e2e/sim-planning-badges.spec.ts, which asserts a real focusable
                    <button> "not a bare title attribute" — the suite could not run
                    between 2026-08-02 and 2026-08-09 (the build died at gate:precache),
                    which is why a week passed before it surfaced. */}
                <PlanningBadge
                  tip={
                    `Years to the planning anchor (${horizonYear}) — the EARLIER of two different things, shown apart because they mean different things:` +
                    ` • Threat horizon ${threatHorizonYear} — this scenario's illustrative CRQC planning estimate, which starts from this site's own planning anchor (${SIM_CRQC_YEAR}), not a source figure. Not a published date.` +
                    (regulatoryDueYear !== null
                      ? ` • Regulatory due date ${regulatoryDueYear} — a dated obligation, not a forecast.` +
                        (deadlineScopeFor(country)
                          ? ` Scope: ${deadlineScopeFor(country)!.appliesTo} (${deadlineScopeFor(country)!.force}, ${deadlineScopeFor(country)!.authority}).`
                          : ' Scope not recorded for this jurisdiction — do not assume it binds this organization.')
                      : ' • Regulatory due date: none on file for this jurisdiction — which is not the same as having no deadline.') +
                    ` Currently binding: the ${bindingHorizon === 'regulatory' ? 'regulatory due date' : 'threat horizon'}.` +
                    ' Mosca: migrate when shelf life (X) + migration time (Y) exceeds the time remaining (Z).'
                  }
                  // a11y: same fix as the shelf-life badge above.
                  className="border-border bg-muted/40 text-foreground decoration-muted-foreground hover:bg-muted"
                />
              </span>
              <span className="flex items-center gap-1.5 type-small font-bold text-foreground">
                {/* a11y (2026-08-24): text-destructive measured 2.3:1 here — the
                    token is tuned for the app's dark content areas, not this
                    header's pale pill. "At risk" now reads via a real dot
                    swatch (background-color, not text — axe's color-contrast
                    rule only scores rendered glyph color) instead of red text. */}
                {clock.atRisk && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-destructive"
                    aria-hidden="true"
                  />
                )}
                {clock.yearsToHorizon < 0
                  ? `${Math.abs(clock.yearsToHorizon).toFixed(1)}y past`
                  : `${clock.yearsToHorizon.toFixed(1)}y`}
              </span>
            </div>
            <div
              title="Illustrative game funds"
              aria-label={`Illustrative game funds — ${availableBudgetM} available (earned ${budgetSecured}, spent ${spentBudgetM}, target ${budgetTarget})`}
              className="flex flex-col gap-px px-2.5 py-1.5 text-left"
            >
              <span className="type-eyebrow font-mono text-sim-micro font-bold text-muted-foreground">
                Game funds
              </span>
              {/* a11y (2026-08-24): same text-success contrast fix as Maturity. */}
              <span className="flex items-center gap-1.5 type-small font-bold text-foreground">
                {availableBudgetM > 0 && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-success"
                    aria-hidden="true"
                  />
                )}
                {availableBudgetM} game units
              </span>
            </div>
          </div>
          {/* actions. Play/Resume and End Quarter are the only filled/gradient
            buttons ("the two real commitments: start a run, close a quarter");
            Commit Plan/Exit/More drop to outline/icon-only so they read as
            secondary without disappearing. Single flex-wrap row with everything
            above — wraps naturally if it doesn't fit, no forced line break. */}
          {autoRunPlayer.resumable ? (
            <>
              {/* Resume carries the same primary/gradient emphasis as Play (2026-08-02)
                — it IS the "start/continue a run" commitment once a run exists. */}
              <Button
                type="button"
                onClick={() => autoRunPlayer.start({ mode: autoRunPlayer.resumeMode })}
                disabled={autoRunPlayer.running}
                className="h-auto rounded-md bg-primary px-3 py-1.5 font-mono text-sim-chip font-bold text-background disabled:opacity-40"
              >
                ▶ Resume
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPlayModalOpen(true)}
                disabled={autoRunPlayer.running}
                title="Start a different path instead of resuming"
                className="h-auto rounded-md px-1.5 font-mono text-sim-micro text-muted-foreground hover:text-foreground hover:underline"
              >
                ↻ start a different path
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={() => setPlayModalOpen(true)}
              disabled={autoRunPlayer.running}
              className="h-auto rounded-md bg-primary px-3 py-1.5 font-mono text-sim-chip font-bold text-background disabled:opacity-40"
            >
              ▶ Guided tour
            </Button>
          )}
          <SimAutoRunOverlay
            player={autoRunPlayer}
            publishHeightVar
            heightVarName="--sim-transport-h-md"
          />
          {simEmbedOpen && conceptPeek('floating')}
          <SimArtifactReveal type={autoRunPlayer.reveal} onDismiss={autoRunPlayer.dismissReveal} />
          {autoRunPlayer.scenarioIntro && (
            <SimScenarioIntroCard
              scenario={autoRunPlayer.scenarioIntro}
              onBegin={autoRunPlayer.beginScenario}
              onDismiss={autoRunPlayer.pauseAndDismissIntro}
              onStop={autoRunPlayer.stop}
            />
          )}
          {autoRunPlayer.passIntro && !autoRunPlayer.scenarioIntro && (
            <SimPassIntroModal
              pass={autoRunPlayer.passIntro}
              onBegin={autoRunPlayer.beginPass}
              onDismiss={autoRunPlayer.pauseAndDismissIntro}
              onStop={autoRunPlayer.stop}
            />
          )}
          {autoRunPlayer.phaseIntro && (
            <SimPhaseIntroModal
              executiveSummary={
                isWalkthroughMode(autoRunPlayer.mode) ? autoRunPlayer.phaseIntro.summary : undefined
              }
              phase={autoRunPlayer.phaseIntro.phase}
              onBegin={autoRunPlayer.beginPhase}
              onDismiss={autoRunPlayer.pauseAndDismissIntro}
              onStop={autoRunPlayer.stop}
            />
          )}
          {viewDoc && (
            <ArtifactDrawer
              document={viewDoc}
              mode="view"
              readOnly
              onClose={() => setViewDoc(null)}
              onModeChange={() => {}}
            />
          )}
          {/* Demoted to a plain outline (2026-08-02, was tinted primary/10) — Commit
              Plan is a real action but not one of the two primary commitments. */}
          <Button
            type="button"
            variant="ghost"
            onClick={commitPlan}
            title="Save this run as a draft roadmap in the Command Center"
            className="h-auto rounded-md border border-border px-2.5 py-1.5 font-mono text-sim-chip font-bold text-foreground hover:bg-muted"
          >
            Commit plan
          </Button>
          <input
            ref={importFileRef}
            type="file"
            accept="application/json,.json"
            aria-label="Saved simulation file"
            onChange={onImportFile}
            className="hidden"
            aria-hidden="true"
          />
          {/* Icon-only (2026-08-02, was "← Exit to hub") — secondary tier alongside
              Commit Plan/More; full label survives in title + aria-label. */}
          <SimAssistantButton />
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              autoRunPlayer.stop()
              markSimExited()
              navigate('/')
            }}
            title="Exit to hub — leave the simulation and return to the hub"
            aria-label="Exit to hub"
            className="grid min-h-touch min-w-touch place-items-center rounded-md border border-border px-2.5 py-1.5 text-foreground hover:bg-muted"
          >
            ←
          </Button>
          <RunActionsMenu
            items={
              [
                {
                  key: 'terms',
                  label: 'Terms & glossary',
                  description: 'Plain-English sim vocabulary + the full PQC glossary.',
                  onSelect: () => setTermsOpen(true),
                },
                {
                  key: 'challenge',
                  label: 'Challenge a colleague',
                  description: 'Copy a link — same world, different choices.',
                  onSelect: copyChallenge,
                },
                ...saveActions,
                {
                  key: 'reset',
                  label: 'Reset run',
                  description: 'Clear this run (your progress) — keeps your assessment.',
                  onSelect: resetAll,
                  tone: 'destructive',
                },
                {
                  key: 'startover',
                  label: 'Start over',
                  description: 'Clear the run AND assessment — start from /assess again.',
                  onSelect: startOver,
                  tone: 'destructive',
                },
              ] satisfies RunActionItem[]
            }
          />
        </header>
        {/* The Maturity figure's explanation opens under the dark strip (a hover note on the
            strip itself was out of reach on a phone and with a keyboard). */}
        {!suppressWinUI && (
          <div className="shrink-0 border-b border-border px-4 py-1">
            <Expander compact title="Why? Maturity score">
              Program-wide maturity. Full detail (objectives, HNDL/TNFL tracks) is in the Signals
              tab.
            </Expander>
          </div>
        )}
        {!isPhone && <SimNotice notice={simNotice} onDismiss={dismissNotice} />}

        {/* body — swaps to the embedded Learn module / activity tool when one is open.
          The sim header above stays, AND a persistent "Simulation mode" bar sits on
          top of the panel, so the player always knows they haven't left the sim. */}
        {simEmbedOpen ? (
          <div data-sim-embed-pane className="sim-fade-in flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2 border-b-2 border-primary bg-primary/10 px-4 py-2">
              <span className="type-eyebrow shrink-0 rounded bg-primary px-2 py-0.5 font-mono text-sim-chip font-extrabold text-primary-foreground">
                ● Simulation mode
              </span>
              <span className="shrink-0 font-mono text-sim-micro font-bold uppercase text-primary">
                {learnEmbed
                  ? 'Learn'
                  : activityEmbed
                    ? 'Activity'
                    : workshopEmbed
                      ? 'Workshop'
                      : timelineEmbed
                        ? 'Timeline'
                        : catalogEmbed
                          ? 'Catalog'
                          : algorithmTabEmbed
                            ? (SIM_ALGORITHM_TABS[algorithmTabEmbed.refId]?.label ?? 'Algorithms')
                            : referenceEmbed
                              ? (SIM_REFERENCE_EMBEDS[referenceEmbed.refId]?.label ?? 'Reference')
                              : scenarioEmbed
                                ? 'Lab'
                                : architectureEmbed
                                  ? 'Architecture'
                                  : 'Assess'}{' '}
                ·{' '}
                {phase.number !== null
                  ? `Phase ${phase.number}`
                  : phase.id === 'verify-close'
                    ? 'Closure'
                    : 'Foundations'}
              </span>
              <span className="min-w-0 flex-1 truncate type-small font-bold text-foreground">
                {learnEmbed
                  ? learnEmbed.title
                  : (activityEmbed?.title ??
                    workshopEmbed?.title ??
                    timelineEmbed?.title ??
                    catalogEmbed?.title ??
                    algorithmTabEmbed?.title ??
                    referenceEmbed?.title ??
                    scenarioEmbed?.title ??
                    architectureEmbed?.title ??
                    assessEmbed?.title)}
              </span>
              {/* Completion toggle — guarantees a "mark complete" path for every
                embedded Learn module (some have no in-module Complete button when
                the workshop/exercises chrome is hidden in the sim). WP2.5: the
                FIRST completion is quiz-gated (a real question from the module's
                own quiz-bank category — questionsForModule/pickQuizQuestion) when
                one exists; un-marking never re-opens the gate. A module with no
                quiz coverage completes on the click as before, but is labeled
                self-attested (same honesty pattern as AI-delegation) rather than
                silently passing as a verified check. */}
              {learnEmbed &&
                (() => {
                  const sharedDone = moduleProgress[learnEmbed.moduleId]?.status === 'completed'
                  const runDone = hasEvidence(activeRunLearnEvidence, {
                    resourceId: learnEmbed.moduleId,
                    kind: 'learn',
                  })
                  const coverage = gateCoverageFor(learnEmbed.moduleId)
                  const hasGate = coverage.state === 'checked'
                  return (
                    <div className="flex shrink-0 items-center gap-1.5">
                      {hasGate && !sharedDone && !runDone && (
                        <span className="type-small text-muted-foreground">
                          To complete: answer one question
                        </span>
                      )}
                      {!hasGate && (
                        <>
                          <span className="type-eyebrow rounded bg-muted px-1.5 py-0.5 font-bold text-muted-foreground">
                            check unavailable
                          </span>
                          <Expander compact title="What this means">
                            No comprehension check exists for this module yet — marking it done is
                            self-reported, not checked.
                          </Expander>
                        </>
                      )}
                      {sharedDone && (
                        <span role="status" className="type-small font-semibold text-success">
                          Completed in Learn
                        </span>
                      )}
                      {(!sharedDone || runDone) && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            if (runDone) {
                              clearLearnEvidence(learnEmbed.moduleId)
                              return
                            }
                            const q = pickQuizQuestion(learnEmbed.moduleId, seed)
                            if (q) {
                              setQuizGate({
                                moduleId: learnEmbed.moduleId,
                                title: learnEmbed.title,
                                question: q,
                              })
                            } else {
                              recordLearnerEvidence('learn', learnEmbed.moduleId, 'viewed')
                            }
                          }}
                          aria-pressed={runDone}
                          aria-label={runDone ? 'Remove run completion' : undefined}
                          className={`h-auto shrink-0 rounded-md px-3 py-1 type-small font-bold ${
                            runDone
                              ? 'text-muted-foreground underline hover:text-foreground'
                              : 'border border-success/50 bg-success/10 text-success hover:bg-success/20'
                          }`}
                        >
                          {runDone ? 'Undo' : 'Mark complete'}
                        </Button>
                      )}
                    </div>
                  )
                })()}
              {/* Explicit "Mark complete" for REVIEW embeds (D-b) — opening no longer
                auto-completes. Excludes: learn (its own toggle above), activity (the
                tool's own Save), and algorithm choice tabs (in-body Save). */}
              {(() => {
                let done = false
                let onMark: (() => void) | null = null
                if (referenceEmbed) {
                  done = refDone(referenceEmbed.refId)
                  onMark = () => markRefVisited(referenceEmbed.refId)
                } else if (workshopEmbed) {
                  done = visitedWorkshops.includes(workshopEmbed.workshopId)
                  onMark = () => markWorkshopVisited(workshopEmbed.workshopId)
                } else if (catalogEmbed?.catalogId) {
                  const id = catalogEmbed.catalogId
                  done = catalogCompleted.includes(id)
                  onMark = () => markCatalogStepDone(id)
                } else if (scenarioEmbed) {
                  done = visitedScenarios.includes(scenarioEmbed.scenarioId)
                  onMark = () => markScenarioVisited(scenarioEmbed.scenarioId)
                } else if (timelineEmbed?.refId) {
                  const id = timelineEmbed.refId
                  done = refDone(id)
                  onMark = () => markRefVisited(id)
                } else if (assessEmbed?.refId) {
                  const id = assessEmbed.refId
                  done = refDone(id)
                  onMark = () => markRefVisited(id)
                } else if (
                  algorithmTabEmbed &&
                  SIM_ALGORITHM_TABS[algorithmTabEmbed.refId]?.completion === 'review'
                ) {
                  const id = algorithmTabEmbed.refId
                  done = refDone(id)
                  onMark = () => markRefVisited(id)
                }
                if (!onMark) return null
                return <CompleteStepAction recordsArtifact={false} saved={done} onClick={onMark} />
              })()}
              {/* What finishes this task, said in the bar that is always in view: a tool's Save can
                be many screens down, and a finished task otherwise looks the same as an open one. */}
              {(() => {
                let done: boolean | null = null
                let todo: ReactNode = null
                if (learnEmbed) {
                  done =
                    moduleProgress[learnEmbed.moduleId]?.status === 'completed' ||
                    hasEvidence(activeRunLearnEvidence, {
                      resourceId: learnEmbed.moduleId,
                      kind: 'learn',
                    })
                } else if (activityEmbed && !activityEmbed.previewData) {
                  const type = activityEmbed.artifactType
                  done = activityEmbed.recurrenceNeeded
                    ? distinctRunQuarters(evidence, type, runFp).includes(`Q${q} ${year}`)
                    : artifactDone(type)
                  todo = (
                    <>
                      <span className="type-small text-muted-foreground">
                        To complete: press <b className="text-foreground">Save</b> in the tool
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        data-testid="embed-go-to-save"
                        onClick={() => {
                          // A tool can have more than one export bar: go to the one with Save.
                          const save = [
                            ...document.querySelectorAll<HTMLButtonElement>(
                              '[data-sim-embed-body] [data-slot-part="export-bar"] button'
                            ),
                          ].find((b) => /^Saved?\b/.test(b.textContent?.trim() ?? ''))
                          save?.scrollIntoView({ block: 'center' })
                          save?.focus({ preventScroll: true })
                        }}
                        className="h-auto px-2.5 py-1 type-small font-bold"
                      >
                        Go to Save ↓
                      </Button>
                    </>
                  )
                } else if (referenceEmbed) done = refDone(referenceEmbed.refId)
                else if (workshopEmbed) done = visitedWorkshops.includes(workshopEmbed.workshopId)
                else if (catalogEmbed?.catalogId)
                  done = catalogCompleted.includes(catalogEmbed.catalogId)
                else if (scenarioEmbed) done = visitedScenarios.includes(scenarioEmbed.scenarioId)
                else if (timelineEmbed?.refId) done = refDone(timelineEmbed.refId)
                else if (assessEmbed?.refId) done = refDone(assessEmbed.refId)
                else if (algorithmTabEmbed) done = refDone(algorithmTabEmbed.refId)
                else if (architectureEmbed?.minDecisions)
                  done = architectureChoices.selectedKeys.length >= architectureEmbed.minDecisions
                return (
                  <>
                    {done ? (
                      <span
                        role="status"
                        data-testid="embed-step-done"
                        className="shrink-0 rounded-md bg-success/15 px-2 py-1 type-small font-bold text-success"
                      >
                        ✓ Task complete
                      </span>
                    ) : (
                      todo && <span className="flex shrink-0 items-center gap-1.5">{todo}</span>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={closeEmbed}
                      className={`h-auto shrink-0 rounded-md px-3 py-1 type-small font-bold hover:opacity-90 ${
                        done
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-foreground text-background'
                      }`}
                    >
                      {done ? '← Back to board' : '✕ Back to board'}
                    </Button>
                  </>
                )
              })()}
            </div>
            {/* Contain the embed: block ANY in-app anchor navigation so a stray link
              inside an embedded resource can't yank the player out of the sim —
              a learn "see also", a catalog layer/product link, a protocol-matrix
              "→ Migrate" link, etc. External links (http/https/mailto) and pure
              hash anchors still work; in-embed filtering uses buttons, not links. */}
            <div
              data-sim-embed-body
              ref={embedBodyRef}
              className="min-h-0 flex-1 overflow-auto"
              onClickCapture={(e) => {
                const a = (e.target as HTMLElement).closest?.('a[href]')
                const href = a?.getAttribute('href')
                if (isBlockedEmbedHref(href)) {
                  e.preventDefault()
                  // W7.5: the learner tried to go somewhere and the sim refused.
                  // That is a return-path failure whether or not they notice.
                  noteReturnPathFailure()
                  logSimReturnPathFailure(sel, 'blocked-embed-link')
                  // WP2.7: a blocked link used to fail silently — the player
                  // clicked and nothing visibly happened. Say why.
                  setSimNotice({
                    tone: 'info',
                    message:
                      'This link opens after the run — for now it stays inside the simulation.',
                  })
                }
              }}
            >
              {/* Inner content frame. Two jobs:
                1) AUTO HEIGHT — frees embedded tools that use `h-full` (the workshop
                   StepWizard, HSM panels) from clamping to the fixed pane height; when
                   clamped, their taller content overflowed and rendered ON TOP of the
                   following sections. With an auto-height containing block, `h-full`
                   resolves to auto and content flows normally (matches standalone,
                   which scrolls at body level).
                2) GUTTERS — max-width + px so embeds don't run edge-to-edge on wide
                   screens (they have no page container in the sim). */}
              <EmbedRunContextProvider
                value={{
                  country,
                  sector,
                  size: sizeKey,
                  seat,
                  phase: sel,
                  isSample: !ownAssessment,
                }}
              >
                <div className="mx-auto w-full max-w-[1800px] px-4 md:px-6 lg:px-8">
                  {autoRunPlayer.running &&
                    isWalkthroughMode(autoRunPlayer.mode) &&
                    activityEmbed?.artifactType === 'kpi-dashboard' && (
                      <p className="mb-3 rounded-lg border border-primary/30 p-3 text-sm text-muted-foreground">
                        Illustrative future board reporting pack. The sample indicators are for
                        discussing reporting requirements, not the organization’s current delivery
                        progress or measured readiness.
                      </p>
                    )}
                  {/* W6.1/W6.2 — explicit simulation context. An embedded hub
                    resource is a general tool: it does not know which run
                    opened it, which organization the run is about, or what the
                    phase wanted from it. State all of that here rather than
                    mutating the user's real profile stores to fake it. */}
                  <div className="mb-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sim-micro">
                      <span className="type-eyebrow font-mono font-bold text-primary">
                        Simulation context
                      </span>
                      <span className="text-muted-foreground">
                        <span className="font-bold text-foreground">
                          {ownAssessment ? 'Your assessed organization' : 'Sample organization'}
                        </span>{' '}
                        · {sizeOpt.label} · {sector} · {country} · seat: {seatOpt.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sim-micro leading-snug text-muted-foreground">
                      <span className="font-bold text-foreground">
                        {FRAMEWORK_PHASES[sel]?.name ?? sel} opened this
                      </span>{' '}
                      {SIM_TREES[sel]?.gate
                        ? `to work toward gate ${SIM_TREES[sel]!.gate!.id}: ${SIM_TREES[sel]!.gate!.criterion}.`
                        : 'as part of this phase.'}{' '}
                      Views that can read a run&rsquo;s scenario are scoped to it automatically;
                      anything that still asks for an industry or country is asking for its own
                      filter, not a second assessment. Close with &ldquo;Back to board&rdquo; to
                      return to this phase.
                    </p>
                  </div>
                  {assessEmbed ? (
                    // Re-run / refine the assessment in-sim — the REDESIGNED /assess
                    // surface (track chooser + two-pane wizard), embedded headless.
                    // onComplete closes back to the board (NOT /report); the wizard
                    // writes to the assessment store, so assessSnap + the read-only org
                    // dials / derived maturity update. Two-pane layout → full width
                    // (no max-w-3xl, which would squish the rail + question pane).
                    <div className="p-1 md:p-2">
                      <AssessViewRedesign simEmbed onComplete={closeEmbed} />
                    </div>
                  ) : learnEmbed && LearnComp ? (
                    <EmbeddedLearnProvider
                      initialTab={learnEmbed.tab}
                      initialStep={learnEmbed.step}
                      initialSection={learnEmbed.section}
                    >
                      {/* W2a: the completion ceremony fires INSIDE the sim too — the
                    standalone ModuleCompletionWatcher is gated !isEmbed, leaving
                    in-sim learners with no belt/score beat. This sim-scoped watcher
                    shows the reward card on the live status→completed transition. */}
                      <SimModuleCompletionWatcher
                        key={learnEmbed.moduleId}
                        moduleId={learnEmbed.moduleId}
                        title={learnEmbed.title}
                      />
                      <Suspense fallback={<EmbedLoading label="Loading module" />}>
                        <LearnComp />
                      </Suspense>
                    </EmbeddedLearnProvider>
                  ) : activityEmbed?.previewData ? (
                    <div className="glass-panel p-6" data-testid="executive-proposal-preview">
                      <p className="mb-4 text-xs text-muted-foreground">
                        Worked-example proposal for discussion. Open Board Pitch separately to
                        practice editing a proposal.
                      </p>
                      <MarkdownView content={activityEmbed.previewData} />
                    </div>
                  ) : ActivityComp ? (
                    <>
                      {activityEmbed && artifactOtherWorld(activityEmbed.artifactType) ? (
                        <OtherWorldNote />
                      ) : null}
                      {activityEmbed?.recurrenceNeeded ? (
                        <RecurrenceProgressBanner
                          quarters={distinctRunQuarters(
                            evidence,
                            activityEmbed.artifactType,
                            runFp
                          )}
                          needed={activityEmbed.recurrenceNeeded}
                          currentQuarter={`Q${q} ${year}`}
                        />
                      ) : null}
                      <Suspense fallback={<EmbedLoading />}>
                        <ActivityComp />
                      </Suspense>
                    </>
                  ) : WorkshopComp ? (
                    // Workshop/playground tools need the SAME provider stack the standalone
                    // /playground page wraps them in (HSM + Settings + KeyStore + Operations)
                    // — otherwise HSM-backed tools (the VPN/SSH/HSM sims) crash with
                    // "useHsmContext must be used within HsmProvider". PlaygroundProvider is a
                    // pure context wrapper (HSM init is lazy), so it's cheap for non-HSM tools.
                    <PlaygroundProvider>
                      <Suspense fallback={<EmbedLoading label="Loading workshop" />}>
                        <WorkshopComp initialStep={workshopEmbed?.step} />
                      </Suspense>
                    </PlaygroundProvider>
                  ) : timelineEmbed ? (
                    // C6: Gantt chart embedded in the sim, scoped to the player's assessed
                    // country (or the step's ?country= / ?region= param if present).
                    <TimelineEmbed
                      scope={{
                        ...parseTimelineScope(timelineEmbed.to),
                        // fall back to assessed jurisdiction when the step carries no scope
                        country:
                          parseTimelineScope(timelineEmbed.to).country ??
                          assessJurisdiction?.displayName,
                      }}
                    />
                  ) : catalogEmbed ? (
                    // The redesigned Migrate (MigrationWorkbench) embedded under the sim
                    // header — same component the /migrate route uses (its `embedded`
                    // prop hides the PageHeader and keeps filter state off the URL). The
                    // catalogId opens it on the matching view (discovery domain / pilots).
                    <MigrateWorkbenchEmbed catalogId={catalogEmbed.catalogId} />
                  ) : algorithmTabEmbed ? (
                    // C5-full: every Algorithms tab via SIM_ALGORITHM_TABS. Review tabs
                    // (Protocol Support) mount with no confirm; "choice that counts" tabs
                    // (Transition / Detailed) get the confirm → artifact handler.
                    (() => {
                      const spec = SIM_ALGORITHM_TABS[algorithmTabEmbed.refId]
                      if (!spec) return null
                      const Embed = spec.Component
                      const isChoice = spec.completion !== 'review'
                      return (
                        <Embed
                          onConfirm={isChoice ? handleConfirmAlgorithmTab : undefined}
                          confirmed={isChoice ? refDone(algorithmTabEmbed.refId) : undefined}
                        />
                      )
                    })()
                  ) : ReferenceComp ? (
                    // Full-page reference (Migrate, …) embedded under the header instead
                    // of navigating the player out to its own route.
                    <Suspense fallback={<EmbedLoading />}>
                      {referenceEmbed?.refId === 'library' ? (
                        <LibraryEmbed query={referenceEmbed.topic} />
                      ) : referenceEmbed?.refId === 'compliance' ? (
                        <ComplianceEmbed initialTab="foryou" />
                      ) : referenceEmbed?.refId === 'compliance-cert-check' ? (
                        <ComplianceEmbed initialTab="records" cert={referenceEmbed.cert} />
                      ) : referenceEmbed?.refId === 'threats' ? (
                        // The CRQC threat-horizon step opens the Horizon tab directly,
                        // not the default Threat Catalog list (mirrors ComplianceEmbed).
                        <ThreatsEmbed initialTab="horizon" />
                      ) : (
                        (() => {
                          const ParamsComp = referenceEmbed
                            ? SIM_REFERENCE_EMBEDS[referenceEmbed.refId]?.ParamsComponent
                            : undefined
                          return ParamsComp ? (
                            <ParamsComp
                              key={`${referenceEmbed?.refId}|${referenceEmbed?.params ?? ''}`}
                              params={referenceEmbed?.params}
                            />
                          ) : (
                            <ReferenceComp />
                          )
                        })()
                      )}
                    </Suspense>
                  ) : scenarioEmbed ? (
                    // C3: live sandbox lab embedded under the header (passes the scenario
                    // id directly — the component falls back to the route param off-sim).
                    <SandboxScenarioEmbed scenarioId={scenarioEmbed.scenarioId} />
                  ) : architectureEmbed ? (
                    // WS-04: the edge-migration decision step, reachable from the ladder
                    // in every mode — not just the Expert rail's power-user panel.
                    <div className="p-4">
                      <ArchitecturePanel
                        size={size as 'small' | 'mid' | 'large' | 'global'}
                        country={country}
                        p5Frac={p5Frac}
                        target={architectureEmbed.minDecisions}
                        decideNow={archDecideNow}
                        onGoToProgress={() => {
                          closeEmbed()
                          setActivePhaseTab('progress')
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              </EmbedRunContextProvider>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            {isOrphanSeatPersona &&
              !seatNoticeDismissed &&
              !autoRunPlayer.running &&
              !autoRunPlayer.done && (
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-muted/60 px-4 py-2 text-sm text-muted-foreground">
                  <span>
                    <strong className="text-foreground">
                      {selectedPersona ? PERSONAS[selectedPersona].label : ''}
                    </strong>{' '}
                    has no dedicated team role in this program (Researcher, Certification &
                    Validation Engineer and Curious are audience lenses, not program jobs) — the
                    interactive board plays the Executive seat for you by default; switch it anytime
                    with the SEAT dial.{' '}
                    {selectedPersona === 'researcher' || selectedPersona === 'cert-engineer'
                      ? 'Full Migration Journey (Play) is built for a comprehensive, phase-by-phase pass instead.'
                      : 'Executive Overview (Play) is built for a plain-language, no-scoring tour instead.'}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPlayModalOpen(true)}
                      className="text-xs"
                    >
                      Open Play
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSeatNoticeDismissed(true)}
                      className="text-xs"
                      aria-label="Dismiss"
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              )}
            {archetypeNotice.shouldShow && (
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-muted/60 px-4 py-2 text-sm text-muted-foreground">
                <span>
                  <strong className="text-foreground">{assessProfile?.country}</strong> now uses
                  updated simulation mechanics that more closely match its published guidance. Your
                  scenario and Mosca clock have been recalculated.
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={archetypeNotice.dismiss}
                  className="shrink-0 text-xs"
                  aria-label="Dismiss"
                >
                  Dismiss
                </Button>
              </div>
            )}
            <div
              data-sim-board
              className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 p-4"
              // While a run plays, the fixed play bar covers the bottom of the screen: keep
              // the board (and the concept tip under the Phase journey) clear of it. With no
              // run the variable is unset and this is the usual 1rem (p-4).
              style={{ paddingBottom: 'calc(var(--sim-transport-h-md, 0px) + 1rem)' }}
            >
              {/* PR7 — board-main: left (team/journey) + center (active-phase ops)
            stay together as one unit so the rail reflows beside it (lg) or below
            it as a 2-up band (md), instead of being buried under the tall centre
            column. Everything stacks on small screens. */}
              <div
                data-board-main
                className="grid min-h-0 grid-cols-1 gap-3.5 md:grid-cols-[300px_minmax(0,1fr)]"
              >
                {/* left — the phase journey ladder. The Team card that used to sit
                above it (2026-08-02) moved into the Decide tab's compact role row —
                phase-relevant. */}
                <div className="flex min-h-0 flex-col gap-3.5 overflow-auto">
                  <div className="flex min-h-0 flex-col overflow-auto rounded-xl border border-border bg-card p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <Eyebrow>Phase journey</Eyebrow>
                      <span className="rounded-[4px] bg-muted px-2 py-0.5 font-mono text-sim-chip font-bold text-muted-foreground">
                        0 → 7 → ◆
                      </span>
                    </div>
                    {/* The 12th block, the step strip: one stage per phase, the current one
                        highlighted, a tick on each cleared phase. Every phase is selectable —
                        the strip is navigation, not a maturity gate (W6.6). */}
                    <StepStrip
                      orientation="vertical"
                      label="Phase journey"
                      steps={phaseStripSteps}
                      currentId={sel}
                      doneIds={LIFECYCLE.filter((p) => levelOf(p) >= PHASE_WIN_LEVEL)}
                      onSelect={(id) => setSel(id as PhaseId)}
                    />
                  </div>
                  {conceptPeek('inline')}
                </div>

                {/* center — active phase ops. The phase's identity (badge · name ·
                gate) stays above the tab strip; its four VIEWS live in the tabs. */}
                <div className="flex min-h-0 flex-col rounded-xl border border-border bg-card p-5">
                  <div className="mb-1 flex flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded-[4px] px-2 py-0.5 font-mono text-sim-micro font-bold ${
                        phaseCleared ? 'bg-success/15 text-success' : 'bg-primary/15 text-primary'
                      }`}
                    >
                      {phaseCleared ? 'CLEARED' : 'ACTIVE'} ·{' '}
                      {phase.number !== null
                        ? `PHASE ${phase.number}`
                        : phase.id === 'verify-close'
                          ? 'CLOSURE'
                          : 'FOUNDATIONS'}
                    </span>
                    {phaseAutoActive && (
                      // W2c: be honest that an AI-delegated phase wasn't learned by the
                      // player — the maturity credit is real, the understanding isn't.
                      <>
                        <span className="rounded-[4px] bg-warning/15 px-2 py-0.5 font-mono text-sim-chip font-bold text-warning">
                          RUN BY AI · UNVERIFIED
                        </span>
                        <Expander compact title="What this means">
                          This phase was run by your AI team — its tasks are auto-completed, so your
                          own understanding is unverified. See the recommended study below.
                        </Expander>
                      </>
                    )}
                    <h1 className="page-title">{phase.name}</h1>
                    {phase.gate && (
                      <span className="ml-auto font-mono type-code text-muted-foreground">
                        {phase.gate.id} · {phase.gate.criterion}
                      </span>
                    )}
                  </div>
                  {/* Turn + End Quarter (2026-08-02, moved out of the top header) —
                  pinned here, above the tabs, so it's visible no matter which tab
                  is open, right where you're looking once you've decided you're
                  done with this phase. */}
                  <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-1.5">
                    <span className="type-eyebrow font-mono text-sim-micro font-bold text-muted-foreground">
                      Turn · Q{q} {year}
                    </span>
                    <span className="min-w-0 flex-1 type-small text-muted-foreground">
                      {everyPhaseDone
                        ? 'This run is finished: every phase is complete.'
                        : `${runSize.done} of ${runSize.total} tasks done. Ending the quarter moves time forward; it does not complete a task.`}
                    </span>
                    {(scenarioComplete || l2ClearedAll) && (
                      <RoleButton
                        emphasis="secondary"
                        data-testid="reopen-result"
                        onClick={() =>
                          scenarioComplete ? setRunCompleteOpen(true) : setL2CompleteOpen(true)
                        }
                      >
                        {scenarioComplete ? '🏁 See your result' : '🏁 Result so far'}
                      </RoleButton>
                    )}
                    <div className="flex items-center gap-2">
                      {Math.min(architectureChoices.eligibleKeys.length, edgeDecisionCapacity) >
                        architectureChoices.selectedKeys.length && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setActivePhaseTab('signals')}
                          className="h-auto rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-sim-micro font-bold text-primary hover:bg-primary/20"
                        >
                          {Math.min(architectureChoices.eligibleKeys.length, edgeDecisionCapacity) -
                            architectureChoices.selectedKeys.length}{' '}
                          architecture link
                          {Math.min(architectureChoices.eligibleKeys.length, edgeDecisionCapacity) -
                            architectureChoices.selectedKeys.length !==
                          1
                            ? 's'
                            : ''}{' '}
                          ready →
                        </Button>
                      )}
                      <RoleButton emphasis="secondary" onClick={requestEndQuarter}>
                        End Quarter →
                      </RoleButton>
                    </div>
                  </div>
                  {clock.yearsToHorizon <= 0 && (
                    <div
                      role="status"
                      className="mb-2 flex shrink-0 items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-1.5 type-small text-destructive"
                    >
                      <span>
                        <b>Q-Day planning window breached</b> (
                        {Math.abs(clock.yearsToHorizon).toFixed(1)}y overdue)
                        {everyPhaseDone
                          ? '. Every phase is complete; the run ended after the planning date.'
                          : ' — clear remaining phases and migrate eligible architecture links to close residual exposure.'}
                      </span>
                    </div>
                  )}
                  <div className="mt-2 flex min-h-0 flex-1 flex-col">
                    <PageTabBar
                      tabs={PHASE_TABS}
                      value={activePhaseTab}
                      onChange={(slug) => setActivePhaseTab(slug as PhaseTab)}
                      label="Phase views"
                      tabId={(slug) => `sim-tab-${slug}`}
                      panelId={(slug) => `sim-panel-${slug}`}
                      className="shrink-0"
                    />

                    {/* ---- DECIDE — the one thing to act on right now ---- */}
                    {activePhaseTab === 'decide' && (
                      <div
                        role="tabpanel"
                        id="sim-panel-decide"
                        aria-labelledby="sim-tab-decide"
                        className="mt-2 flex min-h-0 flex-1 flex-col overflow-auto"
                      >
                        {/* Team — who runs this phase (2026-08-02: merged in from its own
                      left-column card). Compact chip row; FTE detail dropped — a
                      staffing-planning number, not something the mission line or the
                      decision below needs. */}
                        {phaseRoles.length === 0 && (
                          <p className="mb-2 type-small text-muted-foreground">
                            No role mapped (overlay gap).
                          </p>
                        )}
                        {phaseRoles.length > 0 && (
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            {phaseRoles.map((r) => {
                              const you = r.persona === seat
                              return (
                                <span
                                  key={r.id}
                                  aria-label={`${r.label} — ${r.typicalFte} FTE (${you ? 'your seat' : 'run by your AI team'})`}
                                  className="flex items-center gap-1.5 rounded-full border border-border bg-muted/40 py-0.5 pl-0.5 pr-2"
                                >
                                  <span
                                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full type-small font-extrabold ${
                                      you
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-muted text-muted-foreground'
                                    }`}
                                  >
                                    {r.label[0]}
                                  </span>
                                  <span className="type-small font-semibold text-foreground">
                                    {r.label}
                                  </span>
                                  <span
                                    className={`font-mono text-sim-chip font-bold ${you ? 'text-primary' : 'text-muted-foreground'}`}
                                  >
                                    {you ? 'YOU' : 'AI'}
                                  </span>
                                </span>
                              )
                            })}
                          </div>
                        )}
                        <p className="mb-4 mt-1.5 text-sim-body leading-relaxed text-muted-foreground">
                          {mission?.mission}{' '}
                          <b className="text-foreground">
                            {phaseOwned
                              ? 'You own this phase.'
                              : `Run by your AI team${phaseRoles[0] ? ` (${phaseRoles[0].label})` : ''}.`}
                          </b>
                        </p>

                        {/* role delegation — phases outside the player's role: auto-complete or do it */}
                        {!phaseOwned && (phaseFullyDelegated || stepsDone < stepsTotal) && (
                          <div className="mb-3 flex items-center gap-2 rounded-lg border border-secondary/40 bg-secondary/5 px-3 py-2">
                            <span className="min-w-0 flex-1 type-small leading-tight text-muted-foreground">
                              {phaseFullyDelegated ? (
                                <>
                                  <b className="text-foreground">{phase.name}</b> is being run by
                                  your AI team.
                                </>
                              ) : phaseAutoActive ? (
                                <>
                                  Your AI team is making quarterly progress on{' '}
                                  <b className="text-foreground">{phase.name}</b> — delegate the
                                  rest now, or complete it yourself.
                                </>
                              ) : (
                                <>
                                  Not your role — your AI team can run{' '}
                                  <b className="text-foreground">{phase.name}</b>, or you can do it
                                  yourself.
                                </>
                              )}
                            </span>
                            {phaseFullyDelegated ? (
                              <Button
                                variant="ghost"
                                type="button"
                                onClick={() => clearAuto(sel)}
                                className="h-auto shrink-0 rounded-md border border-border px-2.5 py-1 type-small font-bold text-foreground hover:bg-muted"
                              >
                                ↺ I’ll do it
                              </Button>
                            ) : (
                              <RoleButton
                                type="button"
                                onClick={delegateToAI}
                                disabled={!canAffordDelegation}
                                title={
                                  canAffordDelegation
                                    ? undefined
                                    : `Needs ${delegationCostM} game units — only ${availableBudgetM} units available. Do it yourself, or free up budget first.`
                                }
                              >
                                Auto-complete ▸ {delegationCostM} game units
                              </RoleButton>
                            )}
                          </div>
                        )}

                        <DecisionSection
                          phaseId={sel}
                          ctx={moveCtx}
                          nextMove={nextMove}
                          level={level}
                          stepsDone={stepsDone}
                          stepsTotal={stepsTotal}
                          gate={phaseTree?.gate}
                          pitfalls={phaseTree?.pitfalls ?? []}
                          onVisitRef={markRefVisited}
                          canEmbed={canEmbedStep}
                          onOpenStep={openStep}
                          renderMeasure={(step) => renderMeasure(step, { canOpen: true })}
                          // A repeated check waits on the calendar: say on the board how many
                          // quarters are on file and offer the way to the next one.
                          renderCompletion={(step) =>
                            step.kind === 'recurrence' && step.recurrenceOf ? (
                              <RecurrenceProgressBanner
                                quarters={distinctRunQuarters(evidence, step.recurrenceOf, runFp)}
                                needed={1 + (step.recurrenceQuarters ?? 1)}
                                currentQuarter={`Q${q} ${year}`}
                                onEndQuarter={endQuarter}
                              />
                            ) : null
                          }
                          assessRec={nextMoveRec}
                          onTrapPicked={incrementTrapsThisRun}
                          allowRetry={balance.decisions.freeRetryOnWrongPick}
                          runSeed={seed}
                          attempt={nextMoveAttempt}
                          activityAlreadyDecided={nextMoveActivityDecided}
                          activityDecidedWrong={nextMoveDecidedWrong}
                          progress={decisionProgress}
                          nextPhase={nextPhaseOffer}
                          runFinished={everyPhaseDone}
                          onDecide={recordAttempt}
                          onClearAttempt={clearAttempt}
                          onShowProgress={() => setActivePhaseTab('progress')}
                          note={
                            archShortfall ? (
                              <span data-testid="arch-shortfall-note">
                                This task needs {archShortfall.target} migration decisions. Open the
                                architecture and make them now.
                              </span>
                            ) : undefined
                          }
                          wrongPickCostQuarters={sel === 'p1' || sel === 'p5' ? 2 : 1}
                          onWrongPick={(label) => {
                            // WP4.4 — uniform stakes: 1 quarter of rework everywhere, 2 on
                            // Inventory (p1) / Pilots (p5), where the I1 pilot found the
                            // sharpest real-world cost (re-discovery, re-piloting).
                            const quarters = sel === 'p1' || sel === 'p5' ? 2 : 1
                            // On Pilots (p5) a wrong call also rolls back a migrated estate link,
                            // so readiness visibly drops on a specific edge (re-doable).
                            // 09-28 (WP7c): the MOST RECENT decision (string keys keep insertion
                            // order) — `[0]` rolled back the oldest.
                            const revertId = sel === 'p5' ? lastCurrentEdgeDecision : undefined
                            const extra = revertId ? ` — rolled back link ${revertId}` : ''
                            applyDecisionSetback(
                              quarters,
                              `Lost ${quarters} quarter${quarters > 1 ? 's' : ''} to rework — wrong call: ${label}${extra}`,
                              revertId
                            )
                          }}
                        />

                        {/* PR-5: misconception telemetry — which Common Failures you fall for
                  most, linked to the lesson that fixes each. Its own collapsed
                  accordion, sitting under the decision it explains. */}
                        <TrapInsightsPanel />

                        {/* C1 #3 + W2c — phase debrief: study what the run skipped. Opens each
                module embedded in the sim (no navigate-away). Shows for a cleared
                phase OR a delegated one, with honest framing for the AI-run case. */}
                        {(phaseCleared || phaseAutoActive) && recommendedStudy.length > 0 && (
                          <div
                            className={`mb-4 rounded-lg border p-3 ${
                              phaseAutoActive
                                ? 'border-warning/30 bg-warning/5'
                                : 'border-success/30 bg-success/5'
                            }`}
                          >
                            {phaseAutoActive ? (
                              <Eyebrow className="text-warning">
                                ⚠ Run by your AI team — study to verify
                              </Eyebrow>
                            ) : (
                              <Eyebrow className="text-success">
                                ✓ Phase cleared — recommended study
                              </Eyebrow>
                            )}
                            <p className="mt-1 mb-2 type-small text-muted-foreground">
                              {phaseAutoActive
                                ? phaseCleared
                                  ? `Your AI team cleared this phase. You haven't completed ${recommendedStudy.length} of its module${recommendedStudy.length !== 1 ? 's' : ''} — study to actually understand what was done:`
                                  : `Your AI team has started this phase (${stepsDone}/${stepsTotal}). You haven't completed ${recommendedStudy.length} of its module${recommendedStudy.length !== 1 ? 's' : ''} yet:`
                                : `You advanced past ${recommendedStudy.length} module${recommendedStudy.length !== 1 ? 's' : ''} without completing them. Study to deepen your understanding:`}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {recommendedStudy.map((s) => (
                                <Button
                                  key={s.moduleId}
                                  type="button"
                                  variant="ghost"
                                  onClick={() => openStep(s)}
                                  className="h-auto rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 type-small font-bold text-primary hover:bg-primary/20"
                                >
                                  {s.label}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ---- PROGRESS — what this phase demands, and how far you've got ---- */}
                    {activePhaseTab === 'progress' && (
                      <div
                        role="tabpanel"
                        id="sim-panel-progress"
                        aria-labelledby="sim-tab-progress"
                        className="mt-2 flex min-h-0 flex-1 flex-col overflow-auto"
                      >
                        {/* maturity gates — read-only; each level is earned only by passing its
              gate (completing that level's activities from real hub state) */}
                        {phaseTree && (
                          <>
                            <div className="mb-2 flex items-center justify-between">
                              <Eyebrow>Maturity gates — pass each to advance</Eyebrow>
                              <span
                                className={`type-small font-bold ${phaseCleared ? 'text-success' : 'text-muted-foreground'}`}
                              >
                                {phaseCleared
                                  ? '✓ phase cleared'
                                  : `at L${level} · ${MATURITY_LEVEL_NAMES[level]}`}
                              </span>
                            </div>
                            {/* DERIVED program maturity — read-only, rises as phases are
                    completed. Aware (L1) from your assessment; L2–5 earned in-sim;
                    overall = your weakest area. */}
                            <p className="mb-2 text-sim-micro text-muted-foreground">
                              <span className="font-bold text-foreground">
                                Program maturity: L{lowestDomainLevel} / 4 ·{' '}
                                {MATURITY_LEVELS[lowestDomainLevel].name}
                              </span>
                              {lowestDomainLevel < 4 && maturity.gating.length > 0 && (
                                <>
                                  {' '}
                                  — weakest:{' '}
                                  {maturity.gating
                                    .map(
                                      (id) => MATURITY_DOMAINS.find((d) => d.id === id)?.name ?? id
                                    )
                                    .join(' · ')}
                                </>
                              )}{' '}
                              <span className="italic">(rises as you complete phases)</span>
                            </p>
                            {/* W2 — publish the supported scope. A band the
                              simulation does not implement stays VISIBLE as
                              unsupported instead of silently vanishing from the
                              ladder, which is what let a shortened ladder read
                              as full maturity. */}
                            {phaseUnsupported.length > 0 && (
                              <p className="mb-2 rounded-md border border-border bg-muted/40 px-2 py-1.5 text-sim-micro leading-snug text-muted-foreground">
                                <span className="font-bold text-foreground">
                                  Not practiced in this simulation:
                                </span>{' '}
                                {phaseUnsupported
                                  .map((c) => `L${c.level} — ${c.criterion}`)
                                  .join(' · ')}{' '}
                                <span className="italic">
                                  These are real framework criteria (v2.1, p.
                                  {phaseUnsupported[0]!.sourcePage}); the simulation has no exercise
                                  for them yet, so this phase cannot demonstrate them.
                                </span>
                              </p>
                            )}
                            {/* ANY-ORDER WITHIN THE ACTIVE LEVEL: the in-progress band (the first
                    not-yet-earned band, in ascending order) expands its steps as
                    individually-openable controls — the player can open/complete ALL of
                    them in ANY ORDER, not forced through a single sequential step.
                    Already-earned bands show ✓; higher bands stay locked (🔒) until the
                    lower levels are earned, so the level gating is preserved
                    (achievedTreeLevel is unchanged).
                    NOTE (fixed 07052026): "current" used to be `band.level === level + 1`,
                    which silently assumed every phase's lowest band is Level 1. P6's tree
                    has no Level-1 band (its lowest is L2) — for a fresh org (level=0),
                    that made `2 === 1` false forever, so P6's L2 band never showed as
                    "current" (only ever locked, then straight to earned). Finding the
                    first not-yet-earned band BY POSITION instead of by raw level-number
                    arithmetic fixes P6 and is a no-op for every other phase, whose bands
                    already run 1,2,3[,4] with no gaps. */}
                            <div className="mb-4 flex flex-col gap-1.5">
                              {(() => {
                                const firstUnearnedIdx = phaseTree.levels.findIndex(
                                  (b) => level < b.level
                                )
                                return phaseTree.levels.map((band, bandIdx) => {
                                  // Required (gating) steps only — bonus scenario labs don't count
                                  // toward the band's "checks" tally (they never gate the level).
                                  const total = band.activities.reduce(
                                    (n, a) => n + a.steps.filter(isGatingStep).length,
                                    0
                                  )
                                  const done = band.activities.reduce(
                                    (n, a) =>
                                      n +
                                      a.steps.filter((s) => isGatingStep(s) && stepDone(s, sel))
                                        .length,
                                    0
                                  )
                                  const earned = level >= band.level
                                  const current = bandIdx === firstUnearnedIdx // the gate in progress
                                  const locked = !earned && !current
                                  const goal = band.level === PHASE_WIN_LEVEL
                                  // the active band's leaf steps — openable in any order
                                  const bandSteps = current
                                    ? band.activities.flatMap((a) => a.steps)
                                    : []
                                  // optional, non-gating extra practice/reading for the active band
                                  // (never affects `total`/`done`/`earned` above — those only read
                                  // `a.steps`, exactly like the bonus `scenario` steps already do).
                                  const bandDeepDive = current
                                    ? band.activities.flatMap((a) => a.deepDive ?? [])
                                    : []
                                  return (
                                    <div key={band.level}>
                                      <div
                                        className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${
                                          goal
                                            ? 'border-warning'
                                            : earned
                                              ? 'border-success'
                                              : 'border-border'
                                        } ${earned ? 'bg-success/10' : 'bg-muted'}`}
                                      >
                                        <span
                                          className={`grid h-[19px] w-[19px] shrink-0 place-items-center rounded-md font-mono text-sim-micro font-extrabold ${
                                            earned
                                              ? 'bg-success text-success-foreground'
                                              : 'bg-card text-muted-foreground'
                                          }`}
                                        >
                                          {earned ? '✓' : locked ? '🔒' : band.level}
                                        </span>
                                        <span
                                          className={`w-[88px] shrink-0 type-small font-bold ${locked ? 'text-muted-foreground' : 'text-foreground'}`}
                                        >
                                          L{band.level} · {MATURITY_LEVEL_NAMES[band.level]}
                                        </span>
                                        <span className="flex-1 text-sim-body leading-tight text-muted-foreground">
                                          {band.indicator}
                                        </span>
                                        <span
                                          className={`shrink-0 font-mono text-sim-micro font-bold ${
                                            earned
                                              ? 'text-success'
                                              : current
                                                ? 'text-primary'
                                                : 'text-muted-foreground'
                                          }`}
                                        >
                                          {earned ? 'passed ✓' : `${done}/${total} checks`}
                                        </span>
                                        {goal && (
                                          <span className="shrink-0 rounded-[4px] bg-warning/15 px-2 py-0.5 font-mono text-sim-chip font-bold text-warning">
                                            GOAL
                                          </span>
                                        )}
                                      </div>
                                      {/* active band → open any of its steps, in any order */}
                                      {current &&
                                        bandSteps.length > 0 &&
                                        (() => {
                                          const bandDecided =
                                            balance.decisions.freeRetryOnWrongPick ||
                                            phaseAutoActive ||
                                            band.activities.some((a) =>
                                              Object.keys(attempts).some((k) =>
                                                k.startsWith(`${sel}:${a.id}:`)
                                              )
                                            )
                                          if (!bandDecided) {
                                            return (
                                              <div className="ml-3 mt-1 flex items-center justify-between gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2">
                                                <span className="type-small text-foreground">
                                                  Make the <b>L{band.level}</b> strategic decision
                                                  on <b>Decide</b> first to unlock these tasks{' '}
                                                  <span className="text-muted-foreground">
                                                    (open freely in Easy mode).
                                                  </span>
                                                </span>
                                                <Button
                                                  type="button"
                                                  variant="ghost"
                                                  onClick={() => setActivePhaseTab('decide')}
                                                  className="h-auto shrink-0 rounded-md border border-primary/40 bg-card px-2.5 py-1 font-mono text-sim-micro font-bold text-primary hover:bg-primary/10"
                                                >
                                                  Go to Decide →
                                                </Button>
                                              </div>
                                            )
                                          }
                                          return (
                                            <div className="ml-3 mt-1 flex flex-col gap-1 border-l border-primary/30 pl-3">
                                              <span className="type-eyebrow font-mono text-sim-micro font-bold text-primary">
                                                Do these in any order to pass L{band.level}
                                              </span>
                                              {bandSteps.map((step, i) => {
                                                const sDone = stepDone(step, sel)
                                                const embeddable = canEmbedStep(step)
                                                const navigable = canResolveDeepLink(step.to)
                                                const chip = (
                                                  <span
                                                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-sim-micro font-bold uppercase ${KIND_CHIP[step.kind]}`}
                                                  >
                                                    {step.kind}
                                                  </span>
                                                )
                                                const cls = `flex w-full items-center gap-2 rounded-md border px-2.5 py-1.5 ${
                                                  sDone
                                                    ? 'border-success/40 bg-success/5'
                                                    : 'border-border bg-card hover:bg-muted/60'
                                                }`
                                                // completed → static ✓ row
                                                if (sDone)
                                                  return (
                                                    <div key={`${step.to}-${i}`} className={cls}>
                                                      <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success text-sim-chip font-bold text-success-foreground">
                                                        ✓
                                                      </span>
                                                      {chip}
                                                      <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                        {step.label}
                                                      </span>
                                                      <span className="shrink-0 font-mono text-sim-micro text-success">
                                                        done
                                                      </span>
                                                    </div>
                                                  )
                                                // scenario lab needs a running sandbox — when none is
                                                // reachable show it LOCKED (bonus, non-gating) instead
                                                // of opening a broken/unreachable panel.
                                                if (
                                                  isScenarioStep(step) &&
                                                  sandboxAvail !== 'available'
                                                )
                                                  return (
                                                    <Fragment key={`${step.to}-${i}`}>
                                                      <div
                                                        aria-disabled="true"
                                                        className="flex w-full items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 opacity-60"
                                                      >
                                                        <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-border text-muted-foreground">
                                                          🔒
                                                        </span>
                                                        {chip}
                                                        <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                          {step.label}
                                                        </span>
                                                        <span className="shrink-0 font-mono text-sim-micro text-muted-foreground">
                                                          {sandboxAvail === 'checking'
                                                            ? 'checking sandbox…'
                                                            : 'bonus · start sandbox'}
                                                        </span>
                                                      </div>
                                                      <Expander compact title="Why?">
                                                        Hands-on lab — start a sandbox to run it.
                                                        Optional: it never blocks your maturity
                                                        level.{' '}
                                                        <Button
                                                          type="button"
                                                          variant="link"
                                                          size="sm"
                                                          onClick={() =>
                                                            setLocalSandboxEnabled(
                                                              !localSandboxEnabled
                                                            )
                                                          }
                                                          className="h-auto p-0 font-semibold text-primary-legible underline underline-offset-2"
                                                        >
                                                          {localSandboxEnabled
                                                            ? 'Disable local sandbox'
                                                            : 'Connect local sandbox'}
                                                        </Button>
                                                      </Expander>
                                                    </Fragment>
                                                  )
                                                // a measured condition: show the live value, not a link to /simulation
                                                if (step.kind === 'measure')
                                                  return (
                                                    <div key={`${step.to}-${i}`}>
                                                      {renderMeasure(step, {
                                                        canOpen: true,
                                                        compact: true,
                                                      })}
                                                    </div>
                                                  )
                                                // open IN the sim (embed) when possible
                                                if (embeddable)
                                                  return (
                                                    <Button
                                                      key={`${step.to}-${i}`}
                                                      type="button"
                                                      variant="ghost"
                                                      onClick={() => openStep(step)}
                                                      className={`h-auto justify-start whitespace-normal ${cls}`}
                                                    >
                                                      <span
                                                        aria-hidden="true"
                                                        className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-border text-transparent"
                                                      />
                                                      {chip}
                                                      <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                        {step.label}
                                                      </span>
                                                      <span className="shrink-0 font-mono text-sim-micro text-primary">
                                                        open here →
                                                      </span>
                                                    </Button>
                                                  )
                                                // else navigate to the real hub resource (reference)
                                                if (navigable)
                                                  return (
                                                    <Link
                                                      key={`${step.to}-${i}`}
                                                      to={step.to}
                                                      onClick={() => {
                                                        markSimResume()
                                                        if (step.kind === 'reference' && step.refId)
                                                          markRefVisited(step.refId)
                                                      }}
                                                      className={cls}
                                                    >
                                                      <span
                                                        aria-hidden="true"
                                                        className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-border text-transparent"
                                                      />
                                                      {chip}
                                                      <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                        {step.label}
                                                      </span>
                                                      <span className="shrink-0 font-mono text-sim-micro text-primary">
                                                        open →
                                                      </span>
                                                    </Link>
                                                  )
                                                // WS-06: target no longer resolves — never a dead link
                                                return (
                                                  <Fragment key={`${step.to}-${i}`}>
                                                    <div
                                                      aria-disabled="true"
                                                      className={`flex w-full items-center gap-2 rounded-md border border-warning/40 bg-warning/5 px-2.5 py-1.5 opacity-60`}
                                                    >
                                                      {chip}
                                                      <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                        {step.label}
                                                      </span>
                                                      <span className="shrink-0 font-mono text-sim-micro text-warning">
                                                        resource moved
                                                      </span>
                                                    </div>
                                                    <Expander compact title="Why?">
                                                      This resource has moved — it'll return when
                                                      the link is updated.
                                                    </Expander>
                                                  </Fragment>
                                                )
                                              })}
                                            </div>
                                          )
                                        })()}
                                      {/* Deep dive — optional, non-gating extra practice/reading for
                                  the active band. Never counted in `total`/`done` above. Boxed
                                  (not just indented) and badged per-row so it reads as a distinct
                                  zone even mid-scroll, not a continuation of the required list. */}
                                      {current && bandDeepDive.length > 0 && (
                                        <div className="ml-3 mt-2 flex flex-col gap-1.5 rounded-lg border border-dashed border-primary/30 bg-primary/[0.03] p-2.5">
                                          <span className="type-eyebrow flex items-center gap-1.5 font-mono text-sim-micro font-bold text-primary/70">
                                            <span aria-hidden="true">✦</span> Deep dive — optional,
                                            doesn&rsquo;t affect your level
                                          </span>
                                          {bandDeepDive.map((step, i) => {
                                            const sDone = stepDone(step, sel)
                                            const embeddable = canEmbedStep(step)
                                            const navigable = canResolveDeepLink(step.to)
                                            const chip = (
                                              <span
                                                className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-sim-micro font-bold uppercase opacity-70 ${KIND_CHIP[step.kind]}`}
                                              >
                                                {step.kind}
                                              </span>
                                            )
                                            const optionalBadge = <TagChip>optional</TagChip>
                                            const cls = `flex w-full items-center gap-2 rounded-md border border-dashed px-2.5 py-1.5 ${
                                              sDone
                                                ? 'border-success/40 bg-success/5'
                                                : 'border-border/60 bg-card/60 hover:bg-muted/60'
                                            }`
                                            if (embeddable)
                                              return (
                                                <Button
                                                  key={`${step.to}-${i}`}
                                                  type="button"
                                                  variant="ghost"
                                                  onClick={() => openStep(step)}
                                                  className={`h-auto justify-start whitespace-normal ${cls}`}
                                                >
                                                  {sDone ? (
                                                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success text-sim-chip font-bold text-success-foreground">
                                                      ✓
                                                    </span>
                                                  ) : (
                                                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-border text-transparent">
                                                      ✓
                                                    </span>
                                                  )}
                                                  {chip}
                                                  {optionalBadge}
                                                  <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                    {step.label}
                                                  </span>
                                                  <span className="shrink-0 font-mono text-sim-micro text-primary/70">
                                                    {sDone ? 'done' : 'open here →'}
                                                  </span>
                                                </Button>
                                              )
                                            if (navigable)
                                              return (
                                                <Link
                                                  key={`${step.to}-${i}`}
                                                  to={step.to}
                                                  onClick={() => {
                                                    markSimResume()
                                                    if (step.kind === 'reference' && step.refId)
                                                      markRefVisited(step.refId)
                                                  }}
                                                  className={cls}
                                                >
                                                  {sDone ? (
                                                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success text-sim-chip font-bold text-success-foreground">
                                                      ✓
                                                    </span>
                                                  ) : (
                                                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-border text-transparent">
                                                      ✓
                                                    </span>
                                                  )}
                                                  {chip}
                                                  {optionalBadge}
                                                  <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                    {step.label}
                                                  </span>
                                                  <span className="shrink-0 font-mono text-sim-micro text-primary/70">
                                                    {sDone ? 'done' : 'open →'}
                                                  </span>
                                                </Link>
                                              )
                                            // WS-06: target no longer resolves — never a dead link
                                            return (
                                              <Fragment key={`${step.to}-${i}`}>
                                                <div
                                                  aria-disabled="true"
                                                  className="flex w-full items-center gap-2 rounded-md border border-warning/40 bg-warning/5 px-2.5 py-1.5 opacity-60"
                                                >
                                                  {chip}
                                                  {optionalBadge}
                                                  <span className="min-w-0 flex-1 truncate text-left type-small font-semibold text-foreground">
                                                    {step.label}
                                                  </span>
                                                  <span className="shrink-0 font-mono text-sim-micro text-warning">
                                                    resource moved
                                                  </span>
                                                </div>
                                                <Expander compact title="Why?">
                                                  This resource has moved — it'll return when the
                                                  link is updated.
                                                </Expander>
                                              </Fragment>
                                            )
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  )
                                })
                              })()}
                            </div>

                            {/* Sector track — optional non-gating learn steps for the
                          player's specific industry. Completed via the learn module's
                          own progress (isModuleComplete), same as tree learn steps. */}
                            {sectorStepsForPhase(sector, sel).map((ss) => {
                              const ssDone = moduleDone(ss.moduleId)
                              const ssStep: TreeStep = {
                                kind: 'learn',
                                label: ss.label,
                                to: ss.to,
                                moduleId: ss.moduleId,
                              }
                              return (
                                <Button
                                  key={ss.moduleId}
                                  variant="ghost"
                                  onClick={() => canEmbedStep(ssStep) && openStep(ssStep)}
                                  className="mt-1 flex h-auto w-full items-center gap-2.5 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-3 py-2 text-left hover:bg-primary/10"
                                >
                                  <Eyebrow className="shrink-0">For your sector</Eyebrow>
                                  <span className="min-w-0 flex-1 truncate type-small font-semibold text-foreground">
                                    {ss.label}
                                  </span>
                                  {ssDone && (
                                    <span className="shrink-0 text-success" aria-label="completed">
                                      ✓
                                    </span>
                                  )}
                                </Button>
                              )
                            })}
                          </>
                        )}

                        {/* Artifacts this phase produces — completed vs still to generate.
                      Relocated here from the Expert rail (2026-08-02): it is
                      phase-scoped, interactive, and reports how much of THIS phase
                      you have produced — progress, not a signal. */}
                        <div className="mt-3.5 rounded-xl border border-border bg-card p-4">
                          <Eyebrow className="mb-2.5 block">
                            {phase.name} artifacts{' '}
                            <span className="text-muted-foreground">
                              · {phaseDocs.length}/{phaseArtifactTypes.size}
                            </span>
                          </Eyebrow>
                          {/* import a completed assessment as the P0 scoping artifact (Assess→Sim, data only) */}
                          {assessSnap &&
                            phaseArtifactTypes.has('initial-scoping') &&
                            !docTypes.has('initial-scoping') && (
                              <div className="mb-2">
                                <Button
                                  type="button"
                                  onClick={importAssessReport}
                                  className="h-auto w-full rounded-md bg-secondary px-2.5 py-1.5 type-small font-bold text-secondary-foreground"
                                >
                                  ▸ Import assessment as scoping artifact
                                </Button>
                                <p className="mt-1 px-0.5 text-sim-micro leading-snug text-muted-foreground">
                                  Also sets the org dials (industry · size · country) from your
                                  assessment — you can still change them.
                                </p>
                              </div>
                            )}
                          {phaseArtifactTypes.size === 0 ? (
                            <p className="type-small text-muted-foreground">
                              This phase produces no Command-Center artifact — progress comes from
                              Learn modules and reference look-ups.
                            </p>
                          ) : (
                            <div className="flex flex-col gap-1.5">
                              {phaseArtifacts.map((a) => {
                                const made = phaseDocs.find((d) => d.type === a.type)
                                return (
                                  <div
                                    key={a.type}
                                    role={made ? 'button' : undefined}
                                    tabIndex={made ? 0 : undefined}
                                    onClick={made ? () => setViewDoc(made) : undefined}
                                    onKeyDown={
                                      made
                                        ? (e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                              e.preventDefault()
                                              setViewDoc(made)
                                            }
                                          }
                                        : undefined
                                    }
                                    title={made ? 'View this artifact (read-only)' : undefined}
                                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                                      made
                                        ? 'cursor-pointer border-success/40 bg-success/5 hover:bg-success/10'
                                        : 'border-dashed border-border bg-muted/40'
                                    }`}
                                  >
                                    <span
                                      className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-sim-micro font-bold ${
                                        made
                                          ? 'bg-success text-success-foreground'
                                          : 'bg-card text-muted-foreground'
                                      }`}
                                    >
                                      {made ? '✓' : '○'}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate type-small font-semibold text-foreground">
                                        {made ? made.title : a.label}
                                      </span>
                                      <span className="block font-mono text-sim-micro text-muted-foreground">
                                        {made ? a.type : 'not generated yet'}
                                      </span>
                                    </span>
                                    {made && (
                                      <span className="shrink-0 font-mono text-sim-micro font-bold text-success">
                                        view →
                                      </span>
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ---- RESOURCES — the real hub tools behind this phase ---- */}
                    {activePhaseTab === 'resources' && (
                      <div
                        role="tabpanel"
                        id="sim-panel-resources"
                        aria-labelledby="sim-tab-resources"
                        className="mt-2 flex min-h-0 flex-1 flex-col overflow-auto"
                      >
                        <Eyebrow className="mb-2">
                          Open a resource — every activity is a real hub tool
                        </Eyebrow>
                        <div className="grid gap-2.5 md:grid-cols-3">
                          <ResCol
                            title="Learn"
                            items={resLinks('learn', sel, sector, seat).map((it) => {
                              const step = resourceStep('learn', it)
                              return {
                                ...it,
                                done: moduleDone(it.id),
                                onOpen: canEmbedStep(step) ? () => openStep(step) : undefined,
                              }
                            })}
                          />
                          <ResCol
                            title="Activities"
                            items={resLinks('activities', sel, sector, seat).map((it) => {
                              const step = resourceStep('activities', it)
                              const isWorkshopTool = step.kind === 'workshop'
                              const artifactType = step.artifactType
                              return {
                                ...it,
                                done: isWorkshopTool
                                  ? visitedWorkshops.includes(it.id)
                                  : artifactDone(artifactType),
                                onOpen: canEmbedStep(step) ? () => openStep(step) : undefined,
                              }
                            })}
                          />
                          <ResCol
                            title="Reference"
                            items={resLinks('reference', sel, sector, seat).map((it) => {
                              const step = resourceStep('reference', it)
                              // the assess-engine ref opens the wizard IN the sim (embed);
                              // every other reference navigates to its deep link as before.
                              return {
                                ...it,
                                done: refDone(it.id),
                                onClick: () => markRefVisited(it.id),
                                onOpen: canEmbedStep(step) ? () => openStep(step) : undefined,
                              }
                            })}
                          />
                        </div>
                      </div>
                    )}

                    {/* ---- SIGNALS — the phase-relevant intel that used to be the
                    Expert-only right rail. Split into what this RUN is doing vs. what
                    came in FROM THE ASSESSMENT (the six panels that already carried
                    "· from assessment" in their own eyebrow). Architecture only for
                    estate/infra phases. ---- */}
                    {activePhaseTab === 'signals' && (
                      <div
                        role="tabpanel"
                        id="sim-panel-signals"
                        aria-labelledby="sim-tab-signals"
                        className="mt-2 flex min-h-0 flex-1 flex-col gap-3.5 overflow-auto"
                      >
                        {/* PROGRAM STATUS (2026-08-02) — the full Transformation detail
                      (ring, 3 objectives, 4 HNDL/TNFL bars) that used to sit always-
                      visible below the header; the header now keeps only a one-line
                      Maturity glance in its compact KPI cluster. This is program-wide,
                      not phase-specific, so it renders identically on every phase's
                      Signals tab — same as Critical assets and the other run-level
                      panels below, already duplicated across phases today. */}
                        {!suppressWinUI && (
                          <div>
                            <Eyebrow className="mb-1.5 block">Program status</Eyebrow>
                            <TransformationStatusPanel status={txStatus} />
                          </div>
                        )}
                        <Eyebrow className="block">This run</Eyebrow>
                        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                          {/* VITAL SIGNS (2026-08-02) — one card replacing three small always-on
                      readouts that each carried their own border for the sake of ~7
                      numbers: Threat & readiness (WP4.7's ribbon-slimming panel),
                      Readiness trend, and Cyber insurance. All three are live/derived
                      from THIS run, hence the grouping.

                      NAMING: the two rows below deliberately do NOT both say
                      "readiness". `readiness.pct` (computeReadiness) is the grounded
                      fraction of vulnerable connections actually migrated — labeled
                      "Estate migrated". `readinessTrend` (projectReadiness) is the
                      ASSESSMENT's org-readiness score projected forward by in-sim
                      maturity — labeled "Org readiness". They were ambiguous while
                      sitting in separate cards; adjacent they would mislead. */}
                          <div className="rounded-xl border border-border bg-card p-4 md:col-span-2">
                            <Eyebrow className="mb-2 block">Vital signs</Eyebrow>
                            {/* HNDL/TNFL risk chips were REMOVED here 2026-08-02: the
                          Program status panel directly above shows both, in more
                          detail (live harvest-now exposure % + per-tier track bars),
                          and stacking them adjacently said the same thing twice.
                          Their plain-English RibbonTermTooltip definitions moved
                          onto Program status's own track labels so the educational
                          affordance survives the de-duplication. */}
                            <div className="grid grid-cols-1 gap-1.5">
                              <div className="rounded-lg border border-border bg-muted/40 px-2 py-1.5">
                                <RibbonTermTooltip concept="readiness">
                                  <span className="block text-sim-micro leading-tight text-muted-foreground">
                                    Estate migrated
                                  </span>
                                </RibbonTermTooltip>
                                <span className="block font-mono type-code font-extrabold text-primary">
                                  {readiness.pct}%
                                </span>
                              </div>
                            </div>

                            {/* Org readiness — assessed baseline vs in-sim maturity (sim-local) */}
                            {showRailTrend && (
                              <div className="mt-3 border-t border-border pt-2.5">
                                <span className="mb-1 block text-sim-micro font-semibold text-muted-foreground">
                                  Org readiness{' '}
                                  <span className="text-muted-foreground">· assessed → in-sim</span>
                                </span>
                                <div className="flex items-baseline justify-between font-mono">
                                  <span className="type-small text-muted-foreground">
                                    Assessed{' '}
                                    <span className="type-body font-extrabold text-foreground">
                                      {readinessTrend.baseline}
                                    </span>
                                  </span>
                                  <span className="text-muted-foreground/50">→</span>
                                  <span className="type-small text-muted-foreground">
                                    In-sim{' '}
                                    <span className="type-body font-extrabold text-success">
                                      {readinessTrend.projected}
                                    </span>
                                  </span>
                                  <span
                                    className={`rounded-[4px] px-1.5 py-0.5 text-sim-micro font-bold ${
                                      readinessTrend.delta > 0
                                        ? 'bg-success/15 text-success'
                                        : 'bg-muted text-muted-foreground'
                                    }`}
                                  >
                                    {readinessTrend.delta > 0 ? `▲ +${readinessTrend.delta}` : '—'}
                                  </span>
                                </div>
                                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                                  <div
                                    className="h-full bg-success"
                                    style={{ width: `${readinessTrend.projected}%` }}
                                  />
                                  <div
                                    className="-mt-2 h-2 border-r-2 border-foreground/40"
                                    style={{ width: `${readinessTrend.baseline}%` }}
                                  />
                                </div>
                                <p className="mt-1.5 text-sim-micro leading-snug text-muted-foreground">
                                  Projection rises as you clear framework maturity in-game —
                                  sim-local, never written back to your assessment.
                                </p>
                              </div>
                            )}

                            {/* Cyber insurance — an OPTIONAL hypothetical (W4.6) */}
                            <div className="mt-3 border-t border-border pt-2.5">
                              <div className="mb-1 flex items-center justify-between gap-2">
                                <span className="block text-sim-micro font-semibold text-muted-foreground">
                                  Cyber insurance{' '}
                                  <span className="font-normal">· optional assumption</span>
                                </span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  aria-pressed={insuranceAssumed}
                                  onClick={() => setInsuranceAssumed(!insuranceAssumed)}
                                  className="h-auto rounded-md border border-border px-2 py-0.5 font-mono text-sim-micro font-bold text-foreground"
                                >
                                  {insuranceAssumed ? 'on' : 'off'}
                                </Button>
                              </div>
                              {!insuranceAssumed && (
                                <p className="text-sim-micro leading-snug text-muted-foreground">
                                  No policy is assumed, so none of the exposure above is treated as
                                  covered. Switch this on to model a hypothetical policy — it does
                                  not reduce quantum risk, it only transfers part of the modeled
                                  financial loss.
                                </p>
                              )}
                              {insuranceAssumed && (
                                <p className="mb-1.5 text-sim-micro leading-snug text-muted-foreground">
                                  Hypothetical policy. Assumes a size-based limit raised to cover
                                  critical + high tier value, a 0.15% annual premium, and no
                                  exclusions. Real cyber policies commonly exclude unremediated
                                  known vulnerabilities and may not pay out on harvested data
                                  decrypted years later — model this as a planning input, not
                                  protection you have.
                                </p>
                              )}
                              {insuranceAssumed && (
                                <>
                                  <div className="flex items-baseline justify-between">
                                    <span className="type-stat font-extrabold text-foreground">
                                      €{insurancePolicyM}M
                                    </span>
                                    <span className="font-mono text-sim-micro text-muted-foreground">
                                      covers critical + high
                                    </span>
                                  </div>
                                  <div className="mt-0.5 flex items-center justify-between font-mono text-sim-micro">
                                    <span className="text-muted-foreground">
                                      Annual premium · 0.15%
                                    </span>
                                    <span className="font-bold text-foreground">
                                      {premiumM >= 1
                                        ? `€${premiumM}M`
                                        : `€${Math.round(premiumM * 1000)}k`}
                                      /yr
                                    </span>
                                  </div>
                                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                                    <div
                                      className={
                                        uninsuredM > 0 ? 'h-full bg-warning' : 'h-full bg-success'
                                      }
                                      style={{
                                        width: `${exposedValueM > 0 ? Math.min(100, (Math.min(insurancePolicyM, exposedValueM) / exposedValueM) * 100) : 100}%`,
                                      }}
                                    />
                                  </div>
                                  <div className="mt-1.5 flex items-center justify-between font-mono text-sim-micro">
                                    <span className="text-muted-foreground">
                                      Uninsured quantum exposure
                                    </span>
                                    <span
                                      className={`font-bold ${uninsuredM > 0 ? 'text-destructive' : 'text-success'}`}
                                    >
                                      €{uninsuredM}M
                                    </span>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Critical assets — discovered in P0; value + date-driven quantum exposure */}
                          <div className="rounded-xl border border-border bg-card p-4">
                            <Eyebrow className="mb-2 block">
                              Critical assets{' '}
                              <span className="text-muted-foreground">
                                · {currencySym}
                                {totalValueM}M
                              </span>
                            </Eyebrow>
                            {!assetsDiscovered && (
                              <p className="mb-2 rounded-md border border-dashed border-warning/50 bg-warning/5 px-2 py-1 text-sim-chip text-warning">
                                Estimated — run P0 “Assess Data &amp; Asset Sensitivity” to discover
                                &amp; confirm.
                              </p>
                            )}
                            <div className="flex flex-col gap-1.5">
                              {assets.map((a) => {
                                const hot = a.exposurePct >= 0.6 // medium+ exposure
                                return (
                                  <div
                                    key={a.id}
                                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                                      hot
                                        ? 'border-destructive/40 bg-destructive/5'
                                        : 'border-border bg-muted/40'
                                    }`}
                                  >
                                    <span
                                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-sim-micro font-bold uppercase ${TIER_CHIP[a.tier]}`}
                                    >
                                      {a.tier}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate type-small font-semibold text-foreground">
                                        {a.label}
                                      </span>
                                      <span className="block font-mono text-sim-micro text-muted-foreground">
                                        {a.exposure} · {currencySym}
                                        {a.valueM}M · {Math.round(a.exposurePct * 100)}% exposed
                                      </span>
                                    </span>
                                    <span
                                      className={`shrink-0 font-mono text-sim-micro font-bold ${hot ? 'text-destructive' : 'text-muted-foreground'}`}
                                    >
                                      {currencySym}
                                      {a.exposedM}M
                                    </span>
                                  </div>
                                )
                              })}
                            </div>
                            <div className="mt-2 flex items-center justify-between font-mono text-sim-micro">
                              <span className="text-muted-foreground">Quantum-exposed value</span>
                              <span className="font-bold text-destructive">
                                {currencySym}
                                {exposedValueM}M
                              </span>
                            </div>
                          </div>

                          {/* Architecture view — only for phases that act on the estate/infra */}
                          {showRailArch && (
                            <ArchitecturePanel
                              size={size as 'small' | 'mid' | 'large' | 'global'}
                              country={country}
                              p5Frac={p5Frac}
                            />
                          )}
                        </div>

                        {/* ---- From your assessment — imported context, not live run state.
                Every panel below already carried "· from assessment" in its own
                eyebrow; the heading just makes the provenance split explicit. Each
                is phase-gated (p0 / p3 / p5), so on most phases only the always-on
                Assessment KPIs is present — and a heading over ONE card reads as
                broken, so the heading needs 2+ panels to appear. ---- */}
                        {hasAssessmentSignals && (
                          <>
                            {assessmentSignalCount > 1 && (
                              <Eyebrow className="block">From your assessment</Eyebrow>
                            )}
                            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                              {/* Assessment KPIs — read-only category scores (informational; never
                grant maturity, which is earned in-game) */}
                              {showRailKpis && (
                                <div className="rounded-xl border border-secondary/30 bg-secondary/5 p-4">
                                  <Eyebrow className="mb-2 block">
                                    Assessment KPIs{' '}
                                    <span className="text-muted-foreground">· informational</span>
                                  </Eyebrow>
                                  <div className="grid grid-cols-2 gap-1.5">
                                    {(
                                      [
                                        ['Quantum exposure', assessKpis.quantumExposure, true],
                                        [
                                          'Migration complexity',
                                          assessKpis.migrationComplexity,
                                          true,
                                        ],
                                        [
                                          'Regulatory pressure',
                                          assessKpis.regulatoryPressure,
                                          true,
                                        ],
                                        [
                                          'Org readiness',
                                          assessKpis.organizationalReadiness,
                                          false,
                                        ],
                                      ] as const
                                    ).map(([label, val, higherIsWorse]) => {
                                      const tone =
                                        val >= 67
                                          ? higherIsWorse
                                            ? 'text-destructive'
                                            : 'text-success'
                                          : val >= 34
                                            ? 'text-warning'
                                            : higherIsWorse
                                              ? 'text-success'
                                              : 'text-destructive'
                                      return (
                                        <div
                                          key={label}
                                          className="flex items-baseline justify-between rounded-lg border border-border bg-card px-2 py-1.5"
                                        >
                                          <span className="text-sim-micro leading-tight text-muted-foreground">
                                            {label}
                                          </span>
                                          <span
                                            className={`font-mono type-code font-extrabold ${tone}`}
                                          >
                                            {Math.round(val)}
                                          </span>
                                        </div>
                                      )
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* Applicable compliance — from the assessment; scoping context for P0 */}
                              {showRailCompliance && (
                                <div className="rounded-xl border border-border bg-card p-4">
                                  <Eyebrow className="mb-2 block">
                                    Applicable compliance{' '}
                                    <span className="text-muted-foreground">· from assessment</span>
                                  </Eyebrow>
                                  <div className="flex flex-col gap-1.5">
                                    {assessCompliance.map((c) => (
                                      <div
                                        key={c.framework}
                                        className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5"
                                      >
                                        <span
                                          className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-sim-micro font-bold uppercase ${
                                            c.requiresPQC
                                              ? 'bg-destructive/15 text-destructive'
                                              : c.requiresPQC === false
                                                ? 'bg-muted text-muted-foreground'
                                                : 'bg-warning/15 text-warning'
                                          }`}
                                        >
                                          {c.requiresPQC
                                            ? 'PQC'
                                            : c.requiresPQC === false
                                              ? 'n/a'
                                              : '?'}
                                        </span>
                                        <span className="min-w-0 flex-1 truncate type-small font-semibold text-foreground">
                                          {c.framework}
                                        </span>
                                        {c.deadline && (
                                          <span className="shrink-0 font-mono text-sim-micro text-muted-foreground">
                                            {c.deadline}
                                          </span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Situational factors — boosts that elevated the composite score */}
                              {showRailBoosts && (
                                <div className="rounded-xl border border-border bg-card p-4">
                                  <Eyebrow className="mb-2 block">
                                    Situational factors{' '}
                                    <span className="text-muted-foreground">· from assessment</span>
                                  </Eyebrow>
                                  <div className="flex flex-col gap-1.5">
                                    {assessBoosts.map((b) => (
                                      <div
                                        key={b.id}
                                        className="flex items-center justify-between rounded-lg border border-status-warning/30 bg-status-warning/10 px-2.5 py-1.5"
                                      >
                                        <span className="type-small font-semibold text-foreground">
                                          {b.label}
                                        </span>
                                        <span className="font-mono text-sim-micro font-bold text-status-warning">
                                          +{Math.round(b.delta * 100)} pts
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                  <p className="mt-2 text-sim-micro leading-snug text-muted-foreground">
                                    These conditions pushed your risk score above the base category
                                    weighting.
                                  </p>
                                </div>
                              )}

                              {/* PQC migration backlog + two-track split — from the assessment, for
                the remediation phases (P3 plan, P5 execute) */}
                              {showRailQuantum && (
                                <div className="rounded-xl border border-border bg-card p-4">
                                  <Eyebrow className="mb-2 block">
                                    Quantum risk — four scoring dimensions{' '}
                                    <span className="text-muted-foreground">· from assessment</span>
                                  </Eyebrow>
                                  <div className="grid grid-cols-2 gap-1.5">
                                    {(
                                      [
                                        ['HNDL exposure', assessFrameworkRisk.hndl],
                                        ['TNFL (signatures)', assessFrameworkRisk.tnfl],
                                        ['Regulatory', assessFrameworkRisk.regulatory],
                                        ['Feasibility', assessFrameworkRisk.feasibility],
                                      ] as const
                                    ).map(([dimLabel, val]) => (
                                      <div
                                        key={dimLabel}
                                        className="rounded-lg border border-border bg-muted/40 px-2.5 py-1.5"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="text-sim-micro font-semibold text-foreground">
                                            {dimLabel}
                                          </span>
                                          <span className="font-mono text-sim-micro text-muted-foreground">
                                            {val}/100
                                          </span>
                                        </div>
                                        <div className="mt-1 h-1 rounded-full bg-muted">
                                          <div
                                            className={`h-1 rounded-full ${
                                              val >= 70
                                                ? 'bg-destructive'
                                                : val >= 40
                                                  ? 'bg-warning'
                                                  : 'bg-success'
                                            }`}
                                            style={{ width: `${Math.max(0, Math.min(100, val))}%` }}
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <p className="mt-2 text-sim-micro leading-snug text-muted-foreground">
                                    These are the framework's Phase-3 scoring dimensions for your
                                    org — they feed the Quantum Readiness Assessment on your Report
                                    page.
                                  </p>
                                </div>
                              )}

                              {/* Score drivers — why each category scored high or low */}
                              {showRailDrivers && assessDrivers && (
                                <div className="rounded-xl border border-border bg-card p-4">
                                  <Eyebrow className="mb-2 block">
                                    Score drivers{' '}
                                    <span className="text-muted-foreground">
                                      · why these scores
                                    </span>
                                  </Eyebrow>
                                  <div className="flex flex-col gap-2">
                                    {(
                                      [
                                        ['Quantum exposure', assessDrivers.quantumExposure],
                                        ['Migration complexity', assessDrivers.migrationComplexity],
                                        ['Regulatory pressure', assessDrivers.regulatoryPressure],
                                        ['Org readiness', assessDrivers.organizationalReadiness],
                                      ] as const
                                    ).map(([label, text]) => (
                                      <div key={label}>
                                        <span className="text-sim-micro font-semibold text-foreground">
                                          {label}
                                        </span>
                                        <p className="mt-0.5 text-sim-micro leading-snug text-muted-foreground">
                                          {text}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {showRailBacklog && (
                                <div className="rounded-xl border border-border bg-card p-4">
                                  <Eyebrow className="mb-2 block">
                                    PQC migration backlog{' '}
                                    <span className="text-muted-foreground">· from assessment</span>
                                  </Eyebrow>
                                  {assessTwoTrack && (
                                    <div className="mb-2.5 flex flex-col gap-1.5">
                                      {(['A', 'B'] as const).map((t) => {
                                        const track =
                                          t === 'A' ? assessTwoTrack.trackA : assessTwoTrack.trackB
                                        const lead = assessTwoTrack.leadTrack === t
                                        return (
                                          <div
                                            key={t}
                                            className={`rounded-lg border px-2.5 py-1.5 ${
                                              track.isAtRisk
                                                ? 'border-destructive/40 bg-destructive/5'
                                                : 'border-border bg-muted/40'
                                            }`}
                                          >
                                            <div className="flex items-center gap-2">
                                              <span className="shrink-0 rounded bg-primary px-1 font-mono text-sim-chip font-extrabold text-primary-foreground">
                                                {track.label.split('—')[0].trim()}
                                              </span>
                                              {lead && (
                                                <span className="shrink-0 rounded-[4px] bg-secondary/20 px-1.5 py-0.5 font-mono text-sim-chip font-bold text-secondary">
                                                  lead
                                                </span>
                                              )}
                                              <span className="min-w-0 flex-1 truncate type-small font-semibold text-foreground">
                                                {track.focus}
                                              </span>
                                            </div>
                                            <p className="mt-0.5 text-sim-micro leading-snug text-muted-foreground">
                                              {track.effort.length} algo
                                              {track.effort.length !== 1 ? 's' : ''} ·{' '}
                                              {track.actions.length} action
                                              {track.actions.length !== 1 ? 's' : ''}
                                            </p>
                                          </div>
                                        )
                                      })}
                                    </div>
                                  )}
                                  {assessBacklog.length > 0 && (
                                    <div className="flex flex-col gap-1.5">
                                      {assessBacklog.map((m) => (
                                        <div
                                          key={m.classical}
                                          className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5"
                                        >
                                          <span
                                            className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-sim-micro font-bold uppercase ${
                                              m.urgency === 'immediate'
                                                ? 'bg-destructive/15 text-destructive'
                                                : m.urgency === 'near-term'
                                                  ? 'bg-warning/15 text-warning'
                                                  : 'bg-muted text-muted-foreground'
                                            }`}
                                          >
                                            {m.urgency}
                                          </span>
                                          <span className="min-w-0 flex-1 truncate font-mono text-sim-micro text-foreground">
                                            {m.classical}{' '}
                                            <span className="text-muted-foreground">→</span>{' '}
                                            {m.replacement}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WS-12: skippable first-run guide, shown until dismissed/finished.
            Suppressed for the DURATION of an active auto-run (including the very first
            paint of a ?run=exec deep link, checked directly to avoid a one-frame flash
            before `running` flips) — but tourSeen is never force-set here, so a user who
            enters via auto-run and never organically saw the tour is offered it once the
            run ends, instead of it being silently burned forever. */}
        {/* mobile-ux-layer (WS-C1, 08-27; WS-6 sim-mobile-full-play): this whole
            block lives inside the desktop-only wrapper, so it's already
            invisible below the `md:` (768px) breakpoint — but it still
            MOUNTED there (React doesn't skip effects for a display:none
            subtree), holding a permanent focus trap + document keydown
            listener with no way to dismiss it, since tourSeen can never
            become true on a phone (its own onClose is what sets it).
            Guarded on `!isPhone` (the real `max-width:767px` check),
            NOT `!isMobileShell` (audit D1/WS-6 tablet-band gap): isMobileShell
            is the FEATURE-FLAG-driven phone-shell gate, true up to 1024px —
            so in the 768–1023px tablet band the desktop board IS visible
            (CSS `md:flex` triggers at 768px) but isMobileShell was ALSO still
            true there, wrongly suppressing the tour guide (and the quiz gate
            below) even though there was a real board on screen to use them.
            `!isPhone` is a no-op at real desktop widths (both are
            always false there), so this changes nothing above 768px. */}
        {!isPhone && !playModalOpen && tourOpen && (
          <SimTour
            onClose={() => {
              markTourSeen()
              setTourOpen(false)
            }}
          />
        )}
        {/* mobile-ux-layer (WS-A1; WS-6): this instance lives inside the
            desktop-only `hidden md:flex` wrapper, so it's invisible below
            768px. Guarded on `!isPhone` (see SimTour above for why
            `!isMobileShell` wrongly suppressed this in the 768–1023px tablet
            band) — it exists only to avoid double-mounting alongside the
            mobile Decide view's own QuizGateModal instance below (same
            quizGate/setQuizGate state; only one should ever be on screen). */}
        {quizGate && !isPhone && (
          <QuizGateModal
            question={quizGate.question}
            moduleTitle={quizGate.title}
            onCancel={() => setQuizGate(null)}
            onPass={() => {
              recordLearnerEvidence('learn', quizGate.moduleId, 'comprehension-checked')
              setQuizGate(null)
            }}
          />
        )}
        {walkthroughDoneOpen && (
          <SimExecWalkthroughComplete
            intro={autoRunPlayer.mode === 'intro'}
            onClose={() => setWalkthroughDoneOpen(false)}
          />
        )}
        {/* mobile-ux-layer (WS-0, D8): SimPlayChoiceModal never becomes VISIBLE
            below 768px (this whole wrapper is `hidden md:flex`), but it still
            MOUNTED there — its focus trap + a global `window` Escape-keydown
            listener (SimConfirmDialog/QuizGateModal use the same pattern) ran
            regardless of CSS visibility, fighting the phone stand-in chooser's
            own Escape/Tab handling while it was open. `!isPhone`
            (the real `max-width:767px` check, independent of the isMobileShell
            feature flag) stops it from mounting at all on a phone — a no-op
            at real desktop widths. */}
        {playModalOpen && !isPhone && (
          <SimPlayChoiceModal
            onClose={() => setPlayModalOpen(false)}
            onStart={startFromModal}
            defaultCard={defaultCard}
            defaultPhase={defaultPhase}
            sectorLabel={sectorOpt.label}
            inputSource={ownAssessment ? 'assessment' : sampleRun ? 'sample' : 'current'}
          />
        )}
      </div>
      {/* mobile-ux-layer (WS-0, D2): moved OUTSIDE the desktop-only `hidden
          md:flex` wrapper above — this confirm can be triggered by the phone
          stand-in chooser too (startFromModal, called from both the mobile
          "Choose how to play" panel and the desktop SimPlayChoiceModal, opens
          this when resuming a different mode than the in-progress run). It
          used to live inside that wrapper, so on a phone the chooser's
          Executive Overview / Full Migration Journey buttons went silently
          dead — the confirm they triggered rendered off-screen (display:none
          ancestor) with no way to see or answer it. A single instance shared
          by both viewports; nothing about desktop's rendering changes since
          the JSX/props/conditions are identical, only its position in the tree. */}
      {pendingModeSwitch && (
        <SimConfirmDialog
          title="Start a different path?"
          description="You have an in-progress run. Starting this path will restart the guided playhead — steps you've already completed stay completed, but the run begins its new queue from the top."
          confirmLabel="Start this path"
          onCancel={() => setPendingModeSwitch(null)}
          onConfirm={() => {
            startRunFromMenu({ mode: pendingModeSwitch })
            setPendingModeSwitch(null)
            setPlayModalOpen(false)
          }}
        />
      )}
      {/* mobile-ux-layer (WS-4): moved OUTSIDE the desktop-only `hidden
          md:flex` wrapper for the same reason as the confirm dialog above —
          it used to only ever be reachable/visible on a wide viewport, so a
          phone run's "End quarter" button (added this workstream) would have
          opened a report that rendered off-screen. QuarterReport's own grid
          is already `grid-cols-1 sm:grid-cols-2`, so no responsive changes
          were needed inside sections.tsx — only its position in this tree. */}
      {report && <QuarterReport report={report} onClose={() => setReport(null)} />}
      {/* 09-28 (WP6.3): the run confirms + Terms, hoisted out of the
          desktop-only wrapper so the phone menu can open them too. */}
      {pendingConfirm === 'reset' && (
        <SimConfirmDialog
          title="Reset the run?"
          description="Clears this run: decisions and attempts, quarters and budget, run evidence, and the simulation-tracked module progress and documents it created. KEPT: your assessment, your own Learn progress and documents from outside the simulation, and your lifetime achievements. This starts a clean practice replay — it does not erase your learning history."
          confirmLabel="Reset run"
          onCancel={() => setPendingConfirm(null)}
          onConfirm={() => {
            runResetAll()
            setPendingConfirm(null)
          }}
        />
      )}
      {pendingConfirm === 'end-quarter' && (
        <SimConfirmDialog
          title="End the quarter with this task still open?"
          description={`Ending the quarter moves the clock forward three months: your team finishes some work on its own, and events can cost time and money. It does not complete the task you are on${
            nextMove ? ` (“${nextMove.step.label}”)` : ''
          }. To complete it, go back and follow the “Next” instruction on the board.`}
          confirmLabel="End quarter anyway"
          onCancel={() => setPendingConfirm(null)}
          onConfirm={() => {
            setPendingConfirm(null)
            endQuarter()
          }}
        />
      )}
      {pendingConfirm === 'start-over' && (
        <SimConfirmDialog
          title="Start over completely?"
          description="This clears your simulation run AND your assessment — you will run the assessment again before the simulation unlocks."
          confirmLabel="Start over"
          onCancel={() => setPendingConfirm(null)}
          onConfirm={() => {
            runStartOver()
            setPendingConfirm(null)
          }}
        />
      )}
      {pendingConfirm === 'delegate' && (
        <SimConfirmDialog
          title={`Delegate ${phase.name} to your AI team?`}
          description={`${phase.name} is run by your AI team, not your ${seatOpt.label} role. Its tasks complete automatically, flagged "RUN BY AI · UNVERIFIED" until you study what was done — for ${delegationCostM} game units, drawn from your game funds. Cancel to do them yourself instead.`}
          confirmLabel="Auto-complete"
          onCancel={() => setPendingConfirm(null)}
          onConfirm={() => {
            autoCompleteSteps(phaseAutoKeys, { phase: sel, costM: delegationCostM })
            setPendingConfirm(null)
          }}
        />
      )}
      {importConfirmation}
      {termsOpen && <SimTermsPanel onClose={() => setTermsOpen(false)} />}
      {/* 09-28 (WP2 / D6): outside the desktop-only wrapper so the phone's Mode
          control can use it too. */}
      {pendingDifficulty && (
        <SimConfirmDialog
          title={`Start a new run on ${pendingDifficulty[0]!.toUpperCase()}${pendingDifficulty.slice(1)}?`}
          description="Difficulty is fixed for a run once it has started. Changing it starts a new run: this run's quarters, decisions, budget and run evidence are cleared. KEPT: your organization profile, your assessment, your Learn progress and documents, and your lifetime achievements."
          confirmLabel="Start new run"
          onCancel={() => setPendingDifficulty(null)}
          onConfirm={() => {
            autoRunPlayer.stop()
            closeEmbed() // a resource the player opened by hand, too
            clearTrapTally()
            restartWithDifficulty(pendingDifficulty)
            setPendingDifficulty(null)
          }}
        />
      )}
      {/* mobile-ux-layer (WS-5): the two ceremonies that used to fire only
          inside the desktop-only wrapper — completion was recorded correctly
          either way (fullyMature/runCompleteSeen and the phase-run "done"
          state are store-derived, viewport-agnostic), but the moment itself
          was consumed unseen on a phone (audit "Invisible ceremonies").
          Hoisted the same way as the confirm dialog / QuarterReport above:
          same component, same props, same conditions — only the position in
          the tree changes, so desktop's rendering is unaffected. Both
          components are already phone-safe by construction (fixed inset-0,
          a max-w-constrained card, p-4 outer padding, flex-wrap button rows)
          — confirmed by screenshot at iPhone-13 width, no `max-md:` changes
          needed in either file. */}
      {/* The AI team can clear the last phase as a quarter ends: the report is read first, then
          the result opens. Together they stacked one dialog over the other. */}
      {(runCompleteOpen || l2CompleteOpen) && !report && !suppressWinUI && (
        <SimRunComplete
          tier={runCompleteOpen ? 'l4' : 'l2'}
          objectives={scoreboard.objectives.map((o) => ({
            id: o.id,
            label: o.label,
            byYear: o.byYear,
            done: o.done,
            achievedYear: objectiveAchievedYears[o.id],
          }))}
          maturity={scoreboard.maturity}
          foundationsLeft={phaseStepStats('foundations').total - phaseStepStats('foundations').done}
          criticalLinksWaiting={
            new Set(
              (['hndl-critical', 'tnfl-critical'] as const)
                .flatMap((g) => [...readiness.planning.groups[g].requiredKeys])
                .filter((key) => !readiness.planning.eligibleKeys.includes(key))
            ).size
          }
          seat={seat}
          unresolvedCount={
            runQualityIndicators({
              evidence,
              returnPathFailures,
              startedPhaseSteps: LIFECYCLE.map((p) => {
                const steps = (SIM_TREES[p] ? flattenTree(SIM_TREES[p]!) : []).filter(isGatingStep)
                const done = steps.filter((st) => stepDone(st, p)).length
                return done > 0 ? ([steps.length, done] as [number, number]) : null
              }).filter((x): x is [number, number] => x !== null),
            }).unresolvedInStartedPhases
          }
          learnerShare={
            evidence.length
              ? evidence.filter((e) => e.origin === 'learner').length / evidence.length
              : 1
          }
          claimsFullFrameworkMaturity={claimsFullFrameworkMaturity}
          programEndYear={getScenario(country).programEndYear}
          score={computeRunScore({
            quartersUsed: (year - RUN_START.year) * 4 + (q - RUN_START.q),
            difficulty,
            trapsThisRun,
            alignmentPct: readiness.alignmentPct,
            objectivesOnTime,
            objectivesTotal: scoreboard.objectives.length,
          })}
          onCopyChallenge={copyChallenge}
          onSaveRoadmap={saveRoadmapFromCeremony}
          onClose={() => {
            setRunCompleteOpen(false)
            setL2CompleteOpen(false)
          }}
        />
      )}
      {phaseRunDoneOpen && (
        <SimPhaseRunComplete
          phaseFocus={autoRunPlayer.phaseFocus}
          onClose={() => setPhaseRunDoneOpen(false)}
        />
      )}
    </>
  )
}
