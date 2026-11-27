// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
/**
 * ModuleShell — the shared chrome every learn module copy-pastes today: the
 * gradient header, the ModuleTabBar, the data-driven Visual/References/Tools
 * tabs, and the workshop stepper (progress dots, step header, prev/next/
 * complete). Reproduced verbatim from the golden master (modules/HsmPqc) so a
 * module that adopts it renders identically.
 *
 * Module-specific content is supplied via slots:
 *  - `learn` / `exercises`: the tab bodies (Learn is glossary-wrapped here)
 *  - `workshopParts` + `renderWorkshopStep`: the workshop steps + their bodies
 *  - `children`: for `custom` modules (Quiz) that own their whole body
 *
 * Header text is a slot (`title`/`description`) defaulting to the manifest —
 * because a module's in-page header often differs from its catalog description.
 */
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  lazy,
  Suspense,
  type ReactNode,
} from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight, ArrowLeft, Wrench, CheckCircle2, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageTabBar } from '@/components/grammar'
import { WorkshopStartOver, WorkshopStepFooter } from './WorkshopStepNav'
import { LessonStepBarHost } from './lessonStepBar'
import { useEmbeddedLearn } from '../embeddedLearnContext'
import { getModuleDeepLink } from '@/hooks/useModuleDeepLink'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { ModuleVisualTab } from './ModuleVisualTab'
import { hasCuriousSummary } from './curiousSummaryData'
import { ModuleExercisesTab } from './ModuleExercisesTab'
import { ModuleReferencesTab, moduleHasReferences } from './ModuleReferencesTab'
import { ModuleMigrateTab, moduleToolItems } from './ModuleMigrateTab'
import { WorkshopStepHeader } from './WorkshopStepHeader'
import { GlossaryAutoWrap } from './GlossaryAutoWrap'
import { LearnReader } from './LearnReader'
import { ModuleNoticeLine } from './ModuleNoticeLine'
import { useModuleProgress } from './useModuleProgress'
import { STANDARD_TABS, type ModuleManifest, type ResolvedModuleManifest } from '../manifest/types'
import { moduleTabFromParam, moduleTabSlug, orderModuleTabs } from '../manifest/moduleTabs'
import { asResolved } from '../manifest/resolve'
import type { SoftwareItem } from '@/types/MigrateTypes'
import {
  isInLearnPath,
  isWorkshopStepOptional,
  requiredWorkshopStepIds,
} from '../manifest/learnPathScope'
import { moduleDurationLabel } from '../manifest/learnPathDuration'
import { LearnModuleContext, useActiveLearnPathId } from './useLearnPath'
import { LearnPathPicker, OptionalReferenceBadge } from './LearnPathPicker'
import { QUIZ_CATEGORIES } from '../modules/Quiz/types'
import { resolveModuleQuizCategory } from '@/data/moduleQuizCategory'
import { MODULE_TO_TRACK, TRACK_COLORS, MODULE_TRACKS } from '../moduleData'
import { RelatedModulesPanel } from './RelatedModulesPanel'
import { LessonResourcesBox } from './LessonResourcesBox'
import { UnderstandingCheckCard } from '@/components/shared/UnderstandingCheckCard'
import { StepExercise } from '@/components/shared/StepExercise'
import { PersonaBlock } from '@/components/shared/PersonaBlock'
import { IndustryLandscapePanel } from './IndustryLandscapePanel'
import { resolveModuleTools, mobilePracticeTool, TOOL_TITLE_BY_ID } from '@/data/moduleToolLinks'
import { useModuleStore } from '@/store/useModuleStore'
import { FRAMEWORK_PHASES, type PhaseId } from '@/data/frameworkPhases'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { MobileModuleShell } from '@/components/Mobile/screens/MobileModuleShell'
import { MOBILE_WORKSHOP_READY } from '@/data/mobileWorkshops'
import { INFOGRAPHIC_IMAGE_REVISIONS } from '@/data/infographicImageRevisions'
import { ModuleFitStrip } from '@/components/Journey/ModuleFitStrip'
import { ModuleJourneyHeader } from '@/components/Journey/ModuleJourneyHeader'
import { ModuleCommentsMount } from '@/components/Journey/mountPoints'
import { useJourneyOrigin } from '@/components/Journey/useJourneyNav'

// When a module is embedded in the Simulation, keep only Learn / Visual / Workshop.
const HIDE_IN_SIM = new Set(['exercises', 'references', 'tools'])

/** "Phase 4 · Execute" style label for the header context rail (P2.1). Spanning
 *  modules (frameworkPhase is an array) show their first/primary phase. */
function phaseChipLabel(phase: PhaseId | PhaseId[]): string | null {
  const id = Array.isArray(phase) ? phase[0] : phase
  const p = FRAMEWORK_PHASES[id]
  if (!p) return null
  return p.number !== null ? `Phase ${p.number} · ${p.name}` : p.name
}

const difficultyChip: Record<NonNullable<ResolvedModuleManifest['difficulty']>, string> = {
  beginner: 'bg-status-success/15 text-status-success',
  intermediate: 'bg-status-warning/15 text-status-warning',
  advanced: 'bg-status-error/15 text-status-error',
}

