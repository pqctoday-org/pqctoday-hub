// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the journey adds to the top of a module page (UX handoff 6.11, 7.3):
 *  - the resume line, when the module opens with some sections already read;
 *  - the step bar, when the module is a step of the objective in focus (with Back to where the
 *    learner started);
 *  - the other-role lens, when the module is outside the learner's role path and is not a step of
 *    their objective. Nothing is hidden by it;
 *  - the mount point of the "Revised" strip.
 * The decisions are in services/journey/moduleContext.ts, tested for every persona.
 */
import { useEffect, useState } from 'react'
import { useInRouterContext, useLocation, useNavigate } from 'react-router'
import { NoticeLine, RoleButton } from '@/components/grammar'
import { JourneyStepBar } from './JourneyStepBar'
import { CompletePanel } from './CompletePanel'
import { ObjectiveChanges } from './ObjectiveChanges'
import { RoleSwitchDialog, roleLabel } from './RoleSwitch'
import { ModuleUpdateStripMount } from './mountPoints'
import { useOpenStep } from './useJourneyNav'
import { useFocusedObjective } from '@/hooks/useJourney'
import { useHistoryStore } from '@/store/useHistoryStore'
import { useMyWorkStore } from '@/store/useMyWorkStore'
import { collectExistingOutputs } from '@/services/myWork/outputs'
import { useModuleStore } from '@/store/useModuleStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { moduleContext } from '@/services/journey/moduleContext'
import { resumePoint, whyThisLine } from '@/services/journey/resume'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'
import { useJourneyStore } from '@/store/useJourneyStore'

interface ModuleJourneyHeaderProps {
  moduleId: string
  /** The phone's compact step bar. */
  compact?: boolean
}

function ResumeLine({ moduleId }: { moduleId: string }) {
  // Where the learner left off is read from the progress saved BEFORE this visit, once. Reading it
  // live made the line appear during a first visit, as soon as scrolling marked the first section read.
  const [progress] = useState(() => useModuleStore.getState().modules[moduleId]) // eslint-disable-line security/detect-object-injection
  const location = useLocation()
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState(false)
  const [why, setWhy] = useState(false)
  const params = new URLSearchParams(location.search)
  // Only when the module opens from history: not when the learner followed a link to a section, a tab or a step.
  const fromLink =
    params.has('section') || params.has('tab') || params.has('step') || location.hash !== ''
  const point = resumePoint(moduleId, progress)
  if (dismissed || fromLink || !point) return null
  return (
    <section aria-label="Resume" data-testid="resume-line">
      <NoticeLine
        text={
          <>
            Opened where you left off:{' '}
            <RoleButton
              emphasis="quiet"
              dense
              className="min-h-0 px-1 py-0 align-baseline font-bold"
              onClick={() => navigate({ search: `?section=${point.sectionId}` }, { replace: true })}
            >
              “{point.label}”
            </RoleButton>
            .
          </>
        }
        actions={
          <>
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => setDismissed(true)}
              className="min-h-0 px-1 py-0 align-baseline"
            >
              Start from the top
            </RoleButton>
            <RoleButton
              emphasis="quiet"
              dense
              aria-expanded={why}
              onClick={() => setWhy((v) => !v)}
              className="min-h-0 px-1 py-0 align-baseline"
            >
              Why this?
            </RoleButton>
          </>
        }
      />
      {why ? <p className="type-small mt-1 text-muted-foreground">{whyThisLine(point)}</p> : null}
    </section>
  )
}

