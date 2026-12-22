// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */ // keys are trusted module/persona ids
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import {
  BlockFrame,
  CardGrid,
  Chip,
  ListPage,
  NextAction,
  NoticeLine,
  PickerField,
  RecordList,
  StatTiles,
  StepStrip,
  type GridCard,
  type ShapeSection,
} from '@/components/grammar'
import { YourJourneyView } from '@/components/Journey/YourJourneyView'
import { useRoleObjectives } from '@/hooks/useJourney'
import { WHERE_TO_START_TITLE, WhereToStartContent } from '../WhereToStartTree'
import { NO_LEARN_FRAME, type LearnFrame } from './learnFrame'
import {
  PERSONAS,
  capstoneTitle,
  essentialsQuizCategories,
  type PersonaId,
} from '@/data/learningPersonas'
import { PERSONA_FIRST_STEP } from '@/data/personaConfig'
import { LearnStartResumeBar } from './LearnStartResumeBar'
import { moduleRichRow } from '../moduleRowParts'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useModuleStore } from '@/store/useModuleStore'
import { logEvent, personaLabel } from '@/utils/analytics'
import { MODULE_CATALOG, MODULE_STEP_COUNTS } from '../moduleData'
import { PILOT_LEARN } from '@/data/pilotGrammarCopy'
import { usePersonaPathItems } from '../usePersonaPathItems'
import { computeNextIncompleteModuleId } from '../PersonaPathView'
import { NewToPqcNote } from '../common/NewToPqcNote'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { worldRoleHref } from '@/components/World/worldHref'
import {
  CHECKPOINT_PASS_THRESHOLD,
  computePathProgress,
  formatHours,
  isCheckpointPassed,
  pathSkipsPqcBasics,
} from './learnRedesign.helpers'
import {
  ALL_LEARN_MODULE_IDS,
  groupByStage,
  openingStage,
  trackModuleIds,
  type PathTrack,
} from './learnPath'

interface MyPathViewProps {
  /** The header, tab bar and lens the Learn page draws on every tab. */
  frame?: LearnFrame
  /** A link to an objective, a step or the new-objective form: open the objectives section. */
  objectiveOpen?: boolean
  /** A link that asked for the guided view (?mode=guided): open "Where do I start?". */
  guidedOpen?: boolean
  /** The reader's role while the page narrows to it; null lists every module. */
  personaId: PersonaId | null
  /** Switch the page to the All modules tab (the "open catalog" escape). */
  onOpenCatalog: () => void
  /** The lens: whether a module passes the page's other choices (NICE area, proficiency). */
  isVisible?: (moduleId: string) => boolean
}

/**
 * "Your path": the five stages, the modules of the stage in view, then where the reader is
 * (next module, progress, capstone) and the checkpoint quizzes. The role's Essentials / Full track
 * switch picks which modules the stages list (?tier=full); the capstone stays locked until the
 * Essentials are done (A1).
 */