export interface WorkshopPart {
  id: string
  title: string
  description: string
  icon: LucideIcon
  /** optional CSWP.39 process badge rendered in the step header (default: none,
   *  so existing modules are unaffected) */
  cswp39Step?: string
}

/** Handlers the shell exposes to function slots so Learn/Exercises content can
 *  drive navigation owned by the shell's progress hook (the per-module
 *  onNavigateToWorkshop / onSetWorkshopConfig callbacks). */
export interface ModuleSlotApi {
  /** Step state for a workshop that supplies its own navigation and panel. */
  currentWorkshopStep: number
  selectWorkshopStep: (step: number) => void
  /** complete the current tab and jump to the Workshop tab, optionally landing
   *  on a specific step (the per-module onNavigateToWorkshop(step?) callback) */
  goToWorkshop: (step?: number) => void
  /** complete the current tab and jump to a named tab */
  goToTab: (tab: string) => void
  /** open the Workshop at a specific step (remounts the step body), optionally
   *  with a config object passed through to renderWorkshopStep — used to pre-fill
   *  the step from an exercise (the per-module onSetWorkshopConfig). */
  openWorkshopStep: (step: number, config?: Record<string, unknown>) => void
  /** run the same confirmed-reset the stepper's Reset button does (clears
   *  pre-fill config + fires onReset). For NON-stepper `workshop` slots that
   *  render their own Reset button (the stepper chrome is bypassed). */
  resetWorkshop: () => void
}

/** A tab body: a static node, or a function given the nav API. */
export type ModuleSlot = ReactNode | ((api: ModuleSlotApi) => ReactNode)

export interface ModuleShellProps {
  manifest: ModuleManifest | ResolvedModuleManifest
  /** header title; defaults to manifest.title */
  title?: ReactNode
  /** header description; defaults to manifest.description (often overridden) */
  description?: ReactNode
  /** Learn tab body (wrapped in GlossaryAutoWrap by the shell) */
  learn?: ModuleSlot
  /** Learn tab body rendered WITHOUT the shell's GlossaryAutoWrap — for modules
   *  whose Learn tab owns its own layout (e.g. an InPageToc two-column shell) and
   *  must glossary-wrap only part of it. Takes precedence over `learn`. */
  learnRaw?: ModuleSlot
  /** Visual tab body; defaults to the data-driven <ModuleVisualTab>. Override for
   *  modules that prepend a bespoke diagram before the standard visual. */
  visual?: ModuleSlot
  /** Exercises tab body */
  exercises?: ModuleSlot
  /**
   * Custom Workshop tab body — escape hatch for modules whose workshop is NOT a
   * stepper (e.g. DigitalAssets' chain-selector grid). When provided it renders
   * verbatim in the Workshop tab INSTEAD of the WorkshopStepper, so a
   * non-stepper workshop adopts the shared chrome without changing its render.
   * Mutually exclusive with workshopParts/renderWorkshopStep.
   */
  workshop?: ModuleSlot
  /** workshop stepper parts (omit for modules with no workshop) */
  workshopParts?: WorkshopPart[]
  /** renders the active workshop step body, keyed by configKey for remounts;
   *  `config` carries the optional pre-fill from openWorkshopStep; `goToStep`
   *  lets a step body advance the stepper (an in-step "Continue" button that
   *  marks the current step complete and moves forward — same semantics as the
   *  stepper's Next button). Existing modules ignore the extra arg. */
  renderWorkshopStep?: (
    index: number,
    configKey: number,
    config: Record<string, unknown> | undefined,
    goToStep: (step: number) => void
  ) => ReactNode
  /** Called when the workshop Reset is CONFIRMED (after the shell clears its
   *  pre-fill config). For modules that hold cross-TAB state in their own FC
   *  (above the shell, so it survives tab switches) which the original Reset
   *  cleared — e.g. an assessed risk register or selected jurisdictions. Does
   *  NOT fire if the user cancels the confirm. Omit it and nothing extra clears. */
  onReset?: () => void
  /** Workshop steps named after the old `?flow=` values: an address with `?flow=<step id>` and no
   *  `?step=` opens that step. Off for every module that uses `?flow=` for something else. */
  flowOpensStep?: boolean
  /** One sentence shown above the Tools & Products list, for a lesson whose listed
   *  products are things that were tested rather than tools the lesson teaches with. */
  toolsIntro?: ReactNode
  /** Narrows the Tools & Products list for a learn path: called with each product and the
   *  learner's active path id (undefined when no path is active); return false to hide it.
   *  Omit it and every product that names the module is listed. */
  toolFilter?: (item: SoftwareItem, activePathId: string | undefined) => boolean
  /** custom modules (Quiz) render their own body — no tabs */
  children?: ReactNode
}

interface WorkshopStepperProps {
  moduleId: string
  parts: WorkshopPart[]
  /** indices into `parts` shown on the active learn path, in order (WS-0).
   *  Every index when the module has no path-tagged steps. */
  visibleIndices: number[]
  /** ids of steps marked `optional` in the manifest (reference steps) */
  optionalStepIds: ReadonlySet<string>
  /** id of the manifest's "Start here" step, when it is on the active path (marked in the step list) */
  startHereStepId?: string
  currentPart: number
  configKey: number
  onPartChange: (index: number) => void
  onPartJump: (index: number) => void
  completedSteps: string[]
  onReset: () => void
  onComplete: (stepId: string) => void
  renderStep: (index: number, configKey: number, goToStep: (step: number) => void) => ReactNode
}