function OtherRoleLens({
  moduleId,
  viewAs,
}: {
  moduleId: string
  viewAs: ReturnType<typeof moduleContext>['viewAs']
}) {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const lesson = LEARN_MODULE_BY_ID[moduleId] // eslint-disable-line security/detect-object-injection
  const [summary, setSummary] = useState(false)
  const [switchOpen, setSwitchOpen] = useState(false)
  return (
    <section aria-label="Outside your role path" data-testid="other-role-lens">
      <NoticeLine
        text={
          <>
            <b>Outside the {roleLabel(persona)} path.</b> You opened it from All modules. It is not
            part of your objective. Nothing is hidden.
          </>
        }
        actions={
          <>
            <RoleButton
              emphasis="quiet"
              dense
              aria-expanded={summary}
              onClick={() => setSummary((v) => !v)}
              className="min-h-0 px-1 py-0 align-baseline"
            >
              Read a 3-line summary
            </RoleButton>
            {viewAs ? (
              <RoleButton
                emphasis="quiet"
                dense
                onClick={() => setSwitchOpen(true)}
                className="min-h-0 px-1 py-0 align-baseline"
              >
                View as {roleLabel(viewAs)}
              </RoleButton>
            ) : null}
          </>
        }
      />
      {summary && lesson ? (
        <p
          className="type-small mt-1 line-clamp-3 text-muted-foreground"
          data-testid="lens-summary"
        >
          {lesson.description}
        </p>
      ) : null}
      <RoleSwitchDialog open={switchOpen} onClose={() => setSwitchOpen(false)} />
    </section>
  )
}

export function ModuleJourneyHeader(props: ModuleJourneyHeaderProps) {
  // A page rendered outside a router (a stand-alone preview) has no address to read; the journey adds nothing there.
  return useInRouterContext() ? <ModuleJourneyHeaderInner {...props} /> : null
}

/**
 * A tool run or a saved document made while the learner is on a step's page is filed in My work under
 * that objective and step. Only runs made after the page opened; what the Hub already held is never
 * re-filed, and a run already in My work keeps the filing the learner gave it.
 */
function useFileStepOutputs(objectiveId: string | undefined, stepTag: string | undefined) {
  const [openedAt] = useState(() => Date.now())
  const events = useHistoryStore((s) => s.events)
  const docs = useModuleStore((s) => s.artifacts.executiveDocuments)
  useEffect(() => {
    if (!objectiveId || !stepTag) return
    const since = openedAt
    const fresh = collectExistingOutputs(
      events.filter((e) => e.timestamp >= since),
      (docs ?? []).filter((d) => new Date(d.updatedAt ?? d.createdAt).getTime() >= since)
    )
    if (fresh.length === 0) return
    useMyWorkStore.getState().registerOutputs(fresh.map((o) => ({ ...o, objectiveId, stepTag })))
  }, [objectiveId, stepTag, events, docs, openedAt])
}

function ModuleJourneyHeaderInner({ moduleId, compact = false }: ModuleJourneyHeaderProps) {
  const embedded = useIsEmbedded()
  const persona = usePersonaStore((s) => s.selectedPersona)
  const focused = useFocusedObjective()
  const openStep = useOpenStep('journey')
  const setCheckpoint = useJourneyStore((s) => s.setCheckpoint)
  const [completeOpen, setCompleteOpen] = useState(false)
  const ctx = moduleContext({ moduleId, persona, focused })
  // The learner is on this step's page: keep the checkpoint on it (the store ignores an unchanged one).
  const focusedId = focused?.id
  const stepId = ctx.step?.id
  useEffect(() => {
    if (focusedId && stepId) setCheckpoint(focusedId, { stepId })
  }, [focusedId, stepId, setCheckpoint])
  useFileStepOutputs(focused?.state === 'active' ? focusedId : undefined, ctx.step?.resourceTag)
  // The journey adds nothing inside an embedded page, and nothing to a page that is not a lesson.
  if (embedded || !ctx.tag) return null

  return (
    <div className="space-y-3" data-testid="module-journey-header">
      {focused && ctx.step ? (
        <>
          <JourneyStepBar
            objective={focused}
            currentStepId={ctx.step.id}
            compact={compact}
            onOpenStep={(step) => openStep(focused, step)}
            onComplete={() => setCompleteOpen(true)}
          />
          <ObjectiveChanges objective={focused} stepId={ctx.step.id} />
          <CompletePanel
            objective={focused}
            open={completeOpen}
            onClose={() => setCompleteOpen(false)}
            onGoToStep={(step) => openStep(focused, step)}
          />
        </>
      ) : null}
      {ctx.lens ? <OtherRoleLens moduleId={moduleId} viewAs={ctx.viewAs} /> : null}
      <ResumeLine moduleId={moduleId} />
      <ModuleUpdateStripMount moduleId={moduleId} />
    </div>
  )
}
