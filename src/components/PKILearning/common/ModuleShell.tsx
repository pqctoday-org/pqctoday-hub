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
import { useLocation, useNavigate } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import {
  CardGrid,
  Chip,
  NextAction,
  CompletionLine,
  LearningFrame,
  PageTabBar,
  ReadingPage,
  RecordList,
  type Crumb,
  type GridCard,
  type ShapeSection,
} from '@/components/grammar'
import { LESSON_GRAMMAR_COPY } from '@/data/lessonGrammarCopy'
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
import { ExerciseCompletionBar } from './ExerciseCompletionBar'
import { LearnReader } from './LearnReader'
import { NO_SECTION_QUESTIONS, SectionQuestionsContext } from './sectionQuestionsContext'
import type { SectionQuestion } from './SectionQuestions'
import { useLessonHeader } from './LessonHeader'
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
import { MODULE_TO_TRACK, MODULE_TRACKS } from '../moduleData'
import { RelatedModulesPanel, useRelatedModuleCards } from './RelatedModulesPanel'
import { LessonResourcesBox } from './LessonResourcesBox'
import {
  UnderstandingCheckCard,
  understandingCheckCount,
} from '@/components/shared/UnderstandingCheckCard'
import { StepExercise } from '@/components/shared/StepExercise'
import { IndustryLandscapePanel, industryLandscapeCards } from './IndustryLandscapePanel'
import {
  resolveModuleTools,
  resolveModuleBusinessTools,
  mobilePracticeTool,
  TOOL_TITLE_BY_ID,
  BUSINESS_TOOL_TITLE_BY_ID,
} from '@/data/moduleToolLinks'
import { useModuleStore } from '@/store/useModuleStore'
import { FRAMEWORK_PHASES, type PhaseId } from '@/data/frameworkPhases'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import {
  DESKTOP_ONLY_WORKSHOP_LABEL,
  useDesktopOnlyWorkshopEntries,
} from '@/components/Mobile/desktopOnlyWorkshop'
import { MOBILE_WORKSHOP_READY } from '@/data/mobileWorkshops'
import { ModuleCommentsMount } from '@/components/Journey/mountPoints'
import { useArrivalState } from '@/components/Journey/arrivalState'

// When a module is embedded in the Simulation, keep only Learn / Visual / Workshop.
const HIDE_IN_SIM = new Set(['qa', 'exercises', 'references', 'tools'])

/** "Phase 4 · Execute" style label for the header context rail (P2.1). Spanning
 *  modules (frameworkPhase is an array) show their first/primary phase. */
function phaseChipLabel(phase: PhaseId | PhaseId[]): string | null {
  const id = Array.isArray(phase) ? phase[0] : phase
  const p = FRAMEWORK_PHASES[id]
  if (!p) return null
  return p.number !== null ? `Phase ${p.number} · ${p.name}` : p.name
}

export interface WorkshopPart {
  id: string
  title: string
  description: string
  icon: LucideIcon
  /** optional CSWP.39 process badge rendered in the step header (default: none,
   *  so existing modules are unaffected) */
  cswp39Step?: string
  /** R-Frame: the shared learning frame drawn under this step's result. Real text from this
   *  step's own sample and checks, never boilerplate. Every Learn workshop step carries one
   *  (grammar guard `workshopStepsWithoutFrame`). */
  frame?: WorkshopFrame
}

/** The three R-Frame rows for one workshop step. */
export interface WorkshopFrame {
  /** What this step's sample or run actually establishes. */
  shows: string
  /** What it does not establish: a real boundary of this step. */
  limits: string
  /** A concrete check or setup step in the learner's own tools. */
  withYourTools: string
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
  /** Common questions of the lesson, shown at the end of the section each belongs to. */
  questions?: readonly SectionQuestion[]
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
  /** Optional predicate controlling whether moving forward past a workshop step marks it complete. */
  canAutoCompleteStep?: (stepId: string, stepIndex: number) => boolean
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
  // exactly the previous behavior.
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
      <div className="glass-panel p-4 sm:p-6 md:p-8 min-h-[400px] md:min-h-[600px]">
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
        {parts[currentPart].frame ? (
          <LearningFrame
            key={`frame-${parts[currentPart].id}`}
            className="mt-6"
            shows={parts[currentPart].frame.shows}
            limits={parts[currentPart].frame.limits}
            withYourTools={parts[currentPart].frame.withYourTools}
          />
        ) : null}
        {/* Round 9, wave 2 — one question per step with feedback that names the
            concept (src/data/stepExercises.ts); nothing for steps without one. */}
        <StepExercise
          key={`step-exercise-${parts[currentPart].id}-${configKey}`}
          moduleId={moduleId}
          stepId={parts[currentPart].id}
        />
      </div>