export const MyPathView = ({
  frame = NO_LEARN_FRAME,
  personaId,
  onOpenCatalog,
  isVisible,
  objectiveOpen = false,
  guidedOpen = false,
}: MyPathViewProps) => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const savedModules = useBookmarkStore((s) => s.myLearnModules)
  const toggleSaved = useBookmarkStore((s) => s.toggleMyLearnModule)
  const modules = useModuleStore((s) => s.modules)
  const checkpointScoringNoticeSeen = useModuleStore((s) => s.checkpointScoringNoticeSeen ?? true)
  const dismissCheckpointScoringNotice = useModuleStore((s) => s.dismissCheckpointScoringNotice)
  const summary = usePersonaPathItems(personaId)
  const persona = personaId ? PERSONAS[personaId] : null

  const tier: PathTrack = searchParams.get('tier') === 'full' ? 'full' : 'essentials'
  const setTier = (next: PathTrack) => {
    const params = new URLSearchParams(searchParams)
    if (next === 'full') params.set('tier', 'full')
    else params.delete('tier')
    setSearchParams(params, { replace: true })
    if (personaId) logEvent('Learning', 'Path Tier Toggle', `${personaLabel(personaId)}:${next}`)
  }

  const statusById = useMemo(() => {
    const map: Record<string, string | undefined> = {}
    for (const k of Object.keys(modules)) map[k] = modules[k]?.status
    return map
  }, [modules])
  const isDone = (id: string) => statusById[id] === 'completed'

  const quizScores = modules['quiz']?.quizScores
  const progress = useMemo(
    () =>
      computePathProgress(summary?.phases ?? [], statusById, persona?.essentials ?? [], quizScores),
    [summary, statusById, persona, quizScores]
  )

  // The modules the stages list: the role's track, or every module when no role narrows the page.
  const listedIds = useMemo(() => {
    const ids = personaId ? trackModuleIds(personaId, tier) : [...ALL_LEARN_MODULE_IDS]
    return isVisible ? ids.filter(isVisible) : ids
  }, [personaId, tier, isVisible])
  const groups = useMemo(() => groupByStage(listedIds), [listedIds])
  const visibleGroups = useMemo(() => {
    const nonEmpty = groups.filter((g) => g.ids.length > 0)
    return nonEmpty.length > 0 ? nonEmpty : groups
  }, [groups])

  // The two sections a link can ask for: a link that arrives while the page is open opens its section.
  // "Your objectives" also opens by itself while the learner has an active objective (owner decision,
  // 28 Nov 2026), so its step and its change notices are on the first screen; the reader can close it.
  const hasActiveObjective = useRoleObjectives().some((o) => o.state === 'active')
  const [objectivesOpen, setObjectivesOpen] = useState(objectiveOpen || hasActiveObjective)
  const [seenObjective, setSeenObjective] = useState(objectiveOpen)
  if (seenObjective !== objectiveOpen) {
    setSeenObjective(objectiveOpen)
    if (objectiveOpen) setObjectivesOpen(true)
  }
  // An active objective that arrives after the first render (a role switch, a restored backup)
  // opens the section once; finishing or pausing the objective does not close it under the reader.
  const [seenActive, setSeenActive] = useState(hasActiveObjective)
  if (seenActive !== hasActiveObjective) {
    setSeenActive(hasActiveObjective)
    if (hasActiveObjective) setObjectivesOpen(true)
  }
  const [startOpen, setStartOpen] = useState(guidedOpen)
  const [seenGuided, setSeenGuided] = useState(guidedOpen)
  if (seenGuided !== guidedOpen) {
    setSeenGuided(guidedOpen)
    if (guidedOpen) setStartOpen(true)
  }

  const [pickedStage, setPickedStage] = useState<number | null>(null)
  const stageN =
    pickedStage !== null && visibleGroups.some((g) => g.stage.n === pickedStage)
      ? pickedStage
      : openingStage(visibleGroups, isDone)
  const stage = visibleGroups.find((g) => g.stage.n === stageN) ?? visibleGroups[0]

  // Resume respects the active track: the next incomplete essential, or the next module of the full path.
  const resumeId = useMemo(() => {
    if (!summary || !persona) return null
    if (tier === 'essentials')
      return persona.essentials.find((id) => statusById[id] !== 'completed') ?? null
    return computeNextIncompleteModuleId(
      summary.pathItems as { type: 'module' | 'checkpoint'; moduleId?: string }[],
      statusById
    )
  }, [summary, persona, statusById, tier])

  const resumeModule = resumeId ? MODULE_CATALOG[resumeId] : undefined
  const resumeStarted = Boolean(
    resumeId &&
    (modules[resumeId]?.status === 'in-progress' ||
      (modules[resumeId]?.completedSteps.length ?? 0) > 0)
  )
  const resumePct = resumeId
    ? Math.min(
        100,
        Math.round(
          ((modules[resumeId]?.completedSteps.length ?? 0) / (MODULE_STEP_COUNTS[resumeId] ?? 4)) *
            100
        )
      )
    : 0

  const firstStep = personaId ? PERSONA_FIRST_STEP[personaId] : undefined
  const pathStarted = persona
    ? persona.recommendedPath.some(
        (id) =>
          id !== 'quiz' && (statusById[id] === 'in-progress' || statusById[id] === 'completed')
      )
    : false

  const dialProgress =
    tier === 'essentials'
      ? {
          ...progress,
          pct: progress.essentialsPct,
          doneModules: progress.essentialsDone,
          totalModules: progress.essentialsTotal,
        }
      : progress
  const toGo = Math.max(0, dialProgress.totalModules - dialProgress.doneModules)

  const startEssentialsCapstone = () => {
    if (!personaId) return
    const categories = essentialsQuizCategories(personaId)
    logEvent('Learning', 'Capstone Start', `${personaLabel(personaId)}:essentials`)
    navigate(categories.length ? `/learn/quiz?category=${categories.join(',')}` : '/learn/quiz')
  }

  const openModule = (id: string) => {
    if (personaId) logEvent('Learning', 'Path Module Click', personaLabel(personaId))
    navigate(`/learn/${id}`)
  }

  // Cards after the stage list: where the reader is, the capstone, and the role's own first steps.
  const nextCards: GridCard[] = []
  if (persona && personaId) {
    if (firstStep && !pathStarted) {
      nextCards.push({
        id: 'first-step',
        title: firstStep.label,
        chips: <Chip family="category" word="First step" />,
        body: firstStep.purpose,
        data: { testid: 'first-step-card' },
        action: {
          label: 'Start',
          ariaLabel: `Start: ${firstStep.label}`,
          onClick: () => navigate(firstStep.route),
        },
      })
    }
    nextCards.push({
      id: 'resume',
      title:
        resumeModule?.title ??
        (tier === 'essentials'
          ? `${persona.label} — Essentials done`
          : `${persona.label} — every module done`),
      chips: (
        <Chip
          family="category"
          word={
            resumeModule
              ? resumeStarted
                ? 'Continue where you left off'
                : 'Start your next module'
              : tier === 'essentials'
                ? 'Your Essentials are complete'
                : 'Your path is complete'
          }
        />
      ),
      body: resumeModule ? `${resumePct}% of this module done` : undefined,
      action: resumeModule
        ? {
            label: resumeStarted ? 'Resume' : 'Start',
            ariaLabel: `${resumeStarted ? 'Resume' : 'Start'}: ${resumeModule.title}`,
            onClick: () => navigate(`/learn/${resumeModule.id}`),
          }
        : undefined,
    })
    nextCards.push({
      id: 'capstone',
      title: capstoneTitle(persona.label, progress.capstoneUnlocked),
      emphasis: progress.capstoneUnlocked,
      body: progress.capstoneUnlocked
        ? 'A quiz across your Essentials. You’ve unlocked it — give it a go.'
        : `Finish the ${progress.essentialsTotal} Essentials to unlock the capstone (${progress.essentialsDone} done).`,
      action: {
        label: progress.capstoneUnlocked ? 'Take the capstone' : 'Locked',
        disabled: !progress.capstoneUnlocked,
        onClick: startEssentialsCapstone,
      },
    })
    if (progress.fullTrackComplete) {
      nextCards.push({
        id: 'mastery',
        title: 'Full track mastered 🏆',
        body: 'You completed every module. Take the full mastery quiz across the whole path.',
        action: {
          label: 'Full mastery quiz',
          onClick: () => {
            logEvent('Learning', 'Capstone Start', `${personaLabel(personaId)}:mastery`)
            navigate('/learn/quiz')
          },
        },
      })
    }
    if (personaId === 'researcher') {
      // The hands-on check a researcher's path ends in: a published known-answer test run against the in-browser build.
      nextCards.push({
        id: 'researcher-check',
        title: 'Check our work: reproduce a known-answer test',
        body: 'A quiz can tell you whether you read the module. It cannot tell you whether our implementation is right — and that is the question you would actually ask. Run NIST’s own ACVP vectors against the in-browser build, compare the bytes, and you have checked us rather than taken our word for it. If the output disagrees with the published vector, that is a finding worth telling us about.',
        action: { label: 'Run the ACVP vectors', href: '/algorithms?tab=validation' },
      })
    }
  }

  const checkpointRows =
    tier === 'full' && summary ? summary.phases.filter((p) => p.categories.length > 0) : []

  // On a role's curated Essentials track (4–11 modules total), list every non-empty stage together
  // on one screen so learners see all of their role Essentials without clicking stage pills.
  const showAllStages = Boolean(personaId && tier === 'essentials')
  const displayedGroups = showAllStages ? visibleGroups : stage ? [stage] : []
  const switchOptions = persona
    ? [
        { value: 'essentials', label: `Essentials ${formatHours(persona.essentialsMinutes)}` },
        { value: 'full', label: `Full track ${formatHours(persona.estimatedMinutes)}` },
      ]
    : null

  const catalogNotice = (
    <NoticeLine
      text={
        personaId
          ? 'Looking for something outside your path? Browse the full catalog.'
          : 'Pick a role in the top bar for a guided path, or browse every module.'
      }
      onMore={onOpenCatalog}
      moreLabel="Open catalog ›"
    />
  )
  const notice = (
    <>
      {!frame.isPhone && catalogNotice}
      {/* One-time notice: checkpoints now require a passing quiz score */}
      {persona && !checkpointScoringNoticeSeen && (
        <div data-notice>
          <NoticeLine
            text={`Checkpoints now require a quiz pass: a checkpoint marks as passed once you score ${CHECKPOINT_PASS_THRESHOLD}% or higher on its quiz. Your module progress is fully preserved.`}
            onMore={dismissCheckpointScoringNotice}
            moreLabel="Dismiss"
          />
        </div>
      )}
    </>
  )

  const sections: ShapeSection[] = []
  if (nextCards.length > 0)
    sections.push({
      id: 'next-steps',
      // The call to action of the page (start or resume, the capstone) stays in view, so it opens on arrival.
      defaultOpen: true,
      title: 'Next steps',
      summary: 'Where you are, the capstone and the first steps for your role',
      count: nextCards.length,
      content: <CardGrid title="Next steps" hideTitle cards={nextCards} />,
    })
  sections.push({
    id: 'objectives',
    title: 'Your objectives',
    summary: 'Your objectives and steps, kept on this device',
    open: objectivesOpen,
    onOpenChange: setObjectivesOpen,
    content: (
      <div data-testid="objectives-card">
        <YourJourneyView only="objectives" />
      </div>
    ),
  })
  sections.push({
    id: 'where-to-start',
    title: WHERE_TO_START_TITLE,
    summary: 'Six statements, each naming the first module',
    open: startOpen,
    onOpenChange: setStartOpen,
    content: <WhereToStartContent />,
  })
  if (checkpointRows.length > 0 && personaId)
    sections.push({
      id: 'checkpoints',
      title: 'Checkpoint quizzes',
      summary: 'One after each phase',
      count: checkpointRows.length,
      content: (
        <RecordList
          title="Checkpoint quizzes"
          hideTitle
          rows={checkpointRows}
          toRow={(phase) => ({
            tag: `checkpoint-${phase.id}`,
            title: `Checkpoint quiz — ${phase.title}`,
            meta: [
              `${phase.categories.length} ${phase.categories.length === 1 ? 'topic' : 'topics'}`,
            ],
            before: <Chip family="category" word="Quiz" />,
            chips: isCheckpointPassed(phase, statusById, quizScores) ? (
              <Chip family="category" word="Passed" />
            ) : undefined,
          })}
          onOpen={(tag) => {
            const phase = checkpointRows.find((p) => `checkpoint-${p.id}` === tag)
            if (!phase) return
            navigate(`/learn/quiz?category=${phase.categories.join(',')}`, {
              state: { checkpointLabel: `Checkpoint quiz — ${phase.title}` },
            })
          }}
        />
      ),
    })

  const pathDepth = switchOptions ? (
    <PickerField
      id="learn-path-depth"
      label="Path depth"
      value={tier}
      options={switchOptions}
      onChange={(v) => setTier(v as PathTrack)}
    />
  ) : undefined
  const progressTiles = persona ? (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="your progress on this path"
      tiles={[
        { id: 'done', label: 'done', value: String(dialProgress.doneModules) },
        { id: 'togo', label: 'to go', value: String(toGo) },
        {
          id: 'checkpoints',
          label: tier === 'essentials' ? 'full track checkpoints' : 'checkpoints',
          value: `${dialProgress.checkpointsPassed}/${dialProgress.checkpointsTotal}`,
        },
        { id: 'pct', label: 'of your path', value: `${dialProgress.pct}%` },
      ]}
    />
  ) : undefined
  return (
    <ListPage
      header={frame.header}
      notice={notice}
      tabs={frame.tabs}
      filters={frame.lensRow}
      main={
        <>
          <LearnStartResumeBar personaId={personaId} />
          <BlockFrame
            title="Your path"
            aside="the five stages"
            dataAttrs={{ 'data-testid': 'your-path' }}
          >
            <div className="flex flex-col gap-3">
              {!frame.isPhone && pathDepth}
              <StepStrip
                label="The five stages"
                bare
                wrap
                arrows
                steps={visibleGroups.map((g) => ({
                  id: String(g.stage.n),
                  label: g.stage.name,
                  count: g.ids.length,
                  unit: g.ids.length === 1 ? 'module' : 'modules',
                }))}
                currentId={String(stageN)}
                onSelect={(id) => {
                  const n = Number(id)
                  setPickedStage(n)
                  if (showAllStages) {
                    requestAnimationFrame(() => {
                      document
                        .getElementById(`learn-stage-${n}`)
                        ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
                    })
                  }
                }}
              />
              <p className="type-small text-muted-foreground">
                {showAllStages
                  ? 'All stages of your Essentials are listed below; finished modules show a tick.'
                  : 'The current stage lists its modules below; finished modules show a tick.'}
              </p>
              {personaId && (
                <div>
                  <WorldLinkPill
                    to={worldRoleHref(personaId)}
                    label={`See ${PERSONAS[personaId].label} in the World`}
                    title="Open this role's room in the World City's PQC Today tower"
                    testId="learn-persona-world-link"
                  />
                </div>
              )}
              {personaId && pathSkipsPqcBasics(personaId) && <NewToPqcNote />}
            </div>
          </BlockFrame>
          {displayedGroups.map((group) => (
            <div
              key={group.stage.n}
              id={`learn-stage-${group.stage.n}`}
              data-stage-group={group.stage.n}
              className="scroll-mt-20"
            >
              <RecordList
                title={group.stage.name}
                aside="modules in this stage"
                initialSize={12}
                rows={group.ids}
                emptyThing="modules in this stage"
                toRow={(id) => ({
                  tag: id,
                  title: MODULE_CATALOG[id]?.title ?? id,
                  ladderOrder: true,
                  ...moduleRichRow(id, {
                    state: modules[id],
                    saved: savedModules.includes(id),
                    onToggleSaved: toggleSaved,
                    onOpenReviews: (id) =>
                      navigate(`/revisions?domain=module&entity=${encodeURIComponent(id)}`),
                    lead: 'roles',
                  }),
                  chips: isDone(id) ? (
                    <Chip family="category" word="Done" />
                  ) : modules[id]?.status === 'in-progress' ? (
                    <Chip family="category" word="In progress" />
                  ) : id === resumeId ? (
                    <Chip family="category" word="Next" />
                  ) : undefined,
                })}
                onOpen={openModule}
              />
            </div>
          ))}
          {frame.isPhone && pathDepth}
          {frame.isPhone && progressTiles}
          {frame.isPhone && catalogNotice}
        </>
      }
      nextAction={
        <NextAction
          hubStep={PILOT_LEARN.nextAction.hubStep}
          secondaryStep={PILOT_LEARN.nextAction.secondaryStep}
          ownToolsStep={PILOT_LEARN.nextAction.ownToolsStep}
        />
      }
      sections={[
        ...(progressTiles
          ? [
              {
                id: 'detailed-progress',
                title: 'Detailed progress',
                summary: 'Completed, remaining, and checkpoint totals on this path',
                count: `${dialProgress.doneModules} done`,
                content: progressTiles,
              },
            ]
          : []),
        ...sections,
      ]}
    />
  )
}