/** The workshop stepper. A guided flow inside a step hands its own steps to the one step bar below it. */
function WorkshopStepper(props: WorkshopStepperProps) {
  return (
    <LessonStepBarHost>
      <WorkshopStepperBody {...props} />
    </LessonStepBarHost>
  )
}

function WorkshopStepperBody({
  moduleId,
  parts,
  visibleIndices,
  optionalStepIds,
  startHereStepId,
  currentPart,
  configKey,
  onPartChange,
  onPartJump,
  completedSteps,
  onReset,
  onComplete,
  renderStep,
}: WorkshopStepperProps) {
  // Positions are counted over the VISIBLE steps (WS-0 learn paths), while
  // `currentPart` and every callback stay in `parts` index space — so module
  // renderWorkshopStep switches, ?step= deep links and completion ids are
  // unchanged. With no path-tagged steps visibleIndices is 0..n-1 and this is
  // exactly the previous behaviour.
  const pos = Math.max(0, visibleIndices.indexOf(currentPart))
  const currentOptional = optionalStepIds.has(parts[currentPart].id)
  const stepTitleRef = useRef<HTMLHeadingElement>(null)
  const pendingStepFocus = useRef<number | null>(null)

  const moveToStep = useCallback(
    (index: number) => {
      if (index === currentPart) return
      pendingStepFocus.current = index
      onPartChange(index)
    },
    [currentPart, onPartChange]
  )

  // Skip step: on to the next step without marking the one you leave as done.
  const skipToStep = useCallback(
    (index: number) => {
      if (index === currentPart) return
      pendingStepFocus.current = index
      onPartJump(index)
    },
    [currentPart, onPartJump]
  )

  useEffect(() => {
    if (pendingStepFocus.current === null) return
    pendingStepFocus.current = null
    stepTitleRef.current?.focus()
  }, [currentPart])

  // Arriving from a step link (`?tab=workshop&step=N`): bring the step on
  // screen. On a phone the module header and tab bar fill the first screen,
  // so the selected step used to sit below the fold. Once per mount, and not
  // when embedded (the host page owns the scroll there).
  const embedded = useEmbeddedLearn()
  useEffect(() => {
    if (embedded) return
    const dl = getModuleDeepLink()
    if (!dl.stepGiven || dl.initialTab !== 'workshop') return
    const raf = requestAnimationFrame(() => {
      stepTitleRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [embedded])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Release 5, workshop detail: how many steps there are and where they open. */}
        <p className="text-sm text-muted-foreground" data-testid="workshop-steps-line">
          {visibleIndices.length} workshop {visibleIndices.length === 1 ? 'step' : 'steps'}. Each
          one opens here, in the module.
        </p>
        <WorkshopStartOver onClick={onReset} />
      </div>

      {/* UX batch 2 (2026-09-19, CC-3): the icon step rail that sat here duplicated
          the titled chip stepper WorkshopStepHeader renders inside the card (same
          steps, same click, same aria-current). The chips carry the step titles;
          the rail only repeated the numbers and cost ~90 px above the fold. */}
      <div className="glass-panel p-4 sm:p-6 md:p-8 min-h-[400px] md:min-h-[600px] animate-fade-in">
        {currentOptional ? <OptionalReferenceBadge className="mb-2" /> : null}
        <WorkshopStepHeader
          moduleId={moduleId}
          stepId={parts[currentPart].id}
          stepTitle={parts[currentPart].title}
          titleRef={stepTitleRef}
          stepDescription={parts[currentPart].description}
          stepIndex={pos}
          totalSteps={visibleIndices.length}
          deepLinkStep={currentPart}
          cswp39Step={parts[currentPart].cswp39Step}
          steps={visibleIndices.map((i) => ({
            id: parts[i].id,
            label: `${
              optionalStepIds.has(parts[i].id)
                ? `${parts[i].title} (optional reference)`
                : parts[i].title
            }${parts[i].id === startHereStepId ? ' · Start here' : ''}`,
          }))}
          completedSteps={completedSteps}
          onStepClick={(p) => onPartJump(visibleIndices[p])}
        />
        {/* eslint-disable-next-line react-hooks/refs */}
        {renderStep(currentPart, configKey, moveToStep)}
        {/* Round 9, wave 2 — one question per step with feedback that names the
            concept (src/data/stepExercises.ts); nothing for steps without one. */}
        <StepExercise
          key={`step-exercise-${parts[currentPart].id}-${configKey}`}
          moduleId={moduleId}
          stepId={parts[currentPart].id}
        />
      </div>

      {/* Back · Skip step · Next, and Finish on the last step (said once). Back and Next complete the
          step you leave as they always did; Skip step moves on without marking it done. */}
      <WorkshopStepFooter
        position={pos}
        total={visibleIndices.length}
        onBack={() => moveToStep(visibleIndices[Math.max(0, pos - 1)])}
        onSkip={() => skipToStep(visibleIndices[Math.min(visibleIndices.length - 1, pos + 1)])}
        onNext={() => moveToStep(visibleIndices[pos + 1])}
        onFinish={() => onComplete(parts[currentPart].id)}
      />
    </div>
  )
}

const CryptoTamperExercise = lazy(() =>
  import('@/components/shared/CryptoTamperExercise').then((m) => ({
    default: m.CryptoTamperExercise,
  }))
)
const PolicyScopeExercise = lazy(() =>
  import('@/components/shared/PolicyScopeExercise').then((m) => ({
    default: m.PolicyScopeExercise,
  }))
)

export const ModuleShell = ({
  manifest: manifestProp,
  title,
  description,
  learn,
  learnRaw,
  visual,
  exercises,
  workshop,
  workshopParts,
  renderWorkshopStep,
  onReset,
  flowOpensStep,
  toolsIntro,
  toolFilter,
  children,
}: ModuleShellProps) => {
  // Title, minutes, level, track and phase come from the lessons data file.
  const manifest = asResolved(manifestProp)
  const isMobileShell = useIsMobileShell()
  const navigate = useNavigate()
  const location = useLocation()
  const embedded = useEmbeddedLearn()
  // Wave B1/B2 (2026-08-29) — the mobile shell's own real destination for the
  // in-prose "Start Workshop" CTA (see slotApi.goToWorkshop below and
  // MobileModuleShell's "Practice on your phone" card).
  const practiceTool = mobilePracticeTool(manifest)
  const parts = useMemo(() => workshopParts ?? [], [workshopParts])
  // WS-0 learn paths: the active path scopes which workshop steps show and
  // which count toward completion (manifest/learnPathScope.ts). Modules with
  // no `paths`-tagged or `optional` steps get every step, as before.
  const linkedPath = embedded
    ? undefined
    : (new URLSearchParams(location.search).get('path') ?? undefined)
  const activePathId = useActiveLearnPathId(manifest.id, manifest, linkedPath)
  const requiredStepIds = requiredWorkshopStepIds(manifest, activePathId)
  // A module with learning paths states each path's own duration; show the one the learner is on.
  const activePathDuration = manifest.learnPaths?.find((p) => p.id === activePathId)?.duration
  // The one header duration, shared with the phone header: the path's own, else the module's.
  const durationLabel = activePathDuration ?? moduleDurationLabel(manifest)
  const {
    activeTab,
    setActiveTab,
    handleTabChange,
    navigateToTab,
    currentPart,
    setCurrentPart,
    configKey,
    bumpConfig,
    handlePartChange,
    handleReset,
    completeStep,
    completedSteps,
    workshopDot,
  } = useModuleProgress(manifest.id, {
    steps: parts.length ? parts : manifest.workshopSteps,
    // dot tracks the canonical workshopSteps (matches the golden master), even
    // if the UI parts are wired differently — narrowed to the steps REQUIRED on
    // the active path (identical to workshopSteps for an untagged module)
    dotSteps: manifest.workshopSteps?.filter((st) => requiredStepIds.includes(st.id)),
    resetLabel: `Restart ${manifest.title}?`,
    flowOpensStep,
  })

  // Indices of `parts` visible on the active path, and where the stepper
  // should sit if `currentPart` (from ?step=, the sim embed, or an exercise)
  // names a step that is not on it: the next visible step, else the last.
  const stepDefs = manifest.workshopSteps
  const { visibleIndices, shownPart } = useMemo(() => {
    const byId = new Map((stepDefs ?? []).map((st) => [st.id, st]))
    const onPath = parts
      .map((_, i) => i)
      .filter((i) => isInLearnPath(byId.get(parts[i].id), activePathId))
    const visible = onPath.length > 0 ? onPath : parts.map((_, i) => i)
    const shown = visible.includes(currentPart)
      ? currentPart
      : (visible.find((i) => i > currentPart) ?? visible[visible.length - 1] ?? 0)
    return { visibleIndices: visible, shownPart: shown }
  }, [parts, stepDefs, activePathId, currentPart])
  useEffect(() => {
    if (parts.length > 0 && shownPart !== currentPart) setCurrentPart(shownPart)
  }, [parts.length, shownPart, currentPart, setCurrentPart])
  const optionalStepIds = useMemo(
    () => new Set(parts.filter((p) => isWorkshopStepOptional(manifest, p.id)).map((p) => p.id)),
    [parts, manifest]
  )

  // The six tabs keep their fixed order; a tab with nothing to show is left out, never replaced
  // (handoff 6.2). Each test below is the same one the tab's own body uses to decide it is empty.
  const declaredTabs = manifest.tabs ?? STANDARD_TABS
  const hasWorkshopBody =
    declaredTabs.some((t) => t.value === 'workshop') &&
    (workshop !== undefined || (parts.length > 0 && renderWorkshopStep !== undefined))
  const hasReferences = useMemo(
    () => moduleHasReferences(manifest.id, activePathId),
    [manifest.id, activePathId]
  )
  const hasTools = useMemo(
    () => moduleToolItems(manifest.id, toolFilter, activePathId).length > 0,
    [manifest.id, toolFilter, activePathId]
  )
  const hasVisualSlot = visual !== undefined
  const hasExercisesSlot = exercises !== undefined
  const shownTabValues = useMemo(() => {
    const keep = (value: string) => {
      switch (value) {
        case 'visual':
          return hasVisualSlot || hasCuriousSummary(manifest.id)
        case 'workshop':
          return hasWorkshopBody
        case 'exercises':
          return hasExercisesSlot
        case 'references':
          return hasReferences
        case 'tools':
          return hasTools
        default:
          return true
      }
    }
    // Embedded in the simulation: Learn, Visual and Workshop only.
    const embeddedKeeps = (value: string) => !embedded || !HIDE_IN_SIM.has(value)
    return orderModuleTabs(declaredTabs)
      .filter((t) => keep(t.value) && embeddedKeeps(t.value))
      .map((t) => t.value)
  }, [
    declaredTabs,
    hasVisualSlot,
    hasExercisesSlot,
    manifest.id,
    hasWorkshopBody,
    hasReferences,
    hasTools,
    embedded,
  ])
  // An address that names a tab this module does not show (an old link, or a tab that is empty)
  // lands on Learn.
  const shownTab = shownTabValues.includes(activeTab) ? activeTab : 'learn'
  useEffect(() => {
    if (shownTab !== activeTab) setActiveTab(shownTab)
  }, [shownTab, activeTab, setActiveTab])
  const tabsBaseId = useId().replace(/:/g, '')

  // P2.2 — headline progress + track momentum, read from the same store the
  // catalog ModuleCard uses (workshop steps for workshop modules, else learn
  // sections). Hook must run before the `custom` early return below.
  const moduleStates = useModuleStore((s) => s.modules)

  // last config passed from an exercise (openWorkshopStep) — threaded to
  // renderWorkshopStep so a step can pre-fill itself (the old onSetWorkshopConfig)
  const [workshopConfig, setWorkshopConfig] = useState<Record<string, unknown> | undefined>(
    undefined
  )
  // The confirmed-reset handler, shared by the stepper's Reset button and the
  // slot API: clears the exercise pre-fill config and fires the module's
  // onReset, but only when the user confirms (handleReset owns the confirm()).
  const resetWorkshop = () =>
    handleReset(() => {
      setWorkshopConfig(undefined)
      onReset?.()
    })
  // CC-5: Learn-tab framing folded on the Workshop tab until the reader asks for it.
  const [introOpen, setIntroOpen] = useState(false)
  // Wave C: index of the manifest's "Start here" step, or -1 when absent/unknown.
  // A "Start here" step that is not on the learner's active path is not offered.
  const startHereIndex =
    manifest.startHere &&
    isInLearnPath(
      manifest.workshopSteps?.find((st) => st.id === manifest.startHere?.step),
      activePathId
    )
      ? (manifest.workshopSteps ?? []).findIndex((st) => st.id === manifest.startHere?.step)
      : -1
  const slotApi: ModuleSlotApi = {
    currentWorkshopStep: currentPart,
    selectWorkshopStep: setCurrentPart,
    goToWorkshop: (step) => {
      // Wave B1 (2026-08-29): MobileModuleShell never mounts a Workshop tab,
      // so navigateToTab('workshop') below is a dead click there — confirmed
      // on pqc-101/healthcare-pqc/the industry batch, every module whose
      // Learn content calls this. On mobile the shell owns the intent
      // instead: a real playground twin (B2's signed-off shortlist) if one
      // exists, else scroll to the honest "not built for mobile yet" banner
      // MobileModuleShell renders — never a no-op.
      if (isMobileShell) {
        // Wave D (2026-09-18): modules on MOBILE_WORKSHOP_READY mount their
        // real workshop inside the phone shell, so the click switches to it.
        if (
          MOBILE_WORKSHOP_READY.has(manifest.id) &&
          (workshop || (workshopParts && renderWorkshopStep))
        ) {
          navigateToTab('workshop')
          if (typeof step === 'number') setCurrentPart(step)
        } else if (practiceTool) {
          navigate(`/playground/${practiceTool}`)
        } else {
          document.getElementById('mobile-workshop-banner')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          })
        }
        return
      }
      navigateToTab('workshop')
      // honor an optional target step; `typeof` guards against a stray event arg
      if (typeof step === 'number') setCurrentPart(step)
    },
    goToTab: navigateToTab,
    openWorkshopStep: (step, config) => {
      setCurrentPart(step)
      setWorkshopConfig(config)
      bumpConfig()
    },
    resetWorkshop,
  }
  const resolve = (slot: ModuleSlot | undefined): ReactNode =>
    typeof slot === 'function' ? slot(slotApi) : slot

  const headerDescription = description ?? manifest.description

  // P2.1 — context rail sourced from the manifest: ties the module to the same
  // track + framework-phase model the catalog and the simulation use.
  const track = MODULE_TO_TRACK[manifest.id]
  const phaseChip = phaseChipLabel(manifest.frameworkPhase)
  // The two chips are independent vocabularies that happen to collide: the
  // `foundations` framework phase is numberless, so it renders as bare
  // "Foundations" — the exact name of the Foundations track. Modules in both
  // showed FOUNDATIONS twice in a row. Numbered phases ("Phase 4 · Execute")
  // can never collide, so this drops nothing but the literal repeat.
  const phaseLabel =
    phaseChip && track && phaseChip.toLowerCase() === track.toLowerCase() ? null : phaseChip
  const chip = 'rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide'

  // "Back to Dashboard" used to sit on its own row above the module, rendered
  // by PKILearningView alongside a cluster of buttons the global top bar now
  // duplicates. That row is gone (2026-08-02); the back link lives here, on the
  // chip row, so the page opens on the module itself. Hidden in both embed
  // contexts for the same reason the old row was: neither the sim panel nor an
  // iframe embed has a Learn dashboard to go back to.
  const iframeEmbedded = useIsEmbedded()
  const showBackLink = !embedded && !iframeEmbedded
  // Back goes to where the learner started (Your journey or All modules), else the Learn page.
  const origin = useJourneyOrigin()
  const back =
    origin === 'journey'
      ? { to: '/learn?mode=journey', label: 'Back to Your journey' }
      : origin === 'all-modules'
        ? { to: '/learn?mode=browse', label: 'Back to All modules' }
        : { to: '/learn', label: 'Back to Dashboard' }
  const browseSearch = location.state?.learnBrowseSearch
  const browseHref =
    typeof browseSearch === 'string' && browseSearch.startsWith('?mode=browse&')
      ? `/learn${browseSearch}`
      : undefined

  // Module completion (drives the handoff footer); the dual learn/workshop
  // progress bars + track momentum render once in ModuleProgressHeader above.
  const here = moduleStates[manifest.id]

  // P2.3 — next module in this track (trackOrder), for the completion handoff.
  const nextInTrack = (() => {
    const entry = MODULE_TRACKS.find((t) => t.track === track)
    if (!entry) return null
    const idx = entry.modules.findIndex((m) => m.id === manifest.id)
    return idx >= 0 && idx < entry.modules.length - 1 ? entry.modules[idx + 1] : null
  })()
  const playgroundTools = resolveModuleTools(manifest)
  const footerLink =
    'flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5 text-sm transition-colors hover:border-primary/40 hover:bg-muted'

  const header = (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        {/* Context rail (P2.1) — small mono-cased chips above a solid title.
            Gradient retired here so the active workshop step is the one hero. */}
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {showBackLink ? (
            <Link
              to={browseHref ?? back.to}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {browseHref ? 'Back to workshop search' : back.label}
            </Link>
          ) : null}
          {track ? (
            <span className={`${chip} ${TRACK_COLORS[track] ?? 'bg-muted text-muted-foreground'}`}>
              {track}
            </span>
          ) : null}
          {phaseLabel ? (
            <span className={`${chip} bg-status-info/15 text-status-info`}>{phaseLabel}</span>
          ) : null}
          {manifest.difficulty ? (
            <span className={`${chip} ${difficultyChip[manifest.difficulty]}`}>
              {manifest.difficulty}
            </span>
          ) : null}
          {manifest.duration ? (
            <span
              className={`${chip} bg-muted text-muted-foreground`}
              title={activePathDuration ? 'Time for the learning path you are on' : undefined}
            >
              {durationLabel}
            </span>
          ) : null}
        </div>
        <h1 className="page-title">{title ?? manifest.title}</h1>
        <ModuleFitStrip moduleId={manifest.id} />
        {/* Release 5: resume line, step bar of the objective in focus, other-role lens. */}
        <div className="mt-3">
          <ModuleJourneyHeader moduleId={manifest.id} />
        </div>
        {/* UX batch 2 (2026-09-19, CC-5): on the Workshop tab the description,
            "Why this matters" and "Start here" are Learn-tab framing that pushed
            the first workshop control below the fold at 1280×800. They fold to one
            line with a toggle there; on every other tab they render as before. */}
        {activeTab === 'workshop' && !introOpen ? (
          <p className="mt-2 text-sm text-muted-foreground">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIntroOpen(true)}
              aria-expanded={false}
              className="h-7 px-2 text-sm text-primary"
            >
              Show module intro
            </Button>
          </p>
        ) : (
          <>
            {headerDescription ? (
              <p className="text-muted-foreground mt-2">{headerDescription}</p>
            ) : null}
            {/* "Why this matters" entry frame (P2.1) — rendered only when authored. */}
            {manifest.whyThisMatters ? (
              <p className="mt-3 border-l-2 border-primary pl-3 text-sm text-foreground/90">
                <span className="font-semibold">Why this matters: </span>
                {manifest.whyThisMatters}
              </p>
            ) : null}
            {/* B+ round 8, Wave C (2026-09-18): "Start here" — one real workshop step
            and what a first run of it gives you, with a button that opens it.
            The step index is looked up in the manifest so the button can never
            point at a step the module does not declare. */}
            {manifest.startHere && startHereIndex >= 0 ? (
              <div className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2 border-l-2 border-primary/60 pl-3 text-sm text-foreground/90">
                <p className="min-w-0 flex-1">
                  <span className="font-semibold">Start here: </span>
                  {manifest.startHere.text}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => slotApi.goToWorkshop(startHereIndex)}
                  className="h-7 shrink-0 gap-1 border-primary/30 bg-primary/10 px-2.5 text-xs font-bold text-primary hover:bg-primary/20"
                >
                  Open step {startHereIndex + 1}
                  <ArrowRight size={12} aria-hidden="true" />
                </Button>
              </div>
            ) : null}
            {/* Round 9, wave 2 — "For your role", one paragraph per persona whose
                path carries this module (src/data/personaBlocks.ts). */}
            <PersonaBlock route={`/learn/${manifest.id}`} className="mt-3" />
          </>
        )}
      </div>
    </div>
  )

  // Custom modules (Quiz) own their entire body; the hook still tracks time.
  if (manifest.custom) {
    return (
      <LearnModuleContext.Provider value={manifest.id}>
        <div className="space-y-6">{children}</div>
      </LearnModuleContext.Provider>
    )
  }

  // WS-0 — the in-module path picker, only for manifests that declare paths.
  const pathPicker = manifest.learnPaths?.length ? (
    <LearnPathPicker manifest={manifest} compact={activeTab === 'workshop'} />
  ) : null

  const present = new Set<string>(shownTabValues)
  const barTabs = shownTabValues.map((value) => ({
    slug: moduleTabSlug(value),
    label: (declaredTabs.find((t) => t.value === value) ?? { label: value }).label,
    dot: value === 'workshop' && workshopDot ? true : undefined,
  }))
  const tabId = (slug: string) => `${tabsBaseId}-tab-${slug}`
  const panelId = (slug: string) => `${tabsBaseId}-panel-${slug}`
  const activeSlug = moduleTabSlug(shownTab)

  // The Workshop tab body, shared by the desktop tab strip and (Wave D,
  // 2026-09-18) the phone shell for modules on MOBILE_WORKSHOP_READY.
  const primaryWorkshopBody =
    present.has('workshop') && workshop ? (
      resolve(workshop)
    ) : present.has('workshop') && !workshop && parts.length > 0 && renderWorkshopStep ? (
      <WorkshopStepper
        moduleId={manifest.id}
        parts={parts}
        visibleIndices={visibleIndices}
        optionalStepIds={optionalStepIds}
        startHereStepId={startHereIndex >= 0 ? manifest.startHere?.step : undefined}
        currentPart={shownPart}
        configKey={configKey}
        onPartChange={handlePartChange}
        onPartJump={setCurrentPart}
        completedSteps={completedSteps}
        onReset={resetWorkshop}
        onComplete={(stepId) => completeStep(stepId)}
        renderStep={(index, key, goToStep) =>
          renderWorkshopStep(index, key, workshopConfig, goToStep)
        }
      />
    ) : null
  const workshopBody = primaryWorkshopBody ? (
    <div className="space-y-6">
      {primaryWorkshopBody}
      <Suspense fallback={null}>
        <CryptoTamperExercise moduleId={manifest.id} />
        <PolicyScopeExercise moduleId={manifest.id} />
      </Suspense>
    </div>
  ) : (
    primaryWorkshopBody
  )

  if (isMobileShell) {
    const learnContent = (
      <>
        <ModuleNoticeLine moduleId={manifest.id} className="mb-3" />
        <LearnReader moduleId={manifest.id}>
          {learnRaw !== undefined ? (
            resolve(learnRaw)
          ) : (
            <GlossaryAutoWrap>{resolve(learn)}</GlossaryAutoWrap>
          )}
        </LearnReader>
      </>
    )
    const mobileWorkshop = MOBILE_WORKSHOP_READY.has(manifest.id) ? workshopBody : null
    return (
      <LearnModuleContext.Provider value={manifest.id}>
        <MobileModuleShell
          manifest={manifest}
          title={title}
          description={headerDescription}
          learnContent={
            INFOGRAPHIC_IMAGE_REVISIONS[manifest.id] ? (
              <div className="space-y-5">
                <details className="glass-panel p-3 space-y-3" open={activeTab === 'visual'}>
                  <summary className="font-semibold cursor-pointer">
                    Visual reference and worked assumptions
                  </summary>
                  <ModuleVisualTab moduleId={manifest.id} />
                </details>
                {learnContent}
              </div>
            ) : (
              learnContent
            )
          }
          practiceTool={practiceTool}
          workshopContent={mobileWorkshop}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onStartHere={startHereIndex >= 0 ? () => slotApi.goToWorkshop(startHereIndex) : undefined}
          durationLabel={durationLabel}
          showStartHere={startHereIndex >= 0}
          pathPicker={pathPicker}
          workshopSearchHref={showBackLink ? browseHref : undefined}
        />
      </LearnModuleContext.Provider>
    )
  }

  return (
    <LearnModuleContext.Provider value={manifest.id}>
      <div className="space-y-6">
        {header}
        <ModuleNoticeLine moduleId={manifest.id} />
        {pathPicker}
        {!embedded && !iframeEmbedded && playgroundTools.length > 0 && (
          <nav
            aria-label="Playground tools for this module"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-3 py-2"
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold">
              <Wrench size={15} className="text-primary" aria-hidden="true" />
              Practice in Playground
            </span>
            <ul className="flex flex-wrap items-center gap-2">
              {playgroundTools.map((tool) => (
                <li key={tool}>
                  <Link
                    to={`/playground/${tool}`}
                    className="inline-flex items-center min-h-9 rounded-lg border border-border px-2.5 text-sm text-primary hover:underline"
                  >
                    {TOOL_TITLE_BY_ID.get(tool) ?? tool}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div>
          <PageTabBar
            tabs={barTabs}
            value={activeSlug}
            onChange={(slug) => {
              const value = moduleTabFromParam(slug)
              if (value) handleTabChange(value)
            }}
            label="Module sections"
            tabId={tabId}
            panelId={panelId}
          />
          <div
            role="tabpanel"
            id={panelId(activeSlug)}
            aria-labelledby={tabId(activeSlug)}
            className="mt-4"
          >
            {shownTab === 'learn' && (
              <LearnReader moduleId={manifest.id} showMap={!embedded && !iframeEmbedded}>
                {learnRaw !== undefined ? (
                  resolve(learnRaw)
                ) : (
                  <GlossaryAutoWrap>{resolve(learn)}</GlossaryAutoWrap>
                )}
              </LearnReader>
            )}
            {shownTab === 'visual' &&
              (visual !== undefined ? resolve(visual) : <ModuleVisualTab moduleId={manifest.id} />)}
            {shownTab === 'workshop' && workshopBody}
            {shownTab === 'exercises' && (
              <ModuleExercisesTab moduleId={manifest.id}>{resolve(exercises)}</ModuleExercisesTab>
            )}
            {shownTab === 'references' && <ModuleReferencesTab moduleId={manifest.id} />}
            {shownTab === 'tools' && (
              <>
                {toolsIntro ? (
                  <p className="mb-3 text-sm text-muted-foreground" data-testid="tools-intro">
                    {toolsIntro}
                  </p>
                ) : null}
                <ModuleMigrateTab
                  moduleId={manifest.id}
                  itemFilter={toolFilter ? (item) => toolFilter(item, activePathId) : undefined}
                />
              </>
            )}
          </div>
        </div>
        {!embedded && !iframeEmbedded ? <ModuleCommentsMount moduleId={manifest.id} /> : null}
        {/* WS22 Stage 3 (2026-08-21) — module→module relations, computed from the
          `track`/`frameworkPhase`/`taxonomy` tags the manifests already carry.
          Rendered unconditionally (not gated on completion) because the point
          is to be found, not to be a reward; hidden in both embed contexts for
          the same reason the back link is. See src/data/moduleRelations.ts. */}
        {!embedded && !iframeEmbedded ? <RelatedModulesPanel moduleId={manifest.id} /> : null}
        {/* Related resources: the terms, documents and use cases the Hub's knowledge file ties to this
          lesson. Same slot and same embed rule as the panel above; it sits directly after it. */}
        {!embedded && !iframeEmbedded ? <LessonResourcesBox moduleId={manifest.id} /> : null}
        {/* 2026-09-17 — the reverse of the landscape's learn_module_id column:
          which industries' use cases point at THIS module. 2026-09-28 (sim
          content integration, user decision Q4): shown inside the Simulation's
          embed too — only the external /embed iframe still hides it. */}
        {!iframeEmbedded ? <IndustryLandscapePanel moduleId={manifest.id} /> : null}
        {/* Round 9, wave 2 — the quiz handoff, visible before completion. */}
        {!embedded && !iframeEmbedded ? (
          <UnderstandingCheckCard moduleId={manifest.id} moduleTitle={manifest.title} />
        ) : null}
        {/* P2.3 — completion handoff footer. Replaces the sidebar NextModuleCTA so
          finishing a module always routes somewhere, never a dead-end "Complete".
          The sim "Practice" CTA lives in the header (persistent, curated) so it is
          not duplicated here. */}
        {!embedded && here?.status === 'completed' ? (
          <div className="rounded-xl border border-border bg-card p-4 sm:p-5 animate-fade-in">
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 size={18} className="shrink-0 text-status-success" />
              <span className="text-sm font-semibold text-foreground">
                Module complete — keep your momentum
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {nextInTrack ? (
                <Link to={`/learn/${nextInTrack.id}`} className={footerLink}>
                  <ArrowRight size={15} className="shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">
                      Next in {track}
                    </span>
                    <span className="block truncate font-medium text-foreground">
                      {nextInTrack.title}
                    </span>
                  </span>
                </Link>
              ) : (
                <Link to="/learn" className={footerLink}>
                  <ArrowRight size={15} className="shrink-0 text-primary" />
                  <span className="font-medium text-foreground">Back to the Learning hub</span>
                </Link>
              )}
              {/* Quiz handoff. Until 2026-07-31 nothing in the app routed a
                learner from a finished module to its questions — the only
                /learn/quiz?category= links lived in the persona path view — so
                20 digital-id questions (and every other module's) were
                effectively unreachable from the module itself. Gated on the
                module id actually being a quiz category: 59 of 65 are, and the
                remaining 6 correctly get no CTA rather than a dead link. */}
              {(() => {
                const quizCategory = resolveModuleQuizCategory(manifest.id)
                return (QUIZ_CATEGORIES as readonly string[]).includes(quizCategory) ? (
                  <Link to={`/learn/quiz?category=${quizCategory}`} className={footerLink}>
                    <GraduationCap size={15} className="shrink-0 text-primary" />
                    <span className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">
                        Check your understanding
                      </span>
                      <span className="block truncate font-medium text-foreground">
                        Take the {manifest.title} quiz
                      </span>
                    </span>
                  </Link>
                ) : null
              })()}
            </div>
          </div>
        ) : null}
      </div>
    </LearnModuleContext.Provider>
  )
}