      {/* R-Restraint / V6-5: quiet inline confirmation where a workshop step completes */}
      {completedSteps.includes(parts[currentPart].id) && (
        <CompletionLine
          text={`Step done: ${parts[currentPart].title}`}
          progress={`${visibleIndices.filter((i) => completedSteps.includes(parts[i].id)).length} of ${visibleIndices.length} in this workshop`}
        />
      )}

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

const ModuleQaTab = lazy(() => import('./ModuleQaTab').then((m) => ({ default: m.ModuleQaTab })))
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
  questions = NO_SECTION_QUESTIONS,
  visual,
  exercises,
  workshop,
  workshopParts,
  renderWorkshopStep,
  onReset,
  flowOpensStep,
  canAutoCompleteStep,
  toolsIntro,
  toolFilter,
  children,
}: ModuleShellProps) => {
  // Title, minutes, level, track and phase come from the lessons data file.
  const manifest = asResolved(manifestProp)
  const isMobileShell = useIsMobileShell()
  const phoneGutter = usePhoneGutter()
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
    canAutoCompleteStep,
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

  // The tabs keep their fixed order; a tab with nothing to show is left out, never replaced
  // (handoff 6.2). Each test below is the same one the tab's own body uses to decide it is empty.
  const declaredTabs = manifest.tabs ?? STANDARD_TABS
  const iframeEmbedded = useIsEmbedded()
  const showAside = !embedded && !iframeEmbedded
  const playgroundTools = useMemo(() => resolveModuleTools(manifest), [manifest])
  const businessTools = useMemo(() => resolveModuleBusinessTools(manifest.id), [manifest.id])
  const migrateToolCount = useMemo(
    () => moduleToolItems(manifest.id, toolFilter, activePathId).length,
    [manifest.id, toolFilter, activePathId]
  )
  const hasWorkshopBody =
    declaredTabs.some((t) => t.value === 'workshop') &&
    (workshop !== undefined || (parts.length > 0 && renderWorkshopStep !== undefined))
  const hasReferences = useMemo(
    () => moduleHasReferences(manifest.id, activePathId),
    [manifest.id, activePathId]
  )
  const hasTools = migrateToolCount > 0 || (showAside && playgroundTools.length > 0)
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
  // lands on the opening tab (Visual on standalone, Learn when embedded).
  const fallbackTab = embedded
    ? shownTabValues.includes('learn')
      ? 'learn'
      : (shownTabValues[0] ?? 'learn')
    : (shownTabValues[0] ?? 'learn')
  const shownTab = shownTabValues.includes(activeTab) ? activeTab : fallbackTab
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
          // The Workshop tab says the workshop runs on a computer.
          navigateToTab('workshop')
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
      navigateToTab('workshop')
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

  // The way back is the breadcrumb above the title: Learn, then the place the learner came from
  // (their path or All modules), then this lesson. Hidden in both embed contexts: neither the
  // sim panel nor an iframe embed has a Learn page to go back to.
  const showBackLink = !embedded && !iframeEmbedded
  const { journeyOrigin: origin, learnBrowseSearch: browseSearch } = useArrivalState()
  const browseHref =
    typeof browseSearch === 'string' && browseSearch.startsWith('?mode=browse&')
      ? `/learn${browseSearch}`
      : undefined
  const crumbs: Crumb[] = !showBackLink
    ? []
    : [
        { label: 'Learn', href: '/learn' },
        ...(browseHref
          ? [{ label: 'Workshop search', href: browseHref }]
          : origin === 'journey'
            ? [{ label: 'Your path', href: '/learn?mode=journey' }]
            : origin === 'all-modules'
              ? [{ label: 'All modules', href: '/learn?mode=browse' }]
              : []),
      ]
  // A phone runs the workshop only where the lesson is on the phone list or has a phone twin tool.
  const workshopOnPhone = Boolean(
    (MOBILE_WORKSHOP_READY.has(manifest.id) &&
      (workshop || (workshopParts && renderWorkshopStep))) ||
    practiceTool
  )
  // On a phone, a "Start Workshop" button the lesson's own text draws says the workshop runs on a computer.
  const learnRef = useRef<HTMLDivElement>(null)
  useDesktopOnlyWorkshopEntries(learnRef, isMobileShell && !workshopOnPhone, manifest.id)

  // Deep-link to a specific scenario on the Exercises tab (`?tab=exercises&exercise=<id>`).
  const exercisesRef = useRef<HTMLDivElement>(null)
  const exerciseParam = useMemo(() => {
    if (shownTab !== 'exercises') return null
    const searchParams = new URLSearchParams(location.search || window.location.search)
    const raw = searchParams.get('exercise')?.trim()
    return raw || null
  }, [shownTab, location.search])

  useEffect(() => {
    if (shownTab !== 'exercises' || !exerciseParam) return
    const container = exercisesRef.current
    if (!container) return

    const escapeCss = (value: string) =>
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(value)
        : value.replace(/([^\w-])/g, '\\$1')

    const escaped = escapeCss(exerciseParam)
    let target: HTMLElement | null = container.querySelector<HTMLElement>(
      `[data-exercise-id="${escaped}"], #${escaped}`
    )

    if (!target) {
      const needle = exerciseParam.replace(/-/g, ' ').toLowerCase().trim()
      const slugNeedle = exerciseParam
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      const matchesText = (el: HTMLElement): boolean => {
        const text = (el.textContent ?? '').toLowerCase()
        const normText = text.replace(/[^a-z0-9]+/g, ' ').trim()
        const textSlug = normText.replace(/\s+/g, '-')
        return (
          (needle.length > 0 && (text.includes(needle) || normText.includes(needle))) ||
          (slugNeedle.length > 0 && textSlug.includes(slugNeedle))
        )
      }

      const headings = container.querySelectorAll<HTMLElement>('h2, h3, h4, [role="heading"]')
      for (const heading of headings) {
        if (matchesText(heading)) {
          target =
            heading.closest<HTMLElement>('.glass-panel, article, [data-exercise-card]') ?? heading
          break
        }
      }

      if (!target) {
        const cards = container.querySelectorAll<HTMLElement>(
          '.glass-panel, article, [data-exercise-card]'
        )
        for (const card of cards) {
          if (matchesText(card)) {
            target = card
            break
          }
        }
      }
    }

    if (!target) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      })
    }

    const highlightClasses = ['ring-2', 'ring-primary', 'rounded-xl']
    target.classList.add(...highlightClasses)
    const el = target
    const timer = window.setTimeout(() => {
      el.classList.remove(...highlightClasses)
    }, 2500)

    return () => {
      window.clearTimeout(timer)
      el.classList.remove(...highlightClasses)
    }
  }, [shownTab, exerciseParam])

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
  // Try it: the lesson's workshop steps, the one it starts with first, three at most.
  const tryItCards: GridCard[] = (() => {
    if (embedded || iframeEmbedded || parts.length === 0 || !hasWorkshopBody) return []
    if (isMobileShell && !workshopOnPhone) return []
    const order = [...visibleIndices].sort(
      (a, b) => Number(b === startHereIndex) - Number(a === startHereIndex)
    )
    return order.slice(0, 3).map((i) => ({
      id: parts[i].id,
      title: parts[i].title,
      body: parts[i].description,
      action: {
        label: 'Try it here ›',
        ariaLabel: `Try it here, step ${visibleIndices.indexOf(i) + 1}`,
        onClick: () => slotApi.goToWorkshop(i),
      },
    }))
  })()
  // The lesson's top, as the reading shape's parts (hooks: they stay above the early return below).
  const headerParts = useLessonHeader({
    moduleId: manifest.id,
    title: typeof title === 'string' ? title : manifest.title,
    description: headerDescription,
    chips: [
      ...(track ? [{ word: track }] : []),
      ...(phaseLabel ? [{ word: phaseLabel }] : []),
      ...(manifest.difficulty
        ? [
            {
              word: manifest.difficulty.charAt(0).toUpperCase() + manifest.difficulty.slice(1),
            },
          ]
        : []),
      ...(manifest.duration && durationLabel
        ? [
            {
              word: durationLabel,
              title: activePathDuration ? 'Time for the learning path you are on' : undefined,
            },
          ]
        : []),
    ],
    crumbs,
    whyThisMatters: manifest.whyThisMatters,
    startHere:
      manifest.startHere && startHereIndex >= 0
        ? {
            text: manifest.startHere.text,
            stepNumber: startHereIndex + 1,
            ...(isMobileShell && !workshopOnPhone
              ? { unavailableLabel: DESKTOP_ONLY_WORKSHOP_LABEL }
              : { onOpen: () => slotApi.goToWorkshop(startHereIndex) }),
          }
        : undefined,
    hideJourney: embedded || iframeEmbedded,
  })
  const relatedModules = useRelatedModuleCards(manifest.id)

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
        <PolicyScopeExercise moduleId={manifest.id} />
      </Suspense>
    </div>
  ) : (
    primaryWorkshopBody
  )

  // Named closed sections after the lesson's text (decision 115): About this lesson first, then what
  // the lesson links to, then the way on.
  const landscapeCards = industryLandscapeCards(manifest.id)
  const quizCount = understandingCheckCount(manifest.id)
  const quizCategory = resolveModuleQuizCategory(manifest.id)
  const sections: ShapeSection[] = [
    headerParts.about,
    ...(showAside && businessTools.length > 0
      ? [
          {
            id: 'business-tools',
            level: 'related' as const,
            title: 'Business Center tools',
            summary: 'Standalone planning, governance and evidence tools linked to this lesson',
            count: businessTools.length,
            content: (
              <RecordList
                title="Business Center tools"
                hideTitle
                rows={businessTools}
                toRow={(tool) => ({
                  tag: tool,
                  title: BUSINESS_TOOL_TITLE_BY_ID.get(tool) ?? tool,
                  before: <Chip family="category" word="Business Center" />,
                })}
                onOpen={(tool) => navigate(`/business/tools/${tool}`)}
              />
            ),
          },
        ]
      : []),
    ...(showAside && relatedModules.cards.length > 0
      ? [
          {
            id: 'related-modules',
            title: 'Related modules',
            summary: 'Lessons that share this lesson’s algorithms, track or phase',
            count: relatedModules.cards.length,
            content: <RelatedModulesPanel moduleId={manifest.id} hideTitle />,
          },
        ]
      : []),
    ...(!iframeEmbedded && landscapeCards.length > 0
      ? [
          {
            id: 'industry-landscape',
            title: 'In the Industry Landscape',
            summary: 'Industries whose use cases point at this lesson',
            count: landscapeCards.length,
            content: <IndustryLandscapePanel moduleId={manifest.id} hideTitle />,
          },
        ]
      : []),
    ...(showAside && quizCount > 0
      ? [
          {
            id: 'check-your-understanding',
            title: 'Check your understanding',
            summary: 'The quiz questions for this lesson',
            count: quizCount,
            content: (
              <UnderstandingCheckCard
                moduleId={manifest.id}
                moduleTitle={manifest.title}
                hideTitle
              />
            ),
          },
        ]
      : []),
    ...(showAside && here?.status === 'completed'
      ? [
          {
            id: 'module-complete',
            title: 'Module complete — keep your momentum',
            defaultOpen: true,
            content: (
              <CardGrid
                title="Module complete — keep your momentum"
                hideTitle
                cards={[
                  nextInTrack
                    ? {
                        id: 'next-in-track',
                        title: nextInTrack.title,
                        body: (
                          <span className="type-small text-muted-foreground">Next in {track}</span>
                        ),
                        action: {
                          label: 'Open',
                          href: `/learn/${nextInTrack.id}`,
                          ariaLabel: `Next in ${track}: ${nextInTrack.title}`,
                        },
                      }
                    : {
                        id: 'learning-hub',
                        title: 'Back to the Learning hub',
                        action: { label: 'Open', href: '/learn' },
                      },
                  ...((QUIZ_CATEGORIES as readonly string[]).includes(quizCategory)
                    ? [
                        {
                          id: 'quiz',
                          title: `Take the ${manifest.title} quiz`,
                          body: (
                            <span className="type-small text-muted-foreground">
                              Check your understanding
                            </span>
                          ),
                          action: {
                            label: 'Open',
                            href: `/learn/quiz?category=${quizCategory}`,
                            ariaLabel: `Take the ${manifest.title} quiz`,
                          },
                        },
                      ]
                    : []),
                ]}
              />
            ),
          },
        ]
      : []),
  ]

  return (
    <LearnModuleContext.Provider value={manifest.id}>
      <ReadingPage
        className={cn('gap-6', phoneGutter)}
        header={headerParts.header}
        notice={headerParts.journey ? <div data-notice>{headerParts.journey}</div> : undefined}
        body={
          <div className="flex flex-col gap-6">
            {pathPicker}
            <div>
              {/* The lesson's tabs (kept first in the body until the reading shape has its own tabs slot). */}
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
                  <div ref={learnRef} className="flex flex-col gap-6">
                    <LearnReader
                      moduleId={manifest.id}
                      showMap={!embedded && !iframeEmbedded && learnRaw === undefined}
                    >
                      <SectionQuestionsContext.Provider value={questions}>
                        {learnRaw !== undefined ? (
                          resolve(learnRaw)
                        ) : (
                          <GlossaryAutoWrap>{resolve(learn)}</GlossaryAutoWrap>
                        )}
                      </SectionQuestionsContext.Provider>
                    </LearnReader>
                    {tryItCards.length > 0 && (
                      <CardGrid
                        title="Try it"
                        aside="workshop steps that practice this lesson"
                        cards={tryItCards}
                      />
                    )}
                  </div>
                )}
                {shownTab === 'visual' &&
                  (visual !== undefined ? (
                    resolve(visual)
                  ) : (
                    <ModuleVisualTab
                      moduleId={manifest.id}
                      onOpenWorkshop={
                        present.has('workshop') && (!isMobileShell || workshopOnPhone)
                          ? () => slotApi.goToWorkshop()
                          : undefined
                      }
                    />
                  ))}
                {shownTab === 'workshop' &&
                  (isMobileShell && !workshopOnPhone ? (
                    <p
                      id="mobile-workshop-banner"
                      data-testid="workshop-on-computer"
                      className="type-body font-semibold text-muted-foreground"
                    >
                      {DESKTOP_ONLY_WORKSHOP_LABEL}
                    </p>
                  ) : (
                    workshopBody
                  ))}
                {shownTab === 'exercises' && (
                  <div ref={exercisesRef}>
                    <ModuleExercisesTab moduleId={manifest.id}>
                      {resolve(exercises)}
                      <ExerciseCompletionBar moduleId={manifest.id} moduleTitle={manifest.title} />
                    </ModuleExercisesTab>
                  </div>
                )}
                {shownTab === 'qa' && (
                  <Suspense fallback={null}>
                    <ModuleQaTab
                      moduleId={manifest.id}
                      onOpenSection={() => navigateToTab('learn')}
                    />
                  </Suspense>
                )}
                {shownTab === 'references' && <ModuleReferencesTab moduleId={manifest.id} />}
                {shownTab === 'tools' && (
                  <div className="flex flex-col gap-4">
                    {showAside && playgroundTools.length > 0 && (
                      <RecordList
                        title="Practice in Playground"
                        aside="tools that run this lesson's work"
                        rows={playgroundTools}
                        toRow={(tool) => ({
                          tag: tool,
                          title: TOOL_TITLE_BY_ID.get(tool) ?? tool,
                          before: <Chip family="category" word="Playground" />,
                          chips:
                            tool === practiceTool ? (
                              <Chip family="category" word="Works on a phone" />
                            ) : undefined,
                        })}
                        onOpen={(tool) => navigate(`/playground/${tool}`)}
                      />
                    )}
                    {showAside && businessTools.length > 0 && (
                      <RecordList
                        title="Plan in Business Center"
                        aside="standalone planning tools for this lesson"
                        rows={businessTools}
                        toRow={(tool) => ({
                          tag: tool,
                          title: BUSINESS_TOOL_TITLE_BY_ID.get(tool) ?? tool,
                          before: <Chip family="category" word="Business Center" />,
                        })}
                        onOpen={(tool) => navigate(`/business/tools/${tool}`)}
                      />
                    )}
                    {toolsIntro ? (
                      <p className="mb-3 text-sm text-muted-foreground" data-testid="tools-intro">
                        {toolsIntro}
                      </p>
                    ) : null}
                    {(migrateToolCount > 0 || !showAside || playgroundTools.length === 0) && (
                      <ModuleMigrateTab
                        moduleId={manifest.id}
                        itemFilter={
                          toolFilter ? (item) => toolFilter(item, activePathId) : undefined
                        }
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        }
        nextAction={
          showAside && Object.hasOwn(LESSON_GRAMMAR_COPY, manifest.id) ? (
            <NextAction
              hubStep={LESSON_GRAMMAR_COPY[manifest.id].nextAction.hubStep}

              ownToolsStep={LESSON_GRAMMAR_COPY[manifest.id].nextAction.ownToolsStep}
            />
          ) : undefined
        }
        sections={sections}
        related={
          showAside ? (
            <div className="flex flex-col gap-6">
              <ModuleCommentsMount moduleId={manifest.id} />
              <LessonResourcesBox moduleId={manifest.id} />
            </div>
          ) : undefined
        }
      />
    </LearnModuleContext.Provider>
  )
}
