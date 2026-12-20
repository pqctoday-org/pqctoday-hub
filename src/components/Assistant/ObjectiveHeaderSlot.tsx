// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Eyebrow, StatusChip, StoryButton } from '@/components/storybook'
import { useJourneyStore } from '@/store/useJourneyStore'
import { useFocusedObjective, useIsDone, useRoleObjectives } from '@/hooks/useJourney'
import { nowStep, requiredProgress, stepDone } from '@/services/journey/stepRules'
import { describeStep, journeyHref, objectiveTitle } from '@/services/journey/stepView'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { COPY } from './copy'
import { useAssistantLayout } from './useAssistantLayout'

/**
 * Following a link from the header: the phone's full-screen sheet closes so the page it leads to
 * is in view; the desktop drawer stays beside the page.
 */
function useCloseSheetOnFollow(): () => void {
  const sheet = useAssistantLayout() === 'sheet'
  return () => {
    if (sheet) useRightPanelStore.getState().close()
  }
}

/** A text action in one of the panel's two rows: 24 px high beside a page, full touch height on a phone. */
const ROW_ACTION =
  'sm:min-h-6 shrink-0 px-0 text-xs text-primary-legible underline underline-offset-4 hover:bg-transparent hover:text-primary-hover'

/**
 * The drawer header's objective area: "Objective", the focused objective's title, its state chip,
 * "Switch" and "Go to your current step", in two short rows so the answer card below keeps its
 * Prev/Next row in view. The objective comes from the journey
 * store (the one for the learner's current role). With none it shows "No objective yet": the drawer
 * works without an objective and never asks for one.
 */
export function ObjectiveHeaderSlot() {
  const objective = useFocusedObjective()
  const followed = useCloseSheetOnFollow()
  if (!objective) {
    return (
      <div data-testid="objective-header-slot">
        <Eyebrow as="p">Objective</Eyebrow>
        <div className="flex flex-wrap items-center gap-x-3">
          <p className="text-xs text-muted-foreground">{COPY.noObjective}</p>
          <Link
            to={journeyHref({ new: true })}
            onClick={followed}
            className="text-xs font-semibold text-primary-legible underline underline-offset-4"
          >
            {COPY.startObjective}
          </Link>
        </div>
      </div>
    )
  }
  return <FocusedObjective />
}

function FocusedObjective() {
  const objective = useFocusedObjective()
  const list = useRoleObjectives()
  const isDone = useIsDone()
  const focusObjective = useJourneyStore((s) => s.focusObjective)
  const markStepComplete = useJourneyStore((s) => s.markStepComplete)
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const listId = useId()
  const followed = useCloseSheetOnFollow()
  if (!objective) return null

  const { done: doneCount, total: totalRequired } = requiredProgress(objective, isDone)
  const progressPct = totalRequired > 0 ? Math.round((doneCount / totalRequired) * 100) : 0
  const now = nowStep(objective, isDone)
  const nowView = now ? describeStep(now, objective) : null
  const here = nowView ? location.pathname + location.search === nowView.to : true
  const canMarkHere =
    Boolean(now) &&
    here &&
    objective.state === 'active' &&
    now!.kind !== 'self-assessed' &&
    !stepDone(now!, isDone)
  const choices = list.filter((o) => o.id !== objective.id)

  return (
    <div data-testid="objective-header-slot">
      <div className="flex items-center gap-2">
        <Eyebrow as="p" className="sr-only">
          Objective
        </Eyebrow>
        <p
          className="min-w-0 flex-1 truncate text-sm font-bold text-heading"
          title={objectiveTitle(objective)}
        >
          {objectiveTitle(objective)}
        </p>
        <StatusChip
          status={objective.state === 'completed' ? 'completed' : 'active'}
          label={objective.state === 'paused' ? 'Paused' : undefined}
        />
        <StoryButton
          variant="quiet"
          className={ROW_ACTION}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
        >
          Switch
        </StoryButton>
      </div>
      <div className="flex items-center gap-x-3 text-xs text-muted-foreground">
        <span className="shrink-0">
          {doneCount} of {totalRequired} steps
        </span>
        {nowView && now && objective.state === 'active' ? (
          <span className="min-w-0 flex-1 truncate" title={nowView.title}>
            Next: {nowView.title}
          </span>
        ) : null}
        {nowView && now && !here && objective.state === 'active' ? (
          <StoryButton
            variant="quiet"
            className={ROW_ACTION}
            onClick={() => {
              followed()
              navigate(nowView.to, { state: { journeyOrigin: 'journey' } })
            }}
          >
            Go to your current step
          </StoryButton>
        ) : null}
        {canMarkHere && now ? (
          <StoryButton
            variant="quiet"
            className={ROW_ACTION}
            onClick={() => markStepComplete(objective.id, now.id)}
          >
            Mark step done
          </StoryButton>
        ) : null}
      </div>
      <div
        className="h-0.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={doneCount}
        aria-valuemin={0}
        aria-valuemax={totalRequired}
        aria-label="Objective progress"
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>
      {open ? (
        <ul id={listId} aria-label="Your objectives" className="space-y-1 text-sm">
          {choices.map((o) => (
            <li key={o.id}>
              <StoryButton
                variant="quiet"
                onClick={() => {
                  focusObjective(o.id)
                  setOpen(false)
                }}
              >
                {objectiveTitle(o)}
              </StoryButton>
            </li>
          ))}
          <li>
            <Link
              to={journeyHref()}
              onClick={() => {
                setOpen(false)
                followed()
              }}
              className="font-semibold text-primary-legible underline underline-offset-4"
            >
              Manage objectives
            </Link>
          </li>
          <li>
            <Link
              to={journeyHref({ new: true })}
              onClick={() => {
                setOpen(false)
                followed()
              }}
              className="font-semibold text-primary-legible underline underline-offset-4"
            >
              {COPY.newObjective}
            </Link>
          </li>
        </ul>
      ) : null}
    </div>
  )
}
